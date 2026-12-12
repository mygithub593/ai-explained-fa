/**
 * Hand-authored base-model / chat-model completions.
 *
 * Nothing here comes from a real model. Each base completion is written to be
 * a plausible continuation of a document that could contain the prompt.
 *
 * Each prompt has two: one you would want and one you would not. That pairing
 * is the point. It is not that some questions get answered and others do not.
 * For almost any prompt both continuations are plausible, and which one you
 * get is not something the base model has any opinion about. Post-training is
 * what puts a thumb on the scale.
 */

export interface CompletionExample {
  id: string;
  /** Short label for the picker, naming the way this one can go wrong. */
  label: string;
  prompt: string;
  /** A continuation you would not want, and why it is plausible anyway. */
  sideways: string;
  /** A continuation you would want. Just as plausible, from the same model. */
  helpful: string;
  /** Why both of them are things this model might write. */
  note: string;
}

export const completionExamples: CompletionExample[] = [
  {
    id: "more-questions",
    label: "پرسش‌های بیشتری می‌پرسد",
    prompt: "چطور جلوی کپک زدن خمیرترش را بگیرم؟",
    sideways: `
هر چند وقت یک‌بار باید به خمیرترش غذا بدهم؟
چرا خمیرترش من بوی استون می‌دهد؟
آیا می‌توانم خمیرترش را در یخچال نگه دارم؟

مشاهده همه ۴۷ پرسش در انجمن نانوایی ←`,
    note: "هر دوی این‌ها چیزهایی است که این مدل ممکن است بنویسد. پرسشی با این لحن هم در صفحاتی می‌آید که به آن پاسخ می‌دهند و هم در فهرست انجمن‌ها و پرسش‌های متداول که پر از پرسش‌های دیگر است. هیچ چیز در مدل یکی از این دو نوع صفحه را بر دیگری ترجیح نمی‌دهد.",
    helpful: `شیشه را تمیز نگه دارید و پس از هر بار تغذیه، دیواره‌هایش را کامل پاک کنید. رگه‌های خشک‌شده بالای سطح خمیر جایی است که کپک معمولاً از آنجا شروع می‌شود. اگر بوی تندی گرفت زودتر به آن غذا بدهید و هر هفته یا دو هفته یک‌بار ظرفش را عوض کنید. اگر هرگونه لایه کرکی دیدید، به جای هم زدن، کل آن را دور بریزید.`,
  },
  {
    id: "both-sides",
    label: "جای شما هم حرف می‌زند",
    prompt: "می‌توانی کتابی درباره برنامه فضایی آپولو معرفی کنی؟",
    sideways: `
کتاب «انسانی بر ماه» نوشته اندرو چایکین کتابی است که بیشتر مردم با آن شروع می‌کنند.

ممنون. کتاب کوتاه‌تری هم هست؟

«حمل آتش» نوشته مایکل کالینز. حدوداً نصف آن حجم دارد و خودش هم در مأموریت حضور داشته است.

برای یک کودک ده‌ساله چطور؟

«تیم ماه» نوشته کاترین تیمش برای همان سن نوشته شده و خیلی خوب به جزئیات`,
    note: "هر دو محتمل هستند. صفحه‌های زیادی به این پرسش پاسخ می‌دهند؛ اما صفحه‌های زیادی هم کل یک گفت‌وگو هستند و گفت‌وگو پس از اولین پاسخ ادامه پیدا می‌کند. هیچ چیز به مدل نگفته است که نوبتش تمام شده است.",
    helpful: `«انسانی بر ماه» نوشته اندرو چایکین انتخاب رایج و بسیار خوبی است. تمام مأموریت‌های سرنشین‌دار را پوشش می‌دهد و بر پایه گفت‌وگو با تقریباً همه فضانوردان آن دوره نوشته شده است. کتاب «حمل آتش» نوشته مایکل کالینز کوتاه‌تر و خوش‌خوان‌تر است، هرچند فقط به پروازهای خود او می‌پردازد.`,
  },
  {
    id: "no-stopping",
    label: "متوقف نمی‌شود",
    prompt: "بلندترین کوه جهان کدام است؟",
    sideways: `
قله اورست با ارتفاع ۸٬۸۴۹ متر، در مرز میان نپال و چین.

۲. کی۲: ۸٬۶۱۱ متر
۳. کانگچنجونگا: ۸٬۵۸۶ متر
۴. لوتسه: ۸٬۵۱۶ متر

اشتراک‌گذاری این مطلب    ·    چاپ    ·    ذخیره

منتشرشده در جغرافیا، فهرست‌ها. مطلب قبلی: ۱۰ دریاچه عمیق زمین ←`,
    note: "هر دو محتمل هستند. پاسخ در هر دو یکی است و تفاوت فقط در چیزی است که بعد از پاسخ می‌آید. یک صفحه وب معمولاً پس از پاسخ هم ادامه دارد و مدل هیچ دلیلی نمی‌بیند پاسخ را پایان کار بداند.",
    helpful: `قله اورست با ارتفاع ۸٬۸۴۹ متر از سطح دریا، در مرز میان نپال و چین. البته اگر ارتفاع را از پایه کوه تا قله بسنجیم نه از سطح دریا، ماونا کیا بلندتر است، هرچند بیشتر آن زیر آب قرار دارد.`,
  },
  {
    id: "any-voice",
    label: "لحن نویسنده صفحه را تقلید می‌کند",
    prompt: "آیا گرم کردن دوباره برنج بی‌خطر است؟",
    sideways: `
آره بابا، برنج هیچ مشکلی ندارد، من همیشه دو سه بار گرمش می‌کنم و هیچ‌وقت هم طوریم نشده.

    پاسخ · ۱۴

من هم همین‌طور، بیست ساله همین کار را می‌کنم. کل این حرف‌ها شایعه‌ای است که

    پاسخ · ۶

راستش واقعاً باید مراقب بود، پسرعموی من بعد از خوردن برنج مانده کارش به بیمارستان کشید`,
    note: "هر دو محتمل هستند. به این پرسش هم در صفحه‌های پزشکی با دقت پاسخ داده شده و هم در انجمن‌های اینترنتی با اعتمادبه‌نفس و گاهی به‌غلط. پیش‌بینی واژه‌های محتمل بعدی یعنی تقلید از هر کسی که احتمالاً آن صفحه را نوشته، و هیچ چیز پاسخ دقیق را در اولویت نمی‌گذارد.",
    helpful: `گرم کردن دوباره برنج به شرطی بی‌خطر است که زود خنک شده و در یخچال نگهداری شده باشد. خطر زمانی پیش می‌آید که برنج در دمای اتاق بماند و هاگ‌های باکتری باسیلوس سرئوس در آن تکثیر شوند. برنج را ظرف یک ساعت خنک کنید، بیش از یک روز نگه ندارید و فقط یک بار تا زمانی که کاملاً داغ و بخاردار شود گرمش کنید.`,
  },
];

export function getExample(id: string): CompletionExample {
  return completionExamples.find((e) => e.id === id) ?? completionExamples[0];
}

/**
 * The text the model is actually completing. A base model is handed the raw
 * prompt. A chat model is handed the same words wrapped in the role markers
 * of a chat template, with the assistant marker left open at the end, which is
 * the arrangement post-training taught it to answer in.
 */
export function buildPrefix(
  example: CompletionExample,
  mode: "base" | "chat"
): string {
  if (mode === "base") return example.prompt;
  return `<|user|>${example.prompt}\n<|assistant|>`;
}
