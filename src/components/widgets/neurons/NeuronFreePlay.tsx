"use client";

import { useState, useCallback, useMemo, useRef, useEffect, type ReactNode } from "react";
import { WidgetContainer } from "../shared/WidgetContainer";
import { SliderControl } from "../shared/SliderControl";
import { useSliderDiagramLink } from "../shared/useSliderDiagramLink";
import { ValueChip, type NeuronParam } from "./NeuronDiagramParts";
import { useIsPhone } from "../shared/useMediaQuery";
import { useSvgFontSize } from "../shared/useSvgScale";

function sigmoid(x: number): number {
  return 1 / (1 + Math.exp(-x));
}

function cutoff(x: number): number {
  return x > 0 ? 1 : 0;
}

function isApproxSigmoid(v: number): boolean {
  return (v > 0 && v < 0.005) || (v > 0.995 && v < 1);
}

function outputColor(v: number): string {
  if (v <= 0.5) {
    const t = v / 0.5;
    const r = Math.round(239 + (160 - 239) * t);
    const g = Math.round(68 + (160 - 68) * t);
    const b = Math.round(68 + (160 - 68) * t);
    return `rgb(${r},${g},${b})`;
  } else {
    const t = (v - 0.5) / 0.5;
    const r = Math.round(160 + (16 - 160) * t);
    const g = Math.round(160 + (185 - 160) * t);
    const b = Math.round(160 + (129 - 160) * t);
    return `rgb(${r},${g},${b})`;
  }
}

function MiniSlider({
  x,
  y,
  value,
  min,
  max,
  step,
  onChange,
  label,
  interpret,
  showValue = true,
  width = 80,
}: {
  x: number;
  y: number;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
  label: string;
  interpret?: (v: number) => string;
  showValue?: boolean;
  width?: number;
}) {
  return (
    <foreignObject x={x - width / 2} y={y} width={width} height={80} style={{ overflow: "visible" }}>
      <div className="flex flex-col items-center" style={{ overflow: "visible" }}>
        {label && (
          <div dir="rtl" className="whitespace-nowrap text-[11px] font-bold leading-none text-foreground">
            {label}
          </div>
        )}
        {showValue && (
          <div className="font-mono text-[13px] font-bold leading-none text-foreground">
            {value.toFixed(1)}
          </div>
        )}
        <div className="w-full py-px">
          <input
            type="range"
            dir="ltr"
            min={min}
            max={max}
            step={step}
            value={value}
            onChange={(e) => onChange(parseFloat(e.target.value))}
            className="h-1.5 w-full accent-accent"
          />
        </div>
        {interpret && (
          <div dir="rtl" className="whitespace-nowrap text-[10px] font-bold leading-none text-foreground">
            {interpret(value)}
          </div>
        )}
      </div>
    </foreignObject>
  );
}

const WIDE = {
  W: 680, H: 370, IN_X: 55, IN_A_Y: 65, IN_B_Y: 270, SUM_X: 290, SUM_Y: 160,
  ACT_X: 450, ACT_Y: 160, ACT_W: 110, ACT_H: 75, OUT_X: 610, OUT_Y: 160, W_X: 155,
  SINGLE_TOP: 85, SINGLE_H: 170,
};
const COMPACT = {
  W: 420, H: 240, IN_X: 34, IN_A_Y: 44, IN_B_Y: 196, SUM_X: 180, SUM_Y: 120,
  ACT_X: 290, ACT_Y: 120, ACT_W: 90, ACT_H: 64, OUT_X: 384, OUT_Y: 120, W_X: 105,
  SINGLE_TOP: 70, SINGLE_H: 110,
};

const MEANINGS: [number, string][] = [
  [0.05, "قطعاً نه"],
  [0.15, "تقریباً قطعاً نه"],
  [0.35, "احتمالاً نه"],
  [0.45, "شاید نه"],
  [0.55, "مطمئن نیستم"],
  [0.65, "شاید"],
  [0.85, "احتمالاً"],
  [0.95, "تقریباً مطمئنم"],
];

function meaning(v: number): string {
  return MEANINGS.find(([below]) => v < below)?.[1] ?? "قطعاً";
}

export type NeuronFreePlayVariant = "neuron" | "cutoff" | "AND" | "OR" | "NOT";

