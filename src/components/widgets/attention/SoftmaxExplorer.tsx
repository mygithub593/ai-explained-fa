"use client";

import { useState, useCallback } from "react";
import { WidgetContainer } from "../shared/WidgetContainer";

/* ------------------------------------------------------------------ */
/*  Math                                                              */
/* ------------------------------------------------------------------ */

function softmax(scores: number[]): number[] {
  const max = Math.max(...scores);
  const exps = scores.map((s) => Math.exp(s - max));
  const sum = exps.reduce((a, b) => a + b, 0);
  return exps.map((e) => e / sum);
}

/* ------------------------------------------------------------------ */
/*  Presets                                                           */
/* ------------------------------------------------------------------ */

interface Preset {
  label: string;
  scores: number[];
  description: string;
}

const LABELS = ["A", "B", "C", "D"];
const COLORS = [
  "bg-blue-500",
  "bg-amber-500",
  "bg-emerald-500",
  "bg-purple-500",
];
const COLORS_LIGHT = [
  "bg-blue-200 dark:bg-blue-800",
  "bg-amber-200 dark:bg-amber-800",
  "bg-emerald-200 dark:bg-emerald-800",
  "bg-purple-200 dark:bg-purple-800",
];

const PRESETS: Preset[] = [
  {
    label: "امتیاز ۱",
    scores: [1, 0, 0, 0],
    description:
      "A امتیاز ۱ دارد و بقیه امتیاز ۰ گرفته‌اند. با این حال A فقط حدود ۴۷٪ می‌گیرد و هر صفر همچنان حدود ۱۸٪ سهم نگه می‌دارد. وقتی امتیازها کوچک باشند، سافت‌مکس تخت می‌ماند و حتی توکنی که امتیازی نداشته سهمی برای خود حفظ می‌کند.",
  },
  {
    label: "امتیاز ۹",
    scores: [9, 0, 0, 0],
    description:
      "همان الگو است، اما این بار A امتیاز ۹ دارد. اکنون A تقریباً تمام وزن را می‌برد و صفرها محو می‌شوند. امتیازهای بزرگ‌تر باعث تسلط برنده می‌شوند؛ به همین دلیل مدل‌ها پیش از سافت‌مکس امتیازهایشان را بزرگ‌تر می‌کنند.",
  },
  {
    label: "همه برابر",
    scores: [2, 2, 2, 2],
    description:
      "وقتی همه امتیازها برابر باشند، سافت‌مکس وزن را به‌طور مساوی تقسیم می‌کند: هر کدام ۲۵٪. هیچ‌کس صدای بلندتری از دیگری ندارد.",
  },
  {
    label: "متوسط، بقیه ساکت",
    scores: [3, 0, 0, 0],
    description:
      "A فقط به‌طور متوسط مطمئن است، اما هیچ‌کس دیگری چیزی نمی‌گوید. A به‌طور پیش‌فرض برنده می‌شود و با وجود اینکه امتیازش خیلی بزرگ نیست، بیشتر وزن را می‌گیرد.",
  },
  {
    label: "متوسط در برابر بلند",
    scores: [3, 8, 0, 0],
    description:
      "A داشت به‌راحتی برنده می‌شد، اما حالا B خیلی بلندتر فریاد می‌زند. B صدای A را می‌پوشاند و تقریباً کل وزن را می‌برد؛ صدای متوسط دیگر به چشم نمی‌آید.",
  },
  {
    label: "رقابت نزدیک",
    scores: [3, 2.5, 2, 0],
    description:
      "A کمی جلوتر است، اما B و C فاصله زیادی ندارند. سافت‌مکس وزن را میان هر سه پخش می‌کند و هیچ برنده مطلقی وجود ندارد.",
  },
  {
    label: "دو رقیب هم‌تراز",
    scores: [5, 5, 0, 0],
    description:
      "A و B مساوی هستند و هر دو خیلی بالاتر از C و D قرار دارند. سافت‌مکس به هر کدام حدود ۵۰٪ می‌دهد؛ یک تساوی در صدر.",
  },
];

