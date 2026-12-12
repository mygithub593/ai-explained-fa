"use client";

import { useState, useMemo, useCallback } from "react";
import { WidgetContainer } from "../shared/WidgetContainer";
import { SliderControl } from "../shared/SliderControl";

const COMPARISONS = [
  { label: "تعداد واژه‌ها در یک کتاب", exponent: 5 },
  { label: "تعداد واژه‌ها در ویکی‌پدیا", exponent: 9 },
  { label: "تعداد واژه‌ها در کل اینترنت", exponent: 13 },
  { label: "تعداد اتم‌ها در جهان قابل مشاهده", exponent: 80 },
];

export function NgramExplosion() {
  const [contextSize, setContextSize] = useState(2);
  const [vocabSize, setVocabSize] = useState(1000);

  const resetState = useCallback(() => {
    setContextSize(2);
    setVocabSize(1000);
  }, []);

  const { exponent, mantissa, exactSmall } = useMemo(() => {
    const log10 = contextSize * Math.log10(vocabSize);
    const exp = Math.floor(log10);
    const mant = Math.pow(10, log10 - exp);
    // For small results, show exact number
    if (exp <= 9) {
      return {
        exponent: exp,
        mantissa: mant.toFixed(2),
        exactSmall: Math.pow(vocabSize, contextSize),
      };
    }
    return { exponent: exp, mantissa: mant.toFixed(2), exactSmall: null };
  }, [contextSize, vocabSize]);

  const intensity = Math.min(exponent / 80, 1);

  const exceedsText = exponent > 13;

  return (
    <WidgetContainer
      title="انفجار ترکیبی ان‌گرم"
      description="برای یک اندازه بافت مشخص، چند بافت ممکن وجود دارد؟"
      onReset={resetState}
    >
      <div className="space-y-4">
        <SliderControl
          label="اندازه بافت (n)"
          value={contextSize}
          min={1}
          max={10}
          step={1}
          onChange={setContextSize}
          formatValue={(v) => v.toLocaleString("fa-IR")}
        />

        <SliderControl
          label="اندازه دایره واژگان"
          value={vocabSize}
          min={100}
          max={100000}
          step={100}
          onChange={setVocabSize}
          formatValue={(v) => v.toLocaleString("fa-IR")}
        />

        {/* Formula */}
        <div className="text-center">
          <div className="mb-1 flex items-center justify-center gap-1.5 text-xs text-muted">
            <span className="ltr-isolate font-mono" dir="ltr">
              {vocabSize.toLocaleString("en-US")}
              <sup className="text-[10px] sm:text-[9px]">{contextSize}</sup>
            </span>
            <span>= تعداد بافت‌های ممکن</span>
          </div>
          <div
            className="ltr-isolate font-mono text-3xl font-bold transition-colors duration-300"
            dir="ltr"
            style={{
              color: `color-mix(in srgb, var(--color-foreground) ${Math.round((1 - intensity) * 100)}%, var(--color-error) ${Math.round(intensity * 100)}%)`,
            }}
          >
            {exactSmall !== null ? (
              exactSmall.toLocaleString("en-US")
            ) : (
              <>
                {mantissa} &times; 10<sup>{exponent.toLocaleString("en-US")}</sup>
              </>
            )}
          </div>
          <div className="mt-1 text-xs text-muted">
            بافت یکتای {contextSize.toLocaleString("fa-IR")} واژه‌ای
          </div>
        </div>

        {/* Comparison bars */}
        <div className="space-y-1.5">
          {COMPARISONS.map((comp) => {
            const exceeded = exponent >= comp.exponent;
            return (
              <div
                key={comp.label}
                className={`flex items-center justify-between rounded-md px-3 py-1.5 text-xs transition-all duration-300 ${
                  exceeded
                    ? "bg-error/10 text-error font-medium"
                    : "bg-surface text-muted"
                }`}
              >
                <span>{comp.label}</span>
                <span className="ltr-isolate font-mono" dir="ltr">
                  ~10<sup className="text-[10px] sm:text-[9px]">{comp.exponent}</sup>
                  {exceeded && " \u2713"}
                </span>
              </div>
            );
          })}
        </div>

        {exceedsText && (
          <div className="rounded-lg bg-error/10 px-4 py-3 text-center text-sm font-medium text-error">
            در کل دنیا به‌اندازه کافی متن وجود ندارد که همه ترکیب‌های{" "}
            {contextSize.toLocaleString("fa-IR")} واژه‌ای را دیده باشیم. به رویکرد هوشمندانه‌تری نیاز داریم.
          </div>
        )}
      </div>
    </WidgetContainer>
  );
}
