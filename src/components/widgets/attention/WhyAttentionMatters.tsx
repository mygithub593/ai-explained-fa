"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import { WidgetContainer } from "../shared/WidgetContainer";
import { WidgetTabs } from "../shared/WidgetTabs";
import { keepInHorizontalView } from "../shared/keepInHorizontalView";

/* ------------------------------------------------------------------ */
/*  Modes                                                              */
/*  - basic: just which words matter (arrows + enriched meaning)       */
/*  - qa:    each word asks a plain-Persian question, another answers  */
/*  - qkv:   the question becomes a query/key, the answer a value,     */
/*           matched by a (made-up) dot-product score                  */
/* ------------------------------------------------------------------ */

type Mode = "basic" | "answering" | "qkv";

interface SentenceExample {
  label: string;
  words: string[];
  /** Index of the auto-selected word */
  selectedWord: number;
  /** Maps word index -> relevance weight 0-1 (controls arrow thickness) */
  targets: Record<number, number>;
  /** Explanation shown below */
  explanation: string;
  /** Richer meaning the selected word gets once it gathers info from the target */
  enrichedMeaning: string;
  /** What the highlighted word is looking for (its query), as search keywords. */
  query: string;
  /** What the matched word has (its key), as search keywords. */
  keyQuestion: string;
  /** The answer the matched word hands back (its value). */
  value: string;
  /** A made-up match score between the query and the matched key, 0-1. */
  matchScore: number;
  /** True when the query and key overlap without being identical. */
  inexact?: boolean;
  /**
   * Every word that advertises what it has: word index -> those keywords.
   * Includes the matching target (whose keywords equal keyQuestion) plus a
   * couple of distractor words whose keywords don't match the query.
   */
  answers: Record<number, string>;
}

const SENTENCES: SentenceExample[] = [
  {
    label: "به چه اشاره دارد؟",
    words: ["لیوان", "از", "دستم", "افتاد", "و", "آن", "شکست", "."],
    selectedWord: 5,
    targets: { 0: 0.95 },
    explanation:
      "«آن» به چه چیزی اشاره دارد؟ باید به عقب برگردید و به «لیوان» نگاه کنید؛ همان چیزی که از دست افتاد.",
    enrichedMeaning: "لیوان",
    query: "یک چیز",
    keyQuestion: "یک چیز",
    value: "منظور همان لیوان است.",
    matchScore: 1,
    answers: {
      0: "یک چیز",
      3: "یک عمل",
      6: "یک عمل",
    },
  },
  {
    label: "چه کسی انجامش داد؟",
    words: ["آشپزی", "که", "در", "مسابقه", "برنده", "شد", "رستورانی", "افتتاح کرد", "."],
    selectedWord: 7,
    targets: { 0: 0.95 },
    explanation:
      "چه کسی رستوران را افتتاح کرد؟ آشپز، نه مسابقه. باید از کل بندِ «که در مسابقه برنده شد» بگذرید تا «افتتاح کرد» را به «آشپزی» وصل کنید.",
    enrichedMeaning: "افتتاح‌شده توسط آشپز",
    query: "شخص یا چیزی که می‌تواند مکانی را افتتاح کند",
    keyQuestion: "یک شخص",
    value: "آشپز این کار را کرد.",
    matchScore: 0.9,
    answers: {
      0: "یک شخص",
      3: "یک رویداد",
      6: "یک مکان",
    },
  },
  {
    label: "اینجا کجاست؟",
    words: ["فضانورد", "روی", "مریخ", "به", "آسمان", "خیره", "شد", "."],
    selectedWord: 4,
    targets: { 2: 0.95 },
    explanation:
      "کدام آسمان؟ آسمانِ مریخ. «آسمان» باید به عقب برگردد و به «مریخ» وصل شود تا به «آسمانِ مریخ» تبدیل شود، نه آسمانِ زمین.",
    enrichedMeaning: "آسمانِ مریخ",
    query: "مکانی که آسمان دارد",
    keyQuestion: "یک سیاره",
    value: "صحنه روی مریخ است.",
    matchScore: 0.9,
    answers: {
      2: "یک سیاره",
      0: "یک شخص",
      5: "یک عمل",
    },
  },
  {
    label: "کدام‌یک؟",
    words: ["ورسای", "اروپا", "را", "دگرگون", "کرد", "…", "آن", "پیمان", "منفور", "بود", "."],
    selectedWord: 7,
    targets: { 0: 0.95 },
    explanation:
      "کدام پیمان منفور بود؟ باید از این فاصله عبور کنید و به «ورسای» برگردید تا بفهمید. وقتی مدل از چند لایه ترنسفورمر عبور می‌کند، خودِ «ورسای» ممکن است از قبل این معنا را حمل کند که منظور پیمان است، نه شهر. در فصل ترنسفورمرها می‌بینیم چطور.",
    enrichedMeaning: "پیمان ورسای",
    query: "یک پیمان",
    keyQuestion: "یک پیمان، یا یک مکان",
    value: "پیمان ورسای، یا شهر ورسای.",
    matchScore: 0.9,
    answers: {
      0: "یک پیمان، یا یک مکان",
      1: "یک مکان",
      8: "یک صفت",
    },
  },
  {
    label: "معنایش چیست؟",
    words: ["شیر", "در", "جنگل", "میان", "علف‌های", "وحشی", "پنهان", "شد", "."],
    selectedWord: 0,
    targets: { 2: 0.95 },
    explanation:
      "«شیر» می‌تواند به معنای حیوان جنگل، نوشیدنی، یا شیرِ آب باشد. برای اینکه بفهمید کدام معنا مد نظر است، باید «جنگل» را ببینید.",
    enrichedMeaning: "شیرِ جنگل (حیوان)",
    query: "جنگل یا آشپزخانه",
    keyQuestion: "یک جنگل",
    value: "منظور یک جنگل و زیستگاه حیوانات است.",
    matchScore: 0.6,
    inexact: true,
    answers: {
      2: "یک جنگل",
      4: "گیاهان",
      6: "یک عمل",
    },
  },
];

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

