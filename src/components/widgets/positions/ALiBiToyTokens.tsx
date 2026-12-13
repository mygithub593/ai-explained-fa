"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import { WidgetContainer } from "../shared/WidgetContainer";
import { SliderControl } from "../shared/SliderControl";
import { useIsPhone } from "../shared/useMediaQuery";
import { keepInHorizontalView } from "../shared/keepInHorizontalView";

interface Token {
  label: string;
  key: number[];
  query: number[];
  color: string;
}

const DOG: Token = {
  label: "سگ", key: [1], query: [0],
  color: "text-blue-600 dark:text-blue-400",
};
const CAT: Token = {
  label: "گربه", key: [1], query: [0],
  color: "text-amber-600 dark:text-amber-400",
};
const IT: Token = {
  label: "آن", key: [0], query: [10],
  color: "text-purple-600 dark:text-purple-400",
};

const filler = (label: string): Token => ({
  label, key: [0], query: [0],
  color: "text-foreground/40",
});

// «آن» به گربه اشاره دارد (فاصله ۳) و سگ در فاصله ۶ است.
const TOKENS: Token[] = [filler("یک"), DOG, filler("دنبال"), filler("یک"), CAT, filler("دوید"), filler("پشت"), IT];

function dot(a: number[], b: number[]): number {
  let sum = 0;
  for (let i = 0; i < a.length; i++) sum += a[i] * b[i];
  return sum;
}

function softmax(scores: number[]): number[] {
  const max = Math.max(...scores);
  const exps = scores.map((s) => Math.exp(s - max));
  const sum = exps.reduce((a, b) => a + b, 0);
  return exps.map((e) => e / sum);
}

function pct(n: number): string {
  if (n > 0.995) return "100%";
  if (n < 0.005) return "≈0%";
  return `${(n * 100).toFixed(1)}%`;
}

const HIGHLIGHT_HUE = 240;

function weightToStroke(w: number): string {
  const alpha = 0.3 + w * 0.55;
  return `hsla(${HIGHLIGHT_HUE}, 75%, 55%, ${alpha})`;
}

function weightToPill(w: number): string {
  const alpha = 0.3 + w * 0.7;
  return `hsla(${HIGHLIGHT_HUE}, 80%, 50%, ${alpha})`;
}

interface Arrow {
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  weight: number;
}

