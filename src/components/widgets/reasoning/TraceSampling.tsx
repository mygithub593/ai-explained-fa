"use client";

import { useState } from "react";
import { ChatMessage } from "@/components/widgets/shared/ChatMessage";
import { WidgetContainer } from "@/components/widgets/shared/WidgetContainer";
import { WidgetTabs } from "@/components/widgets/shared/WidgetTabs";
import { attempts, correctAnswer, problem } from "./trainingAttempts";

const persianDigits = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];

function toPersianNumber(n: number): string {
  return String(n).replace(/\d/g, (d) => persianDigits[Number(d)]);
}

export function TraceSampling() {
  const [attemptId, setAttemptId] = useState(attempts[0].id);
  const attempt = attempts.find((a) => a.id === attemptId) ?? attempts[0];

  return (
    <WidgetContainer
      title="روند فکر کردن چگونه آموزش می‌بیند؟"
      description="یک مسئله ثابت که سه بار امتحان شده است. تنها پاسخ نهایی بررسی می‌شود."
      onReset={() => setAttemptId(attempts[0].id)}
    >
      <WidgetTabs
        tabs={attempts.map((a, i) => ({
          id: a.id,
          label: `تلاش ${toPersianNumber(i + 1)}`,
        }))}
        activeTab={attemptId}
        onTabChange={setAttemptId}
      />

      <div className="space-y-3">
        <ChatMessage sender="انسان" kind="human" hidden={false} text={problem} />
        <ChatMessage
          sender="مدل، در حال فکر کردن"
          kind="model"
          hidden
          text={attempt.trace.join("\n")}
        />
        <ChatMessage
          sender="مدل"
          kind="model"
          hidden={false}
          text={attempt.answer}
        />
      </div>

      <div
        className={`mt-5 overflow-hidden rounded-lg border-2 ${
          attempt.correct
            ? "border-success bg-success/10"
            : "border-error bg-error/10"
        }`}
      >
        <div
          className={`px-4 py-3 text-lg font-bold ${
            attempt.correct ? "text-success" : "text-error"
          }`}
        >
          <span aria-hidden className="me-2">
            {attempt.correct ? "✓" : "✕"}
          </span>
          {attempt.correct ? "درست" : "نادرست"}
          <span className="ms-2 text-base font-medium text-foreground">
            {attempt.correct
              ? `پاسخ ${correctAnswer} است`
              : `پاسخ باید ${correctAnswer} باشد`}
          </span>
        </div>
        <p className="border-t border-widget-border/60 px-4 py-3 text-base leading-relaxed text-foreground">
          {attempt.note}
        </p>
      </div>

      <p className="mt-4 text-base leading-relaxed text-foreground">
        بررسی‌کننده هرگز پیام‌های فکری را نمی‌خواند و فقط بررسی می‌کند که آیا مدل
        در پایان به پاسخ درست رسیده است یا نه. در مسائل ریاضی، بررسی درستی یک پاسخ
        معمولاً بسیار ساده‌تر از پیدا کردن آن است.
      </p>
    </WidgetContainer>
  );
}
