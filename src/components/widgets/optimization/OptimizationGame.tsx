"use client";

import { useState, useCallback, useRef } from "react";
import { WidgetContainer } from "../shared/WidgetContainer";
import { WidgetTabs } from "../shared/WidgetTabs";
import { useSvgTextScale } from "../shared/useSvgScale";
import { toPersianDigits } from "@/lib/persian";

const SVG_WIDTH = 500;
const SVG_HEIGHT = 280;
const CONSTRAINT_RADIUS = 60;
const FOUND_THRESHOLD = 15;

// Max possible distance (diagonal of canvas)
const MAX_DIST = Math.sqrt(SVG_WIDTH ** 2 + SVG_HEIGHT ** 2);

interface Guess {
  x: number;
  y: number;
  distance: number;
}

function randomTarget(): { x: number; y: number } {
  return {
    x: 60 + Math.random() * (SVG_WIDTH - 120),
    y: 60 + Math.random() * (SVG_HEIGHT - 120),
  };
}

function dist(x1: number, y1: number, x2: number, y2: number): number {
  return Math.sqrt((x1 - x2) ** 2 + (y1 - y2) ** 2);
}

// Closeness: 0 = far away, 1 = right on top of it
function closeness(distance: number): number {
  return Math.max(0, 1 - distance / (MAX_DIST * 0.5));
}

// Color for signal mode: blue (far) → full spectrum → red (close)
function signalColor(t: number): string {
  const hue = 240 * (1 - t);
  const saturation = 80 + t * 20;
  const lightness = 55 - t * 10;
  return `hsl(${hue}, ${saturation}%, ${lightness}%)`;
}

// Pulse duration: slow when far, fast when close
function pulseDuration(t: number): string {
  const dur = 2.5 - t * 2.2;
  return `${dur.toFixed(2)}s`;
}

// Dot radius for signal mode: small when far, larger when close
function signalRadius(t: number, isLatest: boolean): number {
  const base = 3 + t * 7;
  return isLatest ? base + 1 : base;
}

const GAME_TABS: { id: "blind" | "signal"; label: string }[] = [
  { id: "blind", label: "کورکورانه (بدون سیگنال خطا)" },
  { id: "signal", label: "با سیگنال خطا" },
];

