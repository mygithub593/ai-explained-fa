"use client";

import { useState, useCallback, useEffect, useMemo, useRef } from "react";
import { WidgetContainer } from "../shared/WidgetContainer";
import { SliderControl } from "../shared/SliderControl";
import { VectorCard } from "../vectors/VectorCard";

function rotateVector(position: number, degPerPos: number): [number, number] {
  const angle = position * degPerPos * (Math.PI / 180);
  return [Math.cos(angle), Math.sin(angle)];
}

// 24 words of a sample sentence, placed one word per position around the circle.
const SENTENCE = [
  "سگ", "تند", "دوید", "و", "دختر", "کوچک",
  "دید", "که", "آن", "در", "جاده", "از",
  "کنارش", "نزدیک", "انبار", "سرخ", "قدیمی", "در",
  "سپیده‌دم", "امروز", "خیلی", "سریع", "رد", "شد",
];

export function RotationPosition() {
  const [posA, setPosA] = useState(1);
  const [posB, setPosB] = useState(4);
  const [degPerPos, setDegPerPos] = useState(15);

  const maxGap = Math.floor(180 / degPerPos);
  const maxPosOnCircle = Math.ceil(360 / degPerPos) - 1;
  const sentenceMaxPos = SENTENCE.length - 1;
  const effectiveMaxPos = Math.min(maxPosOnCircle, sentenceMaxPos);
  const maxPosB = Math.min(posA + maxGap, effectiveMaxPos);
  const maxPosA = effectiveMaxPos;
  const currentMaxGap = Math.min(maxGap, effectiveMaxPos - posA);

  const handleReset = useCallback(() => {
    setPosA(1);
    setPosB(4);
    setDegPerPos(15);
  }, []);

  const radPerPos = (Math.PI / 180) * degPerPos;
  const vecA = useMemo(() => rotateVector(posA, degPerPos), [posA, degPerPos]);
  const vecB = useMemo(() => rotateVector(posB, degPerPos), [posB, degPerPos]);

  const clampedPosA = Math.min(posA, maxPosA);
  const clampedPosB = Math.min(posB, maxPosB);
  const gap = Math.abs(clampedPosB - clampedPosA);

  const angleA = clampedPosA * degPerPos;
  const angleB = clampedPosB * degPerPos;
  const angleBetween = Math.abs(angleB - angleA);
  const dotProduct = Math.cos(gap * radPerPos);

  const size = 380;
  const cx = size / 2;
  const cy = size / 2;
  const radius = 110;

  const aEndX = cx + vecA[0] * radius;
  const aEndY = cy - vecA[1] * radius;
  const bEndX = cx + vecB[0] * radius;
  const bEndY = cy - vecB[1] * radius;

  const projScalar = dotProduct;
  const projX = cx + vecA[0] * projScalar * radius;
  const projY = cy - vecA[1] * projScalar * radius;

  const markSize = 8;
  const perpX = -vecA[1];
  const perpY = vecA[0];
  const mark1X = projX + vecA[0] * markSize;
  const mark1Y = projY - vecA[1] * markSize;
  const mark2X = projX + vecA[0] * markSize + perpX * markSize;
  const mark2Y = projY - vecA[1] * markSize - perpY * markSize;
  const mark3X = projX + perpX * markSize;
  const mark3Y = projY - perpY * markSize;

  const arcRadius = 40;
  const arcStartX = cx + Math.cos(-angleA * (Math.PI / 180)) * arcRadius;
  const arcStartY = cy + Math.sin(-angleA * (Math.PI / 180)) * arcRadius;
  const arcEndX = cx + Math.cos(-angleB * (Math.PI / 180)) * arcRadius;
  const arcEndY = cy + Math.sin(-angleB * (Math.PI / 180)) * arcRadius;
  const largeArc = angleBetween > 180 ? 1 : 0;
  const sweep = angleB > angleA ? 0 : 1;

  const products = [vecA[0] * vecB[0], vecA[1] * vecB[1]];
  const dotViaComponents = products[0] + products[1];

  const activeRowRef = useRef<HTMLTableRowElement>(null);
  const tableContainerRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const row = activeRowRef.current;
    const container = tableContainerRef.current;
    if (!row || !container) return;
    const rowCenter = row.offsetTop + row.offsetHeight / 2;
    const containerCenter = container.clientHeight / 2;
    const targetScroll = rowCenter - containerCenter;
    const maxScroll = container.scrollHeight - container.clientHeight;
    container.scrollTo({
      top: Math.max(0, Math.min(targetScroll, maxScroll)),
      behavior: "smooth",
    });
  }, [gap]);

  const svgRef = useRef<SVGSVGElement>(null);
  const dragging = useRef<"A" | "B" | null>(null);

  const angleToPos = useCallback((clientX: number, clientY: number) => {
    const svg = svgRef.current;
    if (!svg) return null;
    const rect = svg.getBoundingClientRect();
    const svgX = ((clientX - rect.left) / rect.width) * size;
    const svgY = ((clientY - rect.top) / rect.height) * size;
    const dx = svgX - cx;
    const dy = -(svgY - cy);
    const angleDeg = (Math.atan2(dy, dx) * 180) / Math.PI;
    const pos = Math.round(((angleDeg % 360) + 360) % 360 / degPerPos);
    return Math.max(0, Math.min(effectiveMaxPos, pos));
  }, [degPerPos, effectiveMaxPos, cx, cy]);

  const handlePointerDown = useCallback((which: "A" | "B") => (e: React.PointerEvent) => {
    dragging.current = which;
    (e.target as SVGElement).setPointerCapture(e.pointerId);
  }, []);

  const handlePointerMove = useCallback((e: React.PointerEvent) => {
    if (!dragging.current) return;
    const newPos = angleToPos(e.clientX, e.clientY);
    if (newPos === null) return;

    if (dragging.current === "A") {
      const currentGap = posB - posA;
      const newB = newPos + currentGap;
      if (newPos >= 0 && newB >= 0 && newB <= effectiveMaxPos && currentGap <= maxGap) {
        setPosA(newPos);
        setPosB(newB);
      }
    } else {
      const newGap = newPos - posA;
      if (newGap >= 0 && newGap <= maxGap && newPos <= effectiveMaxPos) {
        setPosB(newPos);
      }
    }
  }, [posA, posB, angleToPos, effectiveMaxPos, maxGap]);

  const handlePointerUp = useCallback(() => {
    dragging.current = null;
  }, []);

  const handleSpeedChange = useCallback((newSpeed: number) => {
    setDegPerPos(newSpeed);
    const newMaxCircle = Math.ceil(360 / newSpeed) - 1;
    const newEffective = Math.min(newMaxCircle, sentenceMaxPos);
    setPosA((prev) => Math.min(prev, newEffective));
    setPosB((prev) => Math.min(prev, newEffective));
  }, [sentenceMaxPos]);

  return (
    <WidgetContainer
      title="چرخش و ضرب نقطه‌ای"
      description="دو عقربه روی یک دایره که هر کدام متناسب با جایگاهشان چرخیده‌اند؛ ضرب نقطه‌ای فقط به فاصله میان آن‌ها بستگی دارد."
      onReset={handleReset}
    >
      <div className="flex flex-col gap-4">
        <div className="flex flex-col items-start gap-4 md:flex-row md:flex-wrap md:gap-6">
          <div className="flex w-full min-w-0 flex-col gap-4 md:w-auto md:flex-1">
            {/* Sliders */}
            <div className="flex flex-col gap-2">
              <SliderControl
                label="جایگاه توکن A"
                value={posA}
                min={0}
                max={maxPosA}
                step={1}
                onChange={(v) => {
                  const currentGap = posB - posA;
                  const maxA = effectiveMaxPos - currentGap;
                  const clampedA = Math.max(0, Math.min(maxA, v));
                  setPosA(clampedA);
                  setPosB(clampedA + currentGap);
                }}
                formatValue={(v) => SENTENCE[v] ?? String(v)}
              />
              <SliderControl
                label="فاصله"
                value={gap}
                min={0}
                max={currentMaxGap}
                step={1}
                onChange={(g) => {
                  const clampedGap = Math.min(g, maxGap);
                  const newB = posA + clampedGap;
                  if (newB <= effectiveMaxPos) {
                    setPosB(newB);
                  } else {
                    const newA = effectiveMaxPos - clampedGap;
                    setPosA(Math.max(0, newA));
                    setPosB(Math.max(0, newA) + clampedGap);
                  }
                }}
                formatValue={(v) => String(v)}
              />
              <SliderControl
                label="سرعت چرخش"
                value={degPerPos}
                min={5}
                max={30}
                step={1}
                onChange={handleSpeedChange}
                formatValue={(v) => `${v}° در هر جایگاه`}
              />
            </div>

            {/* Dot product */}
            <div className="flex items-baseline justify-center gap-3">
              <span className="ltr-isolate text-sm font-medium text-muted">A · B =</span>
              <span className="ltr-isolate font-mono text-3xl font-bold text-accent">
                {dotViaComponents.toFixed(4)}
              </span>
              <span className="text-sm text-muted">(فاصله = {gap})</span>
            </div>

            {/* Circle visualization */}
            <div className="ltr-isolate flex justify-center">
              <svg
                ref={svgRef}
                width={size}
                height={size}
                viewBox={`0 0 ${size} ${size}`}
                className="max-w-full shrink-0"
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                style={{ touchAction: "none" }}
              >
                <circle
                  cx={cx}
                  cy={cy}
                  r={radius}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1}
                  opacity={0.1}
                />

                {(() => {
                  const wordFontSize = Math.min(13, Math.max(9, degPerPos));
                  return Array.from({ length: effectiveMaxPos + 1 }, (_, p) => {
                    const word = SENTENCE[p];
                    if (!word) return null;
                    const angleDeg = p * degPerPos;
                    const rad = -(angleDeg * Math.PI) / 180;
                    const tickInner = radius - 3;
                    const tickOuter = radius + 3;
                    const wordAnchorR = radius + 8;
                    const wx = cx + Math.cos(rad) * wordAnchorR;
                    const wy = cy + Math.sin(rad) * wordAnchorR;
                    const isA = p === posA;
                    const isB = p === posB;
                    const isActive = isA || isB;
                    const color = isA ? "#3b82f6" : isB ? "#10b981" : "currentColor";
                    return (
                      <g key={p}>
                        <line
                          x1={cx + Math.cos(rad) * tickInner}
                          y1={cy + Math.sin(rad) * tickInner}
                          x2={cx + Math.cos(rad) * tickOuter}
                          y2={cy + Math.sin(rad) * tickOuter}
                          stroke={isActive ? color : "currentColor"}
                          strokeWidth={isActive ? 1.5 : 0.5}
                          opacity={isActive ? 0.7 : 0.2}
                        />
                        <text
                          x={wx}
                          y={wy}
                          textAnchor="start"
                          dominantBaseline="middle"
                          fontSize={wordFontSize}
                          fill={color}
                          opacity={isActive ? 1 : 0.55}
                          fontWeight={isActive ? "bold" : "normal"}
                          transform={`rotate(${-angleDeg} ${wx} ${wy})`}
                        >
                          {word}
                        </text>
                      </g>
                    );
                  });
                })()}

                <line
                  x1={cx - radius - 10}
                  y1={cy}
                  x2={cx + radius + 10}
                  y2={cy}
                  stroke="currentColor"
                  strokeWidth={0.5}
                  opacity={0.1}
                />
                <line
                  x1={cx}
                  y1={cy - radius - 10}
                  x2={cx}
                  y2={cy + radius + 10}
                  stroke="currentColor"
                  strokeWidth={0.5}
                  opacity={0.1}
                />

                {gap > 0 && (
                  <>
                    <line
                      x1={bEndX}
                      y1={bEndY}
                      x2={projX}
                      y2={projY}
                      stroke="#f59e0b"
                      strokeWidth={1.5}
                      strokeDasharray="4 3"
                      opacity={0.6}
                    />
                    <circle cx={projX} cy={projY} r={3} fill="#f59e0b" opacity={0.7} />
                    <polyline
                      points={`${mark1X},${mark1Y} ${mark2X},${mark2Y} ${mark3X},${mark3Y}`}
                      fill="none"
                      stroke="#f59e0b"
                      strokeWidth={1}
                      opacity={0.5}
                    />
                    <line
                      x1={cx}
                      y1={cy}
                      x2={projX}
                      y2={projY}
                      stroke="#f59e0b"
                      strokeWidth={3}
                      opacity={0.25}
                    />
                  </>
                )}

                {gap > 0 && (
                  <path
                    d={`M ${arcStartX} ${arcStartY} A ${arcRadius} ${arcRadius} 0 ${largeArc} ${sweep} ${arcEndX} ${arcEndY}`}
                    fill="none"
                    stroke="#f59e0b"
                    strokeWidth={2}
                    opacity={0.6}
                  />
                )}

                {gap > 0 && (
                  <text
                    x={
                      cx +
                      Math.cos(
                        -(((angleA + angleB) / 2) * Math.PI) / 180
                      ) *
                        (arcRadius + 14)
                    }
                    y={
                      cy +
                      Math.sin(
                        -(((angleA + angleB) / 2) * Math.PI) / 180
                      ) *
                        (arcRadius + 14)
                    }
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fontSize={11}
                    fill="#f59e0b"
                    fontWeight="bold"
                  >
                    {angleBetween}°
                  </text>
                )}

                <defs>
                  <marker
                    id="arrowA"
                    viewBox="0 0 10 10"
                    refX="10"
                    refY="5"
                    markerWidth="6"
                    markerHeight="6"
                    orient="auto"
                  >
                    <path d="M 0 0 L 10 5 L 0 10 z" fill="#3b82f6" />
                  </marker>
                  <marker
                    id="arrowB"
                    viewBox="0 0 10 10"
                    refX="10"
                    refY="5"
                    markerWidth="6"
                    markerHeight="6"
                    orient="auto"
                  >
                    <path d="M 0 0 L 10 5 L 0 10 z" fill="#10b981" />
                  </marker>
                </defs>

                <line
                  x1={cx}
                  y1={cy}
                  x2={aEndX}
                  y2={aEndY}
                  stroke="#3b82f6"
                  strokeWidth={2.5}
                  markerEnd="url(#arrowA)"
                />
                <circle cx={aEndX} cy={aEndY} r={4} fill="#3b82f6" />
                <circle
                  cx={aEndX}
                  cy={aEndY}
                  r={22}
                  fill="transparent"
                  cursor="grab"
                  onPointerDown={handlePointerDown("A")}
                />

                <line
                  x1={cx}
                  y1={cy}
                  x2={bEndX}
                  y2={bEndY}
                  stroke="#10b981"
                  strokeWidth={2.5}
                  markerEnd="url(#arrowB)"
                />
                <circle cx={bEndX} cy={bEndY} r={4} fill="#10b981" />
                <circle
                  cx={bEndX}
                  cy={bEndY}
                  r={22}
                  fill="transparent"
                  cursor="grab"
                  onPointerDown={handlePointerDown("B")}
                />

                <circle cx={cx} cy={cy} r={3} fill="currentColor" opacity={0.3} />
              </svg>
            </div>
          </div>

          {/* Dot product by gap table */}
          <div ref={tableContainerRef} className="max-h-[400px] min-w-[240px] shrink-0 overflow-y-auto rounded-lg border border-border bg-surface">
            <div className="sticky top-0 z-10 border-b border-border bg-surface px-3 py-2">
              <span className="text-xs font-bold text-muted">
                ضرب نقطه‌ای برای هر فاصله
              </span>
              <div className="mt-0.5 text-[11px] text-muted">
                از «<span className="font-bold text-blue-500">{SENTENCE[posA]}</span>» در جایگاه {posA}
              </div>
            </div>
            <table className="w-full text-xs">
              <thead>
                <tr className="text-[11px] text-muted">
                  <th className="px-3 py-1.5 text-start font-medium">فاصله</th>
                  <th className="px-3 py-1.5 text-start font-medium">واژه</th>
                  <th className="ltr-isolate px-3 py-1.5 text-end font-mono font-medium">A · B</th>
                </tr>
              </thead>
              <tbody>
                {Array.from({ length: Math.min(maxGap, effectiveMaxPos - posA) + 1 }, (_, g) => {
                  const targetPos = posA + g;
                  const word = SENTENCE[targetPos];
                  if (word === undefined) return null;
                  const d = Math.cos(g * radPerPos);
                  const isCurrent = g === gap;
                  return (
                    <tr
                      key={g}
                      ref={isCurrent ? activeRowRef : undefined}
                      onClick={() => setPosB(targetPos)}
                      className={`cursor-pointer transition-colors ${
                        isCurrent
                          ? "bg-accent/10 font-bold text-accent"
                          : "text-muted hover:bg-foreground/5"
                      }`}
                    >
                      <td className="px-3 py-0.5 font-mono">{g}</td>
                      <td className="px-3 py-0.5">{word}</td>
                      <td className="ltr-isolate px-3 py-0.5 text-end font-mono">{d.toFixed(4)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Vector cards + dot product computation */}
        <div className="flex flex-wrap items-start justify-center gap-3">
          <VectorCard
            name={`«${SENTENCE[posA]}» (جایگاه ${posA})`}
            emoji=""
            properties={["x", "y"]}
            values={[vecA[0], vecA[1]]}
            barColor="#3b82f6"
            label="A"
            labelColor="#3b82f6"
            signed
            signedMax={1}
            className="w-44 text-xs"
            labelWidth="w-6"
          />
          <VectorCard
            name={`«${SENTENCE[posB]}» (جایگاه ${posB})`}
            emoji=""
            properties={["x", "y"]}
            values={[vecB[0], vecB[1]]}
            barColor="#10b981"
            label="B"
            labelColor="#10b981"
            signed
            signedMax={1}
            className="w-44 text-xs"
            labelWidth="w-6"
          />

          {/* Multiply-and-add column */}
          <div className="w-52 rounded-lg border border-foreground/10 bg-foreground/[0.02] text-xs">
            <div className="border-b border-foreground/10 bg-foreground/[0.02] px-3 py-2 font-medium">
              <span className="text-xs font-bold text-amber-600 dark:text-amber-400">
                ضرب نقطه‌ای
              </span>
              <br />
              ضرب و جمع
            </div>
            {["x", "y"].map((dim, i) => (
              <div key={dim} className="ltr-isolate flex items-center border-b border-foreground/5 px-3 py-1.5 font-mono text-[11px] last:border-b-0">
                <span className="text-blue-500">{vecA[i].toFixed(2)}</span>
                <span className="mx-1 text-muted">×</span>
                <span className="text-emerald-500">{vecB[i].toFixed(2)}</span>
                <span className="mx-1 text-muted">=</span>
                <span className="font-semibold">{products[i].toFixed(2)}</span>
              </div>
            ))}
            <div className="ltr-isolate border-t-2 border-foreground/10 px-3 py-2">
              <div className="font-mono text-[11px] text-muted">
                {products[0].toFixed(2)} + {products[1].toFixed(2)}
              </div>
              <div className="mt-0.5 font-mono text-base font-bold text-accent">
                = {dotViaComponents.toFixed(4)}
              </div>
            </div>
          </div>
        </div>
      </div>
    </WidgetContainer>
  );
}
