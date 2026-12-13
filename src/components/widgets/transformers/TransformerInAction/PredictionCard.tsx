"use client";

import type { PredictionRow } from "./types";
import { toPersianDigits } from "@/lib/persian";

interface PredictionCardProps {
  predictions: PredictionRow[];
  predictionSlotToken: string;
  finalRep: string;
  answerEmbedding: { token: string; description: string };
}

export function PredictionCard({
  predictions,
  predictionSlotToken,
  finalRep,
  answerEmbedding,
}: PredictionCardProps) {
  const max = Math.max(...predictions.map((p) => p.probability));
  return (
    <div className="flex flex-col gap-4">
      <div className="rounded-lg border border-border bg-foreground/[0.03] p-4 text-sm">
        <div className="mb-2 text-xs font-medium text-muted">
          بازنماییِ نهاییِ ورودی به مرحلهٔ پیش‌بینی
        </div>
        <div className="mb-2 text-sm text-muted">
          مدل این بازنمایی را از آخرین واژه، یعنی{" "}
          <span className="ltr-isolate inline-block font-mono text-foreground">«{predictionSlotToken}»</span>، می‌خواند:
        </div>
        <div className="mb-3 border-s-4 border-green-500 bg-green-50 dark:bg-green-950/40 px-3 py-2 text-sm text-foreground dark:bg-green-900/20">
          {finalRep}
        </div>

        <div className="mb-3 rounded border-s-4 border-purple-400 bg-purple-50 dark:bg-purple-950/40 px-3 py-2 dark:bg-purple-900/20">
          <div className="text-xs font-medium text-purple-900 dark:text-purple-300">
            امبدینگِ مدل دربارهٔ «{answerEmbedding.token}» چه می‌گوید
          </div>
          <div className="mt-1">{answerEmbedding.description}</div>
        </div>

        <div className="text-sm text-foreground/70">
          بازنماییِ انباشته‌شدهٔ «blue» شباهت بسیار زیادی به این امبدینگ دارد؛ به همین دلیل واژه‌های «planet» (سیاره) و «Earth» (زمین) در صدر گزینه‌ها قرار می‌گیرند.
        </div>
      </div>

      <div className="rounded-lg border border-border bg-foreground/[0.03] p-4 text-sm">
        <div className="mb-3 text-xs font-medium text-muted">
          پیش‌بینی · برترین گزینه‌ها برای توکن بعدی
        </div>
        <div className="grid gap-1.5">
          {predictions.map((pred) => (
            <div key={pred.token} className="grid grid-cols-[100px_1fr_50px] items-center gap-2">
              <span className="ltr-isolate font-mono text-sm font-medium">{pred.token}</span>
              <div className="h-2 rounded bg-surface">
                <div
                  className="h-2 rounded bg-accent"
                  style={{ width: `${(pred.probability / max) * 100}%` }}
                />
              </div>
              <span className="text-end text-sm font-medium text-muted">
                {toPersianDigits(Math.round(pred.probability * 100))}٪
              </span>
            </div>
          ))}
        </div>
        <div className="mt-3 text-xs text-muted">
          احتمال‌های نمایشی: این یک مثال آموزشیِ دست‌ساز است، نه خروجیِ اجرای یک مدل واقعی.
        </div>
      </div>
    </div>
  );
}
