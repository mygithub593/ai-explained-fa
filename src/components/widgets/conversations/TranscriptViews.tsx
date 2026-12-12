"use client";

import { useState } from "react";
import { ChatMessage } from "@/components/widgets/shared/ChatMessage";
import { WidgetContainer } from "@/components/widgets/shared/WidgetContainer";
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

const firstReply = exchanges[0];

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

export function TranscriptViews() {
  const [view, setView] = useState<View>("raw");

  return (
    <WidgetContainer
      title="گفت‌وگو یعنی یک پرامپت و یک تکمیل"
      description="یک ردوبدل کردن واحد، هم به‌صورت متن خام و هم به شکل پیام‌هایی که در ادامه این آموزش می‌بینید."
      onReset={() => setView("raw")}
    >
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
                promptParts(firstReply)
                  .map((p) => p.text)
                  .join("")
              )}
            </div>
          </div>

          <div className="mt-4 overflow-hidden rounded-lg border border-accent/40">
            <div className="border-b border-accent/30 bg-accent/10 px-4 py-2">
              <span className="text-xs font-bold text-accent">تکمیل</span>
            </div>
            <div className="whitespace-pre-wrap bg-accent/5 px-4 py-3 text-sm leading-relaxed text-foreground">
              {renderWithIsolatedMarkers(completionFor(firstReply))}
            </div>
          </div>
        </>
      ) : (
        <div className="mt-5 space-y-3">
          {transcript.slice(0, firstReply + 1).map((turn, i) => (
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
        {view === "raw"
          ? "پرامپت با نشانگری تمام می‌شود که نوبت مدل را باز می‌کند، و پس‌آموزش به مدل یاد داده است پاسخی بنویسد و آن را با توکن پایان ببندد."
          : "همان متن، این بار به‌صورت پیام که دنبال کردنش ساده‌تر است. پیام خط‌چین در پرامپت هست اما هرگز به انسان نشان داده نمی‌شود. ادامه این آموزش گفت‌وگوها را به همین شکل نشان می‌دهد."}
      </p>
    </WidgetContainer>
  );
}
