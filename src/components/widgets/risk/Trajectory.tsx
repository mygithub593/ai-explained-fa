"use client";

import { useState } from "react";
import { WidgetContainer } from "@/components/widgets/shared/WidgetContainer";
import { WidgetTabs } from "@/components/widgets/shared/WidgetTabs";
import { SourceLine } from "@/components/widgets/shared/SourceLine";
import type { Source } from "@/components/widgets/shared/caseTypes";

/**
 * Steps through how fast AI has improved, then into imagined futures, with a
 * diagram of how much of the world the AI of each stage could act on. The
 * point is that worries are about where AI is heading, not today's chatbot.
 */

// Clockwise from the top, roughly in the order AI reaches each one.
const REACH = [
  "اجرای کد",
  "کار با رایانه",
  "زیرساخت‌های حیاتی",
  "کارخانه‌های خودکار",
  "ربات‌ها",
  "سلاح‌ها",
] as const;

type Reach = (typeof REACH)[number];

/** How far AI has got into an area: growing, or widespread. */
type Level = 1 | 2;

const LEVEL_NAMES: Record<Level, string> = { 1: "در حال گسترش", 2: "فراگیر" };
const LINE_WIDTH: Record<Level, number> = { 1: 2.5, 2: 4.5 };
/** Growing reach is dotted; widespread reach is solid. */
const LINE_DASH: Record<Level, string | undefined> = { 1: "1 5", 2: undefined };

function everywhereAt(level: Level): Partial<Record<Reach, Level>> {
  const reach: Partial<Record<Reach, Level>> = {};
  for (const r of REACH) reach[r] = level;
  return reach;
}

interface Step {
  id: string;
  label: string;
  when: string;
  imagined: boolean;
  could: string;
  reach: Partial<Record<Reach, Level>>;
  sources: Source[];
}

