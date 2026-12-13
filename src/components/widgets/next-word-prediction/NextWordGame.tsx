"use client";

import { useState, useCallback } from "react";
import { WidgetContainer } from "../shared/WidgetContainer";

const SENTENCES = [
  {
    text: "گربه روی ___ نشست.",
    before: "گربه روی",
    after: "نشست.",
    answers: ["فرش", "پادری", "زمین", "صندلی", "تخت", "مبل", "دیوار"],
    note: "ساده بود، احتمالاً درست حدس زدید!",
  },
  {
    text: "پایتخت فرانسه ___ است.",
    before: "پایتخت فرانسه",
    after: "است.",
    answers: ["پاریس"],
    note: "فقط یک پاسخ درست دارد. برای پیش‌بینی این مورد، باید این حقیقت را بدانید.",
  },
  {
    text: "نامه را باز کرد و شروع به ___ کرد.",
    before: "نامه را باز کرد و شروع به",
    after: "کرد.",
    answers: ["خواندن", "گریه", "لبخند", "خندیدن", "خنده", "لرزیدن"],
    note: "پاسخ‌های درست زیادی دارد؛ پیش‌بینی خوب در اینجا نیازمند درک احساسات و بافت موقعیت است.",
  },
  {
    text: "دانشمند یک ___ جدید کشف کرد.",
    before: "دانشمند یک",
    after: "جدید کشف کرد.",
    answers: ["گونه", "عنصر", "سیاره", "ژن", "ذره", "روش", "دارو", "واکسن"],
    note: "نیازمند دانستن این است که دانشمندان معمولاً چه چیزهایی کشف می‌کنند.",
  },
  {
    text: "باورم نمی‌شد چقدر ___ بود.",
    before: "باورم نمی‌شد چقدر",
    after: "بود.",
    answers: ["سریع", "زیبا", "بزرگ", "عجیب", "آسان", "راحت", "سخت", "خوب", "سرد", "گرم"],
    note: "تقریباً هر صفتی می‌تواند بنشیند؛ برخی بافت‌ها بسیار باز هستند.",
  },
  {
    text: "دو به‌علاوه دو برابر است با ___.",
    before: "دو به‌علاوه دو برابر است با",
    after: ".",
    answers: ["چهار", "۴", "4"],
    displayAnswers: ["چهار", "۴"],
    note: "ریاضی! یک پیش‌بینی‌کننده واژه بعدی باید از حساب و ریاضی هم سر در بیاورد.",
  },
  {
    text: "سگ دنبال ___ دوید.",
    before: "سگ دنبال",
    after: "دوید.",
    answers: ["گربه", "توپ", "خرگوش", "سنجاب", "ماشین", "چوب", "استخوان"],
    note: "درک عرفی درباره چیزهایی که سگ‌ها دنبالشان می‌دوند.",
  },
  {
    text: "در سال ۱۹۶۹، انسان برای نخستین بار روی ___ قدم گذاشت.",
    before: "در سال ۱۹۶۹، انسان برای نخستین بار روی",
    after: "قدم گذاشت.",
    answers: ["ماه", "کره ماه"],
    note: "دانش تاریخی، صرفاً از طریق پیش‌بینی متن!",
  },
];

function normalizePersian(input: string): string {
  return input
    .trim()
    .replace(/ي/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)))
    .replace(/\s+/g, " ")
    .toLowerCase();
}

