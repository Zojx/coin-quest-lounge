import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  FEEDBACK_MESSAGE_MAX,
  FEEDBACK_MESSAGE_MIN,
  FEEDBACK_STORAGE_KEY,
  addFeedback,
  deleteFeedback,
  exportFeedbackJson,
  loadFeedback,
  parseFeedbackStore,
  saveFeedback,
  validateFeedbackInput,
  type FeedbackEntry,
} from "@/lib/feedback";

function installMemoryStorage() {
  const store = new Map<string, string>();
  const memoryStorage: Storage = {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(key: string) {
      return store.has(key) ? store.get(key)! : null;
    },
    key(index: number) {
      return [...store.keys()][index] ?? null;
    },
    removeItem(key: string) {
      store.delete(key);
    },
    setItem(key: string, value: string) {
      store.set(key, String(value));
    },
  };

  Object.defineProperty(globalThis, "localStorage", {
    value: memoryStorage,
    configurable: true,
    writable: true,
  });
}

const validInput = {
  rating: 5,
  category: "חוויית משתמש",
  message: "הממשק ברור ונוח לשימוש",
  symbol: "ETHUSDT",
  platform: "web" as const,
};

describe("feedback validation", () => {
  it("accepts a complete 1–5 star submission", () => {
    const result = validateFeedbackInput(validInput);
    expect(result.ok).toBe(true);
    expect(result.value).toEqual({
      rating: 5,
      category: "חוויית משתמש",
      message: "הממשק ברור ונוח לשימוש",
      symbol: "ETHUSDT",
      platform: "web",
    });
  });

  it("requires a rating, category, and message", () => {
    const result = validateFeedbackInput({
      rating: null,
      category: null,
      message: "   ",
      symbol: "BTCUSDT",
    });

    expect(result.ok).toBe(false);
    expect(result.errors.rating).toBeTruthy();
    expect(result.errors.category).toBeTruthy();
    expect(result.errors.message).toBeTruthy();
  });

  it("rejects ratings outside 1–5 and unknown categories", () => {
    expect(validateFeedbackInput({ ...validInput, rating: 0 }).ok).toBe(false);
    expect(validateFeedbackInput({ ...validInput, rating: 6 }).ok).toBe(false);
    expect(validateFeedbackInput({ ...validInput, rating: 3.5 }).ok).toBe(false);
    expect(validateFeedbackInput({ ...validInput, category: "other" }).ok).toBe(false);
  });

  it("trims the message and enforces length bounds", () => {
    const tooShort = validateFeedbackInput({
      ...validInput,
      message: "קצר",
    });
    expect(tooShort.ok).toBe(false);
    expect(tooShort.errors.message).toContain(String(FEEDBACK_MESSAGE_MIN));

    const tooLong = validateFeedbackInput({
      ...validInput,
      message: "א".repeat(FEEDBACK_MESSAGE_MAX + 1),
    });
    expect(tooLong.ok).toBe(false);
    expect(tooLong.errors.message).toContain(String(FEEDBACK_MESSAGE_MAX));

    const trimmed = validateFeedbackInput({
      ...validInput,
      message: "  הודעה תקינה למשוב  ",
    });
    expect(trimmed.ok).toBe(true);
    expect(trimmed.value?.message).toBe("הודעה תקינה למשוב");
  });

  it("falls back to BTCUSDT when the active pair is blank", () => {
    const result = validateFeedbackInput({ ...validInput, symbol: "  " });
    expect(result.ok).toBe(true);
    expect(result.value?.symbol).toBe("BTCUSDT");
  });
});

describe("feedback storage", () => {
  beforeEach(() => {
    installMemoryStorage();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it("returns an empty list for missing or corrupt storage", () => {
    expect(loadFeedback()).toEqual([]);
    expect(parseFeedbackStore("not-json")).toEqual([]);
    expect(parseFeedbackStore("{}")).toEqual([]);
    expect(parseFeedbackStore(JSON.stringify([{ id: "x" }]))).toEqual([]);
  });

  it("saves a valid entry under coin-quest-feedback-v1 and loads newest first", () => {
    const first = addFeedback(validInput, 1_700_000_000_000);
    const second = addFeedback(
      { ...validInput, rating: 2, category: "באג", message: "הגרף לא מתעדכן בזמן אמת" },
      1_700_000_100_000,
    );

    expect(first.ok).toBe(true);
    expect(second.ok).toBe(true);
    if (!first.ok || !second.ok) return;

    expect(first.entry.id).toBeTruthy();
    expect(first.entry.createdAt).toBe(1_700_000_000_000);
    expect(localStorage.getItem(FEEDBACK_STORAGE_KEY)).toBeTruthy();

    const loaded = loadFeedback();
    expect(loaded).toHaveLength(2);
    expect(loaded[0].id).toBe(second.entry.id);
    expect(loaded[1].id).toBe(first.entry.id);
    expect(loaded[0].symbol).toBe("ETHUSDT");
    expect(loaded[0].platform).toBe("web");
  });

  it("does not persist invalid submissions", () => {
    const result = addFeedback({ ...validInput, rating: null, message: "" });
    expect(result.ok).toBe(false);
    expect(loadFeedback()).toEqual([]);
    expect(localStorage.getItem(FEEDBACK_STORAGE_KEY)).toBeNull();
  });

  it("deletes a single entry and exports remaining feedback as JSON", () => {
    const first = addFeedback(validInput, 10);
    const second = addFeedback(
      { ...validInput, category: "הצעה לשיפור", message: "כדאי להוסיף מצב כהה לגרף" },
      20,
    );
    expect(first.ok && second.ok).toBe(true);
    if (!first.ok || !second.ok) return;

    const remaining = deleteFeedback(first.entry.id);
    expect(remaining).toHaveLength(1);
    expect(remaining[0].id).toBe(second.entry.id);

    const exported = JSON.parse(exportFeedbackJson()) as FeedbackEntry[];
    expect(exported).toHaveLength(1);
    expect(exported[0].category).toBe("הצעה לשיפור");
  });

  it("round-trips saved entries through saveFeedback and loadFeedback", () => {
    const entry: FeedbackEntry = {
      id: "fb-1",
      createdAt: 42,
      rating: 4,
      category: "באג",
      message: "כפתור הקנייה לא מגיב באייפון",
      symbol: "BTCUSDT",
      platform: "ios",
    };
    saveFeedback([entry]);
    expect(loadFeedback()).toEqual([entry]);
  });
});