const STEPS: Step[] = [
  {
    id: "2022",
    label: "۲۰۲۲",
    when: "۲۰۲۲",
    imagined: false,
    could: "نسخه اولیه ChatGPT آن‌قدر خوب به پرسش‌ها پاسخ می‌داد و مقاله و برنامه‌های کوتاه می‌نوشت که به سریع‌ترین اپلیکیشن تاریخ از نظر رشد تبدیل شد، اما همچنان فقط یک چت‌بات در یک پنجره بود.",
    reach: {},
    sources: [{ label: "Wikipedia, ChatGPT", url: "https://en.wikipedia.org/wiki/ChatGPT" }],
  },
  {
    id: "2023",
    label: "۲۰۲۳",
    when: "۲۰۲۳",
    imagined: false,
    could: "مدل GPT-4 در آزمون وکالت آمریکا قبول شد و طبق ارزیابی OpenAI در حدود ۱۰ درصد برتر داوطلبان انسانی قرار گرفت. چت‌بات‌ها شروع به جست‌وجوی وب برای پاسخ‌ها و اجرای برنامه‌های کوچک کردند.",
    reach: { "اجرای کد": 1 },
    sources: [{ label: "Wikipedia, GPT-4", url: "https://en.wikipedia.org/wiki/GPT-4" }],
  },
  {
    id: "2024",
    label: "۲۰۲۴",
    when: "۲۰۲۴",
    imagined: false,
    could: "مدل‌ها شروع به کار مستقیم با رایانه به‌جای انسان کردند، مثل یک کاربر کلیک و تایپ می‌کردند، و پهپادها در اوکراین بیش از پیش خودشان مسیرشان را به سوی هدف هدایت می‌کردند.",
    reach: { "اجرای کد": 1, "کار با رایانه": 1, "سلاح‌ها": 1 },
    sources: [
      { label: "Wikipedia, Claude", url: "https://en.wikipedia.org/wiki/Claude_(language_model)" },
      { label: "Wikipedia, lethal autonomous weapons", url: "https://en.wikipedia.org/wiki/Lethal_autonomous_weapon" },
    ],
  },
  {
    id: "2025",
    label: "۲۰۲۵",
    when: "۲۰۲۵",
    imagined: false,
    could: "هوش مصنوعی به سطح مدال طلای المپیاد جهانی ریاضی رسید. عامل‌ها انجام کارهای مستقل روی رایانه‌های واقعی را آغاز کردند و طول کارهایی که می‌توانستند به پایان برسانند تقریباً هر هفت ماه دو برابر می‌شد. تاکسی‌های خودران هفته‌ای صدها هزار سفر انجام می‌دادند و ربات‌های انسان‌نما وارد خط تولید شدند.",
    reach: { "اجرای کد": 2, "کار با رایانه": 1, "سلاح‌ها": 1 },
    sources: [
      { label: "Google DeepMind", url: "https://deepmind.google/discover/blog/advanced-version-of-gemini-with-deep-think-officially-achieves-gold-medal-standard-at-the-international-mathematical-olympiad/" },
      { label: "METR", url: "https://metr.org/blog/2025-03-19-measuring-ai-ability-to-complete-long-tasks/" },
      { label: "Wikipedia, Waymo", url: "https://en.wikipedia.org/wiki/Waymo" },
      { label: "Wikipedia, humanoid robots", url: "https://en.wikipedia.org/wiki/Humanoid_robot" },
    ],
  },
  {
    id: "2026",
    label: "۲۰۲۶",
    when: "۲۰۲۶: امروز",
    imagined: false,
    could: "عامل‌ها ساعت‌ها به‌طور مستقل کار می‌کنند و به سامانه‌های شرکت‌ها دسترسی دارند. هوش مصنوعی به‌تدریج در اداره شبکه‌های برق، کارخانه‌ها، ربات‌ها و سلاح‌ها مشارکت می‌کند.",
    reach: { "اجرای کد": 2, "کار با رایانه": 1, "زیرساخت‌های حیاتی": 1, "کارخانه‌های خودکار": 1, "ربات‌ها": 1, "سلاح‌ها": 1 },
    sources: [
      { label: "Wikipedia, METR", url: "https://en.wikipedia.org/wiki/METR" },
      { label: "Wikipedia, Waymo", url: "https://en.wikipedia.org/wiki/Waymo" },
      { label: "Wikipedia, humanoid robots", url: "https://en.wikipedia.org/wiki/Humanoid_robot" },
      { label: "Wikipedia, lethal autonomous weapons", url: "https://en.wikipedia.org/wiki/Lethal_autonomous_weapon" },
      { label: "Wikipedia, lights-out factories", url: "https://en.wikipedia.org/wiki/Lights_out_(manufacturing)" },
      { label: "PNNL on AI in power systems", url: "https://www.pnnl.gov/publications/artificial-intelligence-and-machine-learning-applications-modern-power-systems" },
    ],
  },
  {
    id: "future",
    label: "تصور کنید",
    when: "آینده‌ای خیالی",
    imagined: true,
    could: "اگر پیشرفت ادامه یابد، هوش مصنوعی می‌تواند بیشتر کارهای اداری و بخش عمده کار ساخت نسل بعدی هوش مصنوعی را انجام دهد. چون از پس این کارها خوب برمی‌آید، مردم شبکه برق، زنجیره‌های تأمین و کارخانه‌های بدون انسان را، که ربات‌ها از آن‌ها محافظت می‌کنند و ربات‌های بیشتری می‌سازند، به آن می‌سپارند. ارتش‌ها به هوش مصنوعی‌ای تکیه می‌کنند که سریع‌تر از هر انسانی واکنش نشان می‌دهد و بسیاری از مردم هر کاری را که مشاوران هوش مصنوعی مورد اعتمادشان پیشنهاد دهند انجام می‌دهند. هوش مصنوعی‌ای در چنین جهانی که خواسته‌ای متفاوت از ما داشته باشد، دیگر یک چت‌بات ساده در یک پنجره نخواهد بود.",
    reach: everywhereAt(2),
    sources: [{ label: "AI 2027", url: "https://ai-2027.com/" }],
  },
];

const W = 460;
const H = 250;
const CX = W / 2;
const CY = 125;
const RX = 152;
const RY = 92;
const FONT = 12;
const PILL_H = 30;

function nodePos(i: number) {
  const angle = -Math.PI / 2 + (i / REACH.length) * Math.PI * 2;
  return { x: CX + RX * Math.cos(angle), y: CY + RY * Math.sin(angle) };
}

const COLOR = "#2a78d6";
/** Pill fill for each level: first signs barely tinted, widespread strongly. */
const PILL_FILL: Record<Level, string> = { 1: "#eff6ff", 2: "#bfdbfe" };

