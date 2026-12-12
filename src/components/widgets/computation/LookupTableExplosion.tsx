"use client";

import { useState, useMemo, useCallback } from "react";
import { toPersianDigits } from "@/lib/persian";
import { WidgetContainer } from "../shared/WidgetContainer";
import { WidgetTabs } from "../shared/WidgetTabs";

type InputType = "image" | "text" | "sound";

interface SizeOption {
  label: string;
  count: number;
}

interface DepthOption {
  label: string;
  values: number;
}

interface InputConfig {
  label: string;
  sizeLabel: string;
  depthLabel: string;
  sizes: SizeOption[];
  depths: DepthOption[];
  defaultSize: number;
  defaultDepth: number;
  explain: (size: SizeOption, depth: DepthOption) => string;
}

const INPUT_CONFIGS: Record<InputType, InputConfig> = {
  image: {
    label: "تصویر",
    sizeLabel: "ابعاد تصویر",
    depthLabel: "عمق رنگ",
    sizes: [
      { label: "۲×۲", count: 4 },
      { label: "۳×۳", count: 9 },
      { label: "۴×۴", count: 16 },
      { label: "۸×۸", count: 64 },
      { label: "۲۸×۲۸ (MNIST)", count: 784 },
      { label: "۲۵۶×۲۵۶", count: 65536 },
      { label: "۵۱۲×۵۱۲", count: 262144 },
      { label: "عکس 1080p", count: 2073600 },
    ],
    depths: [
      { label: "سیاه‌وسفید", values: 2 },
      { label: "خاکستری (۲۵۶ سطح)", values: 256 },
      { label: "رنگی کامل (RGB)", values: 16777216 },
    ],
    defaultSize: 0,
    defaultDepth: 0,
    explain: (size, depth) =>
      `${toPersianDigits(size.count.toLocaleString())} پیکسل، هرکدام با ${toPersianDigits(depth.values.toLocaleString())} مقدار ممکن`,
  },
  text: {
    label: "متن",
    sizeLabel: "طول متن",
    depthLabel: "مجموعه نویسه‌ها",
    sizes: [
      { label: "۱ نویسه", count: 1 },
      { label: "۵ نویسه", count: 5 },
      { label: "۱۰ نویسه", count: 10 },
      { label: "یک توییت (۲۸۰ نویسه)", count: 280 },
      { label: "یک بند (۵۰۰ نویسه)", count: 500 },
      { label: "یک صفحه (۲٬۰۰۰ نویسه)", count: 2000 },
    ],
    depths: [
      { label: "فقط ارقام (۰ تا ۹)", values: 10 },
      { label: "حروف کوچک انگلیسی (a–z)", values: 26 },
      { label: "نویسه‌های صفحه‌کلید", values: 95 },
      { label: "یونیکد (همه زبان‌ها)", values: 65536 },
    ],
    defaultSize: 0,
    defaultDepth: 0,
    explain: (size, depth) =>
      `${toPersianDigits(size.count.toLocaleString())} نویسه، هرکدام با ${toPersianDigits(depth.values.toLocaleString())} حالت ممکن`,
  },
  sound: {
    label: "صدا",
    sizeLabel: "مدت زمان",
    depthLabel: "کیفیت",
    sizes: [
      { label: "۰٫۱ ثانیه", count: 4410 },
      { label: "۱ ثانیه", count: 44100 },
      { label: "۵ ثانیه", count: 220500 },
      { label: "۳۰ ثانیه", count: 1323000 },
      { label: "۳ دقیقه (یک آهنگ)", count: 7938000 },
    ],
    depths: [
      { label: "پایین (۲۵۶ سطح)", values: 256 },
      { label: "کیفیت CD (۶۵٬۵۳۶ سطح)", values: 65536 },
    ],
    defaultSize: 0,
    defaultDepth: 0,
    explain: (size, depth) =>
      `${toPersianDigits(size.count.toLocaleString())} نمونه صدا، هرکدام با ${toPersianDigits(depth.values.toLocaleString())} سطح ممکن`,
  },
};

const COMPARISONS = [
  { label: "دانه‌های شن روی کره زمین", exponent: 19 },
  { label: "ستاره‌های جهان قابل مشاهده", exponent: 24 },
  { label: "اتم‌های بدن یک انسان", exponent: 28 },
  { label: "اتم‌های کره زمین", exponent: 50 },
  { label: "اتم‌های جهان قابل مشاهده", exponent: 80 },
  { label: "بازی‌های ممکن شطرنج", exponent: 120 },
];

