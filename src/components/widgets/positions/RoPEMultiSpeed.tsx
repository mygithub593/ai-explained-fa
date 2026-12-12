"use client";

import { useState, useCallback, useMemo, useRef } from "react";
import { WidgetContainer } from "../shared/WidgetContainer";
import { WidgetTabs } from "../shared/WidgetTabs";
import { SliderControl } from "../shared/SliderControl";
import { useSvgTextScale } from "../shared/useSvgScale";
import { useIsPhone } from "../shared/useMediaQuery";

const NUM_PAIRS = 16;
const WINDOW_SIZE = 100;

const SPEEDS = Array.from({ length: NUM_PAIRS }, (_, i) => {
  const fastest = 30;
  const slowest = 1;
  const ratio = Math.pow(slowest / fastest, 1 / (NUM_PAIRS - 1));
  return fastest * Math.pow(ratio, i);
});

function pairColor(i: number): string {
  const t = i / (NUM_PAIRS - 1);
  const r = Math.round(239 * (1 - t) + 59 * t);
  const g = Math.round(68 * (1 - t) + 130 * t);
  const b = Math.round(68 * (1 - t) + 246 * t);
  return `rgb(${r},${g},${b})`;
}

interface Preset {
  id: string;
  label: string;
  description: string;
  weights: number[];
}

const PRESETS: Preset[] = [
  {
    id: "close",
    label: "تمرکز نزدیک",
    description:
      "همه ۱۶ جفت با وزن برابر. نوسان فرکانس‌های همپوشان یکدیگر را خنثی می‌کنند و یک قله تیز باقی می‌ماند که ظرف ۳ تا ۴ جایگاه به صفر می‌رسد. صفر کردن سریع‌ترین جفت‌ها (زبانه‌های بعدی) این پنجره را بازتر می‌کند.",
    weights: SPEEDS.map(() => 1.0),
  },
  {
    id: "medium",
    label: "تمرکز متوسط",
    description:
      "هشت جفت تندتر صفر شده‌اند. بدون نوسان سریع آن‌ها، قله ترکیبی پهن‌تر می‌شود و توجه تا حدود ۲۰ جایگاه معنادار می‌ماند. همان شکل «تمرکز نزدیک» است، فقط کشیده‌تر شده. مدل صرفاً با انتخاب اینکه از کدام جفت‌های سرعت استفاده کند، برد توجهش را کنترل می‌کند.",
    weights: SPEEDS.map((_, i) => (i >= 8 ? 1.0 : 0.0)),
  },
  {
    id: "wide",
    label: "تمرکز گسترده",
    description:
      "فقط دو جفتِ کندتر فعال هستند. این‌ها آن‌قدر آهسته می‌چرخند که توجه تقریباً به‌طور یکنواخت تا بیش از ۴۰ جایگاه پخش می‌شود. هر سه زبانه را مقایسه کنید: همان ایده است، اما صفر کردن جفت‌های تند بیشتر پنجره را از ۴ به ۱۵ و سپس به بیش از ۴۰ جایگاه باز می‌کند.",
    weights: SPEEDS.map((_, i) => (i >= 14 ? 1.0 : 0.0)),
  },
  {
    id: "fast-medium",
    label: "متوسطِ تیزتر",
    description:
      "تقریباً همان پنجره توجه «تمرکز متوسط»، اما با افتِ تندتر. یک جفت تند و دو جفت متوسط با جفت‌های کند مخلوط شده‌اند و قله اولیه تیزتری ساخته‌اند، بدون آنکه نقطه محو شدن توجه تغییر کند. این دو را مقایسه کنید: یک بازه، اما دو شکل متفاوت.",
    weights: SPEEDS.map((_, i) => {
      if (i === 0) return 0.5;
      if (i === 5 || i === 7) return 0.5;
      if (i >= 8) return 1.0;
      return 0;
    }),
  },
  {
    id: "two-stage",
    label: "افتِ دومرحله‌ای",
    description:
      "ترکیبی از جفت‌های با سرعت متوسط و خیلی کند. جفت‌های متوسط یک افت سریع اولیه در ۱۰ جایگاه نخست می‌سازند و سپس دو جفتِ کندتر، توجه را روی یک سطح ثابت برای بیش از ۳۰ جایگاه بعدی نگه می‌دارند تا در نهایت محو شود. این شکل «تند، سپس هموار، سپس کند» به توکن اجازه می‌دهد در نزدیکی تمرکز بالایی داشته باشد و هم‌زمان آگاهی گسترده‌ای از بافت دورتر حفظ کند؛ مناسب برای واژه‌هایی که هم به دستور زبان محلی نیاز دارند و هم به معنای بلندبرد.",
    weights: SPEEDS.map((_, i) => {
      if (i === 4) return 0.3;
      if (i === 5) return 0.3;
      if (i === 6) return 0.2;
      if (i === 7) return 0.55;
      if (i >= 14) return 1.0;
      return 0;
    }),
  },
];

