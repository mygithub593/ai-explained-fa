"use client";

import { useState, useCallback, useMemo } from "react";
import { WidgetContainer } from "../shared/WidgetContainer";
import { SliderControl } from "../shared/SliderControl";

interface Pair {
  label: string;
  speed: number;
  color: string;
}

const PAIRS: Pair[] = [
  { label: "جفت تند", speed: 30, color: "#ef4444" },
  { label: "جفت متوسط", speed: 10, color: "#f59e0b" },
  { label: "جفت کند", speed: 2, color: "#3b82f6" },
];

const DISTANCES = [1, 2, 3, 5, 10, 20];

type PairWeights = [number, number, number];

const PRESET_SENSITIVE: PairWeights = [1.0, 0.1, 0.1];
const PRESET_INSENSITIVE: PairWeights = [0.1, 0.1, 1.0];

function computeScores(weights: PairWeights): number[] {
  return DISTANCES.map((d) =>
    PAIRS.reduce(
      (sum, pair, i) =>
        sum + weights[i] * weights[i] * Math.cos((d * pair.speed * Math.PI) / 180),
      0
    )
  );
}

function softmax(scores: number[]): number[] {
  const max = Math.max(...scores);
  const exps = scores.map((s) => Math.exp(s - max));
  const sum = exps.reduce((a, b) => a + b, 0);
  return exps.map((e) => e / sum);
}

function MiniCircleSVG({
  pair,
  distance,
}: {
  pair: Pair;
  distance: number;
}) {
  const size = 120;
  const cx = size / 2;
  const cy = size / 2;
  const r = 44;

  const qx = cx + r;
  const qy = cy;

  const keyAngleRad = (distance * pair.speed * Math.PI) / 180;
  const kx = cx + Math.cos(-keyAngleRad) * r;
  const ky = cy + Math.sin(-keyAngleRad) * r;

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="ltr-isolate">
      <circle
        cx={cx}
        cy={cy}
        r={r}
        fill="none"
        stroke="currentColor"
        strokeWidth={0.5}
        opacity={0.15}
      />
      <line
        x1={cx}
        y1={cy}
        x2={qx}
        y2={qy}
        stroke="#3b82f6"
        strokeWidth={2}
      />
      <circle cx={qx} cy={qy} r={3} fill="#3b82f6" />
      <line
        x1={cx}
        y1={cy}
        x2={kx}
        y2={ky}
        stroke="#10b981"
        strokeWidth={2}
      />
      <circle cx={kx} cy={ky} r={3} fill="#10b981" />
      <circle cx={cx} cy={cy} r={2} fill="currentColor" opacity={0.3} />
      <text
        x={cx}
        y={size - 4}
        textAnchor="middle"
        fontSize={9}
        fill={pair.color}
        fontWeight="bold"
      >
        {distance * pair.speed}°
      </text>
    </svg>
  );
}