export function NextWordGame() {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [guess, setGuess] = useState("");
  const [checked, setChecked] = useState(false);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const resetState = useCallback(() => {
    setCurrentIdx(0);
    setGuess("");
    setChecked(false);
    setScore(0);
    setFinished(false);
  }, []);

  const sentence = SENTENCES[currentIdx];
  const normalizedGuess = normalizePersian(guess);
  const isCorrect = sentence
    ? sentence.answers.some((a) => normalizePersian(a) === normalizedGuess)
    : false;

  const handleCheck = () => {
    if (!guess.trim()) return;
    setChecked(true);
    if (isCorrect) {
      setScore((s) => s + 1);
    }
  };

  const handleNext = () => {
    if (currentIdx + 1 >= SENTENCES.length) {
      setFinished(true);
    } else {
      setCurrentIdx((i) => i + 1);
      setGuess("");
      setChecked(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      if (!checked) {
        handleCheck();
      } else if (!finished) {
        handleNext();
      }
    }
  };

  const shownAnswers = sentence?.displayAnswers ?? sentence?.answers ?? [];

  return (
    <WidgetContainer
      title="حدس واژه بعدی"
      description="آیا می‌توانید حدس بزنید چه واژه‌ای در جای خالی می‌نشیند؟ ببینید به چه دانشی نیاز است."
      onReset={resetState}
    >
      {finished ? (
        <div className="space-y-4 text-center">
          <div className="text-2xl font-bold text-foreground">
            {score.toLocaleString("fa-IR")} از {SENTENCES.length.toLocaleString("fa-IR")}
          </div>
          <div className="text-sm text-muted">
            شما به {score.toLocaleString("fa-IR")} پرسش از {SENTENCES.length.toLocaleString("fa-IR")} پرسش پاسخ درست دادید.
          </div>
          <div className="mx-auto max-w-md rounded-lg bg-surface px-4 py-3 text-start text-sm leading-relaxed text-foreground">
            برای پیش‌بینی خوب واژه بعدی، باید{" "}
            <span className="font-semibold">دستور زبان</span>،{" "}
            <span className="font-semibold">حقایق جهان</span>،{" "}
            <span className="font-semibold">احساسات</span> و{" "}
            <span className="font-semibold">درک عرفی</span> را بشناسید. مدلی که
            بتواند این کار را به خوبی انجام دهد، ناگزیر چیزهای زیادی درباره زبان
            و جهان آموخته است.
          </div>
          <button
            onClick={resetState}
            className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-accent-dark"
          >
            بازی دوباره
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Progress */}
          <div className="flex items-center justify-between text-xs text-muted">
            <span>
              پرسش {(currentIdx + 1).toLocaleString("fa-IR")} از {SENTENCES.length.toLocaleString("fa-IR")}
            </span>
            <span>
              امتیاز: {score.toLocaleString("fa-IR")} از {(currentIdx + (checked ? 1 : 0)).toLocaleString("fa-IR")}
            </span>
          </div>

          {/* Sentence */}
          <div className="rounded-lg bg-surface px-4 py-3 text-base leading-relaxed text-foreground">
            {sentence.before}{" "}
            <span className="inline-block min-w-20 border-b-2 border-accent px-2 text-center font-semibold text-accent">
              {checked ? guess.trim() || "___" : "___"}
            </span>
            {sentence.after === "." ? "." : ` ${sentence.after}`}
          </div>

          {/* Input area */}
          {!checked ? (
            <div className="flex gap-2">
              <input
                type="text"
                value={guess}
                onChange={(e) => setGuess(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="حدس خود را بنویسید..."
                className="flex-1 rounded-md border border-border bg-widget-bg px-3 py-2 text-sm text-foreground outline-none transition-colors focus:border-accent focus:ring-1 focus:ring-accent/30"
                autoFocus
              />
              <button
                onClick={handleCheck}
                disabled={!guess.trim()}
                className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-accent-dark disabled:opacity-40"
              >
                بررسی
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {/* Result */}
              {isCorrect ? (
                <div className="flex items-center gap-2 rounded-md bg-green-50 dark:bg-green-950/40 px-3 py-2 text-sm font-medium text-green-700 dark:text-green-300">
                  <span className="text-lg">&#10003;</span> عالی! «{guess.trim()}» پیش‌بینی خیلی خوبی است.
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="rounded-md bg-error/10 px-3 py-2 text-sm text-error">
                    «{guess.trim()}» در فهرست پاسخ‌های رایج ما نبود. پاسخ‌های متداول:
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {shownAnswers.map((a) => (
                      <span
                        key={a}
                        className="rounded-full bg-surface px-2.5 py-1 text-xs font-medium text-foreground"
                      >
                        {a}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Note */}
              <div className="text-xs text-muted">{sentence.note}</div>

              {/* Next button */}
              <button
                onClick={handleNext}
                className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-accent-dark"
              >
                {currentIdx + 1 >= SENTENCES.length ? "مشاهده نتیجه" : "بعدی"}
              </button>
            </div>
          )}
        </div>
      )}
    </WidgetContainer>
  );
}
