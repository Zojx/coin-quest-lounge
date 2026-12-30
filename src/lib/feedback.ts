import { Capacitor } from "@capacitor/core";

export const FEEDBACK_STORAGE_KEY = "coin-quest-feedback-v1";

export const FEEDBACK_CATEGORIES = ["חוויית משתמש", "באג", "הצעה לשיפור"] as const;
export type FeedbackCategory = (typeof FEEDBACK_CATEGORIES)[number];

export const FEEDBACK_PLATFORMS = ["web", "ios", "android"] as const;
export type FeedbackPlatform = (typeof FEEDBACK_PLATFORMS)[number];

export const FEEDBACK_MESSAGE_MIN = 8;
export const FEEDBACK_MESSAGE_MAX = 1000;

export type FeedbackRating = 1 | 2 | 3 | 4 | 5;

export interface FeedbackEntry {
  id: string;
  createdAt: number;
  rating: FeedbackRating;
  category: FeedbackCategory;
  message: string;
  symbol: string;
  platform: FeedbackPlatform;
}

export interface FeedbackInput {
  rating: number | null;
  category: string | null;
  message: string;
  symbol: string;
  platform?: FeedbackPlatform;
}

export interface FeedbackFieldErrors {
  rating?: string;
  category?: string;
  message?: string;
}

export interface FeedbackValidationResult {
  ok: boolean;
  errors: FeedbackFieldErrors;
  value?: Omit<FeedbackEntry, "id" | "createdAt">;
}

export function isFeedbackCategory(value: unknown): value is FeedbackCategory {
  return typeof value === "string" && (FEEDBACK_CATEGORIES as readonly string[]).includes(value);
}

export function isFeedbackRating(value: unknown): value is FeedbackRating {
  return value === 1 || value === 2 || value === 3 || value === 4 || value === 5;
}

export function isFeedbackPlatform(value: unknown): value is FeedbackPlatform {
  return value === "web" || value === "ios" || value === "android";
}

export function detectFeedbackPlatform(): FeedbackPlatform {
  try {
    const platform = Capacitor.getPlatform();
    if (isFeedbackPlatform(platform)) return platform;
  } catch {
    // Capacitor is unavailable in some test and SSR environments.
  }
  return "web";
}

export function validateFeedbackInput(input: FeedbackInput): FeedbackValidationResult {
  const errors: FeedbackFieldErrors = {};
  const message = input.message.trim();

  if (!isFeedbackRating(input.rating)) {
    errors.rating = "יש לבחור דירוג בין כוכב אחד לחמישה";
  }
  if (!isFeedbackCategory(input.category)) {
    errors.category = "יש לבחור קטגוריה";
  }
  if (!message) {
    errors.message = "יש לכתוב הודעה קצרה";
  } else if (message.length < FEEDBACK_MESSAGE_MIN) {
    errors.message = `ההודעה קצרה מדי (לפחות ${FEEDBACK_MESSAGE_MIN} תווים)`;
  } else if (message.length > FEEDBACK_MESSAGE_MAX) {
    errors.message = `ההודעה ארוכה מדי (עד ${FEEDBACK_MESSAGE_MAX} תווים)`;
  }

  if (Object.keys(errors).length > 0) {
    return { ok: false, errors };
  }

  const symbol = input.symbol.trim() || "BTCUSDT";

  return {
    ok: true,
    errors: {},
    value: {
      rating: input.rating as FeedbackRating,
      category: input.category as FeedbackCategory,
      message,
      symbol,
      platform: input.platform ?? detectFeedbackPlatform(),
    },
  };
}

function canUseStorage(): boolean {
  return typeof localStorage !== "undefined";
}

function isFeedbackEntry(value: unknown): value is FeedbackEntry {
  if (!value || typeof value !== "object") return false;
  const entry = value as Record<string, unknown>;
  return (
    typeof entry.id === "string" &&
    entry.id.length > 0 &&
    typeof entry.createdAt === "number" &&
    Number.isFinite(entry.createdAt) &&
    isFeedbackRating(entry.rating) &&
    isFeedbackCategory(entry.category) &&
    typeof entry.message === "string" &&
    typeof entry.symbol === "string" &&
    isFeedbackPlatform(entry.platform)
  );
}

export function parseFeedbackStore(raw: string | null): FeedbackEntry[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isFeedbackEntry).sort((a, b) => b.createdAt - a.createdAt);
  } catch {
    return [];
  }
}

export function loadFeedback(): FeedbackEntry[] {
  if (!canUseStorage()) return [];
  try {
    return parseFeedbackStore(localStorage.getItem(FEEDBACK_STORAGE_KEY));
  } catch {
    return [];
  }
}

export function saveFeedback(entries: FeedbackEntry[]): void {
  if (!canUseStorage()) return;
  try {
    localStorage.setItem(FEEDBACK_STORAGE_KEY, JSON.stringify(entries));
  } catch {
    // Quota or private-mode failures should not crash the dashboard.
  }
}

function createFeedbackId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `fb_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

export type AddFeedbackResult =
  | { ok: true; entry: FeedbackEntry; entries: FeedbackEntry[] }
  | { ok: false; errors: FeedbackFieldErrors };

export function addFeedback(input: FeedbackInput, now = Date.now()): AddFeedbackResult {
  const validation = validateFeedbackInput(input);
  if (!validation.ok || !validation.value) {
    return { ok: false, errors: validation.errors };
  }

  const entry: FeedbackEntry = {
    id: createFeedbackId(),
    createdAt: now,
    ...validation.value,
  };
  const entries = [entry, ...loadFeedback().filter((item) => item.id !== entry.id)];
  saveFeedback(entries);
  return { ok: true, entry, entries };
}

export function deleteFeedback(id: string): FeedbackEntry[] {
  const entries = loadFeedback().filter((entry) => entry.id !== id);
  saveFeedback(entries);
  return entries;
}

export function exportFeedbackJson(entries: FeedbackEntry[] = loadFeedback()): string {
  return JSON.stringify(entries, null, 2);
}

export function formatFeedbackTimestamp(timestamp: number): string {
  const date = new Date(timestamp);
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = date.getFullYear();
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  return `${day}.${month}.${year} ${hours}:${minutes}`;
}

export function platformLabel(platform: FeedbackPlatform): string {
  if (platform === "ios") return "iOS";
  if (platform === "android") return "Android";
  return "Web";
}
