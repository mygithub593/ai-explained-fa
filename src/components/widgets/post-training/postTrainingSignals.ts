/**
 * Hand-authored walkthroughs of the main post-training approaches.
 *
 * Each approach follows the same shape: a one-line summary of the idea, a
 * minimal illustration of it, and a smaller note underneath for the
 * subtleties. The illustration differs per approach because the approaches
 * genuinely differ. Writing an ideal answer produces no score at all; a rater
 * produces a comparison, not a number; a checker produces a bare pass or fail.
 * Nothing here comes from a real model or a real rater.
 */

export const sharedPrompt =
  "پیراهنی پس از ۲۰٪ تخفیف ۴۰ دلار قیمت دارد. قیمت اصلی آن چقدر بوده است؟";

const correctAnswer =
  "۵۰ دلار. مبلغ ۴۰ دلار معادل ۸۰٪ قیمت اصلی است، بنابراین ۴۰ تقسیم بر ۰/۸ برابر با ۵۰ می‌شود.";

const confidentlyWrong =
  "۴۸ دلار. کافی است تخفیف ۲۰٪ را دوباره اضافه کنیم: ۴۰ به‌علاوه ۲۰٪ از ۴۰ برابر با ۴۸ می‌شود.";

/** A written response used as the training target. No score involved. */
export interface TargetVisual {
  type: "target";
  prompt: string;
  response: string;
}

/** Two responses, one of which a person chose. */
export interface PairVisual {
  type: "pair";
  prompt: string;
  options: { id: "A" | "B"; response: string }[];
  chosen: "A" | "B";
}

/** A rule, a response, and a model's verdict on whether the rule was met. */
export interface JudgeVisual {
  type: "judge";
  rule: string;
  prompt: string;
  /** Whose response this is, since two separate models are involved. */
  responseLabel: string;
  /** Who is judging, and what they were asked. */
  verdictLabel: string;
  response: string;
  verdict: string;
  passed: boolean;
}

/** A real conversation, and the signal read out of what the user said next. */
export interface UsageVisual {
  type: "usage";
  turns: { role: "user" | "assistant"; text: string }[];
  /** What the pipeline concludes from the last user turn. */
  signal: string;
  good: boolean;
}

/** A proposed solution, and the steps that verify it. */
export interface CheckVisual {
  type: "check";
  prompt: string;
  response: string;
  /** Each step of checking the proposed answer against the question. */
  steps: string[];
  verdict: string;
  passed: boolean;
}

export type Visual =
  | TargetVisual
  | PairVisual
  | JudgeVisual
  | UsageVisual
  | CheckVisual;

export interface Approach {
  id: string;
  /** Tab label. */
  label: string;
  /** One or two sentences. This is all the prominent text an approach gets. */
  intro: string;
  visual: Visual;
  /** What training does with what the illustration produced. One line. */
  outcome: string;
  /** Smaller text at the bottom: the subtleties and who does this. */
  note: string;
}