export function ALiBiToyTokens() {
  const [slope, setSlope] = useState(1);
  const [arrows, setArrows] = useState<Arrow[]>([]);

  const rowRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<Map<number, HTMLElement>>(new Map());
  const scrollRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLDivElement>(null);
  const compact = useIsPhone();

  const tokens = TOKENS;
  const itIdx = tokens.length - 1;
  const selected = itIdx;

  const handleReset = useCallback(() => {
    setSlope(1);
  }, []);

  const dots = tokens.map((t) => dot(tokens[selected].query, t.key));
  const distances = tokens.map((_, i) => itIdx - i);
  const penalties = distances.map((d) => slope * d);
  const penalizedScores = tokens.map((_, i) => dots[i] - penalties[i]);
  const weights = softmax(penalizedScores);

  const nounInfo = tokens
    .map((t, i) => ({ label: t.label, distance: itIdx - i, idx: i }))
    .filter((t) => t.label === "گربه" || t.label === "سگ")
    .sort((a, b) => a.distance - b.distance);
  const closer = nounInfo[0];
  const farther = nounInfo[1];

  let description = "";
  let descriptionTone: "neutral" | "low" | "medium" | "high" = "neutral";
  if (closer && farther) {
    if (slope < 0.05) {
      description = `هیچ جریمه فاصله‌ای وجود ندارد؛ بنابراین «آن» به «${closer.label}» و «${farther.label}» توجه یکسانی می‌کند، هرچند «${closer.label}» به «آن» نزدیک‌تر است.`;
      descriptionTone = "low";
    } else if (slope < 0.25) {
      description = `جریمه فاصله کم است؛ بنابراین «آن» توجه تقریباً مشابهی به «${closer.label}» و «${farther.label}» دارد.`;
      descriptionTone = "low";
    } else if (slope < 0.7) {
      description = `جریمه فاصله متوسط است؛ بنابراین «آن» کمی بیشتر به «${closer.label}» توجه می‌کند چون «${closer.label}» از «${farther.label}» به «آن» نزدیک‌تر است.`;
      descriptionTone = "medium";
    } else {
      description = `جریمه فاصله زیاد است؛ بنابراین «آن» بیشتر به «${closer.label}» توجه می‌کند و «${farther.label}» را نادیده می‌گیرد.`;
      descriptionTone = "high";
    }
  }

  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      const row = rowRef.current;
      if (!row) return;
      const rowRect = row.getBoundingClientRect();
      const fromEl = cardRefs.current.get(selected);
      if (!fromEl) { setArrows([]); return; }

      const fromRect = fromEl.getBoundingClientRect();
      const fromX = fromRect.left + fromRect.width / 2 - rowRect.left;
      const fromY = fromRect.top - rowRect.top;

      const newArrows: Arrow[] = [];
      for (let i = 0; i < tokens.length; i++) {
        if (i === selected) continue;
        const w = weights[i];
        if (w < 0.01) continue;
        const toEl = cardRefs.current.get(i);
        if (!toEl) continue;
        const toRect = toEl.getBoundingClientRect();
        newArrows.push({
          fromX, fromY,
          toX: toRect.left + toRect.width / 2 - rowRect.left,
          toY: toRect.top - rowRect.top,
          weight: w,
        });
      }
      setArrows(newArrows);
    });

    return () => cancelAnimationFrame(raf);
  }, [selected, weights, tokens]);

  const closerIdx = closer?.idx;
  useEffect(() => {
    const scroller = scrollRef.current;
    if (!scroller || closerIdx === undefined) return;
    keepInHorizontalView(scroller, [cardRefs.current.get(itIdx), cardRefs.current.get(closerIdx)], {
      leftInset: labelRef.current?.offsetWidth ?? 0,
      behavior: "auto",
    });
  }, [compact, itIdx, closerIdx]);

  const arcPad = 50;

  return (
    <WidgetContainer
      title="ALiBi: جریمه‌های فاصله"
      description="شیب را جابه‌جا کنید تا ببینید یک جریمه فاصله خطی چطور توجه را به سمت توکن‌های نزدیک‌تر می‌کشاند."
      onReset={handleReset}
    >
      <div className="flex flex-col gap-5">
        {/* Slope slider */}
        <div className="rounded-lg border border-blue-200 dark:border-blue-800/60 bg-blue-50 dark:bg-blue-950/40 px-4 py-3 dark:border-blue-900 dark:bg-blue-950/30">
          <div className="mb-1 text-xs font-bold text-blue-700 dark:text-blue-400">
            شیب جریمه فاصله (<span className="ltr-isolate inline-block font-mono">m</span>)
          </div>
          <SliderControl
            label=""
            value={slope}
            min={0}
            max={1.5}
            step={0.1}
            onChange={setSlope}
            formatValue={(v) => v.toFixed(1)}
          />
          <div className="mt-1 text-xs text-blue-700/80 dark:text-blue-400/80">
            {slope === 0 ? (
              "بدون جریمه، توجه نسبت به جایگاه کور است. هر دو اسم امتیاز یکسانی می‌گیرند."
            ) : (
              <span className="ltr-isolate inline-block font-mono">
                score = q · k − {slope.toFixed(1)} × distance
              </span>
            )}
          </div>
        </div>

        {/* Token row with arrow overlay */}
        <div className="overflow-x-auto" ref={scrollRef}>
          <div className="relative inline-flex min-w-full justify-center" ref={rowRef}>
            {arrows.length > 0 && (
              <svg
                className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
                style={{ zIndex: 10 }}
              >
                <defs>
                  <marker
                    id="alibi-arrowhead"
                    markerWidth="6"
                    markerHeight="5"
                    refX="5"
                    refY="2.5"
                    orient="auto"
                  >
                    <polygon
                      points="0 0, 6 2.5, 0 5"
                      fill={`hsla(${HIGHLIGHT_HUE}, 75%, 55%, 0.7)`}
                    />
                  </marker>
                </defs>
                {arrows.map((a, i) => {
                  const dx = Math.abs(a.toX - a.fromX);
                  const arcHeight = Math.min(arcPad + dx * 0.1, 80);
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
                      markerEnd="url(#alibi-arrowhead)"
                      className="transition-all duration-300"
                    />
                  );
                })}
              </svg>
            )}

            <div
              className="grid items-center gap-x-1 gap-y-1.5"
              style={{
                paddingTop: `${arcPad + 8}px`,
                gridTemplateColumns: compact
                  ? `minmax(82px, max-content) repeat(${tokens.length}, 48px)`
                  : `minmax(115px, max-content) repeat(${tokens.length}, 72px)`,
              }}
            >
              <div ref={labelRef} className="sticky start-0 z-[11] self-stretch bg-[var(--color-widget-bg)]" />
              {tokens.map((tok, i) => {
                const isSelected = i === selected;
                return (
                  <div key={`tok-${i}`} className="flex justify-center">
                    <div
                      ref={(el) => {
                        if (el) cardRefs.current.set(i, el);
                        else cardRefs.current.delete(i);
                      }}
                      className={`rounded-md border px-1.5 py-1 sm:px-2 sm:py-1.5 ${
                        isSelected
                          ? "border-border bg-surface ring-2 ring-accent ring-offset-1"
                          : "border-border bg-surface"
                      }`}
                    >
                      <span className={`text-sm font-bold sm:text-base ${tok.color}`}>
                        {tok.label}
                      </span>
                    </div>
                  </div>
                );
              })}

              {/* Row label: Dot product */}
              <div className="sticky start-0 z-[11] bg-[var(--color-widget-bg)] pe-2 text-end text-xs font-semibold text-foreground/80 sm:text-sm">
                ضرب نقطه‌ای
                <div className="text-[10px] font-normal leading-tight text-muted">
                  پرس‌وجو · کلید
                </div>
              </div>
              {tokens.map((_, i) => (
                <div
                  key={`dot-${i}`}
                  className="ltr-isolate text-center font-mono text-sm font-semibold text-foreground sm:text-base"
                >
                  {dots[i]}
                </div>
              ))}

              {/* Row label: Distance */}
              <div className="sticky start-0 z-[11] bg-[var(--color-widget-bg)] pe-2 text-end text-xs font-semibold text-foreground/80 sm:text-sm">
                فاصله
                <div className="text-[10px] font-normal leading-tight text-muted">
                  جایگاه تا «آن»
                </div>
              </div>
              {tokens.map((_, i) => (
                <div
                  key={`dist-${i}`}
                  className="ltr-isolate text-center font-mono text-sm font-semibold text-foreground sm:text-base"
                >
                  {distances[i]}
                </div>
              ))}

              {/* Row label: Distance penalty */}
              <div className="sticky start-0 z-[11] bg-[var(--color-widget-bg)] pe-2 text-end text-xs font-semibold text-red-600 dark:text-red-400 sm:text-sm">
                جریمه فاصله
                <div className="text-[10px] font-normal leading-tight text-muted">
                  − شیب × فاصله
                </div>
              </div>
              {tokens.map((_, i) => {
                const p = penalties[i];
                if (p < 0.05) {
                  return (
                    <div
                      key={`pen-${i}`}
                      className="ltr-isolate text-center font-mono text-sm text-muted sm:text-base"
                    >
                      0
                    </div>
                  );
                }
                return (
                  <div
                    key={`pen-${i}`}
                    className="ltr-isolate text-center font-mono text-sm font-semibold text-red-500 sm:text-base"
                  >
                    −{p.toFixed(1)}
                  </div>
                );
              })}

              {/* Row label: Score */}
              <div className="sticky start-0 z-[11] bg-[var(--color-widget-bg)] pe-2 text-end text-xs font-semibold text-foreground/80 sm:text-sm">
                امتیاز نهایی
                <div className="text-[10px] font-normal leading-tight text-muted">
                  ضرب − جریمه
                </div>
              </div>
              {tokens.map((_, i) => (
                <div
                  key={`score-${i}`}
                  className="ltr-isolate text-center font-mono text-sm font-bold text-foreground sm:text-base"
                >
                  {penalizedScores[i].toFixed(1)}
                </div>
              ))}

              {/* Row label: Attention */}
              <div className="sticky start-0 z-[11] bg-[var(--color-widget-bg)] pe-2 text-end text-xs font-semibold text-accent sm:text-sm">
                توجه
                <div className="text-[10px] font-normal leading-tight text-muted">
                  پس از سافت‌مکس
                </div>
              </div>
              {tokens.map((_, i) => {
                const isSelected = i === selected;
                const weight = weights[i];
                const isTarget = weight > 0.01 && !isSelected;
                return (
                  <div
                    key={`att-${i}`}
                    className="flex justify-center"
                  >
                    {isTarget ? (
                      <span
                        className="ltr-isolate rounded-full px-2 py-0.5 font-mono text-xs font-bold text-white"
                        style={{ backgroundColor: weightToPill(weight) }}
                      >
                        {pct(weight)}
                      </span>
                    ) : (
                      <span
                        className={`text-xs font-bold ${
                          isSelected ? "text-accent" : "ltr-isolate font-mono text-muted"
                        }`}
                      >
                        {isSelected ? "پرس‌وجو" : pct(weight)}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Plain-language description */}
        {description && (
          <div
            className={`rounded-lg border px-4 py-3 text-sm leading-relaxed ${
              descriptionTone === "low"
                ? "border-border bg-surface text-foreground"
                : descriptionTone === "medium"
                ? "border-amber-300 bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:border-amber-800 dark:bg-amber-950/30 dark:text-amber-100"
                : "border-blue-300 bg-blue-50 dark:bg-blue-950/40 text-blue-900 dark:border-blue-800 dark:bg-blue-950/30 dark:text-blue-100"
            }`}
          >
            {description}
          </div>
        )}
      </div>
    </WidgetContainer>
  );
}
