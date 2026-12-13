"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import { toPersianDigits } from "@/lib/persian";
import { WidgetContainer } from "../shared/WidgetContainer";
import { WidgetTabs } from "../shared/WidgetTabs";
import { SliderControl } from "../shared/SliderControl";
import { useIsPhone } from "../shared/useMediaQuery";

type Tab = "text" | "image" | "color" | "sound";

const INITIAL_TEXT = "سلام!";
const GRID_SIZE = 8;
const COLORS = [
  "#000000",
  "#ffffff",
  "#ef4444",
  "#3b82f6",
  "#22c55e",
  "#eab308",
  "#a855f7",
  "#f97316",
];

function createInitialGrid(): string[][] {
  const W = "#ffffff";
  const K = "#000000";
  const Y = "#eab308";
  return [
    [W, W, K, K, K, K, W, W],
    [W, K, Y, Y, Y, Y, K, W],
    [K, Y, K, Y, Y, K, Y, K],
    [K, Y, Y, Y, Y, Y, Y, K],
    [K, Y, K, Y, Y, K, Y, K],
    [K, Y, Y, K, K, Y, Y, K],
    [W, K, Y, Y, Y, Y, K, W],
    [W, W, K, K, K, K, W, W],
  ];
}

function hexToRgb(hex: string): [number, number, number] {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return [r, g, b];
}

function TextTab() {
  const [text, setText] = useState(INITIAL_TEXT);

  return (
    <div>
      <input
        type="text"
        value={text}
        onChange={(e) => setText(e.target.value.slice(0, 30))}
        className="mb-4 w-full rounded-lg border border-border bg-surface px-4 py-2 text-lg text-foreground focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
        placeholder="متنی بنویسید..."
        maxLength={30}
      />
      <div className="flex flex-wrap gap-2">
        {text.split("").map((char, i) => (
          <div
            key={i}
            className="flex flex-col items-center rounded-lg border border-border bg-surface px-3 py-2"
          >
            <span className="text-2xl font-medium text-foreground">
              {char === " " ? "\u00A0" : char}
            </span>
            <span className="ltr-isolate mt-1 font-mono text-sm font-semibold text-accent">
              {char.charCodeAt(0)}
            </span>
          </div>
        ))}
      </div>
      {text.length > 0 && (
        <p className="ltr-isolate mt-3 font-mono text-sm text-muted">
          [{text.split("").map((c) => c.charCodeAt(0)).join(", ")}]
        </p>
      )}
      <div className="mt-4 rounded-lg border-s-4 border-accent bg-accent/5 px-4 py-3 text-sm text-muted">
        <p className="mb-1">
          نویسه‌ها از سامانه‌ای به نام <strong className="text-foreground">یونیکد (<bdi>Unicode</bdi>)</strong> استفاده می‌کنند که نمادها، ایموجی‌ها و تمام زبان‌ها (از جمله فارسی) را پوشش می‌دهد؛ برای همین اعداد از شماره ساده حروف الفبا بزرگ‌ترند.
        </p>
        <p>
          در انگلیسی حروف بزرگ و کوچک عددهای متفاوتی دارند (<bdi>A = 65</bdi> و <bdi>a = 97</bdi>)؛ از نگاه کامپیوتر این دو به اندازه «A» و «7» با هم فرق دارند.
        </p>
      </div>
    </div>
  );
}