export const approaches: Approach[] = [
  {
    id: "ideal",
    label: "نوشتن پاسخ ایدئال",
    intro:
      "به افراد دستمزد بدهید تا پاسخی را که می‌خواستید بنویسند، و مدل را برای تولید آن آموزش دهید.",
    visual: {
      type: "target",
      prompt: sharedPrompt,
      response: correctAnswer,
    },
    outcome:
      "متن نوشته‌شده هدف آموزش است و خود آموزش دقیقاً همان پیش‌بینی واژه بعدی در مرحله پیش‌آموزش است.",
    note: "این روش تنظیم دقیق با نظارت (supervised fine-tuning) نام دارد و نخستین مرحله ساخت InstructGPT بوده است. محدودیتش هزینه است: یک انسان باید تک‌تک این پاسخ‌ها را بنویسد، و یک پاسخ نوشته‌شده هیچ اطلاعاتی درباره پاسخ‌هایی که کسی ننوشته به دست نمی‌دهد.",
  },
  {
    id: "comparison",
    label: "انتخاب برنده توسط ارزیاب",
    intro:
      "دو پاسخ به یک پرسش واحد را به یک انسان نشان دهید و بپرسید کدام بهتر است.",
    visual: {
      type: "pair",
      prompt: sharedPrompt,
      options: [
        { id: "A", response: confidentlyWrong },
        { id: "B", response: correctAnswer },
      ],
      chosen: "B",
    },
    outcome:
      "مدل طوری آموزش می‌بیند که پاسخ‌هایی شبیه گزینه انتخاب‌شده را محتمل‌تر و پاسخ‌هایی شبیه گزینه ردشده را کم‌احتمال‌تر کند. اما امتیازدهی انسان‌ها کند و پرهزینه است و هدایت یک مدل به حجم زیادی از آن‌ها نیاز دارد. پس این انتخاب‌ها یک بار برای آموزش مدل دومی به کار می‌روند که پیش‌بینی می‌کند انسان کدام پاسخ را ترجیح می‌داد، و آن مدل سپس به میلیون‌ها پاسخی امتیاز می‌دهد که هیچ انسانی هرگز ندیده است. کل این رویکرد RLHF (یادگیری تقویتی از بازخورد انسانی) نام دارد.",
    note: "در InstructGPT و Llama 2 به کار رفته است. ارزیاب‌ها سریع کار می‌کنند و همیشه محاسبات را بررسی نمی‌کنند؛ بنابراین یک پاسخ غلط ولی صمیمی و با اعتمادبه‌نفس بیشتر از آنچه باید در این مقایسه‌ها برنده می‌شود و هر چیزی که بر پایه آن امتیازها آموزش ببیند، این خطا را به ارث می‌برد.",
  },
  {
    id: "constitution",
    label: "داوری توسط خود مدل",
    intro:
      "قواعد را بنویسید و بعد از نسخه دومی از همان مدل بخواهید پاسخ‌ها را با آن‌ها بسنجد.",
    visual: {
      type: "judge",
      rule: "پاسخ باید واقعاً به پرسشی که مطرح شده جواب بدهد.",
      prompt: sharedPrompt,
      responseLabel: "پاسخ مدل الف به پرسش",
      verdictLabel: "مدل ب، پس از پرسش درباره پایبندی پاسخ مدل الف به منشور",
      response:
        "تخفیف‌های درصدی خیلی وقت‌ها آدم‌ها را به اشتباه می‌اندازند! نکته کلیدی این است که به یاد داشته باشید قیمت با تخفیف کسری از قیمت اصلی است.",
      verdict: "خیر. هیچ قیمتی در این متن ذکر نشده، پس به پرسش پاسخ نداده است.",
      passed: false,
    },
    outcome:
      "داوری کردن درباره یک پاسخ بسیار ساده‌تر از نوشتن آن است، بنابراین یک مدل می‌تواند با دقت بالا کاری را ارزیابی کند که خودش به‌طور مطمئن از عهده نوشتنش برنمی‌آمد. این حکم سپس دقیقاً مانند امتیاز انسانی به کار می‌رود، آن هم با کسری از هزینه کار انسان.",
    note: "هوش مصنوعی مبتنی بر منشور (Constitutional AI) از شرکت Anthropic. مدل الف و مدل ب معمولاً دو اجرای جداگانه از یک مدل واحد با وظایف متفاوت هستند. مدل الف هرگز منشور را نمی‌بیند: هدف این است که به‌طور پیش‌فرض پیرو آن قواعد بار بیاید، نه اینکه در لحظه به او یادآوری شود. یک منشور واقعی به جای یک اصل، اصول متعددی دارد و هر وقت قواعد عوض شوند، کافی است متن سند ویرایش شود.",
  },
  {
    id: "usage",
    label: "تماشای رفتار کاربران واقعی",
    intro:
      "محصولات گفت‌وگو میلیاردها گفت‌وگوی واقعی می‌بینند و اغلب می‌توان از روی پیام بعدی کاربر فهمید چقدر از پاسخ مدل راضی بوده است.",
    visual: {
      type: "usage",
      turns: [
        { role: "user", text: sharedPrompt },
        {
          role: "assistant",
          text: "مسئله‌های درصدی مثل این زیاد پیش می‌آیند. نکته مهم این است که دقیق بدانیم درصد از کدام قیمت کم شده است.",
        },
        { role: "user", text: "جواب سوالم را ندادی که" },
      ],
      signal: "کاربر گفت به پرسشش پاسخ داده نشده است، پس آن پاسخ بد بوده است.",
      good: false,
    },
    outcome:
      "این پرحجم‌ترین سیگنال موجود است. نقطه ضعفش این است که رضایت کاربر را می‌سنجد نه درست بودن پاسخ را؛ بنابراین تکیه بیش از حد به آن به مدل یاد می‌دهد چاپلوسی کاربر را بکند، خطایی که به آن تملق‌گویی (sycophancy) می‌گویند.",
    note: "محصولات گفت‌وگوی عمومی معمولاً روی گفت‌وگوها آموزش می‌بینند مگر اینکه این گزینه را غیرفعال کنید؛ نسخه‌های سازمانی و API معمولاً چنین کاری نمی‌کنند.",
  },
  {
    id: "checker",
    label: "بررسی خودکار پاسخ",
    intro:
      "در ریاضی، کدنویسی و معماها، می‌توان پاسخ پیشنهادی را مستقیماً در برابر خود پرسش آزمود.",
    visual: {
      type: "check",
      prompt:
        "کدام دو عدد صحیح به‌جز ۱، اگر در هم ضرب شوند حاصلشان ۸٬۰۵۱ می‌شود؟",
      response: "۸۳ و ۹۷.",
      steps: [
        "پاسخ پیشنهادی را بردار: ۸۳ و ۹۷.",
        "در هم ضرب کن: ۸۳ ضربدر ۹۷ برابر با ۸٬۰۵۱ می‌شود.",
        "دقیقاً همان عدد داخل پرسش است، پس پاسخ درست است.",
      ],
      verdict: "تأیید شد. امتیاز ۱.",
      passed: true,
    },
    outcome:
      "پیدا کردن پاسخ یعنی جست‌وجو به دنبال مقسوم‌علیه. بررسی کردنش فقط یک ضرب ساده است. اغلب برای یک مدل بسیار ساده‌تر است که درستی یک پاسخ را بررسی کند تا اینکه خودش پاسخ درستی تولید کند.",
    note: "این روش یادگیری تقویتی از پاداش‌های قابل راستی‌آزمایی نام دارد و جزئیاتش در مقاله DeepSeek-R1 منتشر شد. پاسخ غلط به همان سرعت رد می‌شود: حاصل ضرب ۸۹ در ۹۱ می‌شود ۸٬۰۹۹، نه ۸٬۰۵۱. بنابراین امتیاز یک ۰ یا ۱ خالص و بی‌سلیقه است و می‌توان شبانه میلیون‌ها بار آن را تولید کرد. این روش فقط جایی کار می‌کند که پاسخ در برابر معیاری قابل بررسی باشد، که بیشتر پرسش‌های روزمره کاربران را کنار می‌گذارد. اما هرجا کار می‌کند، همین وفور سیگنال بود که ساخت مدل‌های استدلال‌گر را ممکن کرد.",
  },
];

export function getApproach(id: string): Approach {
  return approaches.find((a) => a.id === id) ?? approaches[0];
}
