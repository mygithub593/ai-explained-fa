import Link from "next/link";
import { ChapterHeader } from "@/components/layout/ChapterHeader";
import { ChapterNav } from "@/components/layout/ChapterNav";
import { GlossaryRenderProvider } from "@/components/mdx/G";
import { chapterMetadata } from "@/lib/chapter-metadata";
import { chapters } from "@/lib/curriculum";
import { glossaryEntries } from "@/lib/glossary/index.generated";
import { GlossaryHashOpener } from "./GlossaryHashOpener";

export const metadata = chapterMetadata("glossary");

function chapterTitle(slug: string): string {
  return chapters.find((c) => c.slug === slug)?.title ?? slug;
}

function isReady(slug: string): boolean {
  return chapters.find((c) => c.slug === slug)?.ready === true;
}

export default function GlossaryPage() {
  return (
    <article>
      <GlossaryHashOpener />
      <div className="prose prose-lg max-w-none">
        <ChapterHeader slug="glossary" />
        <p>
          همه واژه‌های فنی که در این آموزش به کار رفته‌اند، همراه با تعریفی کوتاه
          و پیوند به فصل‌هایی که در آن‌ها آمده‌اند. در هر فصل، روی هر واژه‌ای که
          زیرش خط نقطه‌چین دارد کلیک کنید تا بدون خروج از صفحه، مدخل آن را
          ببینید.
        </p>
      </div>

      <div className="mt-8 space-y-2">
        {glossaryEntries.map((entry) => {
          const Body = entry.Body;
          // Only link to chapters that are actually published.
          const readyChapters = entry.chaptersAppearedIn.filter(isReady);
          const introduced = isReady(entry.firstAppearance)
            ? entry.firstAppearance
            : readyChapters[0];
          const others = readyChapters.filter((s) => s !== introduced);
          return (
            <details
              key={entry.slug}
              id={entry.slug}
              className="glossary-card scroll-mt-20"
            >
              <summary className="glossary-card-summary">
                <span className="glossary-card-term">{entry.term}</span>
                <span className="glossary-card-short">{entry.short}</span>
                <span className="glossary-card-chevron" aria-hidden="true" />
              </summary>
              <div className="glossary-card-body prose max-w-none">
                <GlossaryRenderProvider currentSlug={entry.slug}>
                  <Body />
                </GlossaryRenderProvider>
                {introduced && (
                  <p className="glossary-card-refs">
                    <span className="font-medium">نخستین بار در: </span>
                    <Link href={`/${introduced}`}>
                      {chapterTitle(introduced)}
                    </Link>
                    {others.length > 0 && (
                      <>
                        <span className="mx-2">·</span>
                        <span className="font-medium">همچنین در: </span>
                        {others.map((slug, i) => (
                          <span key={slug}>
                            <Link href={`/${slug}`}>{chapterTitle(slug)}</Link>
                            {i < others.length - 1 ? "، " : ""}
                          </span>
                        ))}
                      </>
                    )}
                  </p>
                )}
              </div>
            </details>
          );
        })}
      </div>

      <ChapterNav slug="glossary" />
    </article>
  );
}
