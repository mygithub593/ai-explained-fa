/**
 * Groups the main chapters into "parts" for the home page's learning path.
 * Each part names what the reader will understand by the end of it.
 */
export interface LearningPart {
  title: string;
  promise: string;
  /** Hex colour used for this part's illustrations and accents. */
  accent: string;
  /** A darker shade of `accent`, used for saturated button backgrounds with white text. */
  ink: string;
  /** Theme-aware CSS variable readable as text on both light and dark surfaces. */
  inkText: string;
  slugs: string[];
}

export const learningPath: LearningPart[] = [
  {
    title: "اجزای سازنده",
    promise: "چطور ماشینی ساخته‌شده از اعداد یاد می‌گیرد کارهایی انجام دهد که هیچ‌کس به آن نگفته است.",
    accent: "#3b82f6",
    ink: "#1d4ed8",
    inkText: "var(--part-1-ink)",
    slugs: ["computation", "optimization", "neurons"],
  },
  {
    title: "معنا در قالب عدد",
    promise: "واژه‌ها چطور به چیزی تبدیل می‌شوند که کامپیوتر می‌تواند با آن‌ها استدلال کند، و چرا پیش‌بینی واژه بعدی نیازمند فهمیدن است.",
    accent: "#8b5cf6",
    ink: "#6d28d9",
    inkText: "var(--part-2-ink)",
    slugs: ["vectors", "embeddings", "next-word-prediction"],
  },
  {
    title: "ترنسفورمر",
    promise: "معماری پشت همه چت‌بات‌های مدرن، ساخته‌شده از همان قطعاتی که تا اینجا یاد گرفته‌اید.",
    accent: "#f59e0b",
    ink: "#b45309",
    inkText: "var(--part-3-ink)",
    slugs: ["attention", "positions", "transformers"],
  },
  {
    title: "از مدل پایه تا دستیار هوشمند",
    promise: "چطور یک ماشین تکمیل‌کننده متن به دستیاری تبدیل می‌شود که گفت‌وگو و استدلال می‌کند و کارها را به سرانجام می‌رساند.",
    accent: "#10b981",
    ink: "#047857",
    inkText: "var(--part-4-ink)",
    slugs: ["post-training", "conversations", "reasoning", "agents"],
  },
  {
    title: "هوش مصنوعی در جهان واقعی",
    promise: "هوش مصنوعی با جامعه پیرامونش چه می‌کند و از چه مسیرهای واقع‌بینانه‌ای ممکن است خطرآفرین شود.",
    accent: "#f43f5e",
    ink: "#be123c",
    inkText: "var(--part-5-ink)",
    slugs: ["society", "risk"],
  },
];

/** The part containing `slug`, with its 1-based number, if it's in one. */
export function getPartOf(slug: string): { part: LearningPart; number: number } | undefined {
  const i = learningPath.findIndex((p) => p.slugs.includes(slug));
  return i === -1 ? undefined : { part: learningPath[i], number: i + 1 };
}