export function ImageTab() {
  const [grid, setGrid] = useState<string[][]>(createInitialGrid);
  const [selectedColor, setSelectedColor] = useState("#000000");
  const [focusCell, setFocusCell] = useState<[number, number] | null>(null);
  const [flashCell, setFlashCell] = useState<string | null>(null);
  const [highlightedCell, setHighlightedCell] = useState<string | null>(null);
  const drawingRef = useRef(false);
  const lastPaintedRef = useRef<string | null>(null);
  const numbersListRef = useRef<HTMLDivElement>(null);
  const compact = useIsPhone();

  useEffect(() => {
    const list = numbersListRef.current;
    if (!flashCell || !list) return;
    const row = list.querySelector<HTMLElement>(`[data-row-index="${flashCell.split("-")[0]}"]`);
    if (!row) return;
    const top = row.offsetTop;
    if (top < list.scrollTop || top + row.offsetHeight > list.scrollTop + list.clientHeight) {
      list.scrollTo({ top: top - 4, behavior: "smooth" });
    }
  }, [flashCell]);

  const paint = useCallback(
    (row: number, col: number) => {
      setGrid((prev) => {
        const next = prev.map((r) => [...r]);
        next[row][col] = selectedColor;
        return next;
      });
      const key = `${row}-${col}`;
      setFlashCell(key);
      setTimeout(() => setFlashCell((prev) => (prev === key ? null : prev)), 400);
    },
    [selectedColor]
  );

  const cellAt = (x: number, y: number): [number, number] | null => {
    const el = document.elementFromPoint(x, y)?.closest<HTMLElement>("[data-cell]");
    if (!el) return null;
    return [Number(el.dataset.row), Number(el.dataset.col)];
  };

  const handlePointer = (e: React.PointerEvent, starting: boolean) => {
    const cell = cellAt(e.clientX, e.clientY);
    if (starting) {
      drawingRef.current = true;
      lastPaintedRef.current = null;
    }
    if (!cell) return;
    setFocusCell(cell);
    if (!drawingRef.current) return;
    const key = `${cell[0]}-${cell[1]}`;
    if (key === lastPaintedRef.current) return;
    lastPaintedRef.current = key;
    paint(cell[0], cell[1]);
  };

  const stopDrawing = () => {
    drawingRef.current = false;
  };

  const focusRgb = focusCell ? hexToRgb(grid[focusCell[0]][focusCell[1]]) : null;

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <span className="text-xs font-medium text-muted">رنگ:</span>
        {COLORS.map((c) => (
          <button
            key={c}
            onClick={() => setSelectedColor(c)}
            className={`h-8 w-8 rounded border-2 transition-transform sm:h-6 sm:w-6 ${
              selectedColor === c
                ? "scale-110 border-accent"
                : "border-border hover:scale-105"
            }`}
            style={{ backgroundColor: c }}
            aria-label={`انتخاب رنگ ${c}`}
          />
        ))}
      </div>
      <div className="flex flex-col gap-4 sm:flex-row">
        <div>
          <div
            className="ltr-isolate inline-grid touch-none select-none gap-0.5 rounded-lg border border-border bg-border p-0.5"
            style={{
              gridTemplateColumns: `repeat(${GRID_SIZE}, 1fr)`,
            }}
            onPointerDown={(e) => {
              e.preventDefault();
              handlePointer(e, true);
            }}
            onPointerMove={(e) => handlePointer(e, false)}
            onPointerUp={stopDrawing}
            onPointerCancel={stopDrawing}
            onPointerLeave={(e) => {
              stopDrawing();
              if (e.pointerType === "mouse") setFocusCell(null);
            }}
          >
            {grid.flatMap((row, r) =>
              row.map((color, c) => (
                <button
                  key={`${r}-${c}`}
                  data-cell
                  data-row={r}
                  data-col={c}
                  className={`h-9 w-9 transition-all hover:opacity-80 sm:h-8 sm:w-8 ${
                    highlightedCell === `${r}-${c}` ? "ring-2 ring-accent ring-offset-1" : ""
                  }`}
                  style={{ backgroundColor: color }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setFocusCell([r, c]);
                      paint(r, c);
                    }
                  }}
                  aria-label={`پیکسل ${r},${c}`}
                />
              ))
            )}
          </div>
          {compact && (
            <p className="mt-2 h-5 text-sm">
              {focusCell && focusRgb ? (
                <>
                  <span className="text-xs font-medium text-muted">
                    پیکسل [{toPersianDigits(focusCell[0])}، {toPersianDigits(focusCell[1])}] ={" "}
                  </span>
                  <span className="ltr-isolate font-mono">
                    [<span className="text-red-500">{focusRgb[0]}</span>,{" "}
                    <span className="text-green-600">{focusRgb[1]}</span>,{" "}
                    <span className="text-blue-500">{focusRgb[2]}</span>]
                  </span>
                </>
              ) : (
                <span className="text-xs text-muted">
                  برای نقاشی لمس کنید یا بکشید. هر پیکسل سه عدد است.
                </span>
              )}
            </p>
          )}
        </div>
        <div className="min-w-0 flex-1 overflow-auto">
          {!compact && (
            <div>
              {focusCell && focusRgb ? (
                <div className="rounded-lg border border-border bg-surface p-3">
                  <p className="mb-1 text-xs font-medium text-muted">
                    پیکسل [{toPersianDigits(focusCell[0])}، {toPersianDigits(focusCell[1])}]
                  </p>
                  <div className="flex items-center gap-2">
                    <div
                      className="h-8 w-8 rounded border border-border"
                      style={{
                        backgroundColor: grid[focusCell[0]][focusCell[1]],
                      }}
                    />
                    <div className="ltr-isolate font-mono text-sm">
                      [<span className="text-red-500">{focusRgb[0]}</span>,{" "}
                      <span className="text-green-600">{focusRgb[1]}</span>,{" "}
                      <span className="text-blue-500">{focusRgb[2]}</span>]
                    </div>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-muted">
                  نشانگر را روی هر پیکسل ببرید تا مقادیر <bdi>RGB</bdi> آن را ببینید؛ برای نقاشی کلیک کنید یا بکشید.
                </p>
              )}
            </div>
          )}
          <div
            ref={numbersListRef}
            className={`relative max-h-48 overflow-auto rounded border border-border bg-surface p-2 ${compact ? "" : "mt-2"}`}
          >
            {grid.map((row, r) => (
              <div
                key={r}
                data-row-index={r}
                className={`${r > 0 ? "mt-1 border-t border-border/50 pt-1" : ""}`}
              >
                <span className="me-1.5 text-[10px] font-medium text-muted/70">
                  ردیف {toPersianDigits(r)}
                </span>
                <div className="ltr-isolate flex flex-wrap gap-1">
                  {row.map((color, c) => {
                    const [rv, gv, bv] = hexToRgb(color);
                    const isFlashing = flashCell === `${r}-${c}`;
                    return (
                      <span
                        key={c}
                        className={`inline-flex w-[5.5rem] cursor-default items-center gap-1 rounded-full border px-1.5 py-0.5 font-mono text-[10px] leading-tight text-muted transition-colors duration-300 ${
                          isFlashing
                            ? "border-accent/30 bg-accent/20"
                            : "border-border bg-widget-bg hover:border-accent/40 hover:bg-accent/5"
                        }`}
                        onPointerEnter={(e) => {
                          if (e.pointerType === "mouse") setHighlightedCell(`${r}-${c}`);
                        }}
                        onPointerLeave={(e) => {
                          if (e.pointerType === "mouse") setHighlightedCell(null);
                        }}
                        onClick={() =>
                          setHighlightedCell((prev) =>
                            prev === `${r}-${c}` ? null : `${r}-${c}`
                          )
                        }
                      >
                        <span
                          className="inline-block h-2.5 w-2.5 rounded-sm border border-border/50"
                          style={{ backgroundColor: color }}
                        />
                        {String(rv).padStart(3, "\u2007")},{String(gv).padStart(3, "\u2007")},{String(bv).padStart(3, "\u2007")}
                      </span>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

type ColorMode = "rgb" | "cmy";

function ColorTab() {
  const [r, setR] = useState(59);
  const [g, setG] = useState(130);
  const [b, setB] = useState(246);
  const [mode, setMode] = useState<ColorMode>("rgb");

  const hex = `#${r.toString(16).padStart(2, "0")}${g.toString(16).padStart(2, "0")}${b.toString(16).padStart(2, "0")}`;

  const c = 255 - r;
  const m = 255 - g;
  const y = 255 - b;

  const setFromCmy = (cc: number, mm: number, yy: number) => {
    setR(255 - cc);
    setG(255 - mm);
    setB(255 - yy);
  };

  return (
    <div>
      <div className="mb-4 flex items-center gap-4">
        <div
          className="h-24 w-24 shrink-0 rounded-xl border border-border shadow-inner"
          style={{ backgroundColor: hex }}
        />
        <div>
          <div className="ltr-isolate font-mono text-lg font-semibold text-foreground">
            {mode === "rgb" ? (
              <>
                [<span className="text-red-500">{r}</span>,{" "}
                <span className="text-green-600">{g}</span>,{" "}
                <span className="text-blue-500">{b}</span>]
              </>
            ) : (
              <>
                [<span className="text-cyan-500">{c}</span>,{" "}
                <span className="text-pink-500">{m}</span>,{" "}
                <span className="text-yellow-500">{y}</span>]
              </>
            )}
          </div>
          <div className="mt-1 flex gap-1.5">
            <button
              onClick={() => setMode("rgb")}
              className={`rounded-full px-2.5 py-0.5 text-xs font-medium transition-colors ${
                mode === "rgb" ? "bg-accent text-white" : "bg-surface text-muted hover:text-foreground"
              }`}
            >
              نور (RGB)
            </button>
            <button
              onClick={() => setMode("cmy")}
              className={`rounded-full px-2.5 py-0.5 text-xs font-medium transition-colors ${
                mode === "cmy" ? "bg-accent text-white" : "bg-surface text-muted hover:text-foreground"
              }`}
            >
              رنگ نقاشی (CMY)
            </button>
          </div>
        </div>
      </div>
      {mode === "rgb" ? (
        <div className="space-y-3">
          <SliderControl
            label={<span className="inline-flex items-center gap-1.5"><span className="inline-block h-3 w-3 rounded-full border border-border/50" style={{ backgroundColor: "#ef4444" }} />قرمز</span>}
            value={r}
            min={0}
            max={255}
            step={1}
            onChange={setR}
            formatValue={(v) => String(Math.round(v))}
          />
          <SliderControl
            label={<span className="inline-flex items-center gap-1.5"><span className="inline-block h-3 w-3 rounded-full border border-border/50" style={{ backgroundColor: "#22c55e" }} />سبز</span>}
            value={g}
            min={0}
            max={255}
            step={1}
            onChange={setG}
            formatValue={(v) => String(Math.round(v))}
          />
          <SliderControl
            label={<span className="inline-flex items-center gap-1.5"><span className="inline-block h-3 w-3 rounded-full border border-border/50" style={{ backgroundColor: "#3b82f6" }} />آبی</span>}
            value={b}
            min={0}
            max={255}
            step={1}
            onChange={setB}
            formatValue={(v) => String(Math.round(v))}
          />
        </div>
      ) : (
        <div className="space-y-3">
          <SliderControl
            label={<span className="inline-flex items-center gap-1.5"><span className="inline-block h-3 w-3 rounded-full border border-border/50" style={{ backgroundColor: "#06b6d4" }} />فیروزه‌ای</span>}
            value={c}
            min={0}
            max={255}
            step={1}
            onChange={(v) => setFromCmy(Math.round(v), m, y)}
            formatValue={(v) => String(Math.round(v))}
          />
          <SliderControl
            label={<span className="inline-flex items-center gap-1.5"><span className="inline-block h-3 w-3 rounded-full border border-border/50" style={{ backgroundColor: "#ec4899" }} />سرخابی</span>}
            value={m}
            min={0}
            max={255}
            step={1}
            onChange={(v) => setFromCmy(c, Math.round(v), y)}
            formatValue={(v) => String(Math.round(v))}
          />
          <SliderControl
            label={<span className="inline-flex items-center gap-1.5"><span className="inline-block h-3 w-3 rounded-full border border-border/50" style={{ backgroundColor: "#eab308" }} />زرد</span>}
            value={y}
            min={0}
            max={255}
            step={1}
            onChange={(v) => setFromCmy(c, m, Math.round(v))}
            formatValue={(v) => String(Math.round(v))}
          />
        </div>
      )}
      <div className="mt-4 rounded-lg border-s-4 border-accent bg-accent/5 px-4 py-3 text-sm text-muted">
        <p>
          احتمالاً با ترکیب <strong className="text-foreground">رنگ نقاشی</strong> بیشتر آشنا هستید تا ترکیب <strong className="text-foreground">نور</strong>. این دو متفاوت کار می‌کنند: ترکیب رنگ قرمز و سبز قهوه‌ای می‌شود، اما ترکیب نور قرمز و سبز رنگ زرد می‌سازد! کامپیوترها معمولاً از ترکیب نور (قرمز، سبز، آبی) استفاده می‌کنند چون نمایشگرها نور می‌تابانند.
        </p>
      </div>
    </div>
  );
}

const SOUND_PRESETS = [
  { label: "«اییی»", f1: 270, f2: 2300 },
  { label: "«آآآ»", f1: 730, f2: 1090 },
  { label: "«اووو»", f1: 300, f2: 870 },
  { label: "«مممم»", f1: 250, f2: 800 },
];

function buildFormantGraph(
  actx: BaseAudioContext,
  pitch: number,
  f1: number,
  f2: number
) {
  const osc = actx.createOscillator();
  osc.type = "sawtooth";
  osc.frequency.value = pitch;

  const makeFormant = (freq: number, q: number, gain: number) => {
    const filter = actx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = freq;
    filter.Q.value = q;
    const g = actx.createGain();
    g.gain.value = gain;
    osc.connect(filter);
    filter.connect(g);
    return { filter, gain: g };
  };

  const formant1 = makeFormant(f1, 8, 1.0);
  const formant2 = makeFormant(f2, 12, 0.5);
  const formant3 = makeFormant(2800, 12, 0.3);

  const masterGain = actx.createGain();
  masterGain.gain.value = 0.25;

  formant1.gain.connect(masterGain);
  formant2.gain.connect(masterGain);
  formant3.gain.connect(masterGain);

  return { osc, filter1: formant1.filter, filter2: formant2.filter, masterGain };
}

function drawWaveform(
  canvas: HTMLCanvasElement,
  data: Float32Array,
  selectedIdx: number | null = null
) {
  const ctx = canvas.getContext("2d")!;
  const w = canvas.width;
  const h = canvas.height;

  const style = getComputedStyle(canvas);
  const accentColor =
    style.getPropertyValue("--color-accent").trim() || "#3b82f6";
  const mutedColor =
    style.getPropertyValue("--color-muted").trim() || "#888";
  const fgColor =
    style.getPropertyValue("--color-foreground").trim() || "#333";

  let min = Infinity,
    max = -Infinity;
  for (let i = 0; i < data.length; i++) {
    if (data[i] < min) min = data[i];
    if (data[i] > max) max = data[i];
  }
  const range = max - min || 0.001;
  const pad = range * 0.08;
  const yMin = min - pad;
  const yMax = max + pad;
  const yRange = yMax - yMin;

  ctx.clearRect(0, 0, w, h);

  const zeroY = ((yMax - 0) / yRange) * h;
  ctx.beginPath();
  ctx.strokeStyle = mutedColor;
  ctx.lineWidth = 0.5;
  ctx.setLineDash([4, 4]);
  ctx.moveTo(0, zeroY);
  ctx.lineTo(w, zeroY);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.beginPath();
  ctx.strokeStyle = accentColor;
  ctx.lineWidth = 2;
  const step = data.length / w;
  for (let x = 0; x < w; x++) {
    const i = Math.floor(x * step);
    const v = data[i];
    const y = ((yMax - v) / yRange) * h;
    if (x === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();

  if (selectedIdx !== null && selectedIdx >= 0 && selectedIdx < data.length) {
    const markerX = (selectedIdx / data.length) * w;
    const v = data[selectedIdx];
    const markerY = ((yMax - v) / yRange) * h;

    ctx.beginPath();
    ctx.strokeStyle = fgColor;
    ctx.lineWidth = 1;
    ctx.globalAlpha = 0.3;
    ctx.moveTo(markerX, 0);
    ctx.lineTo(markerX, h);
    ctx.stroke();
    ctx.globalAlpha = 1;

    ctx.beginPath();
    ctx.fillStyle = accentColor;
    ctx.strokeStyle = "white";
    ctx.lineWidth = 2;
    ctx.arc(markerX, markerY, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
}

const SAMPLES_WINDOW = 20;

function SoundTab() {
  const [pitch, setPitch] = useState(150);
  const [f1, setF1] = useState(730);
  const [f2, setF2] = useState(1090);
  const [isPlaying, setIsPlaying] = useState(false);
  const [waveformData, setWaveformData] = useState<Float32Array | null>(null);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);

  const audioRef = useRef<{
    ctx: AudioContext;
    osc: OscillatorNode;
    filter1: BiquadFilterNode;
    filter2: BiquadFilterNode;
    masterGain: GainNode;
    analyser: AnalyserNode;
  } | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const togglePlay = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.osc.stop();
      audioRef.current.ctx.close();
      audioRef.current = null;
      setIsPlaying(false);
      return;
    }

    const ctx = new AudioContext();
    const { osc, filter1, filter2, masterGain } = buildFormantGraph(
      ctx,
      pitch,
      f1,
      f2
    );

    const analyser = ctx.createAnalyser();
    analyser.fftSize = 2048;

    masterGain.connect(analyser);
    analyser.connect(ctx.destination);

    osc.start();

    audioRef.current = { ctx, osc, filter1, filter2, masterGain, analyser };
    setIsPlaying(true);
  }, [pitch, f1, f2]);

  useEffect(() => {
    if (!audioRef.current) return;
    const t = audioRef.current.ctx.currentTime;
    audioRef.current.osc.frequency.setTargetAtTime(pitch, t, 0.02);
    audioRef.current.filter1.frequency.setTargetAtTime(f1, t, 0.02);
    audioRef.current.filter2.frequency.setTargetAtTime(f2, t, 0.02);
  }, [pitch, f1, f2]);

  useEffect(() => {
    let cancelled = false;

    const sampleRate = 44100;
    const settleTime = 0.1;
    const displayDuration = 0.04;
    const renderDuration = settleTime + displayDuration + 0.02;
    const totalSamples = Math.ceil(renderDuration * sampleRate);
    const settleEnd = Math.ceil(settleTime * sampleRate);
    const displaySampleCount = Math.ceil(displayDuration * sampleRate);

    const offlineCtx = new OfflineAudioContext(1, totalSamples, sampleRate);
    const { osc, masterGain } = buildFormantGraph(offlineCtx, pitch, f1, f2);
    masterGain.connect(offlineCtx.destination);
    osc.start();

    offlineCtx.startRendering().then((buffer) => {
      if (cancelled) return;
      const fullData = buffer.getChannelData(0);

      let peakIdx = settleEnd;
      let peakVal = -Infinity;
      const periodSamples = Math.ceil(sampleRate / pitch);
      const searchEnd = Math.min(settleEnd + periodSamples * 2, fullData.length - displaySampleCount);
      for (let i = settleEnd; i < searchEnd; i++) {
        if (fullData[i] > peakVal) {
          peakVal = fullData[i];
          peakIdx = i;
        }
      }
      let startIdx = peakIdx;
      for (let i = peakIdx; i >= settleEnd; i--) {
        if (fullData[i] <= 0 && fullData[i + 1] > 0) {
          startIdx = i;
          break;
        }
      }

      const data = fullData.slice(startIdx, startIdx + displaySampleCount);
      setWaveformData(data);
      setSelectedIdx(null);
    });

    return () => {
      cancelled = true;
    };
  }, [pitch, f1, f2]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !waveformData) return;
    drawWaveform(canvas, waveformData, selectedIdx);
  }, [waveformData, selectedIdx]);

  const handleCanvasClick = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      const canvas = canvasRef.current;
      if (!canvas || !waveformData) return;
      const rect = canvas.getBoundingClientRect();
      const cssX = e.clientX - rect.left;
      const idx = Math.round((cssX / rect.width) * (waveformData.length - 1));
      setSelectedIdx(Math.max(0, Math.min(idx, waveformData.length - 1)));
    },
    [waveformData]
  );

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        try {
          audioRef.current.osc.stop();
          audioRef.current.ctx.close();
        } catch {
          /* ignore */
        }
        audioRef.current = null;
      }
    };
  }, []);

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        {SOUND_PRESETS.map((p) => (
          <button
            key={p.label}
            onClick={() => {
              setF1(p.f1);
              setF2(p.f2);
            }}
            className={`rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors ${
              f1 === p.f1 && f2 === p.f2
                ? "border-accent bg-accent/10 text-accent"
                : "border-border text-muted hover:border-foreground/30 hover:text-foreground"
            }`}
          >
            {p.label}
          </button>
        ))}
        <button
          onClick={togglePlay}
          className={`ms-auto rounded-lg px-4 py-1.5 text-sm font-semibold text-white transition-colors ${
            isPlaying
              ? "bg-red-500 hover:bg-red-600"
              : "bg-accent hover:opacity-90"
          }`}
          aria-label={isPlaying ? "توقف صدا" : "پخش صدا"}
        >
          {isPlaying ? "■ توقف" : "▶ پخش"}
        </button>
      </div>

      <div className="ltr-isolate mb-4 overflow-hidden rounded-lg border border-border bg-surface">
        <canvas
          ref={canvasRef}
          width={500}
          height={120}
          className="w-full cursor-crosshair"
          style={{ height: "100px" }}
          onClick={handleCanvasClick}
        />
      </div>

      <div className="mb-4 space-y-3">
        <SliderControl
          label="زیر و بمی (Pitch)"
          value={pitch}
          min={80}
          max={300}
          step={1}
          onChange={setPitch}
          formatValue={(v) => `${Math.round(v)} Hz`}
        />
        <SliderControl
          label="فرکانس F1"
          value={f1}
          min={200}
          max={1000}
          step={1}
          onChange={setF1}
          formatValue={(v) => `${Math.round(v)} Hz`}
        />
        <SliderControl
          label="فرکانس F2"
          value={f2}
          min={500}
          max={3000}
          step={1}
          onChange={setF2}
          formatValue={(v) => `${Math.round(v)} Hz`}
        />
      </div>

      {waveformData && (() => {
        const winStart =
          selectedIdx !== null
            ? Math.max(
                0,
                Math.min(
                  selectedIdx - Math.floor(SAMPLES_WINDOW / 2),
                  waveformData.length - SAMPLES_WINDOW
                )
              )
            : 0;
        const highlightPos =
          selectedIdx !== null ? selectedIdx - winStart : null;

        return (
          <div className="rounded border border-border bg-surface p-2">
            <p className="mb-1 text-xs font-medium text-muted">
              نمونه‌های فشار هوا (۴۴٬۱۰۰ نمونه در ثانیه)
              {selectedIdx !== null && (
                <span>
                  {" "}، نمونه شماره {toPersianDigits(selectedIdx)} ={" "}
                  <span className="ltr-isolate font-mono font-semibold text-accent">
                    {waveformData[selectedIdx].toFixed(4)}
                  </span>
                </span>
              )}
              :
            </p>
            <p className="ltr-isolate font-mono text-[10px] leading-tight text-muted">
              {winStart > 0 && "... "}
              [
              {Array.from(waveformData.slice(winStart, winStart + SAMPLES_WINDOW)).map(
                (s, i) => (
                  <span key={i}>
                    {i > 0 && ", "}
                    <span
                      className={
                        i === highlightPos
                          ? "rounded bg-accent/20 px-0.5 font-bold text-accent"
                          : ""
                      }
                    >
                      {s.toFixed(3)}
                    </span>
                  </span>
                )
              )}
              , ...]
            </p>
            {selectedIdx === null && (
              <p className="mt-1 text-[11px] text-muted/70">
                روی موج صوتی کلیک کنید تا مقدار هر نمونه را ببینید
              </p>
            )}
          </div>
        );
      })()}
    </div>
  );
}

const TABS: { id: Tab; label: string }[] = [
  { id: "text", label: "متن" },
  { id: "color", label: "رنگ" },
  { id: "image", label: "تصویر" },
  { id: "sound", label: "صدا" },
];

export function NumbersEverywhere() {
  const [activeTab, setActiveTab] = useState<Tab>("text");
  const [resetKey, setResetKey] = useState(0);

  const handleReset = () => {
    setActiveTab("text");
    setResetKey((k) => k + 1);
  };

  return (
    <WidgetContainer
      title="اعداد در همه‌جا"
      description="هر چیزی که کامپیوتر با آن کار می‌کند در نهایت فقط عدد است"
      onReset={handleReset}
    >
      <WidgetTabs tabs={TABS} activeTab={activeTab} onTabChange={setActiveTab} />
      {activeTab === "text" && <TextTab key={resetKey} />}
      {activeTab === "image" && <ImageTab key={resetKey} />}
      {activeTab === "color" && <ColorTab key={resetKey} />}
      {activeTab === "sound" && <SoundTab key={resetKey} />}
    </WidgetContainer>
  );
}
