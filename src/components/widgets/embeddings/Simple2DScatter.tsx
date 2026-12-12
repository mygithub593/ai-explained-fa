"use client";

import { useState, useCallback, useMemo, useRef, useEffect } from "react";
import { WidgetContainer } from "../shared/WidgetContainer";
import { WidgetTabs } from "../shared/WidgetTabs";

interface WordPoint {
  word: string;
  category: "animal" | "vehicle" | "instrument" | "food" | "object";
  size: number;
  dangerous: number;
}

// For the Venn preset, a separate small dataset with hand-tuned positions.
interface VennPoint {
  word: string;
  category: "animal" | "food" | "both";
  vennX: number; // 0 = pure food, 5 = both, 10 = pure animal
  vennY: number; // size: 0 = small, 10 = big
}

// For the four-category presets — positions are hand-tuned.
interface QuadPoint {
  word: string;
  category: "wild" | "water" | "land" | "domestic" | "multi" | "animal" | "building" | "planet" | "instrument";
  quadX: number;
  quadY: number;
}

const VENN_WORDS: VennPoint[] = [
  // Pure animals — right side (x=7-9.5), various sizes
  { word: "مورچه", category: "animal", vennX: 8,   vennY: 0.5 },
  { word: "گربه",  category: "animal", vennX: 9,   vennY: 2.5 },
  { word: "سگ",    category: "animal", vennX: 7.5, vennY: 4 },
  { word: "اسب",   category: "animal", vennX: 9,   vennY: 7 },
  { word: "فیل",   category: "animal", vennX: 8,   vennY: 9.5 },

  // Pure foods — left side (x=0.5-3), various sizes
  { word: "انگور", category: "food", vennX: 1.5, vennY: 0.5 },
  { word: "سیب",   category: "food", vennX: 2.5, vennY: 1.5 },
  { word: "نان",   category: "food", vennX: 1,   vennY: 3 },
  { word: "کیک",   category: "food", vennX: 2,   vennY: 4 },
  { word: "پیتزا", category: "food", vennX: 1.5, vennY: 5.5 },

  // Both animal AND food — middle (x=4-6), various sizes
  { word: "میگو",   category: "both", vennX: 4.5, vennY: 1 },
  { word: "مرغ",    category: "both", vennX: 5.5, vennY: 3 },
  { word: "سالمون", category: "both", vennX: 4.5, vennY: 3.5 },
  { word: "اردک",   category: "both", vennX: 5.5, vennY: 4.5 },
  { word: "بره",    category: "both", vennX: 5,   vennY: 6 },
];

const SCATTER_WORDS: WordPoint[] = [
  // Animals
  { word: "مورچه", category: "animal", size: 0.5, dangerous: 0.3 },
  { word: "گربه",  category: "animal", size: 3,   dangerous: 1.5 },
  { word: "سگ",    category: "animal", size: 4.5, dangerous: 2.5 },
  { word: "اسب",   category: "animal", size: 7,   dangerous: 2 },
  { word: "خرس",   category: "animal", size: 8,   dangerous: 8.5 },
  { word: "کوسه",  category: "animal", size: 7.5, dangerous: 9 },
  { word: "فیل",   category: "animal", size: 9.5, dangerous: 3.5 },

  // Foods
  { word: "نان",   category: "food", size: 2,   dangerous: 0 },
  { word: "پیتزا", category: "food", size: 2.5, dangerous: 0 },
  { word: "کیک",   category: "food", size: 3.5, dangerous: 0 },
  { word: "سیب",   category: "food", size: 1,   dangerous: 0 },

  // Vehicles
  { word: "دوچرخه",  category: "vehicle", size: 3,   dangerous: 1 },
  { word: "خودرو",   category: "vehicle", size: 5.5, dangerous: 4 },
  { word: "کامیون",  category: "vehicle", size: 8,   dangerous: 5 },
  { word: "هواپیما", category: "vehicle", size: 9.5, dangerous: 6.5 },

  // Instruments
  { word: "فلوت",  category: "instrument", size: 1,   dangerous: 0 },
  { word: "گیتار", category: "instrument", size: 3.5, dangerous: 0 },
  { word: "پیانو", category: "instrument", size: 6.5, dangerous: 0 },

  // Objects
  { word: "چاقو", category: "object", size: 1.5, dangerous: 7 },
  { word: "تفنگ", category: "object", size: 1.5, dangerous: 10 },
];

