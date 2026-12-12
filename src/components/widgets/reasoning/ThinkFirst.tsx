"use client";

import { useState } from "react";
import { ChatMessage } from "@/components/widgets/shared/ChatMessage";
import { WidgetContainer } from "@/components/widgets/shared/WidgetContainer";
import { WidgetTabs } from "@/components/widgets/shared/WidgetTabs";
import { getReasoningExample, reasoningExamples } from "./reasoningExamples";

export function ThinkFirst() {
  const [exampleId, setExampleId] = useState(reasoningExamples[0].id);
  const example = getReasoningExample(exampleId);

  return (
    <WidgetContainer
      title="فکر کردن پیش از پاسخ"
      description="مدل ابتدا در پیامی که انسان هرگز نمی‌بیند، برای خودش می‌نویسد."
      onReset={() => setExampleId(reasoningExamples[0].id)}
    >
      <WidgetTabs
        tabs={reasoningExamples.map((e) => ({ id: e.id, label: e.label }))}
        activeTab={exampleId}
        onTabChange={setExampleId}
      />

      <div className="space-y-3">
        <ChatMessage
          sender="انسان"
          kind="human"
          hidden={false}
          text={example.question}
        />
        <ChatMessage
          sender="مدل، در حال فکر کردن"
          kind="model"
          hidden
          text={example.trace.join("\n")}
        />
        <ChatMessage
          sender="مدل"
          kind="model"
          hidden={false}
          text={example.answer}
        />
      </div>

      <p className="mt-4 text-base leading-relaxed text-foreground">
        پیام با کادر خط‌چین، گفتگوی مدل با خودش است. این پیام هم دقیقاً مانند پاسخ
        نهایی، توکن به توکن پیش‌بینی می‌شود و مدل پیش از نوشتن پاسخ، آن را دوباره
        می‌خواند.
      </p>
    </WidgetContainer>
  );
}
