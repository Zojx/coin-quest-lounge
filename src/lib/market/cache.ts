const MEMORY = new Map<string, { expiresAt: number; storedAt: number; value: unknown }>();
const STORAGE_PREFIX = "coin-quest-market-cache:";

interface StoredEntry<T> {
  storedAt: number;
  value: T;
}

function canUseStorage(): boolean {
  return typeof localStorage !== "undefined";
}

export function setCache<T>(key: string, value: T, ttlMs: number): void {
  const storedAt = Date.now();
  MEMORY.set(key, { expiresAt: storedAt + ttlMs, storedAt, value });
  if (!canUseStorage()) return;
  try {
    const payload: StoredEntry<T> = { storedAt, value };
    localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(payload));
  } catch {
    // Quota or private-mode failures should not break live fetching.
  }
}

export function getCache<T>(key: string): T | null {
  const memory = MEMORY.get(key);
  if (memory && memory.expiresAt > Date.now()) {
    return memory.value as T;
  }
  return null;
}

export function getStaleCache<T>(key: string): { value: T; storedAt: number } | null {
  const memory = MEMORY.get(key);
  if (memory) {
    return { value: memory.value as T, storedAt: memory.storedAt };
  }
  if (!canUseStorage()) return null;
  try {
    const raw = localStorage.getItem(STORAGE_PREFIX + key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StoredEntry<T>;
    if (!parsed || parsed.value === undefined) return null;
    MEMORY.set(key, {
      expiresAt: 0,
      storedAt: parsed.storedAt,
      value: parsed.value,
    });
    return { value: parsed.value, storedAt: parsed.storedAt };
  } catch {
    return null;
  }
}

export function clearCache(): void {
  MEMORY.clear();
}
