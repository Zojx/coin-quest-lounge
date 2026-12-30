import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  Copy,
  Download,
  MessageSquarePlus,
  Star,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { useTrading } from "@/hooks/useTrading";
import {
  FEEDBACK_CATEGORIES,
  FEEDBACK_MESSAGE_MAX,
  addFeedback,
  deleteFeedback,
  detectFeedbackPlatform,
  exportFeedbackJson,
  formatFeedbackTimestamp,
  loadFeedback,
  platformLabel,
  type FeedbackCategory,
  type FeedbackEntry,
  type FeedbackFieldErrors,
  type FeedbackRating,
} from "@/lib/feedback";
import { cn } from "@/lib/utils";

const STAR_VALUES: FeedbackRating[] = [1, 2, 3, 4, 5];

const STAR_LABELS: Record<FeedbackRating, string> = {
  1: "כוכב אחד — גרוע",
  2: "שני כוכבים — חלש",
  3: "שלושה כוכבים — סביר",
  4: "ארבעה כוכבים — טוב",
  5: "חמישה כוכבים — מצוין",
};

interface FeedbackDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

function StarRating({
  value,
  hoverValue,
  onChange,
  onHover,
  error,
}: {
  value: FeedbackRating | null;
  hoverValue: FeedbackRating | null;
  onChange: (rating: FeedbackRating) => void;
  onHover: (rating: FeedbackRating | null) => void;
  error?: string;
}) {
  const preview = hoverValue ?? value ?? 0;

  return (
    <div className="space-y-2">
      <Label id="feedback-rating-label">דירוג החוויה</Label>
      <div
        role="radiogroup"
        aria-labelledby="feedback-rating-label"
        aria-required="true"
        aria-invalid={Boolean(error)}
        className="flex items-center gap-1"
        dir="ltr"
        onMouseLeave={() => onHover(null)}
      >
        {STAR_VALUES.map((star) => {
          const filled = star <= preview;
          const selected = value === star;
          return (
            <button
              key={star}
              type="button"
              role="radio"
              aria-checked={selected}
              aria-label={STAR_LABELS[star]}
              className={cn(
                "rounded-md p-1.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                filled ? "text-warning" : "text-muted-foreground hover:text-warning/80",
              )}
              onMouseEnter={() => onHover(star)}
              onFocus={() => onHover(star)}
              onBlur={() => onHover(null)}
              onClick={() => onChange(star)}
            >
              <Star
                className={cn("h-6 w-6 transition-transform sm:h-7 sm:w-7", filled && "fill-current", selected && "scale-110")}
              />
            </button>
          );
        })}
      </div>
      {value && (
        <p className="text-xs text-muted-foreground">{STAR_LABELS[value]}</p>
      )}
      {error && <p className="text-xs text-danger">{error}</p>}
    </div>
  );
}

function SavedStars({ rating }: { rating: FeedbackRating }) {
  return (
    <div className="flex items-center gap-0.5" dir="ltr" aria-label={`דירוג ${rating} מתוך 5`}>
      {STAR_VALUES.map((star) => (
        <Star
          key={star}
          className={cn("h-3.5 w-3.5", star <= rating ? "fill-warning text-warning" : "text-muted-foreground/40")}
        />
      ))}
    </div>
  );
}

function categoryBadgeClass(category: FeedbackCategory): string {
  if (category === "באג") return "bg-danger/10 text-danger border-danger/20";
  if (category === "הצעה לשיפור") return "bg-primary/10 text-primary border-primary/20";
  return "bg-success/10 text-success border-success/20";
}

async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall through to the textarea fallback used by some WebViews.
  }

  try {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    const copied = document.execCommand("copy");
    document.body.removeChild(area);
    return copied;
  } catch {
    return false;
  }
}