const HIGHLIGHT_HUE = 240;

function weightToStroke(w: number): string {
  const alpha = 0.25 + w * 0.6;
  return `hsla(${HIGHLIGHT_HUE}, 75%, 55%, ${alpha})`;
}

interface Arrow {
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  weight: number;
}

/** Placeholder shown for a query/key/value field a token isn't using here. */
const EMPTY = "–";

/** Height of the arc region above the dot-product grid, in pixels. */
const QKV_ARC_H = 52;

function TokenCard({
  name,
  tone,
  query,
  keyText,
  value,
}: {
  name: string;
  tone: "asker" | "match" | "nomatch";
  query?: string;
  keyText?: string;
  value?: string;
}) {
  const headerColor =
    tone === "asker"
      ? "text-accent"
      : tone === "match"
        ? "text-indigo-700 dark:text-indigo-300"
        : "text-foreground";
  const rows = [
    query !== undefined ? { label: "پرس‌وجو", val: query, color: "text-accent" } : null,
    keyText !== undefined ? { label: "کلید", val: keyText, color: "text-indigo-700 dark:text-indigo-300" } : null,
    value !== undefined ? { label: "مقدار", val: value, color: "text-foreground/70" } : null,
  ].filter((r): r is { label: string; val: string; color: string } => r !== null);
  return (
    <div className="rounded-lg border border-border bg-surface px-3 py-2 text-sm">
      <div className={`mb-1.5 border-b border-border pb-1 text-center text-base font-bold ${headerColor}`}>
        «{name}»
      </div>
      <div className="flex flex-col gap-1.5">
        {rows.map((r) => (
          <div key={r.label} className="flex items-baseline gap-2">
            <span className={`w-14 shrink-0 text-xs font-semibold leading-snug ${r.color}`}>
              {r.label}
            </span>
            <span className="text-base leading-snug text-foreground">{r.val}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function WhyAttentionMatters({ mode = "basic" }: { mode?: Mode } = {}) {
  const [sentenceIdx, setSentenceIdx] = useState(0);
  const [clickedAnswerer, setClickedAnswerer] = useState<number | null>(null);
  const [arrows, setArrows] = useState<Arrow[]>([]);
  const [boxAnchorX, setBoxAnchorX] = useState<number | null>(null);
  const [qkvArrow, setQkvArrow] = useState<{ fromX: number; toX: number } | null>(null);
  const [connectors, setConnectors] = useState<
    { x1: number; y1: number; x2: number; y2: number; kind: "query" | "key" }[]
  >([]);

  const containerRef = useRef<HTMLDivElement>(null);
  const wordRefs = useRef<Map<number, HTMLSpanElement>>(new Map());
  const gridContentRef = useRef<HTMLDivElement>(null);
  const gridScrollRef = useRef<HTMLDivElement>(null);
  const colRefs = useRef<Map<number, HTMLElement>>(new Map());
  const explodeRef = useRef<HTMLDivElement>(null);
  const detailCardRefs = useRef<Map<number, HTMLElement>>(new Map());

  const sentence = SENTENCES[sentenceIdx];
  const selectedWord = sentence.selectedWord;
  const targets = sentence.targets;
  const targetIdx = Number(Object.keys(targets)[0]);
  const selectedWordText = sentence.words[selectedWord];

  const isInteractive = mode === "answering" || mode === "qkv";
  const effectiveAnswerer = isInteractive ? (clickedAnswerer ?? targetIdx) : targetIdx;
  const effectiveAnswererText = sentence.words[effectiveAnswerer];
  const answererMatches = effectiveAnswerer === targetIdx;

  const scoreFor = (i: number) => (i === targetIdx ? sentence.matchScore : (((i * 37 + 11) % 3) + 1) / 10);

  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      const container = containerRef.current;
      if (!container) return;
      const containerRect = container.getBoundingClientRect();
      const fromEl = wordRefs.current.get(selectedWord);
      if (!fromEl) {
        setArrows([]);
        setBoxAnchorX(null);
        return;
      }

      const fromRect = fromEl.getBoundingClientRect();
      const fromX = fromRect.left + fromRect.width / 2 - containerRect.left;
      const fromY = fromRect.top - containerRect.top;

      const arrowTargets: [number, number][] =
        mode === "answering" || mode === "qkv"
          ? [[effectiveAnswerer, 0.95]]
          : Object.entries(targets).map(([k, w]) => [Number(k), w]);

      const newArrows: Arrow[] = [];
      for (const [idx, weight] of arrowTargets) {
        const toEl = wordRefs.current.get(idx);
        if (!toEl) continue;
        const toRect = toEl.getBoundingClientRect();
        newArrows.push({
          fromX,
          fromY,
          toX: toRect.left + toRect.width / 2 - containerRect.left,
          toY: toRect.top - containerRect.top,
          weight,
        });
      }
      setArrows(newArrows);
      setBoxAnchorX(fromX);
    });

    return () => cancelAnimationFrame(raf);
  }, [selectedWord, targets, sentenceIdx, mode, effectiveAnswerer]);

  useEffect(() => {
    if (mode === "basic") return;
    const raf = requestAnimationFrame(() => {
      const content = gridContentRef.current;
      const fromEl = colRefs.current.get(selectedWord);
      const toEl = colRefs.current.get(effectiveAnswerer);
      if (!content || !fromEl || !toEl || selectedWord === effectiveAnswerer) {
        setQkvArrow(null);
        return;
      }
      const c = content.getBoundingClientRect();
      const f = fromEl.getBoundingClientRect();
      const t = toEl.getBoundingClientRect();
      setQkvArrow({
        fromX: f.left + f.width / 2 - c.left,
        toX: t.left + t.width / 2 - c.left,
      });
    });
    return () => cancelAnimationFrame(raf);
  }, [effectiveAnswerer, selectedWord, sentenceIdx, mode]);

  const labelColRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (mode === "basic") return;
    const raf = requestAnimationFrame(() => {
      const scroller = gridScrollRef.current;
      if (!scroller) return;
      keepInHorizontalView(
        scroller,
        [colRefs.current.get(selectedWord), colRefs.current.get(effectiveAnswerer)],
        { leftInset: labelColRef.current?.offsetWidth ?? 0 },
      );
    });
    return () => cancelAnimationFrame(raf);
  }, [effectiveAnswerer, selectedWord, sentenceIdx, mode]);

  const measureConnectors = useCallback(() => {
    const wrap = explodeRef.current;
    if (mode === "basic" || !wrap) {
      setConnectors([]);
      return;
    }
    const w = wrap.getBoundingClientRect();
    const lines: { x1: number; y1: number; x2: number; y2: number; kind: "query" | "key" }[] = [];
    for (const idx of [selectedWord, effectiveAnswerer]) {
      const col = colRefs.current.get(idx);
      const card = detailCardRefs.current.get(idx);
      if (!col || !card) continue;
      const c = col.getBoundingClientRect();
      const cd = card.getBoundingClientRect();
      lines.push({
        x1: c.left + c.width / 2 - w.left,
        y1: c.bottom - w.top,
        x2: cd.left + cd.width / 2 - w.left,
        y2: cd.top - w.top,
        kind: idx === selectedWord ? "query" : "key",
      });
    }
    setConnectors(lines);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, selectedWord, effectiveAnswerer, sentenceIdx]);

  useEffect(() => {
    if (mode === "basic") return;
    let raf = 0;
    const run = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(measureConnectors);
    };
    run();
    const scroller = gridScrollRef.current;
    scroller?.addEventListener("scroll", run, { passive: true });
    window.addEventListener("resize", run);
    return () => {
      cancelAnimationFrame(raf);
      scroller?.removeEventListener("scroll", run);
      window.removeEventListener("resize", run);
    };
  }, [mode, measureConnectors]);

  const handleReset = useCallback(() => {
    setSentenceIdx(0);
    setClickedAnswerer(null);
  }, []);

  const TABS = SENTENCES.map((s, i) => ({ id: String(i), label: s.label }));

  const handleTabChange = useCallback((tabId: string) => {
    setSentenceIdx(Number(tabId));
    setClickedAnswerer(null);
  }, []);

  const arcPad = 60;

  const title =
    mode === "qkv"
      ? "امتیازدهی به تطابق"
      : mode === "answering"
        ? "پرس‌وجو، کلید و مقدار"
        : "کدام توکن‌ها به توکن‌های دیگر نیاز دارند؟";

  const description =
    mode === "qkv"
      ? "کلید هر توکن با ضرب نقطه‌ای در برابر پرس‌وجو امتیاز می‌گیرد. روی هر توکن بزنید تا مقایسه‌اش کنید؛ مقدار توکنِ منطبق‌شده جذب می‌شود."
      : mode === "answering"
        ? "پرس‌وجوی توکن برجسته با کلید یک توکن (به‌طور قوی یا تقریبی) جور درمی‌آید. روی توکن‌های دیگر بزنید تا کلیدشان را مقایسه کنید."
        : "توکن برجسته برای روشن شدن معنایش به توکن‌های مشخص دیگری نیاز دارد. پیکان را دنبال کنید.";

  const showScores = mode === "qkv";
  const tokenGrid = (
    <div ref={gridScrollRef} className="overflow-x-auto rounded-md border border-border">
      <div ref={gridContentRef} className="relative w-max">
        <svg
          className="pointer-events-none absolute left-0 top-0 overflow-visible"
          width="100%"
          height={QKV_ARC_H}
          style={{ zIndex: 10 }}
        >
          <defs>
            <marker id={`arc-arrowhead-${mode}`} markerWidth="6" markerHeight="5" refX="5" refY="2.5" orient="auto">
              <polygon points="0 0, 6 2.5, 0 5" fill={`hsla(${HIGHLIGHT_HUE}, 75%, 55%, 0.85)`} />
            </marker>
          </defs>
          {qkvArrow && (
            <path
              d={`M ${qkvArrow.fromX} ${QKV_ARC_H - 6} Q ${(qkvArrow.fromX + qkvArrow.toX) / 2} 2 ${qkvArrow.toX} ${QKV_ARC_H - 8}`}
              fill="none"
              stroke={`hsla(${HIGHLIGHT_HUE}, 75%, 55%, 0.85)`}
              strokeWidth={2}
              markerEnd={`url(#arc-arrowhead-${mode})`}
              className="transition-all duration-300"
            />
          )}
        </svg>
        <div className="border-b border-border" style={{ height: QKV_ARC_H }} aria-hidden />
        <div className="flex items-stretch">
          <div
            ref={labelColRef}
            className="sticky start-0 z-[2] flex shrink-0 flex-col border-e border-border bg-surface"
          >
            <div
              className={`flex h-9 items-center justify-end px-2 text-xs font-semibold text-muted sm:px-3 ${
                showScores ? "border-b border-border" : ""
              }`}
            >
              توکن
            </div>
            {showScores && (
              <div className="flex h-11 items-center justify-end px-2 text-xs font-semibold text-muted sm:px-3">
                <span className="sm:hidden">امتیاز</span>
                <span className="hidden sm:inline">امتیاز تطابق</span>
              </div>
            )}
          </div>
          {sentence.words.map((word, i) => {
            const isAsker = i === selectedWord;
            const isSel = i === effectiveAnswerer && !isAsker;
            const isTgt = i === targetIdx;
            const canClick = !isAsker && (mode === "qkv" || i in sentence.answers);
            const sc = scoreFor(i);
            return (
              <button
                key={`${sentenceIdx}-${i}`}
                ref={(el) => {
                  if (el) colRefs.current.set(i, el);
                  else colRefs.current.delete(i);
                }}
                onClick={canClick ? () => setClickedAnswerer(i) : undefined}
                aria-pressed={isSel}
                className={`flex min-w-7 flex-col items-stretch border-s border-border transition-colors first-of-type:border-s-0 sm:min-w-0 ${
                  canClick ? "cursor-pointer hover:bg-accent/10" : "cursor-default"
                } ${
                  isAsker
                    ? "relative z-[1] bg-accent/10 ring-2 ring-inset ring-accent"
                    : isSel
                      ? isTgt
                        ? "bg-indigo-50 dark:bg-indigo-950/40"
                        : "bg-accent/5"
                      : ""
                }`}
              >
                <div
                  className={`flex h-9 items-center justify-center whitespace-nowrap px-2 text-base sm:px-3 sm:text-lg ${
                    showScores ? "border-b border-border" : ""
                  } ${
                    isAsker
                      ? "font-bold text-accent"
                      : isTgt
                        ? "font-semibold text-indigo-600 dark:text-indigo-400"
                        : "text-foreground"
                  } ${
                    canClick && !isSel && !showScores
                      ? "underline decoration-dotted decoration-accent/60 decoration-2 underline-offset-4"
                      : ""
                  }`}
                >
                  {word}
                </div>
                {showScores && (
                  <div
                    className={`flex h-11 items-center justify-center px-2 sm:px-3 ${
                      isAsker
                        ? "text-xs font-semibold text-accent"
                        : `ltr-isolate font-mono text-lg font-bold sm:text-2xl ${isTgt ? "text-accent" : "text-muted/60"}`
                    }`}
                  >
                    {isAsker ? "پرس‌وجو" : sc.toFixed(1)}
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );

  return (
    <WidgetContainer title={title} description={description} onReset={handleReset}>
      <div className="flex flex-col gap-5">
        {/* Sentence selector tabs */}
        <WidgetTabs tabs={TABS} activeTab={String(sentenceIdx)} onTabChange={handleTabChange} />

        {mode === "basic" && (
        <div className="relative rounded-lg border border-border bg-surface" ref={containerRef}>
          <>
          {/* SVG overlay for curved arrows */}
          {arrows.length > 0 && (
            <svg
              className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
              style={{ zIndex: 10 }}
            >
              <defs>
                <marker id="arrowhead" markerWidth="6" markerHeight="5" refX="5" refY="2.5" orient="auto">
                  <polygon points="0 0, 6 2.5, 0 5" fill={`hsla(${HIGHLIGHT_HUE}, 75%, 55%, 0.7)`} />
                </marker>
              </defs>
              {arrows.map((a, i) => {
                const dx = Math.abs(a.toX - a.fromX);
                const arcHeight = Math.min(arcPad + dx * 0.15, 100);
                const midX = (a.fromX + a.toX) / 2;
                const midY = Math.min(a.fromY, a.toY) - arcHeight;
                const strokeWidth = 1.5 + a.weight * 1.5;
                return (
                  <path
                    key={i}
                    d={`M ${a.fromX} ${a.fromY} Q ${midX} ${midY} ${a.toX} ${a.toY}`}
                    fill="none"
                    stroke={weightToStroke(a.weight)}
                    strokeWidth={strokeWidth}
                    markerEnd="url(#arrowhead)"
                    className="transition-all duration-300"
                  />
                );
              })}
            </svg>
          )}

          {/* Words */}
          <div className="flex flex-wrap gap-x-1 gap-y-0 px-5 pt-4 text-lg" style={{ paddingTop: `${arcPad + 16}px` }}>
            {sentence.words.map((word, i) => {
              const isSelected = i === selectedWord;
              const isTargetHighlight = i in targets;

              const cls = isSelected
                ? "font-semibold text-accent ring-2 ring-accent ring-offset-1 ring-offset-surface"
                : isTargetHighlight
                  ? "font-semibold text-indigo-600 dark:text-indigo-400"
                  : "";

              return (
                <span
                  key={`${sentenceIdx}-${i}`}
                  ref={(el) => {
                    if (el) wordRefs.current.set(i, el);
                    else wordRefs.current.delete(i);
                  }}
                  className={`inline-block rounded px-1 py-0.5 ${cls}`}
                >
                  {word}
                </span>
              );
            })}
          </div>

          {/* Enriched-meaning box (basic mode only) */}
          {mode === "basic" ? (
            <div className="relative px-5 pb-5 pt-2">
              {boxAnchorX !== null && (
                <div
                  className="pointer-events-none absolute text-sm"
                  style={{ left: `${boxAnchorX}px`, top: 0, transform: "translateX(-50%)", maxWidth: "calc(100% - 24px)" }}
                >
                  <div className="mx-auto mb-1 h-3 w-px bg-indigo-400/60 dark:bg-indigo-400/40" />
                  <div className="whitespace-nowrap rounded-md border border-indigo-400/60 bg-indigo-50 dark:bg-indigo-950/40 px-3 py-1.5 shadow-sm dark:border-indigo-400/40 dark:bg-indigo-950/40">
                    <span className="font-semibold text-indigo-700 dark:text-indigo-300">{selectedWordText}</span>
                    <span className="text-muted">: </span>
                    <span className="text-foreground">{sentence.enrichedMeaning}</span>
                  </div>
                </div>
              )}
              <div className="h-14" aria-hidden />
            </div>
          ) : (
            <div className="pb-3" aria-hidden />
          )}
          </>
        </div>
        )}

        {isInteractive && (
          <div className="flex flex-col gap-4">
            <div className="text-center text-sm font-medium text-accent">
              {mode === "qkv"
                ? `روی هر توکن بزنید تا کلید آن در برابر پرس‌وجوی «${selectedWordText}» امتیاز بگیرد.`
                : `روی هر توکن خط‌دار بزنید تا کلید آن را با پرس‌وجوی «${selectedWordText}» مقایسه کنید.`}
            </div>

            <div ref={explodeRef} className="relative">
              <div className="rounded-lg border border-border bg-surface p-3">{tokenGrid}</div>

              <svg
                className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
                style={{ zIndex: 5 }}
              >
                {connectors.map((ln) => {
                  const midY = (ln.y1 + ln.y2) / 2;
                  return (
                    <path
                      key={ln.kind}
                      d={`M ${ln.x1} ${ln.y1} C ${ln.x1} ${midY}, ${ln.x2} ${midY}, ${ln.x2} ${ln.y2}`}
                      fill="none"
                      stroke={`hsla(${HIGHLIGHT_HUE}, 35%, 55%, 0.7)`}
                      strokeWidth={1.5}
                      strokeDasharray="4 3"
                      className="transition-all duration-300"
                    />
                  );
                })}
              </svg>

              <div className="h-7" aria-hidden />

              <div className="grid gap-3 sm:grid-cols-2">
                {[selectedWord, effectiveAnswerer]
                  .sort((a, b) => a - b)
                  .map((idx) => (
                    <div
                      key={idx}
                      ref={(el) => {
                        if (el) detailCardRefs.current.set(idx, el);
                        else detailCardRefs.current.delete(idx);
                      }}
                    >
                      {idx === selectedWord ? (
                        <TokenCard name={selectedWordText} tone="asker" query={sentence.query} />
                      ) : (
                        <TokenCard
                          name={effectiveAnswererText}
                          tone={answererMatches ? "match" : "nomatch"}
                          keyText={sentence.answers[effectiveAnswerer] ?? EMPTY}
                          value={answererMatches ? sentence.value : undefined}
                        />
                      )}
                    </div>
                  ))}
              </div>
            </div>

            {mode === "qkv" ? (
              <>
                <div className="rounded-lg border border-border bg-foreground/[0.02] px-3 py-2.5 text-center text-sm leading-relaxed">
                  <span className="font-semibold text-accent">پرس‌وجو</span> («{sentence.query}»){" "}
                  <span className="text-lg font-bold text-muted">·</span>{" "}
                  <span className="font-semibold text-indigo-700 dark:text-indigo-300">کلید</span> («
                  {sentence.answers[effectiveAnswerer] ?? EMPTY}»){" = "}
                  <span className="ltr-isolate font-mono text-lg font-bold text-accent">{scoreFor(effectiveAnswerer).toFixed(1)}</span>
                </div>
                <div className="text-center text-sm text-muted">
                  {answererMatches
                    ? `«${effectiveAnswererText}» بهترین تطابق است، پس مقدار آن جذب می‌شود.`
                    : `خیلی پایین‌تر از «${sentence.words[targetIdx]}» با امتیاز ${scoreFor(targetIdx).toFixed(1)} است، پس تقریباً نادیده گرفته می‌شود.`}
                </div>
              </>
            ) : (
              <div className="flex flex-wrap items-center gap-2 rounded-lg border border-border bg-foreground/[0.02] px-3 py-2 text-sm">
                <span
                  className={`rounded-full px-2 py-0.5 text-xs font-bold ${
                    !answererMatches
                      ? "bg-foreground/10 text-muted"
                      : sentence.inexact
                        ? "bg-amber-500/15 text-amber-700 dark:text-amber-400"
                        : "bg-success/15 text-success"
                  }`}
                >
                  {!answererMatches ? "بدون تطابق" : sentence.inexact ? "تطابق تقریبی" : "تطابق قوی"}
                </span>
                <span className="text-muted">
                  {!answererMatches
                    ? `«${effectiveAnswererText}» چیز دیگری عرضه می‌کند، پس «${selectedWordText}» جای دیگری می‌گردد.`
                    : sentence.inexact
                      ? "پرس‌وجو و کلید یکسان نیستند، اما به‌روشنی با هم همپوشانی دارند."
                      : "پرس‌وجو و کلید به‌خوبی با هم جور درمی‌آیند."}
                </span>
              </div>
            )}
          </div>
        )}

        {/* Explanation */}
        <div className="rounded-lg border border-accent/30 bg-accent/5 px-4 py-3 text-sm text-foreground">
          {sentence.explanation}
        </div>
      </div>
    </WidgetContainer>
  );
}