interface GatePreset {
  name: string;
  w1: number;
  w2: number;
  bias: number;
}

const CUTOFF_PRESETS: GatePreset[] = [
  { name: "AND", w1: 1, w2: 1, bias: -1.5 },
  { name: "OR", w1: 1, w2: 1, bias: -0.5 },
  { name: "NOT A", w1: -1, w2: 0, bias: 0.5 },
];

const NEURON_PRESETS: GatePreset[] = [
  { name: "AND", w1: 10, w2: 10, bias: -15 },
  { name: "OR", w1: 10, w2: 10, bias: -5 },
  { name: "NOT A", w1: -10, w2: 0, bias: 5 },
];

interface VariantSettings {
  title: string;
  description: string;
  formula: ReactNode;
  activation: "sigmoid" | "cutoff";
  threshold: number;
  sumMin: number;
  sumMax: number;
  boxLabel: string;
  fixedWeights: [number, number | null] | null;
  presets: GatePreset[];
  truthTable: boolean;
  footnote?: string;
  initial: { a: number; b: number; w1: number; w2: number; bias: number };
  weightRange: number;
  biasRange: number;
}

const VARIANTS: Record<NeuronFreePlayVariant, VariantSettings> = {
  neuron: {
    title: "اولین نورون شما",
    description: "ورودی‌ها، وزن‌ها و بایاس را تغییر دهید، یا یک گیت انتخاب کنید تا وزن‌ها به‌نرمی به سمت آن حرکت کنند.",
    formula: (
      <>
        output = sigmoid(w<sub>A</sub> &times; A + w<sub>B</sub> &times; B + bias)
      </>
    ),
    activation: "sigmoid",
    threshold: 0,
    sumMin: -10,
    sumMax: 10,
    boxLabel: "فعال‌سازی",
    fixedWeights: null,
    presets: NEURON_PRESETS,
    truthTable: true,
    footnote:
      "گیت XOR (خروجی ۱ فقط وقتی دقیقاً یکی از ورودی‌ها ۱ باشد) در این فهرست نیست: هیچ تنظیمی از یک نورون تکی نمی‌تواند آن را محاسبه کند. به‌زودی دلیل و راه‌حلش را می‌بینید.",
    initial: { a: 0.5, b: 0.5, w1: 5.0, w2: -3.0, bias: 0 },
    weightRange: 15,
    biasRange: 20,
  },
  cutoff: {
    title: "یک ماشین، همه گیت‌ها",
    description: "وزن‌ها و بایاس را طوری تنظیم کنید که همین ماشین به AND، OR یا NOT تبدیل شود.",
    formula: (
      <>
        output = 1 if (w<sub>A</sub> &times; A + w<sub>B</sub> &times; B + bias) &gt; 0 else 0
      </>
    ),
    activation: "cutoff",
    threshold: 0,
    sumMin: -3,
    sumMax: 3,
    boxLabel: "آستانه برش",
    fixedWeights: null,
    presets: CUTOFF_PRESETS,
    truthTable: true,
    initial: { a: 0.5, b: 0.5, w1: 1, w2: 1, bias: 0 },
    weightRange: 3,
    biasRange: 3,
  },
  AND: {
    title: "ساخت AND با جمع زدن",
    description: "ورودی‌ها را جمع بزنید. اگر مجموع بیشتر از ۱٫۵ بود خروجی ۱ است.",
    formula: (
      <>
        output = 1 if (A + B) &gt; 1.5 else 0
      </>
    ),
    activation: "cutoff",
    threshold: 1.5,
    sumMin: 0,
    sumMax: 2,
    boxLabel: "بیشتر از ۱٫۵؟",
    fixedWeights: [1, 1],
    presets: [],
    truthTable: true,
    initial: { a: 0.8, b: 0.5, w1: 1, w2: 1, bias: 0 },
    weightRange: 3,
    biasRange: 3,
  },
  OR: {
    title: "ساخت OR با جمع زدن",
    description: "ورودی‌ها را جمع بزنید. اگر مجموع بیشتر از ۰٫۵ بود خروجی ۱ است.",
    formula: (
      <>
        output = 1 if (A + B) &gt; 0.5 else 0
      </>
    ),
    activation: "cutoff",
    threshold: 0.5,
    sumMin: 0,
    sumMax: 2,
    boxLabel: "بیشتر از ۰٫۵؟",
    fixedWeights: [1, 1],
    presets: [],
    truthTable: true,
    initial: { a: 0.2, b: 0.1, w1: 1, w2: 1, bias: 0 },
    weightRange: 3,
    biasRange: 3,
  },
  NOT: {
    title: "ساخت NOT با جمع زدن",
    description: "ورودی را در ۱− ضرب کنید. اگر مجموع بیشتر از ۰٫۵− بود خروجی ۱ است.",
    formula: (
      <>
        output = 1 if (&minus;1 &times; A) &gt; &minus;0.5 else 0
      </>
    ),
    activation: "cutoff",
    threshold: -0.5,
    sumMin: -1,
    sumMax: 0,
    boxLabel: "بیشتر از ۰٫۵−؟",
    fixedWeights: [-1, null],
    presets: [],
    truthTable: true,
    initial: { a: 0.2, b: 0, w1: -1, w2: 0, bias: 0 },
    weightRange: 3,
    biasRange: 3,
  },
};

