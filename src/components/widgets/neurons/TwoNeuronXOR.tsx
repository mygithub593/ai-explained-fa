"use client";

import { useState, useCallback, useMemo, useRef, useEffect } from "react";
import { WidgetContainer } from "../shared/WidgetContainer";
import { useSvgFontSize } from "../shared/useSvgScale";
import { useIsPhone } from "../shared/useMediaQuery";

function sigmoid(x: number): number {
  return 1 / (1 + Math.exp(-x));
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

const XOR_SOLUTION = {
  h1: { w1: 10, w2: 10, bias: -5 },
  h2: { w1: -10, w2: -10, bias: 15 },
  out: { w1: 10, w2: 10, bias: -15 },
};

const INPUT_COMBOS: [number, number][] = [
  [0, 0],
  [0, 1],
  [1, 0],
  [1, 1],
];

const XOR_TARGETS = [0, 1, 1, 0];

type NeuronId = "h1" | "h2" | "out";

interface NeuronWeights {
  w1: number;
  w2: number;
  bias: number;
}

const SVG_W = 500;
const SVG_H = 280;
const IN_X = 60;
const IN1_Y = 80;
const IN2_Y = 200;
const HID_X = 230;
const H1_Y = 80;
const H2_Y = 200;
const OUT_X = 400;
const OUT_Y = 140;
const NODE_R = 22;

function ApproxLabel({
  x, y, below, nodeR, fontSize,
}: { x: number; y: number; below: boolean; nodeR: number; fontSize: number }) {
  return (
    <text
      x={x}
      y={below ? y + nodeR + 14 : y + 17}
      textAnchor="middle"
      fontSize={fontSize}
      direction="rtl"
      className={`${below ? "fill-muted" : "fill-white/70"} pointer-events-none select-none`}
    >
      تقریباً
    </text>
  );
}

export function TwoNeuronXOR() {
  const svgRef = useRef<SVGSVGElement>(null);
  const fontSize = useSvgFontSize(svgRef, SVG_W);
  const compact = useIsPhone();
  const nodeTextSize = (designPx: number) => (compact ? fontSize(designPx) : designPx);
  const nodeR = compact ? 30 : NODE_R;
  const labelDy = compact ? -11 : -8;
  const valueDy = compact ? 10 : 7;
  const [inputA, setInputA] = useState(0);
  const [inputB, setInputB] = useState(0);
  const [selected, setSelected] = useState<NeuronId>("h1");
  const [neurons, setNeurons] = useState<Record<NeuronId, NeuronWeights>>({
    h1: { w1: 0, w2: 0, bias: 0 },
    h2: { w1: 0, w2: 0, bias: 0 },
    out: { w1: 0, w2: 0, bias: 0 },
  });
  const [isOptimizing, setIsOptimizing] = useState(false);
  const animRef = useRef<number>(0);

  useEffect(() => {
    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, []);

  const reset = useCallback(() => {
    setInputA(0);
    setInputB(0);
    setSelected("h1");
    setNeurons({
      h1: { w1: 0, w2: 0, bias: 0 },
      h2: { w1: 0, w2: 0, bias: 0 },
      out: { w1: 0, w2: 0, bias: 0 },
    });
    setIsOptimizing(false);
    if (animRef.current) cancelAnimationFrame(animRef.current);
  }, []);

  const compute = useCallback(
    (a: number, b: number) => {
      const h1Out = sigmoid(neurons.h1.w1 * a + neurons.h1.w2 * b + neurons.h1.bias);
      const h2Out = sigmoid(neurons.h2.w1 * a + neurons.h2.w2 * b + neurons.h2.bias);
      const finalOut = sigmoid(neurons.out.w1 * h1Out + neurons.out.w2 * h2Out + neurons.out.bias);
      return { h1Out, h2Out, finalOut };
    },
    [neurons]
  );

  const { h1Out, h2Out, finalOut } = compute(inputA, inputB);

  const truthTable = useMemo(
    () =>
      INPUT_COMBOS.map(([a, b], i) => {
        const { h1Out: h1, h2Out: h2, finalOut: out } = compute(a, b);
        return { a, b, h1, h2, out, target: XOR_TARGETS[i] };
      }),
    [compute]
  );

  const allCorrect = truthTable.every(
    (row) => (row.target === 1 ? row.out > 0.8 : row.out < 0.2)
  );

  const updateNeuron = useCallback(
    (id: NeuronId, field: keyof NeuronWeights, value: number) => {
      setNeurons((prev) => ({
        ...prev,
        [id]: { ...prev[id], [field]: value },
      }));
    },
    []
  );

  const startOptimize = useCallback(() => {
    if (isOptimizing) {
      setIsOptimizing(false);
      if (animRef.current) cancelAnimationFrame(animRef.current);
      return;
    }
    setIsOptimizing(true);
    const startNeurons = { ...neurons };
    const duration = 90;
    let step = 0;

    const animate = () => {
      step++;
      const t = Math.min(1, step / duration);
      const ease = 1 - Math.pow(1 - t, 3);
      const lerp = (from: number, to: number) => from + (to - from) * ease;

      setNeurons({
        h1: {
          w1: lerp(startNeurons.h1.w1, XOR_SOLUTION.h1.w1),
          w2: lerp(startNeurons.h1.w2, XOR_SOLUTION.h1.w2),
          bias: lerp(startNeurons.h1.bias, XOR_SOLUTION.h1.bias),
        },
        h2: {
          w1: lerp(startNeurons.h2.w1, XOR_SOLUTION.h2.w1),
          w2: lerp(startNeurons.h2.w2, XOR_SOLUTION.h2.w2),
          bias: lerp(startNeurons.h2.bias, XOR_SOLUTION.h2.bias),
        },
        out: {
          w1: lerp(startNeurons.out.w1, XOR_SOLUTION.out.w1),
          w2: lerp(startNeurons.out.w2, XOR_SOLUTION.out.w2),
          bias: lerp(startNeurons.out.bias, XOR_SOLUTION.out.bias),
        },
      });

      if (t >= 1) {
        setIsOptimizing(false);
        return;
      }
      animRef.current = requestAnimationFrame(animate);
    };
    animRef.current = requestAnimationFrame(animate);
  }, [isOptimizing, neurons]);

  const sel = neurons[selected];
  const neuronLabels: Record<NeuronId, string> = {
    h1: "نورون پنهان ۱ (H1)",
    h2: "نورون پنهان ۲ (H2)",
    out: "نورون خروجی (Out)",
  };

  const inputLabelsForSelected: Record<NeuronId, [string, string]> = {
    h1: ["ورودی A", "ورودی B"],
    h2: ["ورودی A", "ورودی B"],
    out: ["از H1", "از H2"],
  };

  return (
    <WidgetContainer
      title="سه نورون مسئله XOR را حل می‌کنند"
      description="روی هر نورون کلیک کنید تا وزن‌هایش را تنظیم کنید. روی ورودی‌ها کلیک کنید تا تغییر کنند."
      onReset={reset}
    >
      <div className="flex flex-col gap-4 lg:flex-row">
        {/* Network diagram */}
        <div className="flex-1">
          <svg ref={svgRef} viewBox={`0 0 ${SVG_W} ${SVG_H}`} className="ltr-isolate w-full">
            <defs>
              <marker
                id="xor-arrow"
                viewBox="0 0 10 10"
                refX="9"
                refY="5"
                markerWidth="4"
                markerHeight="4"
                orient="auto-start-reverse"
              >
                <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--color-muted)" />
              </marker>
            </defs>

            {[
              { from: { x: IN_X, y: IN1_Y }, to: { x: HID_X, y: H1_Y }, bold: selected === "h1" },
              { from: { x: IN_X, y: IN2_Y }, to: { x: HID_X, y: H1_Y }, bold: selected === "h1" },
              { from: { x: IN_X, y: IN1_Y }, to: { x: HID_X, y: H2_Y }, bold: selected === "h2" },
              { from: { x: IN_X, y: IN2_Y }, to: { x: HID_X, y: H2_Y }, bold: selected === "h2" },
            ].map((c, i) => (
              <line
                key={`ih-${i}`}
                x1={c.from.x + nodeR}
                y1={c.from.y}
                x2={c.to.x - nodeR}
                y2={c.to.y}
                stroke={c.bold ? "#3b82f6" : "#d1d5db"}
                strokeWidth={c.bold ? 2.5 : 1}
                markerEnd="url(#xor-arrow)"
              />
            ))}

            {[
              { from: { x: HID_X, y: H1_Y }, to: { x: OUT_X, y: OUT_Y }, bold: selected === "out" },
              { from: { x: HID_X, y: H2_Y }, to: { x: OUT_X, y: OUT_Y }, bold: selected === "out" },
            ].map((c, i) => (
              <line
                key={`ho-${i}`}
                x1={c.from.x + nodeR}
                y1={c.from.y}
                x2={c.to.x - nodeR}
                y2={c.to.y}
                stroke={c.bold ? "#3b82f6" : "#d1d5db"}
                strokeWidth={c.bold ? 2.5 : 1}
                markerEnd="url(#xor-arrow)"
              />
            ))}

            {[
              { y: IN1_Y, val: inputA, set: setInputA, label: "A" },
              { y: IN2_Y, val: inputB, set: setInputB, label: "B" },
            ].map((inp) => (
              <g
                key={inp.label}
                className="cursor-pointer"
                onClick={() => inp.set(inp.val === 0 ? 1 : 0)}
              >
                <circle
                  cx={IN_X}
                  cy={inp.y}
                  r={nodeR}
                  fill={inp.val === 1 ? "#dbeafe" : "#f9fafb"}
                  stroke={inp.val === 1 ? "#3b82f6" : "#d1d5db"}
                  strokeWidth="2"
                />
                <text
                  x={IN_X}
                  y={inp.y + labelDy}
                  textAnchor="middle"
                  fontSize={nodeTextSize(9)}
                  className="fill-muted font-semibold pointer-events-none select-none"
                >
                  {inp.label}
                </text>
                <text
                  x={IN_X}
                  y={inp.y + valueDy}
                  textAnchor="middle"
                  fontSize={nodeTextSize(14)}
                  className="fill-foreground font-bold font-mono pointer-events-none select-none"
                >
                  {inp.val}
                </text>
              </g>
            ))}

            {[
              { id: "h1" as NeuronId, y: H1_Y, val: h1Out, label: "H1" },
              { id: "h2" as NeuronId, y: H2_Y, val: h2Out, label: "H2" },
            ].map((n) => (
              <g
                key={n.id}
                className="cursor-pointer"
                onClick={() => setSelected(n.id)}
              >
                <circle
                  cx={HID_X}
                  cy={n.y}
                  r={nodeR}
                  fill={outputColor(n.val)}
                  stroke={selected === n.id ? "#3b82f6" : outputColor(n.val)}
                  strokeWidth={selected === n.id ? 3 : 2}
                />
                <text
                  x={HID_X}
                  y={n.y + labelDy}
                  textAnchor="middle"
                  fontSize={nodeTextSize(9)}
                  className="fill-white font-semibold pointer-events-none select-none"
                >
                  {n.label}
                </text>
                <text
                  x={HID_X}
                  y={n.y + valueDy}
                  textAnchor="middle"
                  fontSize={nodeTextSize(12)}
                  className="fill-white font-bold font-mono pointer-events-none select-none"
                >
                  {n.val.toFixed(2)}
                </text>
                {isApproxSigmoid(n.val) && (
                  <ApproxLabel x={HID_X} y={n.y} below={compact} nodeR={nodeR} fontSize={nodeTextSize(7)} />
                )}
              </g>
            ))}

            <g
              className="cursor-pointer"
              onClick={() => setSelected("out")}
            >
              <circle
                cx={OUT_X}
                cy={OUT_Y}
                r={nodeR}
                fill={outputColor(finalOut)}
                stroke={selected === "out" ? "#3b82f6" : outputColor(finalOut)}
                strokeWidth={selected === "out" ? 3 : 2}
              />
              <text
                x={OUT_X}
                y={OUT_Y + labelDy}
                textAnchor="middle"
                fontSize={nodeTextSize(9)}
                className="fill-white font-semibold pointer-events-none select-none"
              >
                Out
              </text>
              <text
                x={OUT_X}
                y={OUT_Y + valueDy}
                textAnchor="middle"
                fontSize={nodeTextSize(12)}
                className="fill-white font-bold font-mono pointer-events-none select-none"
              >
                {finalOut.toFixed(2)}
              </text>
              {isApproxSigmoid(finalOut) && (
                <ApproxLabel x={OUT_X} y={OUT_Y} below={compact} nodeR={nodeR} fontSize={nodeTextSize(7)} />
              )}
            </g>

            <text x={IN_X} y={30} textAnchor="middle" direction="rtl" className="fill-muted font-medium pointer-events-none select-none" fontSize={fontSize(10)}>
              ورودی‌ها
            </text>
            <text x={HID_X} y={30} textAnchor="middle" direction="rtl" className="fill-muted font-medium pointer-events-none select-none" fontSize={fontSize(10)}>
              پنهان
            </text>
            <text x={OUT_X} y={30} textAnchor="middle" direction="rtl" className="fill-muted font-medium pointer-events-none select-none" fontSize={fontSize(10)}>
              خروجی
            </text>
          </svg>

          {/* Weight sliders for selected neuron */}
          <div className="mt-2 rounded-lg border border-border bg-foreground/[0.03] p-3">
            <div className="mb-2 text-xs font-semibold text-foreground">
              {neuronLabels[selected]}
            </div>
            <div className="flex flex-col gap-2">
              {[
                { label: `وزن (${inputLabelsForSelected[selected][0]})`, field: "w1" as const, value: sel.w1 },
                { label: `وزن (${inputLabelsForSelected[selected][1]})`, field: "w2" as const, value: sel.w2 },
                { label: "بایاس", field: "bias" as const, value: sel.bias },
              ].map((s) => (
                <div key={s.field} className="flex items-center gap-2">
                  <span className="w-28 shrink-0 text-[11px] text-muted">
                    {s.label}
                  </span>
                  <input
                    type="range"
                    dir="ltr"
                    min={-15}
                    max={15}
                    step={0.1}
                    value={s.value}
                    onChange={(e) =>
                      updateNeuron(selected, s.field, parseFloat(e.target.value))
                    }
                    className="h-1.5 flex-1 accent-accent"
                  />
                  <span className="ltr-isolate w-10 text-right font-mono text-[11px] font-bold text-foreground">
                    {s.value.toFixed(1)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Truth table + optimize */}
        <div className="lg:w-72">
          <div className="mb-2 text-xs font-semibold text-foreground">
            جدول درستی XOR
          </div>
          <div className="overflow-x-auto">
            <table className="ltr-isolate w-full text-xs">
              <thead>
                <tr className="border-b border-border">
                  <th className="px-1.5 py-1.5 text-left font-medium text-muted">A</th>
                  <th className="px-1.5 py-1.5 text-left font-medium text-muted">B</th>
                  <th className="px-1.5 py-1.5 text-left font-medium text-muted">H1</th>
                  <th className="px-1.5 py-1.5 text-left font-medium text-muted">H2</th>
                  <th className="px-1.5 py-1.5 text-left font-medium text-muted">Out</th>
                  <th className="px-1.5 py-1.5 text-left font-medium text-muted">XOR</th>
                  <th className="px-1.5 py-1.5 text-center font-medium text-muted"></th>
                </tr>
              </thead>
              <tbody>
                {truthTable.map((row, i) => {
                  const active = inputA === row.a && inputB === row.b;
                  const correct = row.target === 1 ? row.out > 0.8 : row.out < 0.2;
                  return (
                    <tr
                      key={i}
                      className={`cursor-pointer border-b border-border/50 transition-colors ${
                        active ? "bg-accent/10" : "hover:bg-foreground/5"
                      }`}
                      onClick={() => {
                        setInputA(row.a);
                        setInputB(row.b);
                      }}
                    >
                      <td className="px-1.5 py-1.5 font-mono">{row.a}</td>
                      <td className="px-1.5 py-1.5 font-mono">{row.b}</td>
                      <td className="px-1.5 py-1.5">
                        <div className="flex flex-col items-start">
                          <span
                            className="inline-flex h-5 min-w-[2rem] items-center justify-center rounded px-1 text-[10px] font-bold text-white"
                            style={{ background: outputColor(row.h1) }}
                          >
                            {row.h1.toFixed(2)}
                          </span>
                          <span className="h-3 text-[9px] leading-3 text-muted sm:text-[8px]">
                            {isApproxSigmoid(row.h1) ? "تقریباً" : ""}
                          </span>
                        </div>
                      </td>
                      <td className="px-1.5 py-1.5">
                        <div className="flex flex-col items-start">
                          <span
                            className="inline-flex h-5 min-w-[2rem] items-center justify-center rounded px-1 text-[10px] font-bold text-white"
                            style={{ background: outputColor(row.h2) }}
                          >
                            {row.h2.toFixed(2)}
                          </span>
                          <span className="h-3 text-[9px] leading-3 text-muted sm:text-[8px]">
                            {isApproxSigmoid(row.h2) ? "تقریباً" : ""}
                          </span>
                        </div>
                      </td>
                      <td className="px-1.5 py-1.5">
                        <div className="flex flex-col items-start">
                          <span
                            className="inline-flex h-5 min-w-[2rem] items-center justify-center rounded px-1 text-[10px] font-bold text-white"
                            style={{ background: outputColor(row.out) }}
                          >
                            {row.out.toFixed(2)}
                          </span>
                          <span className="h-3 text-[9px] leading-3 text-muted sm:text-[8px]">
                            {isApproxSigmoid(row.out) ? "تقریباً" : ""}
                          </span>
                        </div>
                      </td>
                      <td className="px-1.5 py-1.5">
                        <span
                          className="inline-flex h-5 min-w-[2rem] items-center justify-center rounded px-1 text-[10px] font-bold text-white"
                          style={{ background: outputColor(row.target) }}
                        >
                          {row.target}
                        </span>
                      </td>
                      <td className="px-1.5 py-1.5 text-center">
                        {correct ? (
                          <span className="font-bold text-success">&#10003;</span>
                        ) : (
                          <span className="font-bold text-error">&#10007;</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="mt-3 flex flex-col gap-2">
            <button
              onClick={startOptimize}
              className={`w-full cursor-pointer rounded-md px-3 py-2 text-xs font-medium transition-colors ${
                isOptimizing
                  ? "bg-error text-white hover:bg-error/80"
                  : "bg-accent text-white hover:bg-accent/80"
              }`}
            >
              {isOptimizing ? "توقف" : "بهینه‌سازی"}
            </button>
            {allCorrect && (
              <div className="text-center text-[11px] font-medium text-success">
                مسئله XOR حل شد!
              </div>
            )}
          </div>
        </div>
      </div>
    </WidgetContainer>
  );
}