const TABS = PRESETS.map((p) => ({ id: p.id, label: p.label }));

function rawScore(distance: number, weights: number[]): number {
  return weights.reduce(
    (sum, w, i) =>
      sum + w * w * Math.cos((distance * SPEEDS[i] * Math.PI) / 180),
    0
  );
}

function softmax(scores: number[]): number[] {
  const max = Math.max(...scores);
  const exps = scores.map((s) => Math.exp(s - max));
  const sum = exps.reduce((a, b) => a + b, 0);
  return exps.map((e) => e / sum);
}

export function RoPEMultiSpeed() {
  const [activeTab, setActiveTab] = useState(PRESETS[0].id);
  const [weights, setWeights] = useState<number[]>([...PRESETS[0].weights]);
  const [isCustom, setIsCustom] = useState(false);
  const [hoveredPair, setHoveredPair] = useState<number | null>(null);

  const handleReset = useCallback(() => {
    setActiveTab(PRESETS[0].id);
    setWeights([...PRESETS[0].weights]);
    setIsCustom(false);
  }, []);

  const handleTabChange = useCallback((id: string) => {
    const p = PRESETS.find((pr) => pr.id === id);
    if (!p) return;
    setActiveTab(id);
    setWeights([...p.weights]);
    setIsCustom(false);
  }, []);

  const setWeight = useCallback((index: number, value: number) => {
    setWeights((prev) => {
      const next = [...prev];
      next[index] = value;
      return next;
    });
    setIsCustom(true);
  }, []);

  const curvePoints = useMemo(() => {
    const pts: { d: number; score: number }[] = [];
    for (let d = 0; d <= WINDOW_SIZE; d += 0.5) {
      pts.push({ d, score: rawScore(d, weights) });
    }
    return pts;
  }, [weights]);

  const barScores = useMemo(
    () => Array.from({ length: WINDOW_SIZE + 1 }, (_, d) => rawScore(d, weights)),
    [weights]
  );
  const barWeights = useMemo(() => softmax(barScores), [barScores]);

  const chartWidth = 600;
  const chartRef = useRef<SVGSVGElement>(null);
  const ts = useSvgTextScale(chartRef, chartWidth);
  const isPhone = useIsPhone();
  const tickSize = (isPhone ? 10.5 : 9) * ts;
  const axisTitleSize = (isPhone ? 10.5 : 10) * ts;
  const chartHeight = 260;
  const padBottom = isPhone ? 5 + tickSize + axisTitleSize + 8 : 36;
  const pad = { top: 20, right: 20, bottom: padBottom, left: 44 };
  const plotW = chartWidth - pad.left - pad.right;
  const plotH = chartHeight - pad.top - pad.bottom;

  const yFromValue = useCallback(
    (v: number) => pad.top + plotH - ((v + 1) / 2) * plotH,
    [pad.top, plotH]
  );

  const combinedScale = useMemo(() => {
    let maxAbs = 0;
    for (const p of curvePoints) {
      if (Math.abs(p.score) > maxAbs) maxAbs = Math.abs(p.score);
    }
    return maxAbs > 0.001 ? 1 / maxAbs : 1;
  }, [curvePoints]);

  const curvePath = useMemo(() => {
    return curvePoints
      .map((p, i) => {
        const x = pad.left + (p.d / WINDOW_SIZE) * plotW;
        const y = yFromValue(p.score * combinedScale);
        return `${i === 0 ? "M" : "L"} ${x} ${y}`;
      })
      .join(" ");
  }, [curvePoints, plotW, combinedScale, pad.left, yFromValue]);

  const SUB_CURVE_SCALE = 0.25;
  const pairCurves = useMemo(() => {
    return SPEEDS.map((spd, i) => {
      const w = weights[i];
      const pts: string[] = [];
      for (let d = 0; d <= WINDOW_SIZE; d += 0.5) {
        const score = SUB_CURVE_SCALE * w * w * Math.cos((d * spd * Math.PI) / 180);
        const x = pad.left + (d / WINDOW_SIZE) * plotW;
        const y = yFromValue(score);
        pts.push(`${pts.length === 0 ? "M" : "L"} ${x} ${y}`);
      }
      return pts.join(" ");
    });
  }, [weights, plotW, pad.left, yFromValue]);

  const barChartH = 100;
  const barTotalH = barChartH + 30;
  const maxBarWeight = useMemo(() => Math.max(...barWeights), [barWeights]);

  const activePreset = PRESETS.find((p) => p.id === activeTab);
  const description = isCustom
    ? "پیکربندی دلخواه: لغزنده‌ها را تغییر دهید تا شکل‌های مختلف افتِ توجه را امتحان کنید."
    : activePreset?.description ?? "";

  return (
    <WidgetContainer
      title="ترکیب سرعت‌های چرخش"
      description="جفت‌های چرخش تند و کند را با هم ترکیب کنید تا شکل افتِ توجه با فاصله را بسازید."
      onReset={handleReset}
    >
      <WidgetTabs tabs={TABS} activeTab={activeTab} onTabChange={handleTabChange} />

      <div className="flex flex-col gap-5">
        {/* Pair weight sliders */}
        <div className="order-2 grid grid-cols-2 gap-x-3 sm:order-none sm:gap-x-6 sm:gap-y-1">
          {SPEEDS.map((spd, i) => (
            <div
              key={i}
              className="-mx-1 flex items-center gap-2 rounded px-1 transition-colors"
              style={hoveredPair === i ? { backgroundColor: `${pairColor(i)}15` } : undefined}
              onMouseEnter={() => setHoveredPair(i)}
              onMouseLeave={() => setHoveredPair((h) => (h === i ? null : h))}
              onFocus={() => setHoveredPair(i)}
              onBlur={() => setHoveredPair((h) => (h === i ? null : h))}
              onPointerDown={() => setHoveredPair(i)}
            >
              <span
                className="inline-block h-2 w-2 shrink-0 rounded-full"
                style={{ backgroundColor: pairColor(i) }}
              />
              <div className="flex-1">
                <SliderControl
                  label={
                    <span className="text-[11px]">
                      جفت {i + 1}{" "}
                      <span className="ltr-isolate inline-block text-muted">
                        ({spd.toFixed(1)}°/pos)
                      </span>
                    </span>
                  }
                  value={weights[i]}
                  min={0}
                  max={1}
                  step={0.05}
                  onChange={(v) => setWeight(i, v)}
                  formatValue={(v) => v.toFixed(2)}
                />
              </div>
            </div>
          ))}
        </div>

        {/* Two charts */}
        <div className="order-1 flex flex-col gap-5 sm:order-none lg:flex-row lg:items-start lg:gap-4">
        <div className="min-w-0 flex-1">
          <div className="mb-1 text-xs font-bold text-muted">
            امتیاز خام ضرب نقطه‌ای بر حسب فاصله
          </div>
          <div className="ltr-isolate flex justify-center">
            <svg
              ref={chartRef}
              viewBox={`0 0 ${chartWidth} ${chartHeight}`}
              className="w-full"
              preserveAspectRatio="xMidYMid meet"
            >
              <line
                x1={pad.left}
                y1={yFromValue(0)}
                x2={pad.left + plotW}
                y2={yFromValue(0)}
                stroke="currentColor"
                strokeWidth={0.5}
                opacity={0.2}
                strokeDasharray="4 3"
              />

              {[-1, -0.5, 0, 0.5, 1].map((val) => {
                const y = yFromValue(val);
                return (
                  <line
                    key={val}
                    x1={pad.left}
                    y1={y}
                    x2={pad.left + plotW}
                    y2={y}
                    stroke="currentColor"
                    strokeWidth={0.5}
                    opacity={0.08}
                  />
                );
              })}

              {pairCurves.map((path, i) => {
                const isHovered = hoveredPair === i;
                const w = weights[i];
                const baseOpacity = w >= 0.01 ? 0.22 : 0;
                return (
                  <path
                    key={i}
                    d={path}
                    fill="none"
                    stroke={pairColor(i)}
                    strokeWidth={isHovered ? 1.75 : 1}
                    opacity={isHovered ? 1 : baseOpacity}
                    style={{ transition: "opacity 120ms, stroke-width 120ms" }}
                  />
                );
              })}

              <path d={curvePath} fill="none" stroke="#3b82f6" strokeWidth={4} />

              <line x1={pad.left} y1={pad.top + plotH} x2={pad.left + plotW} y2={pad.top + plotH} stroke="currentColor" strokeWidth={1} opacity={0.15} />
              <text x={pad.left + plotW / 2} y={chartHeight - 4} textAnchor="middle" fontSize={axisTitleSize} fill="currentColor" opacity={0.5}>
                فاصله (تعداد جایگاه)
              </text>
              {Array.from({ length: 6 }, (_, i) => {
                const d = Math.round((WINDOW_SIZE / 5) * i);
                const x = pad.left + (d / WINDOW_SIZE) * plotW;
                return (
                  <text key={d} x={x} y={pad.top + plotH + 5 + tickSize} textAnchor="middle" fontSize={tickSize} fill="currentColor" opacity={0.4}>{d}</text>
                );
              })}
            </svg>
          </div>
        </div>

        {/* Discrete attention bars */}
        <div className="min-w-0 flex-1">
          <div className="mb-1 text-xs font-bold text-muted">
            وزن توجه پس از سافت‌مکس (به ازای هر جایگاه)
          </div>
          <div className="ltr-isolate flex justify-center">
            <svg
              viewBox={`0 0 ${chartWidth} ${barTotalH}`}
              className="w-full"
              preserveAspectRatio="xMidYMid meet"
            >
              {Array.from({ length: WINDOW_SIZE + 1 }, (_, d) => {
                const x = pad.left + (d / WINDOW_SIZE) * plotW;
                const bw = Math.max(plotW / (WINDOW_SIZE + 1) - 0.5, 0.8);
                const h = maxBarWeight > 0 ? (barWeights[d] / maxBarWeight) * barChartH : 0;
                const y = barChartH - h;
                return (
                  <rect key={d} x={x - bw / 2} y={y} width={bw} height={h} rx={Math.min(bw / 2, 1.5)} fill="#3b82f6" opacity={0.7} />
                );
              })}
              <line x1={pad.left} y1={barChartH} x2={pad.left + plotW} y2={barChartH} stroke="currentColor" strokeWidth={1} opacity={0.15} />
              {Array.from({ length: 6 }, (_, i) => {
                const d = Math.round((WINDOW_SIZE / 5) * i);
                const x = pad.left + (d / WINDOW_SIZE) * plotW;
                return (
                  <text key={d} x={x} y={barChartH + 5 + tickSize} textAnchor="middle" fontSize={tickSize} fill="currentColor" opacity={0.4}>{d}</text>
                );
              })}
            </svg>
          </div>
        </div>
        </div>

        {/* Description */}
        <div className="order-3 rounded-lg border border-border bg-surface px-4 py-3 text-sm text-foreground sm:order-none">
          {description}
        </div>
      </div>
    </WidgetContainer>
  );
}