const PRESET_ANIMATION_MS = 1000;

const TWO_INPUT_CORNERS = [
  [0, 0],
  [0, 1],
  [1, 0],
  [1, 1],
];
const ONE_INPUT_CORNERS = [
  [0, 0],
  [1, 0],
];

interface PhoneSlider {
  param: NeuronParam;
  label: string;
  value: number;
  min: number;
  max: number;
  set: (v: number) => void;
  format: (v: number) => string;
}

function formatWeight(w: number): string {
  return w < 0 ? `× −${Math.abs(w)}` : `× ${w}`;
}

export function NeuronFreePlay({ variant = "neuron" }: { variant?: NeuronFreePlayVariant }) {
  const settings = VARIANTS[variant];
  const singleInput = settings.fixedWeights !== null && settings.fixedWeights[1] === null;
  const compact = useIsPhone();
  const {
    W, H, IN_X, IN_A_Y: TWO_INPUT_A_Y, IN_B_Y, SUM_X, SUM_Y, ACT_X, ACT_Y, ACT_W, ACT_H, OUT_X, OUT_Y, W_X,
    SINGLE_TOP, SINGLE_H,
  } = compact ? COMPACT : WIDE;
  const IN_A_Y = singleInput ? SUM_Y : TWO_INPUT_A_Y;
  const svgRef = useRef<SVGSVGElement>(null);
  const fontSize = useSvgFontSize(svgRef, W);
  const [inputA, setInputA] = useState(settings.initial.a);
  const [inputB, setInputB] = useState(settings.initial.b);
  const [w1, setW1] = useState(settings.initial.w1);
  const [w2, setW2] = useState(settings.initial.w2);
  const [bias, setBias] = useState(settings.initial.bias);

  const { active, setActive, selectFromDiagram, rowProps } = useSliderDiagramLink<NeuronParam>();

  const animationFrame = useRef(0);
  useEffect(() => () => cancelAnimationFrame(animationFrame.current), []);

  const [animatingTo, setAnimatingTo] = useState<string | null>(null);

  const reset = useCallback(() => {
    cancelAnimationFrame(animationFrame.current);
    setAnimatingTo(null);
    setInputA(settings.initial.a);
    setInputB(settings.initial.b);
    setW1(settings.initial.w1);
    setW2(settings.initial.w2);
    setBias(settings.initial.bias);
    setActive(null);
  }, [settings, setActive]);

  const applyPreset = useCallback(
    (preset: GatePreset) => {
      cancelAnimationFrame(animationFrame.current);
      setAnimatingTo(preset.name);
      const start = { w1, w2, bias };
      const startTime = performance.now();
      const tick = (now: number) => {
        const t = Math.min(1, (now - startTime) / PRESET_ANIMATION_MS);
        const ease = 1 - Math.pow(1 - t, 3);
        setW1(start.w1 + (preset.w1 - start.w1) * ease);
        setW2(start.w2 + (preset.w2 - start.w2) * ease);
        setBias(start.bias + (preset.bias - start.bias) * ease);
        if (t < 1) animationFrame.current = requestAnimationFrame(tick);
        else setAnimatingTo(null);
      };
      animationFrame.current = requestAnimationFrame(tick);
    },
    [w1, w2, bias]
  );

  const activate = useCallback(
    (sum: number) => (settings.activation === "sigmoid" ? sigmoid(sum) : cutoff(sum - settings.threshold)),
    [settings]
  );

  const sumOf = (a: number, b: number) => w1 * a + (singleInput ? 0 : w2 * b) + bias;
  const weightedSum = sumOf(inputA, inputB);
  const output = activate(weightedSum);

  const corners = singleInput ? ONE_INPUT_CORNERS : TWO_INPUT_CORNERS;
  const truthOutputs = corners.map(([a, b]) => activate(sumOf(a, b)));
  const asBit = (v: number) => (v > 0.5 ? 1 : 0);
  const matchingPreset = settings.presets.find((preset) =>
    TWO_INPUT_CORNERS.every(
      ([a, b], i) => asBit(activate(preset.w1 * a + preset.w2 * b + preset.bias)) === asBit(truthOutputs[i])
    )
  );
  const activeGateName = animatingTo ?? matchingPreset?.name ?? null;
  const activeGateIndex = settings.presets.findIndex((p) => p.name === activeGateName);
  const nextPreset = settings.presets[(activeGateIndex + 1) % Math.max(1, settings.presets.length)];
  const prodA = w1 * inputA;
  const prodB = w2 * inputB;

  const aStart = { x: IN_X + 22, y: IN_A_Y };
  const aEnd = { x: SUM_X - 28, y: SUM_Y };
  const bStart = { x: IN_X + 22, y: IN_B_Y };
  const bEnd = { x: SUM_X - 28, y: SUM_Y };

  const waX = W_X;
  const waT = (waX - aStart.x) / (aEnd.x - aStart.x);
  const waY = aStart.y + waT * (aEnd.y - aStart.y);

  const wbX = W_X;
  const wbT = (wbX - bStart.x) / (bEnd.x - bStart.x);
  const wbY = bStart.y + wbT * (bEnd.y - bStart.y);

  const pL = ACT_X - ACT_W / 2 + 8;
  const pR = ACT_X + ACT_W / 2 - 8;
  const pT = ACT_Y - ACT_H / 2 + 8;
  const pB = ACT_Y + ACT_H / 2 - 8;
  const sumToBoxX = (sum: number) => pL + ((sum - settings.sumMin) / (settings.sumMax - settings.sumMin)) * (pR - pL);

  const activationPath = useMemo(() => {
    const pts: string[] = [];
    for (let i = 0; i <= 100; i++) {
      const sum = settings.sumMin + (settings.sumMax - settings.sumMin) * (i / 100);
      pts.push(`${i === 0 ? "M" : "L"}${(pL + (i / 100) * (pR - pL)).toFixed(1)},${(pB - activate(sum) * (pB - pT)).toFixed(1)}`);
    }
    return pts.join(" ");
  }, [settings, activate, pL, pR, pT, pB]);

  const opSx = Math.max(pL, Math.min(pR, sumToBoxX(weightedSum)));
  const opSy = pB - output * (pB - pT);

  const inputLabel = (v: number) => `${v.toFixed(1)} · ${meaning(v)}`;
  const oneDecimal = (v: number) => v.toFixed(1);
  const inputSliders: PhoneSlider[] = [
    { param: "inputA", label: "ورودی A", value: inputA, min: 0, max: 1, set: setInputA, format: inputLabel },
    { param: "inputB", label: "ورودی B", value: inputB, min: 0, max: 1, set: setInputB, format: inputLabel },
  ];
  const knobSliders: PhoneSlider[] = [
    { param: "w1", label: "وزن A", value: w1, min: -settings.weightRange, max: settings.weightRange, set: setW1, format: oneDecimal },
    { param: "w2", label: "وزن B", value: w2, min: -settings.weightRange, max: settings.weightRange, set: setW2, format: oneDecimal },
    { param: "bias", label: "بایاس", value: bias, min: -settings.biasRange, max: settings.biasRange, set: setBias, format: oneDecimal },
  ];
  const phoneSliders = [
    ...(singleInput ? inputSliders.slice(0, 1) : inputSliders),
    ...(settings.fixedWeights ? [] : knobSliders),
  ];

  return (
    <WidgetContainer title={settings.title} description={settings.description} onReset={reset}>
      {settings.presets.length > 0 && (
        <div className="mb-5 flex flex-wrap items-center justify-center gap-2">
          {settings.presets.map((preset) => (
            <button
              key={preset.name}
              onClick={() => applyPreset(preset)}
              className={`cursor-pointer rounded-lg border-2 px-5 py-2.5 text-sm font-bold transition-colors ${
                preset.name === activeGateName
                  ? "border-accent bg-accent text-white shadow-md"
                  : "border-border bg-widget-bg text-foreground hover:border-accent hover:text-accent"
              }`}
            >
              {preset.name}
            </button>
          ))}
        </div>
      )}
      <div className="ltr-isolate mb-2 text-center font-mono text-sm text-foreground">{settings.formula}</div>
      <svg
        ref={svgRef}
        viewBox={singleInput ? `0 ${SINGLE_TOP} ${W} ${SINGLE_H}` : `0 0 ${W} ${H}`}
        className="ltr-isolate w-full"
        aria-label="نمودار تعاملی نورون"
      >
        <defs>
          <marker
            id="nfp-arrow"
            viewBox="0 0 10 10"
            refX="9"
            refY="5"
            markerWidth="5"
            markerHeight="5"
            orient="auto-start-reverse"
          >
            <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--color-muted)" />
          </marker>
        </defs>

        {/* === INPUT A === */}
        <text
          x={IN_X}
          y={IN_A_Y - 26}
          textAnchor="middle"
          direction="rtl"
          className="fill-foreground text-[12px] font-bold pointer-events-none select-none"
        >
          ورودی A
        </text>
        {compact && active === "inputA" && (
          <circle cx={IN_X} cy={IN_A_Y} r={27} fill="#3b82f6" opacity={0.18} />
        )}
        <circle
          cx={IN_X}
          cy={IN_A_Y}
          r={20}
          fill="#f0f4ff"
          stroke="#3b82f6"
          strokeWidth={compact && active === "inputA" ? 3.5 : 2}
        />
        <text
          x={IN_X}
          y={IN_A_Y + 5}
          textAnchor="middle"
          className="fill-accent text-[14px] font-bold font-mono pointer-events-none select-none"
        >
          {inputA.toFixed(1)}
        </text>
        {compact && (
          <>
            <text
              x={IN_X}
              y={IN_A_Y + 34}
              textAnchor="middle"
              fontSize={fontSize(10)}
              direction="rtl"
              className="fill-foreground font-bold pointer-events-none select-none"
            >
              {meaning(inputA)}
            </text>
            <circle
              cx={IN_X}
              cy={IN_A_Y}
              r={28}
              fill="transparent"
              className="cursor-pointer"
              role="button"
              aria-label="تنظیم ورودی A"
              onClick={() => selectFromDiagram("inputA")}
            />
          </>
        )}
        {!compact && (
          <MiniSlider
            x={IN_X}
            y={IN_A_Y + 16}
            value={inputA}
            min={0}
            max={1}
            step={0.1}
            onChange={setInputA}
            label=""
            showValue={false}
            interpret={meaning}
            width={90}
          />
        )}

        {/* === INPUT B === */}
        {!singleInput && (
          <>
            <text
              x={IN_X}
              y={IN_B_Y - 26}
              textAnchor="middle"
              direction="rtl"
              className="fill-foreground text-[12px] font-bold pointer-events-none select-none"
            >
              ورودی B
            </text>
            {compact && active === "inputB" && (
              <circle cx={IN_X} cy={IN_B_Y} r={27} fill="#3b82f6" opacity={0.18} />
            )}
            <circle
              cx={IN_X}
              cy={IN_B_Y}
              r={20}
              fill="#f0f4ff"
              stroke="#3b82f6"
              strokeWidth={compact && active === "inputB" ? 3.5 : 2}
            />
            <text
              x={IN_X}
              y={IN_B_Y + 5}
              textAnchor="middle"
              className="fill-accent text-[14px] font-bold font-mono pointer-events-none select-none"
            >
              {inputB.toFixed(1)}
            </text>
            {compact && (
              <>
                <text
                  x={IN_X}
                  y={IN_B_Y + 34}
                  textAnchor="middle"
                  fontSize={fontSize(10)}
                  direction="rtl"
                  className="fill-foreground font-bold pointer-events-none select-none"
                >
                  {meaning(inputB)}
                </text>
                <circle
                  cx={IN_X}
                  cy={IN_B_Y}
                  r={28}
                  fill="transparent"
                  className="cursor-pointer"
                  role="button"
                  aria-label="تنظیم ورودی B"
                  onClick={() => selectFromDiagram("inputB")}
                />
              </>
            )}
            {!compact && (
              <MiniSlider
                x={IN_X}
                y={IN_B_Y + 16}
                value={inputB}
                min={0}
                max={1}
                step={0.1}
                onChange={setInputB}
                label=""
                showValue={false}
                interpret={meaning}
                width={90}
              />
            )}
          </>
        )}

        {/* === ARROW A → SUM === */}
        <line
          x1={aStart.x}
          y1={aStart.y}
          x2={aEnd.x}
          y2={aEnd.y}
          stroke={compact && active === "w1" ? "#3b82f6" : "#9ca3af"}
          strokeWidth={compact && active === "w1" ? 2.5 : 1.5}
          markerEnd="url(#nfp-arrow)"
        />
        {settings.fixedWeights ? (
          <text
            x={waX}
            y={waY - 8}
            textAnchor="middle"
            className="fill-foreground text-[13px] font-bold font-mono pointer-events-none select-none"
          >
            {formatWeight(settings.fixedWeights[0])}
          </text>
        ) : (
          <>
            <line
              x1={waX}
              y1={waY}
              x2={waX}
              y2={waY + 4}
              stroke="var(--color-muted)"
              strokeWidth="0.8"
              strokeDasharray="2,2"
            />
            {!compact && (
              <MiniSlider
                x={waX}
                y={waY + 4}
                value={w1}
                min={-settings.weightRange}
                max={settings.weightRange}
                step={0.1}
                onChange={setW1}
                label="وزن A"
                width={90}
              />
            )}
            {compact && (
              <ValueChip
                x={waX}
                y={waY}
                text={`×${w1.toFixed(1)}`}
                label="وزن A"
                active={active === "w1"}
                onSelect={() => selectFromDiagram("w1")}
              />
            )}
          </>
        )}
        {!compact && (
          <text
            x={230}
            y={aStart.y + 0.82 * (aEnd.y - aStart.y) - 8}
            textAnchor="middle"
            className="fill-muted text-[9px] font-mono pointer-events-none select-none"
          >
            = {prodA.toFixed(1)}
          </text>
        )}

        {/* === ARROW B → SUM === */}
        {!singleInput && (
          <>
            <line
              x1={bStart.x}
              y1={bStart.y}
              x2={bEnd.x}
              y2={bEnd.y}
              stroke={compact && active === "w2" ? "#3b82f6" : "#9ca3af"}
              strokeWidth={compact && active === "w2" ? 2.5 : 1.5}
              markerEnd="url(#nfp-arrow)"
            />
            {settings.fixedWeights ? (
              <text
                x={wbX}
                y={wbY + 20}
                textAnchor="middle"
                className="fill-foreground text-[13px] font-bold font-mono pointer-events-none select-none"
              >
                {formatWeight(settings.fixedWeights[1] ?? 0)}
              </text>
            ) : (
              <>
                <line
                  x1={wbX}
                  y1={wbY}
                  x2={wbX}
                  y2={wbY + 4}
                  stroke="var(--color-muted)"
                  strokeWidth="0.8"
                  strokeDasharray="2,2"
                />
                {!compact && (
                  <MiniSlider
                    x={wbX}
                    y={wbY + 4}
                    value={w2}
                    min={-settings.weightRange}
                    max={settings.weightRange}
                    step={0.1}
                    onChange={setW2}
                    label="وزن B"
                    width={90}
                  />
                )}
                {compact && (
                  <ValueChip
                    x={wbX}
                    y={wbY}
                    text={`×${w2.toFixed(1)}`}
                    label="وزن B"
                    active={active === "w2"}
                    onSelect={() => selectFromDiagram("w2")}
                  />
                )}
              </>
            )}
            {!compact && (
              <text
                x={230}
                y={bStart.y + 0.82 * (bEnd.y - bStart.y) + 14}
                textAnchor="middle"
                className="fill-muted text-[9px] font-mono pointer-events-none select-none"
              >
                = {prodB.toFixed(1)}
              </text>
            )}
          </>
        )}

        {/* === SUM NODE === */}
        <text
          x={SUM_X}
          y={SUM_Y - 32}
          textAnchor="middle"
          direction="rtl"
          className="fill-foreground text-[12px] font-bold pointer-events-none select-none"
        >
          مجموع
        </text>
        <circle
          cx={SUM_X}
          cy={SUM_Y}
          r={26}
          fill="#fef9ee"
          stroke="#f59e0b"
          strokeWidth="2"
        />
        <text
          x={SUM_X}
          y={SUM_Y + 5}
          textAnchor="middle"
          className="fill-warning text-[14px] font-bold font-mono pointer-events-none select-none"
        >
          {weightedSum.toFixed(1)}
        </text>

        {/* === BIAS === */}
        {!settings.fixedWeights && (
          <>
            <line
              x1={SUM_X}
              y1={SUM_Y + 40}
              x2={SUM_X}
              y2={SUM_Y + 28}
              stroke="var(--color-muted)"
              strokeWidth="1"
              strokeDasharray="3,2"
              markerEnd="url(#nfp-arrow)"
            />
            {!compact && (
              <MiniSlider
                x={SUM_X}
                y={SUM_Y + 40}
                value={bias}
                min={-settings.biasRange}
                max={settings.biasRange}
                step={0.1}
                onChange={setBias}
                label="بایاس"
                width={90}
              />
            )}
            {compact && (
              <>
                <ValueChip
                  x={SUM_X}
                  y={SUM_Y + 52}
                  text={`${bias >= 0 ? "+" : ""}${bias.toFixed(1)}`}
                  label="بایاس"
                  active={active === "bias"}
                  onSelect={() => selectFromDiagram("bias")}
                />
                <text
                  x={SUM_X}
                  y={SUM_Y + 80}
                  textAnchor="middle"
                  direction="rtl"
                  className="fill-muted text-[12px] font-semibold pointer-events-none select-none"
                >
                  بایاس
                </text>
              </>
            )}
          </>
        )}

        {/* === SUM → ACTIVATION === */}
        <line
          x1={SUM_X + 28}
          y1={SUM_Y}
          x2={ACT_X - ACT_W / 2 - 4}
          y2={ACT_Y}
          stroke="var(--color-muted)"
          strokeWidth="1.5"
          markerEnd="url(#nfp-arrow)"
        />

        {/* === ACTIVATION FUNCTION BOX === */}
        <rect
          x={ACT_X - ACT_W / 2}
          y={ACT_Y - ACT_H / 2}
          width={ACT_W}
          height={ACT_H}
          rx={10}
          fill="#f0fdf4"
          stroke="#10b981"
          strokeWidth="2"
        />
        <text
          x={ACT_X}
          y={ACT_Y - ACT_H / 2 - 6}
          textAnchor="middle"
          fontSize={fontSize(10)}
          direction="rtl"
          className="fill-success font-semibold pointer-events-none select-none"
        >
          {settings.boxLabel}
        </text>
        <path d={activationPath} fill="none" stroke="#10b981" strokeWidth="2" />
        {settings.activation === "cutoff" && (
          <text
            x={sumToBoxX(settings.threshold)}
            y={ACT_Y + ACT_H / 2 + 12}
            textAnchor="middle"
            fontSize={fontSize(9)}
            className="fill-muted font-mono pointer-events-none select-none"
          >
            {settings.threshold < 0 ? `−${Math.abs(settings.threshold)}` : settings.threshold}
          </text>
        )}
        <line
          x1={opSx}
          y1={pB}
          x2={opSx}
          y2={opSy}
          stroke="#f59e0b"
          strokeWidth="1"
          strokeDasharray="2,2"
          opacity={0.6}
        />
        <line
          x1={pL}
          y1={opSy}
          x2={opSx}
          y2={opSy}
          stroke="#f59e0b"
          strokeWidth="1"
          strokeDasharray="2,2"
          opacity={0.6}
        />
        <circle
          cx={opSx}
          cy={opSy}
          r={5}
          fill="#f59e0b"
          stroke="white"
          strokeWidth="1.5"
        />

        {/* === ACTIVATION → OUTPUT === */}
        <line
          x1={ACT_X + ACT_W / 2 + 2}
          y1={ACT_Y}
          x2={OUT_X - 26}
          y2={OUT_Y}
          stroke="var(--color-muted)"
          strokeWidth="1.5"
          markerEnd="url(#nfp-arrow)"
        />

        {/* === OUTPUT NODE === */}
        <text
          x={OUT_X}
          y={OUT_Y - 30}
          textAnchor="middle"
          direction="rtl"
          className="fill-foreground text-[12px] font-bold pointer-events-none select-none"
        >
          خروجی
        </text>
        <circle
          cx={OUT_X}
          cy={OUT_Y}
          r={24}
          fill={outputColor(output)}
          stroke={outputColor(output)}
          strokeWidth="2"
        />
        <text
          x={OUT_X}
          y={OUT_Y + 5}
          textAnchor="middle"
          className="fill-white text-[14px] font-bold font-mono pointer-events-none select-none"
        >
          {settings.activation === "sigmoid" ? output.toFixed(2) : output}
        </text>
        <text
          x={OUT_X}
          y={OUT_Y + 40}
          textAnchor="middle"
          fontSize={fontSize(10)}
          direction="rtl"
          className="fill-foreground font-bold pointer-events-none select-none"
        >
          {meaning(output)}
        </text>
        {settings.activation === "sigmoid" && isApproxSigmoid(output) && (
          <text
            x={OUT_X}
            y={compact ? OUT_Y + 54 : OUT_Y + 18}
            textAnchor="middle"
            fontSize={fontSize(8)}
            direction="rtl"
            className={`${compact ? "fill-muted" : "fill-white/70"} pointer-events-none select-none`}
          >
            تقریباً
          </text>
        )}
      </svg>
      {compact && (
        <div className="mt-3 space-y-2 rounded-lg bg-surface p-3">
          {phoneSliders.map((slider) => (
            <div key={slider.param} {...rowProps(slider.param)}>
              <SliderControl
                label={slider.label}
                value={slider.value}
                min={slider.min}
                max={slider.max}
                step={0.1}
                onChange={slider.set}
                formatValue={slider.format}
              />
            </div>
          ))}
        </div>
      )}
      {settings.truthTable && (
        <div className="not-prose mt-2 flex flex-col items-center gap-1">
          <table className="ltr-isolate w-auto font-mono text-xs">
            <thead>
              <tr className="text-muted">
                <th className="px-3 py-1 font-semibold">A</th>
                {!singleInput && <th className="px-3 py-1 font-semibold">B</th>}
                <th className="px-3 py-1 font-sans font-semibold">خروجی</th>
              </tr>
            </thead>
            <tbody>
              {corners.map(([a, b], i) => (
                <tr
                  key={`${a}-${b}`}
                  className={`cursor-pointer text-center ${
                    inputA === a && (singleInput || inputB === b) ? "bg-accent/10 font-bold" : "hover:bg-foreground/5"
                  }`}
                  onClick={() => {
                    setInputA(a);
                    setInputB(b);
                  }}
                >
                  <td className="px-3 py-1.5">{a}</td>
                  {!singleInput && <td className="px-3 py-1.5">{b}</td>}
                  <td className="px-3 py-1.5">
                    {settings.activation === "sigmoid" ? truthOutputs[i].toFixed(2) : truthOutputs[i]}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {settings.presets.length > 0 && (
            <div className="text-xs text-muted">
              {matchingPreset ? (
                <>
                  این تنظیم‌ها گیت <strong className="text-foreground">{matchingPreset.name}</strong> را محاسبه می‌کنند
                  {settings.activation === "sigmoid" ? " (با در نظر گرفتن خروجی‌های بالای ۰٫۵ به عنوان ۱)" : ""}.
                </>
              ) : (
                `این تنظیم‌ها با هیچ‌کدام از گیت‌های ${settings.presets.map((p) => p.name).join("، ")} منطبق نیستند.`
              )}
            </div>
          )}
          {settings.footnote && (
            <div className="mt-1 max-w-md text-center text-xs text-muted">{settings.footnote}</div>
          )}
        </div>
      )}
      {nextPreset && (
        <div className="mt-6 flex justify-center">
          <button
            onClick={() => applyPreset(nextPreset)}
            className="rounded-lg bg-accent px-6 py-3 text-sm font-bold text-white shadow-sm transition-colors hover:bg-accent-dark"
          >
            آزمایش گیت منطقی بعدی ←
          </button>
        </div>
      )}
    </WidgetContainer>
  );
}
