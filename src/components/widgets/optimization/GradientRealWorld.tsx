"use client";

import { useState, useCallback } from "react";
import { WidgetContainer } from "../shared/WidgetContainer";
import { WidgetTabs } from "../shared/WidgetTabs";

interface Example {
  id: string;
  label: string;
  errorOnly: string;
  withGradient: string;
  why: string;
}

const EXAMPLES: Example[] = [
  {
    id: "runner",
    label: "مربی دو",
    errorOnly: "«زمان تو ۱۴٫۲ ثانیه شد.»",
    withGradient: "«زمان تو ۱۴٫۲ ثانیه شد؛ سعی کن گام‌هایت را کمی بلندتر برداری.»",
    why: "زمان نشان می‌دهد چقدر با هدف فاصله دارید. نکته مربی جهت تغییر را مشخص می‌کند تا مجبور نباشید حدس بزنید دفعه بعد چه کاری امتحان کنید.",
  },
  {
    id: "writer",
    label: "بازخورد داستان",
    errorOnly: "«از ۵ ستاره به آن ۳ می‌دهم.»",
    withGradient: "«از ۵ به آن ۳ می‌دهم؛ بخش میانی گیج‌کننده بود و نفهمیدم چه کسی دارد حرف می‌زند.»",
    why: "امتیاز میزان خطا را می‌گوید. بازخورد مشخص دقیقاً نشان می‌دهد چه چیزی را باید اصلاح کنید تا به‌جای تغییر تصادفی، مستقیم سراغ مشکل بروید.",
  },
  {
    id: "chef",
    label: "نقد رستوران",
    errorOnly: "«غذا معمولی بود، عالی نبود.»",
    withGradient: "«غذا خوب بود، ولی کاش کمی تندتر بود و سس آن هم زیادی غلیظ بود.»",
    why: "«معمولی بود» فقط یک نمره می‌دهد بی‌آنکه جهتی نشان دهد. «تندتر و سس رقیق‌تر» دقیقاً می‌گوید کدام پیچ‌ها را به کدام سمت بچرخانید.",
  },
  {
    id: "teacher",
    label: "نتیجه امتحان",
    errorOnly: "«نمرت ۷۲ درصد شد.»",
    withGradient: "«نمرت ۷۲ درصد شد؛ بیشتر نمره‌ها را در سؤال‌های جبر از دست دادی.»",
    why: "نمره اندازه خطا را نشان می‌دهد و دانستن اینکه کجا نمره کم آورده‌اید می‌گوید مطالعه بعدی را روی چه بخشی متمرکز کنید.",
  },
];

type ExampleId = "runner" | "writer" | "chef" | "teacher";

const GRADIENT_TABS: { id: ExampleId; label: string }[] = EXAMPLES.map((e) => ({
  id: e.id as ExampleId,
  label: e.label,
}));

const ERROR_COLOR = "#ef4444";
const GRADIENT_COLOR = "#3b82f6";

export function GradientRealWorld() {
  const [selectedId, setSelectedId] = useState<ExampleId>("runner");

  const reset = useCallback(() => {
    setSelectedId("runner");
  }, []);

  const ex = EXAMPLES.find((e) => e.id === selectedId)!;

  return (
    <WidgetContainer
      title="گرادیان در زندگی واقعی"
      description="دانستن خطا خوب است، اما دانستن جهت تغییر خیلی بهتر است"
      onReset={reset}
    >
      <WidgetTabs tabs={GRADIENT_TABS} activeTab={selectedId} onTabChange={setSelectedId} />

      <div className="space-y-3">
        <div className="rounded-lg border border-border bg-surface/50 px-4 py-3 text-sm">
          <div className="mb-1.5 text-xs font-bold" style={{ color: ERROR_COLOR }}>
            فقط خطا
          </div>
          <div className="text-muted">{ex.errorOnly}</div>
        </div>

        <div className="rounded-lg border border-border bg-surface/50 px-4 py-3 text-sm">
          <div className="mb-1.5 text-xs font-bold" style={{ color: GRADIENT_COLOR }}>
            خطا + گرادیان
          </div>
          <div className="text-muted">{ex.withGradient}</div>
        </div>

        <div className="text-xs leading-relaxed text-muted">{ex.why}</div>
      </div>
    </WidgetContainer>
  );
}