/* ------------------------------------------------------------------ */
/*  Component                                                         */
/* ------------------------------------------------------------------ */

export function SoftmaxExplorer() {
  const [scores, setScores] = useState<number[]>([3, 1, 1, 0]);

  const weights = softmax(scores);

  const handleReset = useCallback(() => {
    setScores([3, 1, 1, 0]);
  }, []);

  const handleSlider = (idx: number, val: number) => {
    setScores((prev) => {
      const next = [...prev];
      next[idx] = val;
      return next;
    });
  };

  const maxWeight = Math.max(...weights);

  return (
    <WidgetContainer
      title="کاوشگر سافت‌مکس"
      description="لغزنده‌ها را جابه‌جا کنید تا امتیازهای خام تغییر کنند و ببینید سافت‌مکس چطور آن‌ها را به وزن تبدیل می‌کند."
      onReset={handleReset}
    >
      <div className="flex flex-col gap-5">
        {/* Presets */}
        <div className="flex flex-wrap gap-1.5">
          {PRESETS.map((p) => (
            <button
              key={p.label}
              onClick={() => setScores([...p.scores])}
              className="rounded-full bg-foreground/5 px-3 py-1 text-xs font-medium text-muted transition-colors hover:bg-foreground/10 hover:text-foreground"
            >
              {p.label}
            </button>
          ))}
        </div>

        {/* Sliders + bars */}
        <div className="grid gap-4">
          {scores.map((score, i) => {
            const w = weights[i];
            const barPct = Math.max((w / maxWeight) * 100, 2);
            return (
              <div key={i} className="grid grid-cols-[1.5rem_1fr_3.5rem] items-center gap-x-3 gap-y-1 sm:grid-cols-[2rem_1fr_4rem_1fr] sm:gap-3">
                {/* Label */}
                <span className="ltr-isolate text-center font-mono text-sm font-bold text-foreground">
                  {LABELS[i]}
                </span>

                {/* Slider */}
                <div className="ltr-isolate flex items-center gap-2">
                  <input
                    type="range"
                    min={-2}
                    max={10}
                    step={0.5}
                    value={score}
                    onChange={(e) => handleSlider(i, parseFloat(e.target.value))}
                    className="w-full accent-accent"
                  />
                  <span className="w-8 text-right font-mono text-xs text-muted">
                    {score.toFixed(1)}
                  </span>
                </div>

                {/* Weight */}
                <span className="ltr-isolate text-end font-mono text-sm font-bold">
                  {(w * 100).toFixed(1)}%
                </span>

                {/* Bar */}
                <div className={`col-span-2 col-start-2 h-3 rounded sm:col-span-1 sm:col-start-auto sm:h-6 ${COLORS_LIGHT[i]}`}>
                  <div
                    className={`h-full rounded ${COLORS[i]} transition-all duration-150`}
                    style={{ width: `${barPct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        {/* Formula */}
        <div className="rounded border border-border bg-foreground/[0.02] px-4 py-2.5 text-center">
          <span className="text-xs text-muted">فرمول ریاضی، اگر کنجکاوید: </span>
          <span className="ltr-isolate inline-block font-mono text-xs text-foreground/70">
            weight(i) = e<sup className="text-[10px] sm:text-[9px]">score(i)</sup> / Σ e<sup className="text-[10px] sm:text-[9px]">score(j)</sup>
          </span>
        </div>

        {/* Contextual description */}
        {(() => {
          const preset = PRESETS.find(
            (p) => p.scores.every((s, i) => Math.abs(s - scores[i]) < 0.01)
          );
          if (preset) {
            return (
              <div className="rounded-lg border border-accent/30 bg-accent/5 px-4 py-3 text-sm text-foreground">
                {preset.description}
              </div>
            );
          }
          return null;
        })()}
      </div>
    </WidgetContainer>
  );
}