function downloadJson(filename: string, json: string) {
  const blob = new Blob([json], { type: "application/json;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function FeedbackDialog({ open, onOpenChange }: FeedbackDialogProps) {
  const { selectedSymbol } = useTrading();
  const [tab, setTab] = useState("compose");
  const [rating, setRating] = useState<FeedbackRating | null>(null);
  const [hoverRating, setHoverRating] = useState<FeedbackRating | null>(null);
  const [category, setCategory] = useState<FeedbackCategory | null>(null);
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<FeedbackFieldErrors>({});
  const [entries, setEntries] = useState<FeedbackEntry[]>([]);

  useEffect(() => {
    if (open) {
      setEntries(loadFeedback());
    }
  }, [open]);

  const remainingChars = FEEDBACK_MESSAGE_MAX - message.trim().length;
  const savedCount = entries.length;

  const resetForm = () => {
    setRating(null);
    setHoverRating(null);
    setCategory(null);
    setMessage("");
    setErrors({});
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const result = addFeedback({
      rating,
      category,
      message,
      symbol: selectedSymbol,
      platform: detectFeedbackPlatform(),
    });

    if (result.ok === false) {
      setErrors(result.errors);
      return;
    }

    setEntries(result.entries);
    resetForm();
    toast.success("תודה על המשוב!", {
      description: "המשוב נשמר במכשיר הזה בלבד.",
    });
    setTab("saved");
  };

  const handleCopy = async () => {
    const copied = await copyText(exportFeedbackJson(entries));
    if (copied) {
      toast.success("המשובים הועתקו כ־JSON");
    } else {
      toast.error("לא ניתן להעתיק את המשובים");
    }
  };

  const handleExport = () => {
    downloadJson("coin-quest-feedback.json", exportFeedbackJson(entries));
    toast.success("קובץ המשובים הורד");
  };

  const handleDelete = (id: string) => {
    setEntries(deleteFeedback(id));
    toast.success("המשוב נמחק מהמכשיר");
  };

  const deviceNote = useMemo(
    () => "המשוב נשמר רק במכשיר הזה. לאפליקציה אין שרת ואין סנכרון בין מכשירים.",
    [],
  );

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        onOpenChange(next);
        if (!next) {
          setTab("compose");
          setErrors({});
        }
      }}
    >
      <DialogContent
        dir="rtl"
        className="flex max-h-[min(90dvh,720px)] w-[calc(100%-1.5rem)] max-w-lg flex-col gap-0 overflow-y-auto p-0 sm:rounded-xl [&>button.absolute]:left-4 [&>button.absolute]:right-auto"
      >
        <div className="flex flex-col">
          <DialogHeader className="space-y-2 border-b border-border px-5 pb-4 pt-5 text-right sm:text-right">
            <DialogTitle className="flex items-center gap-2 text-right">
              <MessageSquarePlus className="h-5 w-5 text-primary" />
              שלח משוב
            </DialogTitle>
            <DialogDescription className="text-right leading-relaxed">
              {deviceNote}
            </DialogDescription>
          </DialogHeader>

          <Tabs value={tab} onValueChange={setTab} className="flex flex-col" dir="rtl">
            <div className="px-5 pt-4">
              <TabsList className="grid h-auto w-full grid-cols-2">
                <TabsTrigger value="compose">משוב חדש</TabsTrigger>
                <TabsTrigger value="saved" className="gap-2">
                  המשובים שנשמרו
                  <Badge variant="secondary" className="h-5 min-w-5 justify-center px-1.5">
                    {savedCount}
                  </Badge>
                </TabsTrigger>
              </TabsList>
            </div>

            <TabsContent value="compose" className="mt-0 px-5 py-4">
              <form className="space-y-4" onSubmit={handleSubmit} noValidate>
                <StarRating
                  value={rating}
                  hoverValue={hoverRating}
                  onChange={(next) => {
                    setRating(next);
                    setErrors((current) => ({ ...current, rating: undefined }));
                  }}
                  onHover={setHoverRating}
                  error={errors.rating}
                />

                <div className="space-y-2">
                  <Label id="feedback-category-label">קטגוריה</Label>
                  <div
                    role="radiogroup"
                    aria-labelledby="feedback-category-label"
                    aria-required="true"
                    aria-invalid={Boolean(errors.category)}
                    className="grid grid-cols-3 gap-2"
                  >
                    {FEEDBACK_CATEGORIES.map((option) => {
                      const selected = category === option;
                      return (
                        <button
                          key={option}
                          type="button"
                          role="radio"
                          aria-checked={selected}
                          className={cn(
                            "rounded-lg border px-2 py-2 text-xs leading-snug transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:px-3 sm:text-sm",
                            selected
                              ? "border-primary bg-primary/15 text-foreground"
                              : "border-border bg-secondary/40 text-muted-foreground hover:border-primary/40 hover:text-foreground",
                          )}
                          onClick={() => {
                            setCategory(option);
                            setErrors((current) => ({ ...current, category: undefined }));
                          }}
                        >
                          {option}
                        </button>
                      );
                    })}
                  </div>
                  {errors.category && <p className="text-xs text-danger">{errors.category}</p>}
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-3">
                    <Label htmlFor="feedback-message">ההודעה שלך</Label>
                    <span className={cn("text-xs", remainingChars < 0 ? "text-danger" : "text-muted-foreground")}>
                      {Math.max(remainingChars, 0)} תווים נותרו
                    </span>
                  </div>
                  <Textarea
                    id="feedback-message"
                    dir="rtl"
                    value={message}
                    maxLength={FEEDBACK_MESSAGE_MAX + 50}
                    onChange={(event) => {
                      setMessage(event.target.value);
                      setErrors((current) => ({ ...current, message: undefined }));
                    }}
                    placeholder="ספרו מה עבד טוב, מה נתקע, או איזה שיפור היה עוזר לכם..."
                    className="min-h-[96px] resize-none text-right sm:min-h-[120px]"
                    aria-invalid={Boolean(errors.message)}
                    aria-required="true"
                  />
                  {errors.message && <p className="text-xs text-danger">{errors.message}</p>}
                </div>

                <p className="text-xs text-muted-foreground">
                  הזוג הפעיל כעת: <span className="font-medium text-foreground">{selectedSymbol}</span>
                  {" · "}
                  פלטפורמה: {platformLabel(detectFeedbackPlatform())}
                </p>

                <Button type="submit" className="w-full">
                  שליחת משוב
                </Button>
              </form>
            </TabsContent>

            <TabsContent value="saved" className="mt-0 flex flex-col px-5 py-4">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs text-muted-foreground">{deviceNote}</p>
                <div className="flex items-center gap-2">
                  <Button type="button" variant="outline" size="sm" onClick={handleCopy} disabled={savedCount === 0}>
                    <Copy className="h-3.5 w-3.5" />
                    העתקה
                  </Button>
                  <Button type="button" variant="outline" size="sm" onClick={handleExport} disabled={savedCount === 0}>
                    <Download className="h-3.5 w-3.5" />
                    ייצוא JSON
                  </Button>
                </div>
              </div>

              {savedCount === 0 ? (
                <div className="rounded-lg border border-dashed border-border px-4 py-10 text-center text-sm text-muted-foreground">
                  עדיין אין משובים שמורים במכשיר.
                </div>
              ) : (
                <ScrollArea className="max-h-[min(46dvh,380px)] pe-3">
                  <ul className="space-y-3">
                    {entries.map((entry) => (
                      <li key={entry.id} className="rounded-lg border border-border bg-card/60 p-3">
                        <div className="flex items-start justify-between gap-3">
                          <div className="space-y-1.5">
                            <div className="flex flex-wrap items-center gap-2">
                              <SavedStars rating={entry.rating} />
                              <Badge variant="outline" className={categoryBadgeClass(entry.category)}>
                                {entry.category}
                              </Badge>
                            </div>
                            <p className="text-xs text-muted-foreground">
                              <span dir="ltr">{formatFeedbackTimestamp(entry.createdAt)}</span>
                              {" · "}
                              <span dir="ltr">{entry.symbol}</span>
                              {" · "}
                              <span dir="ltr">{platformLabel(entry.platform)}</span>
                            </p>
                          </div>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-muted-foreground hover:text-danger"
                            aria-label="מחיקת משוב"
                            onClick={() => handleDelete(entry.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                        <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed">{entry.message}</p>
                      </li>
                    ))}
                  </ul>
                </ScrollArea>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export function FeedbackHeaderButton({ onClick }: { onClick: () => void }) {
  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      className="h-9 w-9 gap-1.5 border-primary/30 bg-primary/10 px-0 text-foreground hover:bg-primary/20 sm:h-9 sm:w-auto sm:px-3"
      onClick={onClick}
      aria-label="שלח משוב"
    >
      <MessageSquarePlus className="h-4 w-4" />
      <span className="hidden sm:inline">שלח משוב</span>
    </Button>
  );
}

export function FeedbackFloatingButton({ onClick }: { onClick: () => void }) {
  return (
    <Button
      type="button"
      onClick={onClick}
      aria-label="שלח משוב"
      className="fixed z-40 h-12 gap-2 rounded-full px-4 shadow-[var(--shadow-primary)] end-[max(1rem,env(safe-area-inset-right))] bottom-[max(1rem,calc(env(safe-area-inset-bottom)+0.75rem))]"
    >
      <Star className="h-4 w-4 fill-current" />
      <span>שלח משוב</span>
    </Button>
  );
}
