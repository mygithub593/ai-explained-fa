"use client";

import type { HeadCard, HeadDef, TokenState } from "./types";
import { useIsPhone } from "../../shared/useMediaQuery";
import { toPersianDigits } from "@/lib/persian";

interface DetailCardProps {
  focalToken: TokenState;
  tokens: TokenState[];
  headDef: HeadDef | null;
  /** null -> no card to show at this layer (L0) or head is L0/Predict. */
  card: HeadCard | null;
  /** Output rep shown at the bottom (same for all heads of a layer, post-FFN). */
  outputRep: string | null;
  /** Layer label for section headers. */
  layerLabel: string;
  /** The focal token's rep at the layer immediately before the selected one. Null only at L0 / Predict. */
  previousRep: string | null;
}

export function DetailCard({
  focalToken,
  tokens,
  headDef,
  card,
  outputRep,
  layerLabel,
  previousRep,
}: DetailCardProps) {
  const compact = useIsPhone();
  // L0: no head, just show the embedding rep.
  if (!headDef) {
    return (
      <div className="rounded-lg border border-border bg-foreground/[0.03] p-4 text-sm">
        <div className="mb-1 text-xs font-medium text-muted">
          {layerLabel} · <span className="ltr-isolate inline-block">{focalToken.token}</span>
        </div>
        <div className="text-foreground/80">
          <span className="text-muted">امبدینگ:</span> <span>{focalToken.reps.L0}</span>
        </div>
      </div>
    );
  }

  // Head exists but did nothing for this token -> pass-through.
  if (!card) {
    return (
      <div className="rounded-lg border border-border bg-foreground/[0.03] p-4 text-sm">
        <div className="mb-3 text-xs font-medium text-muted">
          {layerLabel} · <span className="ltr-isolate inline-block">{focalToken.token}</span>
        </div>
        <div className="mb-3 text-muted">
          این سرِ توجه چیزی برای این توکن نمی‌کشد. بازنماییِ آن نسبت به لایهٔ قبل تغییری نکرده است.
        </div>

        {previousRep && (
          <div className="mb-3 rounded border-s-4 border-amber-400 bg-amber-50 dark:bg-amber-950/40 px-3 py-2 dark:bg-amber-900/20">
            <div className="text-xs font-medium text-amber-900 dark:text-amber-300">
              بازنماییِ قبلی
            </div>
            <div className="mt-1 font-medium">{previousRep}</div>
          </div>
        )}

        {outputRep && (
          <div className="rounded border-s-4 border-green-500 bg-green-50 dark:bg-green-950/40 px-3 py-2 dark:bg-green-900/20">
            <div className="text-xs font-medium text-green-900 dark:text-green-300">
              بازنماییِ جدید
            </div>
            <div className="mt-1 font-medium">{outputRep}</div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-border bg-foreground/[0.03] p-4 text-sm">
      <div className="mb-3 text-xs font-medium text-muted">
        {layerLabel} · <span className="ltr-isolate inline-block">{focalToken.token}</span>
      </div>

      {/* Previous Representation (full-width, quote-style box, amber accent).
          Read from previousRep (the focal token's actual rep at the prior layer)
          rather than card.inputRep, so the displayed text always matches the
          source of truth in the data file. */}
      <div className="mb-3 rounded border-s-4 border-amber-400 bg-amber-50 dark:bg-amber-950/40 px-3 py-2 dark:bg-amber-900/20">
        <div className="text-xs font-medium text-amber-900 dark:text-amber-300">
          بازنماییِ قبلی
        </div>
        <div className="mt-1 font-medium">{previousRep ?? card.inputRep}</div>
      </div>

      {/* Output rep */}
      {outputRep && (
        <div className="mb-3 rounded border-s-4 border-green-500 bg-green-50 dark:bg-green-950/40 px-3 py-2 dark:bg-green-900/20">
          <div className="text-xs font-medium text-green-900 dark:text-green-300">
            بازنماییِ جدید
          </div>
          <div className="mt-1 font-medium">{outputRep}</div>
        </div>
      )}

      {/* Q (or positional looking-for + bias) */}
      {card.kind === "content" ? (
        <div className="mb-3">
          <div className="text-xs font-medium text-muted">
            به دنبال
          </div>
          <div className="rounded bg-blue-50 dark:bg-blue-950/40 px-2 py-1 dark:bg-blue-900/30">
            {card.query}
          </div>
        </div>
      ) : (
        <div className="mb-3 flex flex-col gap-2">
          <div>
            <div className="text-xs font-medium text-muted">
              به دنبال
            </div>
            <div className="rounded bg-blue-50 dark:bg-blue-950/40 px-2 py-1 dark:bg-blue-900/30">
              هر چیزی
            </div>
          </div>
          <div>
            <div className="text-xs font-medium text-muted">
              سوگیریِ جایگاهی
            </div>
            <div className="rounded bg-blue-50 dark:bg-blue-950/40 px-2 py-1 dark:bg-blue-900/30">
              خیلی نزدیک
            </div>
          </div>
        </div>
      )}

      {/* Paying attention to */}
      {card.pulls.length > 0 && (
        <div className="mb-3">
          <div className="mb-1 text-xs font-medium text-muted">
            توجه به
          </div>
          {/* Phones: one small card per token. The four-column table squeezes
              the Value column to a word per line at phone width. */}
          {compact ? (
            <div className="flex flex-col gap-2">
              {card.pulls.map((pull) => (
                <div key={pull.fromTokenIndex} className="rounded border border-border bg-surface px-3 py-2">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="ltr-isolate font-semibold">{tokens[pull.fromTokenIndex].token}</span>
                    <span className="font-medium text-accent">{toPersianDigits(Math.round(pull.weight * 100))}٪</span>
                  </div>
                  {card.kind === "content" && (
                    <div className="mt-1 rounded bg-green-50 dark:bg-green-950/40 px-2 py-0.5 dark:bg-green-900/30">
                      <span className="text-[11px] font-medium text-muted">کلید: </span>
                      {pull.key}
                    </div>
                  )}
                  <div className="mt-1 rounded bg-yellow-50 dark:bg-yellow-950/40 px-2 py-0.5 dark:bg-yellow-900/30">
                    <span className="text-[11px] font-medium text-muted">مقدار: </span>
                    {pull.value}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <table className="w-full border-separate border-spacing-y-1 text-sm">
              <thead>
                <tr className="text-start text-xs font-medium text-muted">
                  <th className="px-2 py-1 text-start font-medium">توکن</th>
                  <th className="px-2 py-1 text-start font-medium">کلید</th>
                  <th className="px-2 py-1 text-start font-medium">مقدار</th>
                  <th className="px-2 py-1 text-end font-medium">وزن</th>
                </tr>
              </thead>
              <tbody>
                {card.pulls.map((pull) => {
                  const from = tokens[pull.fromTokenIndex];
                  return (
                    <tr key={pull.fromTokenIndex} className="align-top">
                      <td className="rounded-s border-y border-s border-border bg-surface px-2 py-1 font-medium">
                        <span className="ltr-isolate inline-block">{from.token}</span>
                      </td>
                      {card.kind === "content" ? (
                        <td className="border-y border-border bg-green-50 dark:bg-green-950/40 px-2 py-1 dark:bg-green-900/30">
                          {pull.key}
                        </td>
                      ) : (
                        <td className="border-y border-border bg-surface px-2 py-1 text-muted">
                          -
                        </td>
                      )}
                      <td className="border-y border-border bg-yellow-50 dark:bg-yellow-950/40 px-2 py-1 dark:bg-yellow-900/30">
                        {pull.value}
                      </td>
                      <td className="rounded-e border-y border-e border-border bg-surface px-2 py-1 text-end font-medium text-accent">
                        {toPersianDigits(Math.round(pull.weight * 100))}٪
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
}
