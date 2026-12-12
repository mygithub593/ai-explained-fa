"use client";

import { useState } from "react";
import { ChatMessage } from "@/components/widgets/shared/ChatMessage";
import { WidgetContainer } from "@/components/widgets/shared/WidgetContainer";
import { WidgetTabs } from "@/components/widgets/shared/WidgetTabs";
import {
  completionFor,
  exchanges,
  isVisible,
  promptParts,
  senderKind,
  senderLabel,
  transcript,
} from "./chatTranscript";

type View = "raw" | "bubbles";

const ordinals = ["پاسخ اول", "پاسخ دوم", "پاسخ سوم", "پاسخ چهارم"];

function renderWithIsolatedMarkers(text: string) {
  return text.split(/(<\|[a-z]+\|>)/g).map((part, i) =>
    /^<\|[a-z]+\|>$/.test(part) ? (
      <span
        key={i}
        dir="ltr"
        className="ltr-isolate inline-block font-mono text-xs text-muted"
      >
        {part}
      </span>
    ) : (
      <span key={i}>{part}</span>
    )
  );
}

export function RepeatedTurns() {
  const [index, setIndex] = useState(0);
  const [view, setView] = useState<View>("raw");
  const assistantIndex = exchanges[index];

  return (
    <WidgetContainer
      title="گفت‌وگو هر بار دوباره فرستاده می‌شود"
      description="پاسخ‌ها را یکی‌یکی مرور کنید و ببینید پرامپت چطور بزرگ‌تر می‌شود."
      onReset={() => {
        setIndex(0);
        setView("raw");
      }}
    >
      <WidgetTabs
        tabs={exchanges.map((_, i) => ({ id: String(i), label: ordinals[i] }))}
        activeTab={String(index)}
        onTabChange={(id) => setIndex(Number(id))}
      />

      <div className="flex gap-2">
        {(["raw", "bubbles"] as View[]).map((v) => (
          <button
            key={v}
            onClick={() => setView(v)}
            className={`flex-1 rounded-md border px-3 py-2 text-sm font-semibold transition-colors ${
              v === view
                ? "border-accent bg-accent/10 text-accent"
                : "border-border text-muted hover:bg-foreground/5"
            }`}
          >
            {v === "raw" ? "به‌صورت متن" : "به‌صورت پیام"}
          </button>
        ))}
      </div>

      {view === "raw" ? (
        <>
          <div className="mt-5 overflow-hidden rounded-lg border border-widget-border">
            <div className="border-b border-widget-border bg-surface px-4 py-2">
              <span className="text-xs font-bold text-muted">پرامپت</span>
            </div>
            <div className="whitespace-pre-wrap bg-surface px-4 py-3 text-sm leading-relaxed text-foreground">
              {renderWithIsolatedMarkers(
                promptParts(assistantIndex)
                  .map((part) => part.text)
                  .join("")
              )}
            </div>
          </div>

          <div className="mt-4 overflow-hidden rounded-lg border border-accent/40">
            <div className="border-b border-accent/30 bg-accent/10 px-4 py-2">
              <span className="text-xs font-bold text-accent">تکمیل</span>
            </div>
            <div className="whitespace-pre-wrap bg-accent/5 px-4 py-3 text-sm leading-relaxed text-foreground">
              {renderWithIsolatedMarkers(completionFor(assistantIndex))}
            </div>
          </div>
        </>
      ) : (
        <div className="mt-5 space-y-3">
          {transcript.slice(0, assistantIndex + 1).map((turn, i) => (
            <ChatMessage
              key={i}
              sender={senderLabel(turn)}
              kind={senderKind(turn)}
              hidden={!isVisible(turn)}
              text={turn.text}
            />
          ))}
        </div>
      )}

      <p className="mt-4 text-base leading-relaxed text-foreground">
        {index === 0
          ? "نخستین پاسخ در یک گفت‌وگو. پیش از این چیزی فرستاده نشده، پس کل پرامپت تازه است."
          : "مدل چیزی از نوبت قبل نگه نداشته است. پاسخ‌های قبلی خودش به این دلیل در پرامپت هستند که برنامه میزبان آن‌ها را همراه با بقیه حرف‌های گفته‌شده آنجا گذاشته است."}
      </p>
    </WidgetContainer>
  );
}
