"use client";

import { WidgetContainer } from "../shared/WidgetContainer";

interface Shape {
  id: string;
  title: string;
  alibiCan: boolean;
  /** attention level (0..1) at a given distance */
  score: (d: number) => number;
  task: string;
}

const N_POSITIONS = 50;

const SHAPES: Shape[] = [
  {
    id: "linear",
    title: "کاهش یکنواخت",
    alibiCan: true,
    score: (d) => Math.max(0.05, 1 - d * 0.02),
    task:
      "هر گام دورتر شدن، دقیقاً به همان اندازه از توجه کم می‌کند. ALiBi دقیقاً همین را می‌سازد: یک شیب انتخاب می‌کنید و همان افت برای همه واژه‌های آن سر اعمال می‌شود. یکنواخت، اما انعطاف‌ناپذیر.",
  },
  {
    id: "sharp",
    title: "تمرکز محلی تیز",
    alibiCan: false,
    score: (d) => 0.05 + 0.95 * Math.exp(-d * 0.7),
    task:
      "تقریباً تمام توجه در بازه ۴ تا ۵ واژه نزدیک و تقریباً هیچ‌چیز فراتر از آن. مناسب برای حرف تعریفی که فقط به اسم بعدی نیاز دارد یا فعلی که دنبال فاعل نزدیکش می‌گردد. پاسخ درست تقریباً همیشه در چند واژه‌ای است، پس نگاه کردن به دورتر فقط نویز اضافه می‌کند.",
  },
  {
    id: "wide",
    title: "گسترده و هموار",
    alibiCan: false,
    score: (d) => 0.55 + 0.45 * Math.exp(-d * 0.04),
    task:
      "توجه تقریباً برابر تا بیش از ۴۰ واژه. مناسب برای تشخیص موضوع یک پاراگراف یا اینکه لحن نوشته شاد است یا غمگین. هر واژه سهم کوچکی دارد و واژه‌ای در ۳۰ جایگاه قبل تقریباً به اندازه واژه‌ای در ۵ جایگاه قبل مهم است.",
  },
  {
    id: "twostage",
    title: "تمرکز نزدیک + دنباله بلند",
    alibiCan: false,
    score: (d) =>
      0.6 * Math.exp(-d * 0.5) + 0.4 * Math.max(0.1, 1 - d * 0.015),
    task:
      "توجه قوی در نزدیکی و سپس یک سطح ثابت و ملایم که تا دورها ادامه دارد. مناسب برای ضمیرهایی مثل «او» که معمولاً به نامی در همین نزدیکی اشاره دارند اما گاهی باید تا ابتدای داستان برگردند؛ یا در کدنویسی، جایی که متغیر معمولاً چند خط بالاتر تعریف شده اما ممکن است از بالای فایل وارد شده باشد.",
  },
];

function ShapeChart({
  score,
  alibiCan,
}: {
  score: (d: number) => number;
  alibiCan: boolean;
}) {
  const W = 240;
  const H = 100;
  const pad = { left: 22, right: 8, top: 8, bottom: 18 };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;

  const pts: string[] = [];
  for (let d = 0; d <= N_POSITIONS; d++) {
    const x = pad.left + (d / N_POSITIONS) * plotW;
    const y = pad.top + plotH - score(d) * plotH;
    pts.push(`${d === 0 ? "M" : "L"} ${x} ${y}`);
  }
  const fillPath = `${pts.join(" ")} L ${pad.left + plotW} ${
    pad.top + plotH
  } L ${pad.left} ${pad.top + plotH} Z`;

  const stroke = alibiCan ? "rgb(59 130 246)" : "rgb(168 85 247)";
  const fill = alibiCan ? "rgba(59, 130, 246, 0.15)" : "rgba(168, 85, 247, 0.15)";

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="ltr-isolate w-full" aria-hidden>
      {[0.25, 0.5, 0.75].map((frac) => (
        <line
          key={frac}
          x1={pad.left}
          y1={pad.top + plotH - frac * plotH}
          x2={pad.left + plotW}
          y2={pad.top + plotH - frac * plotH}
          stroke="currentColor"
          strokeWidth={0.5}
          opacity={0.06}
        />
      ))}
      <line
        x1={pad.left}
        y1={pad.top + plotH}
        x2={pad.left + plotW}
        y2={pad.top + plotH}
        stroke="currentColor"
        strokeWidth={0.5}
        opacity={0.3}
      />
      <line
        x1={pad.left}
        y1={pad.top}
        x2={pad.left}
        y2={pad.top + plotH}
        stroke="currentColor"
        strokeWidth={0.5}
        opacity={0.3}
      />
      <path d={fillPath} fill={fill} />
      <path d={pts.join(" ")} fill="none" stroke={stroke} strokeWidth={2} />
      <text
        x={pad.left + plotW / 2}
        y={H - 4}
        textAnchor="middle"
        fontSize={9}
        opacity={0.55}
        fill="currentColor"
      >
        فاصله از واژه →
      </text>
      <text
        x={11}
        y={pad.top + plotH / 2}
        fontSize={9}
        opacity={0.55}
        fill="currentColor"
        transform={`rotate(-90, 11, ${pad.top + plotH / 2})`}
        textAnchor="middle"
      >
        توجه
      </text>
    </svg>
  );
}

export function DistancePenaltyShapes() {
  return (
    <WidgetContainer
      title="شکل‌های افتِ توجه با فاصله"
      description="ALiBi فقط می‌تواند شکل اول، یعنی کاهش خطی را بسازد. هر یک از سه شکل دیگر مناسب نوع متفاوتی از پرسش «به کجا نگاه کنم؟» است."
    >
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {SHAPES.map((s) => (
          <div
            key={s.id}
            className={`flex flex-col gap-2 rounded-lg border p-3 ${
              s.alibiCan
                ? "border-blue-300 bg-blue-50/50 dark:border-blue-800 dark:bg-blue-950/20"
                : "border-border bg-surface"
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <h4 className="text-sm font-semibold text-foreground">
                {s.title}
              </h4>
              <span
                className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-bold ${
                  s.alibiCan
                    ? "bg-blue-500 text-white"
                    : "bg-purple-500 text-white"
                }`}
              >
                {s.alibiCan ? "ALiBi می‌تواند" : "نیازمند RoPE"}
              </span>
            </div>
            <ShapeChart score={s.score} alibiCan={s.alibiCan} />
            <p className="text-sm leading-relaxed text-foreground/80">
              {s.task}
            </p>
          </div>
        ))}
      </div>
    </WidgetContainer>
  );
}
