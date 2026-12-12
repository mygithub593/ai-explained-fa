/**
 * Hand-authored prompt and completion pairs.
 *
 * Most of them are not questions. A prompt is any piece of text at all, and
 * the completion is whatever plausibly comes next. The question at the end is
 * there to make the point that asking something is not a special mode: it is
 * one more piece of text to carry on from.
 */

export interface PromptExample {
  id: string;
  /** What kind of text this is, so the variety is visible at a glance. */
  kind: string;
  prompt: string;
  completion: string;
}

export const promptExamples: PromptExample[] = [
  {
    id: "fact",
    kind: "جمله‌ای نیمه‌تمام",
    prompt: "پایتخت فرانسه",
    completion: " پاریس است که در شمال این کشور و در کنار رود سن قرار دارد.",
  },
  {
    id: "recipe",
    kind: "یک فهرست",
    prompt: "مواد لازم: ۲۰۰ گرم آرد سفید، ۲ عدد تخم‌مرغ،",
    completion: " ۳۰۰ میلی‌لیتر شیر، کمی نمک و کره برای تابه.",
  },
  {
    id: "code",
    kind: "تکه‌ای کد",
    prompt: "def add(a, b):",
    completion: "\n    return a + b",
  },
  {
    id: "letter",
    kind: "یک نامه",
    prompt:
      "سرکار خانم شریفی گرامی،\n\nاز نامه مورخ ۲۴ اسفند شما سپاسگزارم. این نامه را می‌نویسم تا",
    completion: " تأیید کنم که کار تا پایان ماه به اتمام خواهد رسید.",
  },
  {
    id: "story",
    kind: "یک داستان",
    prompt: "در روستایی در دامنه کوه، دختری زندگی می‌کرد که",
    completion: " از هیچ چیز نمی‌ترسید، و همین موضوع مادرش را نگران کرده بود.",
  },
  {
    id: "question",
    kind: "یک پرسش",
    prompt: "چطور جلوی کپک زدن خمیرترش را بگیرم؟",
    completion:
      " شیشه را تمیز نگه دارید، پس از هر بار تغذیه دیواره‌هایش را پاک کنید و اگر هرگونه کپک کرکی دیدید کل آن را دور بریزید.",
  },
];
