"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { WidgetContainer } from "../shared/WidgetContainer";
import { WidgetTabs } from "../shared/WidgetTabs";
import { keepInHorizontalView } from "../shared/keepInHorizontalView";
import { softmax } from "./toyMath";

export interface Example {
  id: string;
  label: string;
  words: string[];
  asker: number;
  query: string;
  scores: number[];
  /** Token index -> the key that token advertises (why it does or doesn't match). */
  keys: Record<number, string>;
  /** Token index -> the value that token hands over. */
  values: Record<number, string>;
  result: string;
}

const DEFAULT_DESCRIPTION =
  "کلید هر توکن در برابر پرس‌وجو امتیاز می‌گیرد. سافت‌مکس این امتیازها را به درصدهای توجه تبدیل می‌کند و هر توکن مقدارش را متناسب با همان سهم تحویل می‌دهد.";

const VALUE_EXAMPLES: Example[] = [
  {
    id: "winner",
    label: "یک مقدار مشخص",
    words: ["لیوان", "از", "دستم", "افتاد", "و", "آن", "شکست", "."],
    asker: 5,
    query: "چیزی که به آن اشاره شده است",
    scores: [8, 1, 2, 2, 1, 0, 2, 1],
    keys: { 0: "یک جسم فیزیکی" },
    values: { 0: "لیوان" },
    result: "لیوان",
  },
  {
    id: "split",
    label: "تقسیم برابر",
    words: ["گربه", "و", "سگ", "خوابیده", "بودند", "که", "آن", "بیدار", "شد", "."],
    asker: 6,
    query: "چیزی که به آن اشاره شده است",
    scores: [6, 1, 6, 2, 1, 1, 0, 2, 1, 1],
    keys: { 0: "یک حیوان", 2: "یک حیوان" },
    values: { 0: "گربه", 2: "سگ" },
    result: "یا گربه یا سگ",
  },
  {
    id: "lean",
    label: "ترکیب متمایل",
    words: ["گربه", "به", "سگ", "خیره", "شد", "،", "و", "سپس", "ناگهان", "پرید", "."],
    asker: 9,
    query: "حیوانی که احتمالاً مثل گربه به پریدن معروف است",
    scores: [5, 1, 4, 2, 1, 1, 1, 1, 2, 0, 1],
    keys: { 0: "یک گربه", 2: "یک سگ" },
    values: { 0: "گربه", 2: "سگ" },
    result: "احتمالاً گربه، شاید سگ",
  },
];

function pct(n: number): string {
  if (n > 0.995) return "100%";
  if (n < 0.005) return "≈0%";
  return `${(n * 100).toFixed(0)}%`;
}

/** Height of the arc region above the grid, in pixels. */
const ARC_H = 48;
const ARC_HUE = 240;

