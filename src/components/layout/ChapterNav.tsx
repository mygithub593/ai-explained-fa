import Link from "next/link";
import { ChapterArt } from "@/components/home/art/ChapterArt";
import { ChapterCard } from "@/components/home/ChapterCard";
import { NewChaptersSignup } from "@/components/home/NewChaptersSignup";
import {
  type Chapter,
  getAdjacentChapters,
  getChapter,
  getChapterRefLabel,
} from "@/lib/curriculum";
import { getPartOf, type LearningPart } from "@/lib/learning-path";
import { toPersianDigits } from "@/lib/persian";
import { getWidgetCount } from "@/lib/widget-counts";

export function ChapterNav({ slug }: { slug: string }) {
  const { prev, next } = getAdjacentChapters(slug);
  const nextPart = next && getPartOf(next.slug);
  const startsNewPart = nextPart && nextPart.number !== getPartOf(slug)?.number;
  const isLastMainChapter = !next && getChapter(slug)?.section === undefined;

  return (
    <nav
      data-chapter-end
      className="mt-16 flex flex-col gap-6 border-t border-border pt-8"
    >
      {next && startsNewPart && (
        <UpNextPart part={nextPart.part} number={nextPart.number} />
      )}
      {next && !startsNewPart && (
        <UpNextChapter chapter={next} part={nextPart?.part} />
      )}
      {isLastMainChapter && <EndOfTutorialSoFar />}
      {prev && (
        <Link
          href={`/${prev.slug}`}
          className="self-start text-sm text-muted transition-colors hover:text-accent-dark"
        >
          → قبلی: <span className="font-medium">{prev.title}</span>
        </Link>
      )}
    </nav>
  );
}

function UpNextPart({ part, number }: { part: LearningPart; number: number }) {
  const chapters = part.slugs.flatMap((s) => {
    const chapter = getChapter(s);
    return chapter?.ready ? [chapter] : [];
  });
  const first = chapters[0];
  if (!first) return null;

  return (
    <section
      aria-label={`بعدی: بخش ${toPersianDigits(number)}`}
      className="rounded-2xl border p-6 sm:p-8"
      style={{
        backgroundColor: `${part.accent}0d`,
        borderColor: `${part.accent}40`,
      }}
    >
      <div className="text-xs font-semibold" style={{ color: part.inkText }}>
        بعدی · بخش {toPersianDigits(number)}
      </div>
      <h2 className="mt-1 text-2xl font-bold text-foreground">{part.title}</h2>
      <p className="mt-1 max-w-2xl text-muted">{part.promise}</p>
      <div className="mt-6 grid grid-cols-[repeat(auto-fill,minmax(180px,1fr))] gap-4">
        {chapters.map((chapter) => (
          <ChapterCard
            key={chapter.slug}
            chapter={chapter}
            accent={part.accent}
            ink={part.inkText}
            widgetCount={getWidgetCount(chapter.slug)}
          />
        ))}
      </div>
      <Link
        href={`/${first.slug}`}
        className="mt-6 inline-block rounded-lg px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-opacity hover:opacity-90"
        style={{ backgroundColor: part.ink }}
      >
        شروع بخش {toPersianDigits(number)}: {first.title} ←
      </Link>
    </section>
  );
}

function UpNextChapter({
  chapter,
  part,
}: {
  chapter: Chapter;
  part?: LearningPart;
}) {
  const label = getChapterRefLabel(chapter);
  return (
    <Link
      href={`/${chapter.slug}`}
      aria-label={`بعدی: ${label}، ${chapter.title}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-widget-bg shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-lg sm:flex-row"
    >
      {part && (
        <div
          className="aspect-[16/9] border-b border-border/60 sm:w-2/5 sm:shrink-0 sm:border-e sm:border-b-0"
          style={{ backgroundColor: `${part.accent}0d` }}
        >
          <ChapterArt slug={chapter.slug} number={chapter.id} accent={part.accent} />
        </div>
      )}
      <div className="flex flex-1 flex-col justify-center p-5">
        <span
          className="text-xs font-semibold text-accent-dark"
          style={part && { color: part.inkText }}
        >
          بعدی · {label}
        </span>
        <span className="mt-1 text-xl font-bold text-foreground group-hover:text-accent-dark">
          {chapter.title}
        </span>
        <span className="text-sm text-muted">{chapter.subtitle}</span>
        <span className="mt-2 text-sm leading-relaxed text-foreground/80">
          {chapter.description}
        </span>
        <span
          className={`mt-4 self-start rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white shadow-sm ${part ? "" : "dark:text-slate-950"}`}
          style={part && { backgroundColor: part.ink }}
        >
          ادامه ←
        </span>
      </div>
    </Link>
  );
}

function EndOfTutorialSoFar() {
  return (
    <section aria-label="پایان فصل‌های منتشرشده">
      <h2 className="text-2xl font-bold text-foreground">
        تا اینجای آموزش را کامل خواندید
      </h2>
      <p className="mt-1 text-muted">
        فصل‌های بیشتری در راه است که ایده‌های پشت مدل‌های پیشرفته امروز را
        توضیح می‌دهند.
      </p>
      <NewChaptersSignup />
    </section>
  );
}