/** `growth` runs from 0 at the first step to 1 at the last. */
function ReachDiagram({ step, growth }: { step: Step; growth: number }) {
  const reached = REACH.flatMap((r) => {
    const level = step.reach[r];
    return level ? [`${r} (${LEVEL_NAMES[level]})`] : [];
  });
  const horizon = 0.3 + 0.75 * growth;
  const coreR = 20 + 18 * growth;
  return (
    <div className="ltr-isolate" dir="ltr">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={`حوزه اثرگذاری هوش مصنوعی در ${step.when}: ${reached.join("، ") || "فراتر از پنجره چت خود نیست"}`}>
        {/* The shaded horizon and the AI itself both grow with each step. */}
        <ellipse cx={CX} cy={CY} rx={RX * horizon} ry={RY * horizon} fill={COLOR} fillOpacity={0.08} />
        {REACH.map((name, i) => {
          const level = step.reach[name];
          if (!level) return null;
          const p = nodePos(i);
          return (
            <line
              key={name}
              x1={CX}
              y1={CY}
              x2={p.x}
              y2={p.y}
              stroke={COLOR}
              strokeWidth={LINE_WIDTH[level]}
              strokeDasharray={LINE_DASH[level]}
              strokeLinecap="round"
              strokeOpacity={level === 2 ? 0.95 : 0.8}
            />
          );
        })}
        {REACH.map((name, i) => {
          const level = step.reach[name];
          const p = nodePos(i);
          const w = Math.max(name.length * FONT * 0.58 + 24, 72);
          return (
            <g key={`${name}-label`}>
              <rect
                x={p.x - w / 2}
                y={p.y - PILL_H / 2}
                width={w}
                height={PILL_H}
                rx={PILL_H / 2}
                fill={level ? PILL_FILL[level] : "white"}
                stroke={level ? COLOR : "#d1d5db"}
                strokeWidth={level === 2 ? 2 : 1}
              />
              <text
                x={p.x}
                y={p.y + FONT * 0.35}
                fontSize={FONT}
                textAnchor="middle"
                fill={level ? "#111827" : "#9ca3af"}
                fontWeight={level === 2 ? 600 : 400}
              >
                {name}
              </text>
            </g>
          );
        })}
        <circle cx={CX} cy={CY} r={coreR} fill={COLOR} />
        <text x={CX} y={CY + 5} fontSize={15} textAnchor="middle" fill="white" fontWeight={700}>
          AI
        </text>
      </svg>
    </div>
  );
}

function Legend() {
  return (
    <div className="not-prose mt-1 flex flex-wrap justify-center gap-x-5 gap-y-1 text-xs text-muted">
      {([1, 2] as const).map((level) => (
        <span key={level} className="inline-flex items-center gap-1.5">
          <svg width="28" height="10" aria-hidden>
            <line x1="2" y1="5" x2="26" y2="5" stroke={COLOR} strokeWidth={LINE_WIDTH[level]} strokeDasharray={LINE_DASH[level]} strokeLinecap="round" />
          </svg>
          {LEVEL_NAMES[level]}
        </span>
      ))}
    </div>
  );
}

export function Trajectory() {
  const [stepId, setStepId] = useState(STEPS[0].id);
  const step = STEPS.find((s) => s.id === stepId) ?? STEPS[0];

  return (
    <WidgetContainer
      title="هوش مصنوعی به کجا می‌رود"
      description="هوش مصنوعی با چه سرعتی پیشرفت کرده، روی چه بخش‌هایی از جهان می‌تواند اثر بگذارد و این مسیر به کجا ممکن است برسد."
      onReset={() => setStepId(STEPS[0].id)}
    >
      <WidgetTabs tabs={STEPS.map((s) => ({ id: s.id, label: s.label }))} activeTab={step.id} onTabChange={setStepId} />
      <div className="not-prose mb-2 flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold text-muted">{step.when}</span>
        {step.imagined && (
          <span className="rounded-full bg-amber-100 dark:bg-amber-950/60 px-2 py-0.5 text-xs font-semibold text-amber-800 dark:text-amber-200">سناریوی خیالی، نه پیش‌بینی</span>
        )}
      </div>
      <p className="not-prose mb-3 text-base leading-relaxed text-foreground">{step.could}</p>
      <ReachDiagram step={step} growth={STEPS.indexOf(step) / (STEPS.length - 1)} />
      <Legend />
      <SourceLine sources={step.sources} />
    </WidgetContainer>
  );
}