const QUAD_WORDS: QuadPoint[] = [
  // Wild ↔ Water overlap (top center) — ocean wildlife
  { word: "کوسه",       category: "multi", quadX: 5,   quadY: 8.5 },
  { word: "نهنگ",       category: "multi", quadX: 4.5, quadY: 9.5 },
  { word: "عروس دریایی", category: "multi", quadX: 5.5, quadY: 9.5 },
  { word: "اسب دریایی",  category: "multi", quadX: 6,   quadY: 8 },

  // Wild ↔ Land overlap (left center) — land wildlife
  { word: "گرگ",    category: "multi", quadX: 1.5, quadY: 5.5 },
  { word: "گوزن",   category: "multi", quadX: 2.5, quadY: 5 },
  { word: "خرس",    category: "multi", quadX: 1.5, quadY: 4.5 },
  { word: "مورچه",  category: "multi", quadX: 2.5, quadY: 6 },
  { word: "موش کور", category: "multi", quadX: 1,   quadY: 5 },

  // Water ↔ Domestic overlap (right center) — pet fish
  { word: "ماهی قرمز", category: "multi", quadX: 8, quadY: 5 },

  // Land ↔ Domestic overlap (bottom center) — pets / farm animals
  { word: "گاو",    category: "multi", quadX: 5,   quadY: 2 },
  { word: "مرغ",    category: "multi", quadX: 5.5, quadY: 1 },
  { word: "گربه",   category: "multi", quadX: 4.5, quadY: 2.5 },
  { word: "همستر",  category: "multi", quadX: 6,   quadY: 1.5 },
  { word: "خرگوش",  category: "multi", quadX: 5,   quadY: 0.5 },

  // Center — animals genuinely spanning all four categories
  { word: "قورباغه", category: "multi", quadX: 4.5, quadY: 5.5 },
  { word: "اردک",    category: "multi", quadX: 5.5, quadY: 5 },
  { word: "لاک‌پشت", category: "multi", quadX: 5,   quadY: 4.5 },
];

const DISTINCT_WORDS: QuadPoint[] = [
  // Animals (top-left): slow→fast, small→big
  { word: "مورچه", category: "animal",     quadX: 1.3, quadY: 6.3 },
  { word: "گربه",  category: "animal",     quadX: 2.2, quadY: 6.8 },
  { word: "سگ",    category: "animal",     quadX: 2.8, quadY: 7.3 },
  { word: "اسب",   category: "animal",     quadX: 3.7, quadY: 8.0 },
  { word: "فیل",   category: "animal",     quadX: 1.6, quadY: 8.7 },

  // Buildings (top-right): old→modern, short→tall
  { word: "انبار",     category: "building", quadX: 6.4, quadY: 6.3 },
  { word: "کلیسا",     category: "building", quadX: 6.8, quadY: 7.4 },
  { word: "فانوس دریایی", category: "building", quadX: 7.4, quadY: 7.0 },
  { word: "خانه",      category: "building", quadX: 8.0, quadY: 6.7 },
  { word: "آسمان‌خراش", category: "building", quadX: 8.6, quadY: 8.7 },

  // Planets (bottom-left): near→far, small→big
  { word: "عطارد", category: "planet",     quadX: 1.3, quadY: 1.3 },
  { word: "زهره",  category: "planet",     quadX: 1.8, quadY: 1.8 },
  { word: "مریخ",  category: "planet",     quadX: 2.3, quadY: 1.5 },
  { word: "زحل",   category: "planet",     quadX: 3.4, quadY: 3.2 },
  { word: "مشتری", category: "planet",     quadX: 2.9, quadY: 3.7 },

  // Instruments (bottom-right): low→high pitch, small→big
  { word: "فلوت",  category: "instrument", quadX: 8.6, quadY: 1.3 },
  { word: "ویولن", category: "instrument", quadX: 7.8, quadY: 1.8 },
  { word: "گیتار", category: "instrument", quadX: 7.2, quadY: 2.6 },
  { word: "طبل",   category: "instrument", quadX: 6.5, quadY: 2.0 },
  { word: "پیانو", category: "instrument", quadX: 6.4, quadY: 3.6 },
];

