import { describe, it, expect } from "vitest";
import { chapters, getChapter, getChapterRefLabel } from "./curriculum";
import { chapterMetadata } from "./chapter-metadata";

describe("getChapterRefLabel", () => {
  it("labels a main chapter with its 1-based position", () => {
    // computation is the first main chapter, next-word-prediction the sixth.
    expect(getChapterRefLabel(getChapter("computation")!)).toBe("فصل ۱");
    expect(getChapterRefLabel(getChapter("next-word-prediction")!)).toBe("فصل ۶");
  });

  it("labels the intro chapter by title, since it isn't numbered", () => {
    expect(getChapterRefLabel(getChapter("introduction")!)).toBe("مقدمه");
  });

  it("labels appendix chapters as appendices", () => {
    expect(getChapterRefLabel(getChapter("appendix-pytorch")!)).toBe("ضمیمه ض۱");
    expect(getChapterRefLabel(getChapter("glossary")!)).toBe("ضمیمه ض۲");
  });
});

describe("searchTitle", () => {
  it("is set on every published chapter except the intro, which isn't promoted to search", () => {
    const missing = chapters.filter(
      (c) => c.ready && c.section !== "intro" && !c.searchTitle
    );
    expect(missing.map((c) => c.slug)).toEqual([]);
  });

  it("is what the page title and link previews use", () => {
    const expected = getChapter("transformers")!.searchTitle;
    const meta = chapterMetadata("transformers");
    expect(expected).toBeTruthy();
    expect(meta.title).toBe(expected);
    expect(meta.openGraph?.title).toBe(expected);
  });
});