export function OptimizationGame() {
  const [target, setTarget] = useState(() => randomTarget());
  const [guesses, setGuesses] = useState<Guess[]>([]);
  const [mode, setMode] = useState<"blind" | "signal">("blind");
  const [revealed, setRevealed] = useState(false);
  const svgRef = useRef<SVGSVGElement>(null);
  const ts = useSvgTextScale(svgRef, SVG_WIDTH);

  const reset = useCallback(() => {
    setTarget(randomTarget());
    setGuesses([]);
    setRevealed(false);
  }, []);

  const switchMode = useCallback((newMode: "blind" | "signal") => {
    setMode(newMode);
    setTarget(randomTarget());
    setGuesses([]);
    setRevealed(false);
  }, []);

  const handleClick = useCallback(
    (e: React.MouseEvent<SVGSVGElement>) => {
      if (revealed) return;
      const svg = svgRef.current;
      if (!svg) return;

      const lastGuess = guesses.length > 0 ? guesses[guesses.length - 1] : null;
      if (lastGuess && lastGuess.distance < FOUND_THRESHOLD) return;

      const rect = svg.getBoundingClientRect();
      const scaleX = SVG_WIDTH / rect.width;
      const scaleY = SVG_HEIGHT / rect.height;
      let x = (e.clientX - rect.left) * scaleX;
      let y = (e.clientY - rect.top) * scaleY;

      // In signal mode, constrain to radius around last guess
      if (mode === "signal" && guesses.length > 0) {
        const last = guesses[guesses.length - 1];
        const d = dist(x, y, last.x, last.y);
        if (d > CONSTRAINT_RADIUS) {
          const angle = Math.atan2(y - last.y, x - last.x);
          x = last.x + Math.cos(angle) * CONSTRAINT_RADIUS;
          y = last.y + Math.sin(angle) * CONSTRAINT_RADIUS;
        }
      }

      const distance = dist(x, y, target.x, target.y);
      setGuesses((prev) => [...prev, { x, y, distance }]);
    },
    [target, guesses, mode, revealed]
  );

  const lastGuess = guesses.length > 0 ? guesses[guesses.length - 1] : null;
  const found = lastGuess && lastGuess.distance < FOUND_THRESHOLD;
  const isBlind = mode === "blind";
  const bestGuess = guesses.length > 0
    ? Math.min(...guesses.map((g) => g.distance))
    : null;

  return (
    <WidgetContainer
      title="جست‌وجو: کورکورانه در برابر هدایت‌شده"
      description="به دنبال هدف پنهان بگردید؛ یک بار بدون سیگنال خطا و یک بار با سیگنال خطا."
      onReset={reset}
    >
      {/* Mode tabs */}
      <WidgetTabs tabs={GAME_TABS} activeTab={mode} onTabChange={switchMode} />

      {/* Action buttons */}
      <div className="mb-3 flex justify-end gap-2">
        <button
          onClick={() => setRevealed(true)}
          className="rounded-md bg-accent/10 px-3 py-1.5 text-xs font-medium text-accent transition-colors hover:bg-accent/20"
        >
          نمایش هدف
        </button>
        <button
          onClick={reset}
          className="rounded-md bg-surface px-3 py-1.5 text-xs font-medium text-muted transition-colors hover:text-foreground"
        >
          بازی جدید
        </button>
      </div>

      {/* Stats bar */}
      <div className="mb-3 flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2 rounded-lg bg-surface px-3 py-1.5">
          <span className="text-xs font-medium text-muted">تعداد حدس:</span>
          <span className="text-sm font-bold text-foreground">
            {toPersianDigits(guesses.length)}
          </span>
        </div>
        {isBlind && lastGuess && !found && (
          <span className="text-sm font-medium text-muted">اینجا نیست.</span>
        )}
        {!isBlind && lastGuess && !found && (
          <div className="flex items-center gap-2 rounded-lg bg-surface px-3 py-1.5">
            <span className="text-xs font-medium text-muted">نزدیکی:</span>
            <span className="text-sm font-bold text-foreground">
              {toPersianDigits(Math.round(closeness(lastGuess.distance) * 100))}٪
            </span>
          </div>
        )}
        {!isBlind && bestGuess !== null && guesses.length > 1 && !found && (
          <div className="flex items-center gap-2 rounded-lg bg-surface px-3 py-1.5">
            <span className="text-xs font-medium text-muted">بهترین:</span>
            <span className="text-sm font-bold text-foreground">
              {toPersianDigits(Math.round(closeness(bestGuess) * 100))}٪
            </span>
          </div>
        )}
        {found && (
          <span className="text-sm font-bold text-success">
            در {toPersianDigits(guesses.length)} حدس پیدایش کردید!
          </span>
        )}
      </div>

      {/* Color spectrum legend — signal mode only (kept LTR so gradient and marker align) */}
      {!isBlind && (
        <div className="ltr-isolate mb-7 flex items-center gap-2">
          <span className="text-[11px] font-medium text-muted whitespace-nowrap">دور</span>
          <div className="relative h-3 flex-1">
            <div
              className="h-full w-full rounded-full"
              style={{
                background: `linear-gradient(to right, ${
                  Array.from({ length: 11 }, (_, i) => signalColor(i / 10)).join(", ")
                })`,
              }}
            />
            {lastGuess && !found && (() => {
              const t = closeness(lastGuess.distance);
              return (
                <div
                  className="absolute top-full mt-0.5 flex flex-col items-center"
                  style={{ left: `${t * 100}%`, transform: "translateX(-50%)" }}
                >
                  <div
                    className="h-0 w-0"
                    style={{
                      borderLeft: "5px solid transparent",
                      borderRight: "5px solid transparent",
                      borderBottom: `6px solid ${signalColor(t)}`,
                      transform: "rotate(180deg)",
                    }}
                  />
                  <span
                    className="mt-0.5 text-[11px] font-bold"
                    style={{ color: signalColor(t) }}
                  >
                    شما
                  </span>
                </div>
              );
            })()}
          </div>
          <span className="text-[11px] font-medium text-muted whitespace-nowrap">نزدیک</span>
        </div>
      )}

      {/* SVG canvas */}
      <svg
        ref={svgRef}
        viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
        className="ltr-isolate mb-3 w-full cursor-crosshair rounded-lg border border-border bg-surface"
        preserveAspectRatio="xMidYMid meet"
        onClick={handleClick}
      >
        <defs>
          {!isBlind && guesses.map((g, i) => {
            const t = closeness(g.distance);
            const color = signalColor(t);
            return (
              <radialGradient key={`glow-${i}`} id={`pulse-glow-${i}`}>
                <stop offset="0%" stopColor={color} stopOpacity="0.5" />
                <stop offset="100%" stopColor={color} stopOpacity="0" />
              </radialGradient>
            );
          })}
        </defs>

        {mode === "signal" && lastGuess && !revealed && !found && (
          <circle
            cx={lastGuess.x}
            cy={lastGuess.y}
            r={CONSTRAINT_RADIUS}
            fill="none"
            stroke="var(--color-accent)"
            strokeWidth="1"
            strokeDasharray="4,4"
            opacity={0.3}
          />
        )}

        {mode === "signal" &&
          guesses.map((g, i) =>
            i > 0 ? (
              <line
                key={`line-${i}`}
                x1={guesses[i - 1].x}
                y1={guesses[i - 1].y}
                x2={g.x}
                y2={g.y}
                stroke="currentColor"
                strokeWidth="1"
                opacity={0.1}
              />
            ) : null
          )}

        {guesses.map((g, i) => {
          const t = closeness(g.distance);
          const isLatest = i === guesses.length - 1;
          const isHit = g.distance < FOUND_THRESHOLD;

          if (isBlind) {
            if (isHit) {
              return (
                <circle
                  key={i}
                  cx={g.x}
                  cy={g.y}
                  r={8}
                  fill="var(--color-success)"
                  stroke="white"
                  strokeWidth="2"
                />
              );
            }
            return (
              <g key={i} opacity={isLatest ? 0.5 : 0.25}>
                <line
                  x1={g.x - 4} y1={g.y - 4}
                  x2={g.x + 4} y2={g.y + 4}
                  stroke="var(--color-muted)" strokeWidth="1.5" strokeLinecap="round"
                />
                <line
                  x1={g.x + 4} y1={g.y - 4}
                  x2={g.x - 4} y2={g.y + 4}
                  stroke="var(--color-muted)" strokeWidth="1.5" strokeLinecap="round"
                />
              </g>
            );
          }

          const r = signalRadius(t, isLatest);
          const color = signalColor(t);
          const dur = pulseDuration(t);
          const pulseScale = 1 + t * 0.4;

          return (
            <g key={i}>
              {!found && (
                <circle
                  cx={g.x}
                  cy={g.y}
                  r={r + 6}
                  fill={`url(#pulse-glow-${i})`}
                  opacity={0.5}
                >
                  <animate
                    attributeName="r"
                    values={`${r + 2};${r + 6 + t * 12};${r + 2}`}
                    dur={dur}
                    repeatCount="indefinite"
                  />
                  <animate
                    attributeName="opacity"
                    values={`${0.3 + t * 0.3};${0.1};${0.3 + t * 0.3}`}
                    dur={dur}
                    repeatCount="indefinite"
                  />
                </circle>
              )}
              <circle
                cx={g.x}
                cy={g.y}
                r={r}
                fill={color}
                stroke="white"
                strokeWidth={isLatest ? 2 : 1}
                opacity={isLatest ? 1 : 0.7}
              >
                {!found && (
                  <animate
                    attributeName="r"
                    values={`${r};${r * pulseScale};${r}`}
                    dur={dur}
                    repeatCount="indefinite"
                  />
                )}
              </circle>
            </g>
          );
        })}

        {(revealed || found) && (
          <>
            <circle
              cx={target.x}
              cy={target.y}
              r={FOUND_THRESHOLD}
              fill="none"
              stroke="var(--color-success)"
              strokeWidth="2"
            />
            <line
              x1={target.x - 8}
              y1={target.y}
              x2={target.x + 8}
              y2={target.y}
              stroke="var(--color-success)"
              strokeWidth="2"
            />
            <line
              x1={target.x}
              y1={target.y - 8}
              x2={target.x}
              y2={target.y + 8}
              stroke="var(--color-success)"
              strokeWidth="2"
            />
          </>
        )}

        {guesses.length === 0 && (
          <text
            x={SVG_WIDTH / 2}
            y={SVG_HEIGHT / 2}
            textAnchor="middle"
            fill="currentColor"
            fontSize={13 * ts}
            opacity={0.45}
            direction="rtl"
          >
            برای شروع حدس زدن، هر کجا خواستید کلیک کنید
          </text>
        )}
      </svg>

      {/* Mode explanation */}
      {isBlind && guesses.length === 0 && (
        <p className="mb-3 text-xs text-muted">
          فقط می‌فهمید «اینجا نیست» یا «پیدایش کردید» و هیچ نشانه‌ای از پیشرفت ندارید. می‌توانید هدف را پیدا کنید؟
        </p>
      )}
      {!isBlind && guesses.length === 0 && (
        <p className="mb-3 text-xs text-muted">
          هر حدس نشان می‌دهد چقدر نزدیک هستید: نقطه‌ها با نزدیک شدن از آبی به قرمز تغییر رنگ می‌دهند و تندتر می‌تپند. هر گام محدود به اطراف حدس قبلی شماست.
        </p>
      )}
    </WidgetContainer>
  );
}