// Per-quadrant axis labels for the "four distinct" preset
const DISTINCT_AXES: {
  label: string;
  fill: string;
  xLabel: [string, string]; // [low end, high end]
  yLabel: [string, string]; // [low end, high end]
  x1: number; x2: number; y1: number; y2: number;
}[] = [
  { label: "حیوانات",   fill: "#22c55e", xLabel: ["کند", "سریع"],   yLabel: ["کوچک", "بزرگ"],  x1: 0, x2: 5, y1: 5, y2: 10 },
  { label: "ساختمان‌ها", fill: "#3b82f6", xLabel: ["قدیمی", "مدرن"], yLabel: ["کوتاه", "بلند"], x1: 5, x2: 10, y1: 5, y2: 10 },
  { label: "سیاره‌ها",   fill: "#8b5cf6", xLabel: ["نزدیک", "دور"],  yLabel: ["کوچک", "بزرگ"],  x1: 0, x2: 5, y1: 0, y2: 5 },
  { label: "سازها",     fill: "#f97316", xLabel: ["بم", "زیر"],     yLabel: ["کوچک", "بزرگ"],  x1: 5, x2: 10, y1: 0, y2: 5 },
];

type PresetId = "animal-food" | "four-distinct" | "four-overlap";

interface PresetDef {
  id: PresetId;
  label: string;
  description: string;
}

const PRESETS: PresetDef[] = [
  {
    id: "animal-food",
    label: "حیوان یا غذا؟",
    description: "مرغ، سالمون و بره هم حیوان هستند و هم غذا، پس در ناحیه همپوشانی قرار می‌گیرند. دو بُعد به ما اجازه می‌دهد دسته‌های همپوشان را مثل یک نمودار ون نمایش دهیم.",
  },
  {
    id: "four-distinct",
    label: "چهار دسته مجزا",
    description: "هر ربع از همان دو عدد برای محورهای کاملاً متفاوتی استفاده می‌کند: اندازه و سرعت برای حیوانات، بلندی و قدمت برای ساختمان‌ها و به همین ترتیب. دسته تعیین می‌کند که بُعدها چه معنایی دارند، درست مثل نواحی خط اعداد در بخش تعاملی قبل.",
  },
  {
    id: "four-overlap",
    label: "چهار دسته همپوشان",
    description: "چهار ناحیه همپوشان برای حیوانات وحشی، آبزی، خشکی‌زی و اهلی. در محل تلاقی نواحی، حیوانات به چند دسته تعلق دارند: کوسه هم وحشی است هم آبزی، ماهی قرمز هم آبزی است هم اهلی. اما حتی دو بُعد هم کافی نیست: خرس وحشی و خشکی‌زی است، اما در این چیدمان دقیقاً کنار موش کور می‌افتد. برای جدا کردن آن‌ها به بُعدهای بیشتری نیاز داریم.",
  },
];

const CATEGORY_COLORS: Record<string, string> = {
  animal: "#22c55e",
  vehicle: "#3b82f6",
  instrument: "#f97316",
  food: "#ef4444",
  object: "#8b5cf6",
  both: "#a855f7",
  wild: "#ef4444",
  water: "#3b82f6",
  land: "#22c55e",
  domestic: "#f97316",
  multi: "#a855f7",
  building: "#3b82f6",
  planet: "#8b5cf6",
};

const CATEGORY_LABELS: Record<string, string> = {
  animal: "حیوانات",
  vehicle: "وسایل نقلیه",
  instrument: "سازها",
  food: "غذاها",
  object: "سایر",
  both: "حیوان + غذا",
  wild: "وحشی",
  water: "آبزی",
  land: "خشکی‌زی",
  domestic: "اهلی",
  multi: "چنددسته‌ای",
  building: "ساختمان‌ها",
  planet: "سیاره‌ها",
};

const MARGIN = { top: 20, right: 20, bottom: 40, left: 50 };