function formatBigNumber(count: number, values: number): { mantissa: string; exponent: number } {
  const log10Total = count * Math.log10(values);
  const exponent = Math.floor(log10Total);
  const mantissa = Math.pow(10, log10Total - exponent);
  return { mantissa: mantissa.toFixed(2), exponent };
}

const INPUT_TYPE_TABS: { id: InputType; label: string }[] = [
  { id: "image", label: "تصویر" },
  { id: "text", label: "متن" },
  { id: "sound", label: "صدا" },
];

export function LookupTableExplosion() {
  const [inputType, setInputType] = useState<InputType>("image");
  const [sizeIdx, setSizeIdx] = useState(0);
  const [depthIdx, setDepthIdx] = useState(0);
  const config = INPUT_CONFIGS[inputType];
  const size = config.sizes[sizeIdx];
  const depth = config.depths[depthIdx];

  const resetState = useCallback(() => {
    setSizeIdx(0);
    setDepthIdx(0);
  }, []);

  const switchType = (type: InputType) => {
    setInputType(type);
    setSizeIdx(INPUT_CONFIGS[type].defaultSize);
    setDepthIdx(INPUT_CONFIGS[type].defaultDepth);
  };

  const { mantissa, exponent } = useMemo(
    () => formatBigNumber(size.count, depth.values),
    [size.count, depth.values]
  );

  const intensity = Math.min(exponent / 100, 1);

  return (
    <WidgetContainer
      title="انفجار اندازه جدول جست‌وجو"
      description="یک جدول جست‌وجو به چند ردیف نیاز دارد؟"
      onReset={resetState}
    >
      <WidgetTabs
        tabs={INPUT_TYPE_TABS}
        activeTab={inputType}
        onTabChange={switchType}
      />

      <div className="mb-3">
        <p className="mb-1.5 text-xs font-medium text-muted">{config.sizeLabel}</p>
        <div className="flex flex-wrap gap-1.5">
          {config.sizes.map((s, i) => (
            <button
              key={i}
              onClick={() => setSizeIdx(i)}
              className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors sm:px-2.5 sm:py-1 ${
                sizeIdx === i
                  ? "bg-accent text-white"
                  : "bg-surface text-muted hover:text-foreground"
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mb-4">
        <p className="mb-1.5 text-xs font-medium text-muted">{config.depthLabel}</p>
        <div className="flex flex-wrap gap-1.5">
          {config.depths.map((d, i) => (
            <button
              key={i}
              onClick={() => setDepthIdx(i)}
              className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors sm:px-2.5 sm:py-1 ${
                depthIdx === i
                  ? "bg-accent text-white"
                  : "bg-surface text-muted hover:text-foreground"
              }`}
            >
              {d.label}
            </button>
          ))}
        </div>
      </div>

      <p className="mb-3 text-center text-xs text-muted">
        {config.explain(size, depth)}
      </p>

      <div className="text-center">
        <p className="mb-1 text-xs text-muted">
          <span className="ltr-isolate inline-block font-mono">
            {depth.values.toLocaleString()}
            <sup className="max-sm:text-[10px]">{size.count.toLocaleString()}</sup>
          </span>{" "}
          ورودی ممکن =
        </p>
        <p
          className="ltr-isolate font-mono text-3xl font-bold transition-colors duration-300"
          style={{
            color: `color-mix(in srgb, var(--color-foreground) ${Math.round((1 - intensity) * 100)}%, var(--color-error) ${Math.round(intensity * 100)}%)`,
          }}
        >
          {exponent <= 6 ? (
            <>{Math.pow(depth.values, size.count).toLocaleString()}</>
          ) : (
            <>
              {mantissa} &times; 10<sup>{exponent.toLocaleString()}</sup>
            </>
          )}
        </p>
        <p className="mt-1 text-xs text-muted">ردیف مورد نیاز در جدول</p>
      </div>

      <div className="mt-4 space-y-1.5">
        {COMPARISONS.map((comp) => {
          const exceeded = exponent >= comp.exponent;
          return (
            <div
              key={comp.label}
              className={`flex items-center justify-between rounded-md px-3 py-1.5 text-xs transition-all duration-300 ${
                exceeded
                  ? "bg-error/10 text-error font-medium"
                  : "bg-surface text-muted"
              }`}
            >
              <span>{comp.label}</span>
              <span className="ltr-isolate font-mono">
                ~10<sup className="max-sm:text-[10px]">{comp.exponent}</sup>
                {exceeded && " ✓"}
              </span>
            </div>
          );
        })}
      </div>

      {exponent > 80 && (
        <p className="mt-3 text-center text-xs font-medium text-error">
          بیشتر از تعداد اتم‌های کل جهان قابل مشاهده!
        </p>
      )}
    </WidgetContainer>
  );
}
