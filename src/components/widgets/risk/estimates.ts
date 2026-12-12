/**
 * Published estimates of the chance of AI catastrophe from widely respected
 * researchers, leaders and forecasting studies. People define "catastrophe"
 * differently, so each entry says what its number is a chance of.
 */

import type { Source } from "@/components/widgets/shared/caseTypes";

export interface Estimate {
  who: string;
  role: string;
  /** The estimate as the person stated it, e.g. "10-20%" or "non-zero". */
  label: string;
  /** Low and high ends in percent, for drawing; absent when no number was given. */
  range?: [number, number];
  /** What the estimate is about, as a full sentence in the person's own framing. */
  statement: string;
  year: number;
  sources: Source[];
}

export const estimates: Estimate[] = [
  {
    who: "پل کریستیانو",
    role: "پژوهشگر هم‌ترازی؛ رئیس پیشین ایمنی هوش مصنوعی در مؤسسه ایمنی هوش مصنوعی آمریکا",
    label: "۲۲٪",
    range: [22, 22],
    statement: "احتمال تسلط هوش مصنوعی، و ۴۶ درصد احتمال اینکه بشریت اندکی پس از پیدایش هوش مصنوعی قدرتمند، آینده خود را به‌طور برگشت‌ناپذیری تباه کند.",
    year: 2023,
    sources: [{ label: "Christiano, My views on doom", url: "https://www.lesswrong.com/posts/xWMqsvHapP3nwdSW8/my-views-on-doom" }],
  },
  {
    who: "داریو آمودئی",
    role: "مدیرعامل آنتروپیک",
    label: "۱۰ تا ۲۵٪",
    range: [10, 25],
    statement: "احتمال اینکه اوضاع «به‌طرز واقعاً فاجعه‌باری در مقیاس تمدن بشری» به خطا برود.",
    year: 2025,
    sources: [{ label: "Axios", url: "https://www.axios.com/2025/09/17/anthropic-dario-amodei-p-doom-25-percent" }],
  },
  {
    who: "یوشوا بنجیو",
    role: "برنده جایزه تورینگ (برترین جایزه علم رایانه)؛ یکی از بنیان‌گذاران یادگیری عمیق",
    label: "حدود ۲۰٪",
    range: [20, 20],
    statement: "احتمال بروز پیامدی فاجعه‌بار از هوش مصنوعی.",
    year: 2023,
    sources: [{ label: "Wikipedia, P(doom)", url: "https://en.wikipedia.org/wiki/P(doom)" }],
  },
  {
    who: "جفری هینتون",
    role: "برنده جایزه نوبل و جایزه تورینگ؛ یکی از بنیان‌گذاران یادگیری عمیق",
    label: "۱۰ تا ۲۰٪",
    range: [10, 20],
    statement: "احتمال اینکه هوش مصنوعی ظرف حدود ۳۰ سال بشریت را از میان ببرد.",
    year: 2024,
    sources: [{ label: "Wikipedia, P(doom)", url: "https://en.wikipedia.org/wiki/P(doom)" }],
  },
  {
    who: "ایلان ماسک",
    role: "مدیرعامل تسلا و اسپیس‌ایکس؛ بنیان‌گذار xAI",
    label: "۱۰ تا ۲۰٪",
    range: [10, 20],
    statement: "احتمال اینکه هوش مصنوعی به مسیر بدی برود، هرچند معتقد است احتمال پیامد خوب بر آن می‌چربد.",
    year: 2024,
    sources: [{ label: "TechRadar", url: "https://www.techradar.com/pro/top-ai-researcher-says-ai-will-end-humanity-and-we-should-stop-developing-it-now-but-dont-worry-elon-musk-disagrees" }],
  },
  {
    who: "پژوهشگران هوش مصنوعی (نظرسنجی)",
    role: "۲٬۷۷۸ پژوهشگر که در کنفرانس‌های برتر هوش مصنوعی مقاله منتشر کرده‌اند",
    label: "۵٪ (پاسخ میانه)",
    range: [5, 5],
    statement: "احتمال میانه میان ۲٬۷۷۸ پژوهشگر هوش مصنوعی برای اینکه هوش مصنوعی موجب انقراض بشر یا از دست رفتن دائمی کنترل شود.",
    year: 2023,
    sources: [{ label: "AI Impacts 2023 survey", url: "https://wiki.aiimpacts.org/ai_timelines/predictions_of_human-level_ai_timelines/ai_timeline_surveys/2023_expert_survey_on_progress_in_ai" }],
  },
  {
    who: "دمیس حسابیس",
    role: "مدیرعامل گوگل دیپ‌مایند؛ برنده جایزه نوبل",
    label: "«غیرصفر»",
    statement: "برآورد او از احتمال پیامدهای فاجعه‌بار، که می‌گوید سزاوار توجه بسیار جدی است.",
    year: 2025,
    sources: [{ label: "Axios", url: "https://www.axios.com/2025/12/05/ai-deepmind-hassabis-gemini" }],
  },
  {
    who: "یان لکان",
    role: "برنده جایزه تورینگ؛ یکی از بنیان‌گذاران یادگیری عمیق",
    label: "«اصلاً» نگران نیست",
    range: [0, 0],
    statement: "درباره نابودی بشریت به دست هوش مصنوعی. او هشدارهایی مبنی بر اینکه «هوش مصنوعی می‌تواند همه ما را بکشد» را «به‌شدت مخرب» می‌نامد.",
    year: 2026,
    sources: [{ label: "Fortune", url: "https://fortune.com/2026/10/01/ai-godfather-yann-lecun-has-zero-concerns-about-human-extinction-says-anthropic-ceo-dario-amodei-is-deuded/" }],
  },
];
