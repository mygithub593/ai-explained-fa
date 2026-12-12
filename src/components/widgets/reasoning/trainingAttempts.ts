/**
 * Hand-authored attempts at one problem.
 *
 * Reasoning models are trained by letting the model try the same problem many
 * times, checking only the final answer, and pushing the whole attempt up or
 * down accordingly. Nobody marks the working. These four attempts are written
 * so the habits that survive are visible in the ones that got there.
 */

export interface Attempt {
  id: string;
  /** The model's hidden thinking messages, one line per step. */
  trace: string[];
  answer: string;
  correct: boolean;
  /** What this attempt did that the others did not. */
  note: string;
}

export const problem =
  "به یک عدد دورقمی فکر می‌کنم. این عدد مضرب ۷ است و مجموع دو رقم آن ۱۱ می‌شود. این عدد چیست؟";

export const correctAnswer = "۵۶";

/** What the checker does, which is all it does. */
export const check = "۵۶ ÷ ۷ = ۸، و ۵ + ۶ = ۱۱.";

export const attempts: Attempt[] = [
  {
    id: "digit-sum",
    trace: [
      "اعداد دورقمی که مجموع ارقامشان ۱۱ است: ۲۹، ۳۸، ۴۷، ۵۶، ۶۵، ۷۴، ۸۳، ۹۲.",
      "فهرست همین‌هاست. عدد ۶۵ را انتخاب می‌کنم.",
    ],
    answer: "۶۵",
    correct: false,
    note: "فراموش کرد بررسی کند که آیا عدد مضرب ۷ هست یا نه. همه اعدادی که فهرست کرد مجموع ارقامشان ۱۱ است، اما یکی را بدون بررسی نیمه دیگر پرسش انتخاب کرد.",
  },
  {
    id: "gave-up",
    trace: [
      "مضرب‌های ۷: ۷، ۱۴، ۲۱، ۲۸، ۳۵، ۴۲، ۴۹.",
      "مجموع ارقام: ۷، ۵، ۳، ۱۰، ۸، ۶، ۱۳. هیچ‌کدام ۱۱ نیست.",
      "پس چنین عددی وجود ندارد.",
    ],
    answer: "چنین عددی وجود ندارد",
    correct: false,
    note: "به اندازه کافی مضرب‌های ۷ را فهرست نکرد. روی ۴۹ متوقف شد و ۵۶ را ننوشت که پاسخ درست بود.",
  },
  {
    id: "checked",
    trace: [
      "مضرب‌های دورقمی ۷ را یکی‌یکی مرور می‌کنم و هر بار ارقامشان را جمع می‌زنم.",
      "۱۴ ← ۵. ۲۱ ← ۳. ۲۸ ← ۱۰. ۳۵ ← ۸. ۴۲ ← ۶. ۴۹ ← ۱۳. ۵۶ ← ۱۱.",
      "۵۶ درست درمی‌آید. ادامه می‌دهم تا مطمئن شوم عدد دیگری نیست: ۶۳ ← ۹، ۷۰ ← ۷، ۷۷ ← ۱۴، ۸۴ ← ۱۲، ۹۱ ← ۱۰، ۹۸ ← ۱۷.",
      "هیچ عدد دیگری به ۱۱ نمی‌رسد، پس ۵۶ تنها جواب است.",
    ],
    answer: "۵۶",
    correct: true,
    note: "همه مضرب‌های دورقمی ۷ را بررسی کرد و حتی پس از یافتن ۵۶ ادامه داد تا مطمئن شود تنها پاسخ ممکن است.",
  },
];

/** Training pushes an attempt up when the answer checks out, and down when it does not. */
export function direction(attempt: Attempt): "up" | "down" {
  return attempt.correct ? "up" : "down";
}

export function countCorrect(list: Attempt[] = attempts): number {
  return list.filter((a) => a.correct).length;
}