export function RoPEDistanceSensitivity() {
  const [pairWeights, setPairWeights] = useState<PairWeights>([...PRESET_SENSITIVE]);
  const [preset, setPreset] = useState<"sensitive" | "insensitive" | "custom">("sensitive");

  const handleReset = useCallback(() => {
    setPairWeights([...PRESET_SENSITIVE]);
    setPreset("sensitive");
  }, []);

  const setWeight = useCallback(
    (index: number, value: number) => {
      setPairWeights((prev) => {
        const next: PairWeights = [prev[0], prev[1], prev[2]];
        next[index] = value;
        return next;
      });
      setPreset("custom");
    },
    []
  );

  const handlePreset = useCallback((p: "sensitive" | "insensitive") => {
    const weights = p === "sensitive" ? PRESET_SENSITIVE : PRESET_INSENSITIVE;
    setPairWeights([...weights]);
    setPreset(p);
  }, []);

  const weights = useMemo(() => {
    return softmax(computeScores(pairWeights));
  }, [pairWeights]);

  const maxWeight = useMemo(() => Math.max(...weights), [weights]);

  const chartWidth = 480;
  const chartHeight = 200;
  const chartPadding = { top: 24, right: 20, bottom: 28, left: 40 };
  const plotWidth = chartWidth - chartPadding.left - chartPadding.right;
  const plotHeight = chartHeight - chartPadding.top - chartPadding.bottom;
  const barWidth = plotWidth / DISTANCES.length - 8;

  const dominantIdx = useMemo(() => {
    let maxIdx = 0;
    for (let i = 1; i < pairWeights.length; i++) {
      if (pairWeights[i] > pairWeights[maxIdx]) maxIdx = i;
    }
    return maxIdx;
  }, [pairWeights]);

  return (
    <WidgetContainer
      title="حساسیت به فاصله برای هر پرس‌وجو"
      description="بردارهای پرس‌وجوی مختلف می‌توانند بسته به اینکه کدام جفت‌بُعدها سیگنال را حمل می‌کنند، منحنی توجه-فاصله متفاوتی داشته باشند."
      onReset={handleReset}
    >
      <div className="flex flex-col gap-4">
        {/* Preset buttons */}
        <div className="flex flex-wrap gap-1.5">
          <button
            onClick={() => handlePreset("sensitive")}
            className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
              preset === "sensitive"
                ? "bg-accent text-white"
                : "border border-border text-muted hover:text-foreground"
            }`}
          >
            حساس به فاصله
          </button>
          <button
            onClick={() => handlePreset("insensitive")}
            className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
              preset === "insensitive"
                ? "bg-accent text-white"
                : "border border-border text-muted hover:text-foreground"
            }`}
          >
            بی‌تفاوت به فاصله
          </button>
        </div>

        {/* Sliders */}
        <div className="flex flex-col gap-3">
          {PAIRS.map((pair, i) => (
            <div key={pair.label} className="flex items-center gap-2">
              <span
                className="inline-block h-2.5 w-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: pair.color }}
              />
              <div className="flex-1">
                <SliderControl
                  label={
                    <span>
                      {pair.label}{" "}
                      <span className="ltr-isolate inline-block text-[11px] text-muted">
                        ({pair.speed}°/pos)
                      </span>
                    </span>
                  }
                  value={pairWeights[i]}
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

        {/* Mini SVG circles */}
        <div className="flex justify-center gap-6">
          {PAIRS.map((pair) => (
            <div key={pair.label} className="flex flex-col items-center gap-1">
              <MiniCircleSVG pair={pair} distance={5} />
              <span className="text-xs text-muted">
                <span style={{ color: pair.color }}>{pair.label}</span>
                {" در فاصله ۵"}
              </span>
            </div>
          ))}
        </div>

        {/* Bar chart */}
        <div className="ltr-isolate flex justify-center">
          <svg
            viewBox={`0 0 ${chartWidth} ${chartHeight}`}
            className="w-full max-w-lg"
            preserveAspectRatio="xMidYMid meet"
          >
            {[0, 0.25, 0.5, 0.75, 1.0].map((frac) => {
              const pctLabel = (frac * maxWeight * 100).toFixed(0);
              const yPos =
                chartPadding.top + plotHeight * (1 - frac);
              return (
                <g key={frac}>
                  <line
                    x1={chartPadding.left}
                    y1={yPos}
                    x2={chartPadding.left + plotWidth}
                    y2={yPos}
                    stroke="currentColor"
                    strokeWidth={0.5}
                    opacity={0.1}
                  />
                  <text
                    x={chartPadding.left - 4}
                    y={yPos}
                    textAnchor="end"
                    dominantBaseline="middle"
                    fontSize={9}
                    fill="currentColor"
                    opacity={0.4}
                  >
                    {pctLabel}%
                  </text>
                </g>
              );
            })}

            <line
              x1={chartPadding.left}
              y1={chartPadding.top + plotHeight}
              x2={chartPadding.left + plotWidth}
              y2={chartPadding.top + plotHeight}
              stroke="currentColor"
              strokeWidth={1}
              opacity={0.15}
            />

            {DISTANCES.map((d, i) => {
              const barX =
                chartPadding.left +
                (i * plotWidth) / DISTANCES.length +
                (plotWidth / DISTANCES.length - barWidth) / 2;
              const barH =
                maxWeight > 0
                  ? (weights[i] / maxWeight) * plotHeight
                  : 0;
              const barY = chartPadding.top + plotHeight - barH;
              const pct = (weights[i] * 100).toFixed(1);

              return (
                <g key={d}>
                  <rect
                    x={barX}
                    y={barY}
                    width={barWidth}
                    height={barH}
                    rx={3}
                    fill="#3b82f6"
                    opacity={0.75}
                  />
                  <text
                    x={barX + barWidth / 2}
                    y={barY - 6}
                    textAnchor="middle"
                    fontSize={10}
                    fontWeight="bold"
                    fill="#3b82f6"
                  >
                    {pct}%
                  </text>
                  <text
                    x={barX + barWidth / 2}
                    y={chartPadding.top + plotHeight + 16}
                    textAnchor="middle"
                    fontSize={10}
                    fill="currentColor"
                    opacity={0.5}
                  >
                    {d}
                  </text>
                </g>
              );
            })}

            <text
              x={chartPadding.left + plotWidth / 2}
              y={chartHeight - 2}
              textAnchor="middle"
              fontSize={10}
              fill="currentColor"
              opacity={0.5}
            >
              فاصله (تعداد جایگاه)
            </text>
          </svg>
        </div>

        {/* Dynamic insight text */}
        <div className="rounded-lg border border-border bg-surface px-4 py-3 text-sm text-foreground">
          {preset === "sensitive" ? (
            <>
              سیگنال در <strong style={{ color: PAIRS[0].color }}>جفت تندچرخ</strong> متمرکز شده است، بنابراین توجه با افزایش فاصله به‌تندی افت می‌کند. این پرس‌وجو به‌شدت توکن‌های نزدیک را ترجیح می‌دهد.
            </>
          ) : preset === "insensitive" ? (
            <>
              سیگنال در <strong style={{ color: PAIRS[2].color }}>جفت کندچرخ</strong> متمرکز شده است، بنابراین توجه با فاصله تغییر چندانی نمی‌کند. این پرس‌وجو به‌طور گسترده به کل بافت نگاه می‌کند.
            </>
          ) : (
            <>
              {pairWeights[dominantIdx] > 0.3 ? (
                <>
                  سیگنال بیش از همه در{" "}
                  <strong style={{ color: PAIRS[dominantIdx].color }}>
                    {PAIRS[dominantIdx].label}
                  </strong>{" "}
                  (<span className="ltr-isolate inline-block font-mono text-xs">{PAIRS[dominantIdx].speed}°/pos</span>) قوی است.{" "}
                  {dominantIdx === 0
                    ? "چرخش تندتر یعنی توجه با افزایش فاصله سریع‌تر افت می‌کند و این پرس‌وجو توکن‌های نزدیک را ترجیح می‌دهد."
                    : dominantIdx === 2
                      ? "چرخش کندتر یعنی اختلاف زاویه به‌آرامی رشد می‌کند و این پرس‌وجو یکنواخت‌تر در کل جایگاه‌ها نگاه می‌کند."
                      : "سرعت چرخش متوسط افت متعادلی می‌سازد و این پرس‌وجو ترجیح ملایمی برای توکن‌های نزدیک دارد."}
                </>
              ) : (
                <>
                  وزن همه جفت‌ها پایین است و سیگنال کلی ضعیف شده، بنابراین توجه تقریباً به‌طور یکنواخت در همه فاصله‌ها پخش می‌شود.
                </>
              )}
            </>
          )}
        </div>
      </div>
    </WidgetContainer>
  );
}
