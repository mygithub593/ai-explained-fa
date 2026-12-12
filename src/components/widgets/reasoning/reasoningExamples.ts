/**
 * Hand-authored reasoning traces.
 *
 * The traces are written to look like what reasoning models actually produce:
 * plain first-person working, false starts included, not a tidy proof. They
 * are illustrations, not transcripts from a real model.
 */

export interface ReasoningExample {
  id: string;
  label: string;
  question: string;
  /** The hidden working, one line per step. */
  trace: string[];
  answer: string;
}

export const reasoningExamples: ReasoningExample[] = [
  {
    id: "bat",
    label: "چوب و توپ",
    question:
      "یک چوب بیسبال و یک توپ با هم ۱٫۱۰ دلار قیمت دارند. چوب ۱٫۰۰ دلار از توپ گران‌تر است. قیمت توپ چقدر است؟",
    trace: [
      "توپ = x، چوب = x + ۱٫۰۰.",
      "پس x + (x + ۱٫۰۰) = ۱٫۱۰، که می‌شود ۲x = ۰٫۱۰، پس x = ۰٫۰۵.",
      "پاسخ بدیهی ۱۰ سنت به نظر می‌رسد، اما بگذار بررسی کنم: اگر توپ ۰٫۱۰ باشد، چوب می‌شود ۱٫۱۰ و مجموعشان ۱٫۲۰ می‌شود. زیاد است.",
      "بررسی ۰٫۰۵: چوب می‌شود ۱٫۰۵، مجموعشان ۱٫۱۰ است و اختلافشان دقیقاً ۱٫۰۰ دلار است. درست است.",
    ],
    answer:
      "۵ سنت. در این صورت قیمت چوب ۱٫۰۵ دلار می‌شود که ۱٫۰۰ دلار بیشتر است و مجموع هر دو ۱٫۱۰ دلار می‌شود.",
  },
  {
    id: "letters",
    label: "شمردن حروف",
    question: "حرف r چند بار در واژه strawberry آمده است؟",
    trace: [
      "نمی‌توانم حروف را مستقیم ببینم. این واژه به‌صورت یک یا دو توکن به من می‌رسد، پس باید آن را حرف به حرف بنویسم و هم‌زمان شماره‌گذاری کنم.",
      "1: s\n2: t\n3: r\n4: a\n5: w\n6: b\n7: e\n8: r\n9: r\n10: y",
      "حالا حرف‌های r را جدا می‌کنم: شماره‌های ۳، ۸ و ۹.",
      "می‌شود سه تا.",
    ],
    answer:
      "سه بار. در s-t-r-a-w-b-e-r-r-y یک حرف r در وسط و دو تا پشت سر هم نزدیک انتهای واژه قرار دارند.",
  },
  {
    id: "recipe",
    label: "تغییر مقیاس دستور پخت",
    question:
      "یک غذای برنجی برای ۴ نفر به ۳۰۰ گرم برنج نیاز دارد و ۲۵ دقیقه زمان می‌برد. برای ۶ نفر چه چیزهایی لازم دارم؟",
    trace: [
      "۶ نفر می‌شود ۱٫۵ برابر ۴ نفر، پس مقدار برنج می‌شود ۳۰۰ × ۱٫۵ = ۴۵۰ گرم.",
      "همین کار را با زمان بکنم؟ ۲۵ × ۱٫۵ = ۳۷٫۵ دقیقه.",
      "نه، این اشتباه است. برنج با جذب آب می‌پزد و زمان پخت به ارتفاع آن در قابلمه بستگی دارد، نه به حجم کل آن.",
      "پس زمان تقریباً همان باقی می‌ماند. شاید فقط چند دقیقه بیشتر، اگر قابلمه پرتر شده باشد.",
    ],
    answer:
      "۴۵۰ گرم برنج و تقریباً همان ۲۵ دقیقه زمان. زمان پخت در اینجا متناسب با مقدار مواد زیاد نمی‌شود، هرچند ممکن است به قابلمه پهن‌تری نیاز داشته باشید.",
  },
];

export function getReasoningExample(id: string): ReasoningExample {
  return (
    reasoningExamples.find((e) => e.id === id) ?? reasoningExamples[0]
  );
}