export function AttentionValues({
  examples = VALUE_EXAMPLES,
  title = "گردآوری مقدار",
  description = DEFAULT_DESCRIPTION,
}: {
  examples?: Example[];
  title?: string;
  description?: string;
} = {}) {
  const [exampleIdx, setExampleIdx] = useState(0);
  const example = examples[exampleIdx];

  const handleReset = useCallback(() => setExampleIdx(0), []);
  const handleTab = useCallback(
    (id: string) => {
      setExampleIdx(examples.findIndex((e) => e.id === id));
    },
    [examples]
  );

  const others = example.words.map((_, i) => i).filter((i) => i !== example.asker);
  const weights = softmax(others.map((i) => example.scores[i]));
  const weightByIndex = new Map<number, number>();
  others.forEach((i, k) => weightByIndex.set(i, weights[k]));

  const contributors = example.words
    .map((_, i) => i)
    .filter((i) => example.values[i] !== undefined && (weightByIndex.get(i) ?? 0) > 0.03)
    .sort((a, b) => (weightByIndex.get(b) ?? 0) - (weightByIndex.get(a) ?? 0));

  const tabs = examples.map((e) => ({ id: e.id, label: e.label }));

  const scrollRef = useRef<HTMLDivElement>(null);
  const gridContentRef = useRef<HTMLDivElement>(null);
  const colRefs = useRef<Map<number, HTMLElement>>(new Map());
  const [arcs, setArcs] = useState<{ fromX: number; toX: number; weight: number }[]>([]);

  useEffect(() => {
    let raf = 0;
    const run = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const content = gridContentRef.current;
        const askerEl = colRefs.current.get(example.asker);
        if (!content || !askerEl) {
          setArcs([]);
          return;
        }
        const c = content.getBoundingClientRect();
        const a = askerEl.getBoundingClientRect();
        const fromX = a.left + a.width / 2 - c.left;
        const next: { fromX: number; toX: number; weight: number }[] = [];
        for (const i of contributors) {
          const el = colRefs.current.get(i);
          if (!el) continue;
          const r = el.getBoundingClientRect();
          next.push({ fromX, toX: r.left + r.width / 2 - c.left, weight: weightByIndex.get(i) ?? 0 });
        }
        setArcs(next);
      });
    };
    run();
    const scroller = scrollRef.current;
    scroller?.addEventListener("scroll", run, { passive: true });
    window.addEventListener("resize", run);
    return () => {
      cancelAnimationFrame(raf);
      scroller?.removeEventListener("scroll", run);
      window.removeEventListener("resize", run);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [exampleIdx]);

  const labelColRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      const scroller = scrollRef.current;
      if (!scroller) return;
      keepInHorizontalView(
        scroller,
        [colRefs.current.get(example.asker), colRefs.current.get(contributors[0])],
        { leftInset: labelColRef.current?.offsetWidth ?? 0 },
      );
    });
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [exampleIdx]);

  return (
    <WidgetContainer title={title} description={description} onReset={handleReset}>
      <div className="flex flex-col gap-5">
        <WidgetTabs tabs={tabs} activeTab={example.id} onTabChange={handleTab} />

        <div className="rounded-lg border border-accent/40 bg-accent/5 px-3 py-2 text-sm">
          <div className="flex items-baseline gap-2">
            <span className="w-14 shrink-0 text-xs font-semibold text-accent">پرس‌وجو</span>
            <span className="text-base font-medium text-foreground">{example.query}</span>
          </div>
          <div className="mt-1 ps-16 text-xs text-muted">
            چیزی که «{example.words[example.asker]}» در توکن‌های دیگر به دنبالش می‌گردد
          </div>
        </div>

        {/* token / match score / softmax grid */}
        <div ref={scrollRef} className="overflow-x-auto rounded-md border border-border">
          <div ref={gridContentRef} className="relative w-max">
            <svg
              className="pointer-events-none absolute left-0 top-0 overflow-visible"
              width="100%"
              height={ARC_H}
              style={{ zIndex: 10 }}
            >
              <defs>
                <marker id="val-arrowhead" markerWidth="6" markerHeight="5" refX="5" refY="2.5" orient="auto">
                  <polygon points="0 0, 6 2.5, 0 5" fill={`hsla(${ARC_HUE}, 75%, 55%, 0.85)`} />
                </marker>
              </defs>
              {arcs.map((arc, k) => (
                <path
                  key={k}
                  d={`M ${arc.fromX} ${ARC_H - 6} Q ${(arc.fromX + arc.toX) / 2} 2 ${arc.toX} ${ARC_H - 8}`}
                  fill="none"
                  stroke={`hsla(${ARC_HUE}, 75%, 55%, ${0.4 + arc.weight * 0.5})`}
                  strokeWidth={1.5 + arc.weight * 1.5}
                  markerEnd="url(#val-arrowhead)"
                  className="transition-all duration-300"
                />
              ))}
            </svg>
            <div className="border-b border-border" style={{ height: ARC_H }} aria-hidden />
            <div className="flex w-max items-stretch">
            <div ref={labelColRef} className="sticky start-0 z-[2] flex shrink-0 flex-col border-e border-border bg-surface">
              <div className="flex h-9 items-center justify-end border-b border-border px-2 text-xs font-semibold text-muted sm:px-3">
                توکن
              </div>
              <div className="flex h-10 items-center justify-end border-b border-border px-2 text-xs font-semibold text-muted sm:px-3">
                <span className="sm:hidden">امتیاز</span>
                <span className="hidden sm:inline">امتیاز تطابق</span>
              </div>
              <div className="flex h-10 items-center justify-end px-2 text-xs font-semibold text-accent sm:px-3">
                سافت‌مکس
              </div>
            </div>
            {example.words.map((word, i) => {
              const isAsker = i === example.asker;
              const w = weightByIndex.get(i) ?? 0;
              const hasValue = example.values[i] !== undefined;
              const strong = w > 0.05;
              return (
                <div
                  key={i}
                  ref={(el) => {
                    if (el) colRefs.current.set(i, el);
                    else colRefs.current.delete(i);
                  }}
                  className={`flex flex-col items-stretch border-s border-border first-of-type:border-s-0 ${
                    hasValue ? "bg-indigo-50/60 dark:bg-indigo-950/30" : ""
                  }`}
                >
                  <div
                    className={`flex h-9 items-center justify-center whitespace-nowrap border-b border-border px-2 text-base sm:px-3 sm:text-lg ${
                      isAsker ? "font-bold text-accent" : hasValue ? "font-semibold text-indigo-600 dark:text-indigo-400" : "text-foreground"
                    }`}
                  >
                    {word}
                  </div>
                  <div className="ltr-isolate flex h-10 items-center justify-center border-b border-border px-2 font-mono text-base font-bold text-muted/70 sm:px-3 sm:text-lg">
                    {isAsker ? "–" : example.scores[i]}
                  </div>
                  <div
                    className={`ltr-isolate flex h-10 items-center justify-center px-2 font-mono text-base font-bold sm:px-3 sm:text-lg ${
                      isAsker ? "text-muted/40" : strong ? "text-accent" : "text-muted/50"
                    }`}
                  >
                    {isAsker ? "–" : pct(w)}
                  </div>
                </div>
              );
            })}
            </div>
          </div>
        </div>

        {/* Contributing values */}
        <div className="flex flex-col gap-2">
          <div className="text-xs font-semibold text-muted">نحوه تطابق هر مقدار</div>
          <div className="flex flex-wrap gap-2">
            {contributors.map((i) => (
              <div key={i} className="min-w-[13rem] flex-1 rounded-lg border border-indigo-400/50 bg-indigo-50 dark:bg-indigo-950/40 px-3 py-2 text-sm dark:bg-indigo-950/40">
                <div className="flex items-baseline justify-between gap-2 border-b border-indigo-400/30 pb-1">
                  <span className="font-bold text-indigo-700 dark:text-indigo-300">«{example.words[i]}»</span>
                  <span className="ltr-isolate font-mono text-sm font-bold text-accent">{pct(weightByIndex.get(i) ?? 0)}</span>
                </div>
                <div className="mt-1 flex items-baseline gap-2 text-foreground">
                  <span className="w-10 shrink-0 text-xs font-semibold text-indigo-700 dark:text-indigo-300">کلید</span>
                  <span className="leading-snug">{example.keys[i]}</span>
                </div>
                <div className="mt-1 flex items-baseline gap-2 text-foreground">
                  <span className="w-10 shrink-0 text-xs font-semibold text-muted">مقدار</span>
                  <span className="leading-snug">{example.values[i]}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Combined value */}
        <div className="rounded-lg border-2 border-accent bg-accent/10 px-4 py-3 text-center">
          <div className="mb-1 text-xs font-semibold text-muted">
            آنچه «{example.words[example.asker]}» گردآوری کرد
          </div>
          <div className="text-lg font-medium text-foreground">{example.result}</div>
        </div>
      </div>
    </WidgetContainer>
  );
}