function placeLabels(points: { word: string; cx: number; cy: number }[]) {
  const CHAR_W = 6.5;
  const H = 13;
  type Box = { l: number; r: number; t: number; b: number };
  const obstacles: Box[] = points.map((p) => ({ l: p.cx - 6, r: p.cx + 6, t: p.cy - 6, b: p.cy + 6 }));
  const overlap = (a: Box, b: Box) =>
    Math.max(0, Math.min(a.r, b.r) - Math.max(a.l, b.l)) * Math.max(0, Math.min(a.b, b.b) - Math.max(a.t, b.t));
  const result = new Map<string, { x: number; y: number; anchor: "middle" | "start" | "end" }>();
  const sorted = [...points].sort((a, b) => a.cy - b.cy || a.cx - b.cx);
  for (const p of sorted) {
    const w = p.word.length * CHAR_W;
    const candidates = [
      { x: p.cx, y: p.cy - 10, anchor: "middle" as const, l: p.cx - w / 2 },
      { x: p.cx, y: p.cy + 19, anchor: "middle" as const, l: p.cx - w / 2 },
      { x: p.cx + 9, y: p.cy + 4, anchor: "start" as const, l: p.cx + 9 },
      { x: p.cx - 9, y: p.cy + 4, anchor: "end" as const, l: p.cx - 9 - w },
      { x: p.cx + 5, y: p.cy - 8, anchor: "start" as const, l: p.cx + 5 },
      { x: p.cx - 5, y: p.cy - 8, anchor: "end" as const, l: p.cx - 5 - w },
      { x: p.cx + 5, y: p.cy + 17, anchor: "start" as const, l: p.cx + 5 },
      { x: p.cx - 5, y: p.cy + 17, anchor: "end" as const, l: p.cx - 5 - w },
    ];
    const box = (c: (typeof candidates)[number]): Box => ({ l: c.l, r: c.l + w, t: c.y - H + 2, b: c.y + 2 });
    const others = obstacles.filter((o) => !(o.l === p.cx - 6 && o.t === p.cy - 6));
    let best = candidates[0];
    let bestCost = Infinity;
    for (const c of candidates) {
      const bb = box(c);
      const cost = others.reduce((sum, o) => sum + overlap(bb, o), 0);
      if (cost < bestCost) {
        best = c;
        bestCost = cost;
        if (cost === 0) break;
      }
    }
    obstacles.push(box(best));
    result.set(p.word, { x: best.x, y: best.y, anchor: best.anchor });
  }
  return result;
}

