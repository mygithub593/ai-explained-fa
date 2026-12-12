"use client";

import { useState } from "react";
import { ChatMessage } from "@/components/widgets/shared/ChatMessage";
import { WidgetContainer } from "@/components/widgets/shared/WidgetContainer";
import {
  isVisible,
  senderKind,
  senderLabel,
  withSystemPrompt,
} from "./chatTranscript";

type View = "raw" | "bubbles";

const markers: Record<string, string> = {
  system: "<|system|>",
  user: "<|user|>",
  assistant: "<|assistant|>",
};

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

export function SystemPromptView() {
  const [view, setView] = useState<View>("bubbles");
  const turns = withSystemPrompt();

  return (
    <WidgetContainer
      title="پرامپت سیستمی"
      description="پیامی در ابتدای گفت‌وگو که کاربر هرگز آن را نمی‌بیند."
      onReset={() => setView("bubbles")}
    >
      <div className="flex gap-2">
        {(["bubbles", "raw"] as View[]).map((v) => (
          <button
            key={v}
            onClick={() => setView(v)}
            className={`flex-1 rounded-md border px-3 py-2 text-sm font-semibold transition-colors ${
              v === view
                ? "border-accent bg-accent/10 text-accent"
                : "border-border text-muted hover:bg-foreground/5"
            }`}
          >
            {v === "bubbles" ? "به‌صورت پیام" : "به‌صورت متن"}
          </button>
        ))}
      </div>

      {view === "bubbles" ? (
        <div className="mt-5 space-y-3">
          {turns.map((turn, i) => (
            <ChatMessage
              key={i}
              sender={senderLabel(turn)}
              kind={senderKind(turn)}
              hidden={!isVisible(turn)}
              text={turn.text}
            />
          ))}
        </div>
      ) : (
        <div className="mt-5 whitespace-pre-wrap rounded-lg border border-widget-border bg-surface px-4 py-3 text-sm leading-relaxed text-foreground">
          {renderWithIsolatedMarkers(
            turns
              .map((t) => `${markers[t.role]}${t.text}<|end|>`)
              .join("\n") + "\n<|assistant|>"
          )}
        </div>
      )}

      <p className="mt-4 text-base leading-relaxed text-foreground">
        پرامپت سیستمی نه یک کانال ویژه است و نه قانونی که مدل مجبور به اطاعت از
        آن باشد. فقط متنی در ابتدای همان جریان متن است که به جای شما، برنامه
        میزبان آنجا گذاشته و مدل سندی را که در آن قرار گرفته تکمیل می‌کند.
      </p>
    </WidgetContainer>
  );
}
