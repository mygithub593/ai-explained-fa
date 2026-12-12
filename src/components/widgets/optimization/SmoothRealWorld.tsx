"use client";

import { useState, useCallback } from "react";
import { WidgetContainer } from "../shared/WidgetContainer";

interface Example {
  id: string;
  label: string;
  smooth: boolean;
  tweak: string;
  result: string;
  why: string;
}

const SMOOTH_EXAMPLES: Example[] = [
  {
    id: "runner",
    label: "دونده",
    smooth: true,
    tweak: "دونده گام‌هایش را کمی بلندتر برمی‌دارد",
    result: "زمانش به اندازه کسری از ثانیه تغییر می‌کند",
    why: "تغییر کوچک در تکنیک، تغییر کوچکی در عملکرد می‌سازد؛ پس دونده می‌فهمد آیا تغییرش مفید بوده یا نه.",
  },
  {
    id: "writer",
    label: "نویسنده",
    smooth: true,
    tweak: "نویسنده کمی جزئیات بیشتر به یک صحنه اضافه می‌کند",
    result: "خوانندگان امتیاز کمی بالاتر یا کمی پایین‌تر به داستان می‌دهند",
    why: "تغییر کوچک در متن، تغییر کوچکی در رضایت خواننده ایجاد می‌کند و نویسنده می‌فهمد چه چیزی جواب می‌دهد.",
  },
  {
    id: "evolution",
    label: "تکامل",
    smooth: true,
    tweak: "جهشی باعث می‌شود پاهای یک جانور کمی بلندتر شود",
    result: "کمی سریع‌تر یا کمی کندتر می‌دود",
    why: "تغییرهای ژنتیکی کوچک، تغییرهای کوچکی در شانس بقا می‌سازند؛ پس انتخاب طبیعی بازخورد مفیدی می‌گیرد.",
  },
  {
    id: "chef",
    label: "آشپز",
    smooth: true,
    tweak: "آشپز یک پنس نمک بیشتر به غذا اضافه می‌کند",
    result: "غذا کمی خوش‌طعم‌تر یا کمی شورتر می‌شود",
    why: "تغییر ریز در دستور پخت، تغییر ریزی در طعم می‌دهد و آشپز می‌تواند به‌تدریج به اندازه ایده‌آل برسد.",
  },
];

const NON_SMOOTH_EXAMPLES: Example[] = [
  {
    id: "lock",
    label: "قفل رمزی",
    smooth: false,
    tweak: "رمزی را امتحان می‌کنید که فقط یک رقمش با رمز درست فرق دارد",
    result: "قفل دقیقاً مثل وقتی که رمز کاملاً اشتباه است، بسته می‌ماند",
    why: "نزدیک بودن هیچ بازخوردی به شما نمی‌دهد. تنها راه پیدا کردن رمز، امتحان همه حالت‌ها یا شانس آوردن است.",
  },
  {
    id: "game",
    label: "خرید یک بازی",
    smooth: false,
    tweak: "به یک بازی ویدیویی علاقه‌مندید ولی مطمئن نیستید خوشتان بیاید",
    result: "نمی‌توانید نصفه آن را بخرید؛ یا پول می‌دهید یا نه",
    why: "راهی برای تغییر کوچک و گرفتن بازخورد کوچک وجود ندارد؛ همه‌چیز صفر یا یک است.",
  },
  {
    id: "nofeedback",
    label: "بازی بدون بازخورد",
    smooth: false,
    tweak: "راهبردتان را کمی عوض می‌کنید در بازی‌ای که فقط می‌گوید «بردی» یا «باختی»",
    result: "همان برد یا باخت را می‌گیرید، بدون هیچ نشانی از اینکه نزدیک بودید یا کاملاً دور",
    why: "بدون دانستن میزان نزدیکی به هدف، نمی‌فهمید کدام تغییر مفید بوده و مجبور به حدس کورکورانه می‌مانید.",
  },
];

const GOOD_COLOR = "#22c55e";
const ERROR_COLOR = "#ef4444";

export function SmoothRealWorld() {
  const [selected, setSelected] = useState<Example>(SMOOTH_EXAMPLES[0]);

  const reset = useCallback(() => {
    setSelected(SMOOTH_EXAMPLES[0]);
  }, []);

  const color = selected.smooth ? GOOD_COLOR : ERROR_COLOR;

  return (
    <WidgetContainer
      title="هموار در برابر ناهموار در زندگی واقعی"
      description="بهینه‌سازی فقط زمانی کار می‌کند که تغییرهای کوچک بازخورد مفیدی بدهند"
      onReset={reset}
    >
      <div className="mb-4 space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="w-20 shrink-0 text-xs font-bold" style={{ color: GOOD_COLOR }}>
            هموار
          </span>
          {SMOOTH_EXAMPLES.map((e) => (
            <button
              key={e.id}
              onClick={() => setSelected(e)}
              className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                selected.id === e.id
                  ? "text-white"
                  : "bg-surface text-muted hover:text-foreground"
              }`}
              style={selected.id === e.id ? { backgroundColor: GOOD_COLOR } : undefined}
            >
              {e.label}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="w-20 shrink-0 text-xs font-bold" style={{ color: ERROR_COLOR }}>
            ناهموار
          </span>
          {NON_SMOOTH_EXAMPLES.map((e) => (
            <button
              key={e.id}
              onClick={() => setSelected(e)}
              className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                selected.id === e.id
                  ? "text-white"
                  : "bg-surface text-muted hover:text-foreground"
              }`}
              style={selected.id === e.id ? { backgroundColor: ERROR_COLOR } : undefined}
            >
              {e.label}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2 rounded-lg border border-border bg-surface/50 px-4 py-3 text-sm">
        <div className="flex gap-2">
          <span className="mt-0.5 shrink-0 font-bold" style={{ color }}>←</span>
          <div>
            <span className="font-semibold text-foreground">تغییر کوچک: </span>
            <span className="text-muted">{selected.tweak}</span>
          </div>
        </div>
        <div className="flex gap-2">
          <span className="mt-0.5 shrink-0 font-bold" style={{ color }}>←</span>
          <div>
            <span className="font-semibold text-foreground">نتیجه: </span>
            <span className="text-muted">{selected.result}</span>
          </div>
        </div>
        <div className="text-xs leading-relaxed text-muted">{selected.why}</div>
      </div>
    </WidgetContainer>
  );
}