export function Simple2DScatter() {
  const [activePreset, setActivePreset] = useState<PresetId>("animal-food");
  const [hoveredWord, setHoveredWord] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [dims, setDims] = useState({ width: 500, height: 400 });

  useEffect(() => {
    if (!containerRef.current) return;
    const obs = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = entry.contentRect.width;
        setDims({ width: w, height: w < 500 ? w : Math.min(w * 0.75, 450) });
      }
    });
    obs.observe(containerRef.current);
    return () => obs.disconnect();
  }, []);

  const preset = PRESETS.find((p) => p.id === activePreset) ?? PRESETS[0];

  const tabs = useMemo(
    () => PRESETS.map((p) => ({ id: p.id, label: p.label })),
    [],
  );
  const isVenn = preset.id === "animal-food";
  const isQuad = preset.id === "four-overlap";
  const isDistinct = preset.id === "four-distinct";
  const isQuadLike = isQuad || isDistinct;

  const resetState = useCallback(() => {
    setActivePreset("animal-food");
    setHoveredWord(null);
  }, []);

  const plotW = dims.width - MARGIN.left - MARGIN.right;
  const plotH = dims.height - MARGIN.top - MARGIN.bottom;

  const xScale = (v: number) => MARGIN.left + (v / 10) * plotW;
  const yScale = (v: number) => dims.height - MARGIN.bottom - (v / 10) * plotH;

  const visibleCategories = isDistinct
    ? ["animal", "building", "planet", "instrument"]
    : isQuad
    ? ["multi"]
    : isVenn
      ? ["animal", "food", "both"]
      : ["animal", "vehicle", "instrument", "food", "object"];

  const plotTop = MARGIN.top;
  const plotBottom = dims.height - MARGIN.bottom;

  const points: { word: string; cx: number; cy: number; color: string }[] = [];
  if (isDistinct) {
    for (const entry of DISTINCT_WORDS) {
      points.push({
        word: entry.word,
        cx: xScale(entry.quadX),
        cy: yScale(entry.quadY),
        color: CATEGORY_COLORS[entry.category],
      });
    }
  } else if (isQuad) {
    for (const entry of QUAD_WORDS) {
      points.push({
        word: entry.word,
        cx: xScale(entry.quadX),
        cy: yScale(entry.quadY),
        color: CATEGORY_COLORS[entry.category],
      });
    }
  } else if (isVenn) {
    for (const entry of VENN_WORDS) {
      points.push({
        word: entry.word,
        cx: xScale(entry.vennX),
        cy: yScale(entry.vennY),
        color: CATEGORY_COLORS[entry.category],
      });
    }
  } else {
    for (const entry of SCATTER_WORDS) {
      points.push({
        word: entry.word,
        cx: xScale(entry.size),
        cy: yScale(entry.dangerous),
        color: CATEGORY_COLORS[entry.category],
      });
    }
  }

  const labelPositions = placeLabels(points);

  return (
    <WidgetContainer
      title="دو بُعد از معنا"
      description="واژه‌ها را با دو ویژگی به‌طور هم‌زمان رسم کنید. بین نماها جابه‌جا شوید تا روش‌های مختلف سازمان‌دهی معنا در دو بُعد را ببینید."
      onReset={resetState}
    >
      <WidgetTabs tabs={tabs} activeTab={activePreset} onTabChange={(id) => { setActivePreset(id); setHoveredWord(null); }} />

      {/* Legend */}
      <div className="mb-3 flex flex-wrap gap-3">
        {visibleCategories.map((cat) => (
          <div key={cat} className="flex items-center gap-1.5">
            <div className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: CATEGORY_COLORS[cat] }} />
            <span className="text-[11px] text-muted">{CATEGORY_LABELS[cat]}</span>
          </div>
        ))}
      </div>

      <div ref={containerRef} dir="ltr" className="ltr-isolate">
        <svg
          width={dims.width}
          height={dims.height}
          className="overflow-visible"
        >
          {/* Arrowhead marker for per-quadrant axes */}
          <defs>
            <marker id="arrowhead" markerWidth="6" markerHeight="4" refX="5" refY="2" orient="auto">
              <path d="M0,0 L6,2 L0,4" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.4" />
            </marker>
          </defs>

          {/* Grid lines (scatter and venn only) */}
          {!isQuadLike && [0, 2, 4, 6, 8, 10].map((v) => (
            <g key={v}>
              <line
                x1={xScale(v)} y1={MARGIN.top}
                x2={xScale(v)} y2={dims.height - MARGIN.bottom}
                stroke="var(--color-border)" strokeWidth={0.5} strokeDasharray="4,4" opacity={0.4}
              />
              <line
                x1={MARGIN.left} y1={yScale(v)}
                x2={dims.width - MARGIN.right} y2={yScale(v)}
                stroke="var(--color-border)" strokeWidth={0.5} strokeDasharray="4,4" opacity={0.4}
              />
            </g>
          ))}

          {/* Venn diagram: two overlapping rectangles */}
          {isVenn && (
            <>
              {/* Food region: x 0 → 6.5 */}
              <rect
                x={xScale(0)} y={plotTop}
                width={xScale(6.5) - xScale(0)} height={plotBottom - plotTop}
                fill="#ef4444" fillOpacity={0.06}
                stroke="#ef4444" strokeWidth={1.5} strokeDasharray="6,4" opacity={0.4}
                rx={4}
              />
              <text
                x={xScale(1.5)}
                y={plotTop + 16}
                textAnchor="middle"
                direction="rtl"
                className="text-[12px] font-semibold pointer-events-none select-none"
                fill="#ef4444" opacity={0.55}
              >
                غذا
              </text>

              {/* Animal region: x 3.5 → 10 */}
              <rect
                x={xScale(3.5)} y={plotTop}
                width={xScale(10) - xScale(3.5)} height={plotBottom - plotTop}
                fill="#22c55e" fillOpacity={0.06}
                stroke="#22c55e" strokeWidth={1.5} strokeDasharray="6,4" opacity={0.4}
                rx={4}
              />
              <text
                x={xScale(8.5)}
                y={plotTop + 16}
                textAnchor="middle"
                direction="rtl"
                className="text-[12px] font-semibold pointer-events-none select-none"
                fill="#22c55e" opacity={0.55}
              >
                حیوانات
              </text>

              {/* Overlap label */}
              <text
                x={xScale(5)}
                y={plotBottom - 6}
                textAnchor="middle"
                direction="rtl"
                className="text-[10px] font-medium pointer-events-none select-none"
                fill="#a855f7" opacity={0.65}
              >
                هر دو
              </text>
            </>
          )}

          {/* Four distinct categories: quadrants with per-category axes */}
          {isDistinct && (() => {
            return (
              <>
                {DISTINCT_AXES.map((q) => {
                  const sx = xScale(q.x1);
                  const sy = yScale(q.y2);
                  const sw = xScale(q.x2) - xScale(q.x1);
                  const sh = yScale(q.y1) - yScale(q.y2);
                  const cx = (xScale(q.x1) + xScale(q.x2)) / 2;
                  const inset = 28;
                  const axLeft = sx + inset;
                  const axRight = sx + sw - inset;
                  const axBottom = sy + sh - inset;
                  const axTop = sy + inset;
                  return (
                    <g key={q.label}>
                      <rect
                        x={sx} y={sy} width={sw} height={sh}
                        fill={q.fill} fillOpacity={0.06}
                        stroke={q.fill} strokeWidth={1.5} strokeDasharray="6,4" opacity={0.35}
                        rx={4}
                      />
                      <text
                        x={cx} y={sy + 14}
                        textAnchor="middle"
                        direction="rtl"
                        className="text-[11px] font-semibold pointer-events-none select-none"
                        fill={q.fill} opacity={0.65}
                      >
                        {q.label}
                      </text>
                      {/* X-axis */}
                      <line
                        x1={axLeft} y1={axBottom}
                        x2={axRight} y2={axBottom}
                        stroke={q.fill} strokeWidth={1} opacity={0.3}
                        markerEnd="url(#arrowhead)"
                      />
                      <text
                        x={axLeft + 2} y={axBottom + 11}
                        direction="rtl"
                        className="text-[9px] pointer-events-none select-none"
                        fill={q.fill} opacity={0.6}
                      >
                        {q.xLabel[0]}
                      </text>
                      <text
                        x={axRight - 2} y={axBottom + 11}
                        textAnchor="end"
                        direction="rtl"
                        className="text-[9px] pointer-events-none select-none"
                        fill={q.fill} opacity={0.6}
                      >
                        {q.xLabel[1]}
                      </text>
                      {/* Y-axis */}
                      <line
                        x1={axLeft} y1={axBottom}
                        x2={axLeft} y2={axTop}
                        stroke={q.fill} strokeWidth={1} opacity={0.3}
                        markerEnd="url(#arrowhead)"
                      />
                      <text
                        x={axLeft - 3} y={axBottom - 2}
                        textAnchor="end"
                        direction="rtl"
                        className="text-[9px] pointer-events-none select-none"
                        fill={q.fill} opacity={0.6}
                      >
                        {q.yLabel[0]}
                      </text>
                      <text
                        x={axLeft - 3} y={axTop + 4}
                        textAnchor="end"
                        direction="rtl"
                        className="text-[9px] pointer-events-none select-none"
                        fill={q.fill} opacity={0.6}
                      >
                        {q.yLabel[1]}
                      </text>
                    </g>
                  );
                })}
              </>
            );
          })()}

          {/* Four-category: four overlapping rectangles */}
          {isQuad && (() => {
            const rects = [
              { x1: 0, y1: 3.5, x2: 6.5, y2: 10,  fill: "#ef4444", label: "وحشی",    lx: 1.5, ly: 9.5 },
              { x1: 3.5, y1: 3.5, x2: 10, y2: 10, fill: "#3b82f6", label: "آبزی",    lx: 8.5, ly: 9.5 },
              { x1: 0, y1: 0, x2: 6.5, y2: 6.5,   fill: "#22c55e", label: "خشکی‌زی", lx: 1.5, ly: 0.5 },
              { x1: 3.5, y1: 0, x2: 10, y2: 6.5,  fill: "#f97316", label: "اهلی",    lx: 8.5, ly: 0.5 },
            ];
            return (
              <>
                {rects.map((r) => {
                  const sx = xScale(r.x1);
                  const sy = yScale(r.y2);
                  const sw = xScale(r.x2) - xScale(r.x1);
                  const sh = yScale(r.y1) - yScale(r.y2);
                  const labelY = yScale(r.ly);
                  return (
                    <g key={r.label}>
                      <rect
                        x={sx} y={sy} width={sw} height={sh}
                        fill={r.fill} fillOpacity={0.06}
                        stroke={r.fill} strokeWidth={1.5} strokeDasharray="6,4" opacity={0.35}
                        rx={4}
                      />
                      <text
                        x={xScale(r.lx)}
                        y={labelY}
                        textAnchor="middle"
                        direction="rtl"
                        className="text-[12px] font-semibold pointer-events-none select-none"
                        fill={r.fill} opacity={0.55}
                      >
                        {r.label}
                      </text>
                    </g>
                  );
                })}
              </>
            );
          })()}

          {/* Axes (scatter and venn only) */}
          {!isQuadLike && (
            <>
              <line
                x1={MARGIN.left} y1={dims.height - MARGIN.bottom}
                x2={dims.width - MARGIN.right} y2={dims.height - MARGIN.bottom}
                stroke="var(--color-foreground)" strokeWidth={1.5} opacity={0.3}
              />
              <line
                x1={MARGIN.left} y1={MARGIN.top}
                x2={MARGIN.left} y2={dims.height - MARGIN.bottom}
                stroke="var(--color-foreground)" strokeWidth={1.5} opacity={0.3}
              />

              {/* Axis labels */}
              <text
                x={dims.width / 2}
                y={dims.height - 5}
                textAnchor="middle"
                className="fill-muted text-[11px] font-medium"
              >
                {isVenn ? "غذا  \u2190  \u2192  حیوان" : "کوچک  \u2190  \u2192  بزرگ"}
              </text>
              <text
                x={12}
                y={dims.height / 2}
                textAnchor="middle"
                className="fill-muted text-[11px] font-medium"
                transform={`rotate(-90, 12, ${dims.height / 2})`}
              >
                {isVenn ? "کوچک  \u2190  \u2192  بزرگ" : "بی‌خطر  \u2190  \u2192  خطرناک"}
              </text>
            </>
          )}

          {/* Data points */}
          {points.map((pt) => {
            const label = labelPositions.get(pt.word) ?? { x: pt.cx, y: pt.cy - 10, anchor: "middle" };
            const isHovered = hoveredWord === pt.word;
            const dimmed = hoveredWord !== null && !isHovered;
            return (
              <g
                key={pt.word}
                onMouseEnter={() => setHoveredWord(pt.word)}
                onMouseLeave={() => setHoveredWord(null)}
                className="cursor-default"
              >
                <circle cx={pt.cx} cy={pt.cy} r={12} fill="transparent" />
                <circle
                  cx={pt.cx} cy={pt.cy}
                  r={isHovered ? 6 : 5}
                  fill={pt.color}
                  stroke={isHovered ? "var(--color-foreground)" : "white"}
                  strokeWidth={isHovered ? 2 : 1}
                  opacity={dimmed ? 0.25 : 1}
                />
                <text
                  x={label.x} y={label.y}
                  textAnchor={label.anchor}
                  direction="rtl"
                  className={`text-[11px] pointer-events-none select-none ${isHovered ? "font-bold" : "font-medium"}`}
                  fill={isHovered ? "var(--color-foreground)" : pt.color}
                  opacity={dimmed ? 0.25 : 1}
                >
                  {pt.word}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="mt-2 rounded-lg bg-surface p-3 text-xs text-muted">
        {preset.description}
      </div>
    </WidgetContainer>
  );
}
