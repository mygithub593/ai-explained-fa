import Link from "next/link";
import type { Chapter } from "@/lib/curriculum";
import { toPersianDigits } from "@/lib/persian";
import { ChapterArt } from "./art/ChapterArt";

export function ChapterCard({
  chapter,
  accent,
  ink,
  widgetCount,
}: {
  chapter: Chapter;
  accent: string;
  ink: string;
  widgetCount: number;
}) {
  return (
    <Link
      href={`/${chapter.slug}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-widget-bg shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-lg"
    >
      <div
        className="aspect-[16/9] border-b border-border/60 ltr-isolate"
        style={{ backgroundColor: `${accent}0d` }}
      >
        <ChapterArt slug={chapter.slug} number={chapter.id} accent={accent} />
      </div>
      <div className="flex flex-1 flex-col p-4">
        <span className="text-[11px] font-semibold" style={{ color: ink }}>
          فصل {toPersianDigits(chapter.id)}
        </span>
        <h3 className="mt-0.5 font-semibold text-foreground group-hover:text-accent-dark">
          {chapter.title}
        </h3>
        <p className="mt-0.5 text-sm text-muted">{chapter.subtitle}</p>
        <div className="mt-auto flex flex-wrap items-center gap-2 pt-3">
          {widgetCount > 0 && <WidgetBadge count={widgetCount} />}
          {chapter.polishing && (
            <span
              title="این فصل همچنان در حال ویرایش و ساده‌سازی بیشتر است."
              className="inline-flex items-center rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-800 ring-1 ring-inset ring-amber-200 dark:bg-amber-950/40 dark:text-amber-200 dark:ring-amber-800"
            >
              در حال ویرایش
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}

function WidgetBadge({ count }: { count: number }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-surface px-2 py-0.5 text-[11px] font-medium text-muted ring-1 ring-inset ring-border">
      <svg viewBox="0 0 16 16" className="h-3 w-3" aria-hidden>
        <path
          d="M2 4h12M2 12h12"
          stroke="currentColor"
          strokeWidth={1.5}
          strokeLinecap="round"
        />
        <circle
          cx={10}
          cy={4}
          r={2}
          fill="var(--color-surface)"
          stroke="currentColor"
          strokeWidth={1.5}
        />
        <circle
          cx={5}
          cy={12}
          r={2}
          fill="var(--color-surface)"
          stroke="currentColor"
          strokeWidth={1.5}
        />
      </svg>
      {toPersianDigits(count)} ویجت تعاملی
    </span>
  );
}
