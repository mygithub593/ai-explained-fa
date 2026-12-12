import { toPersianDigits } from "./persian";

export interface Chapter {
  id: number;
  slug: string;
  title: string;
  /** Title shown in search results and link previews, phrased the way people
   * search for the topic. Falls back to `title`. */
  searchTitle?: string;
  subtitle: string;
  prerequisites: number[];
  description: string;
  ready?: boolean;
  polishing?: boolean;
  section?: "appendix" | "intro";
}

export const chapters: Chapter[] = [
  {
    id: 0,
    slug: "introduction",
    title: "مقدمه",
    subtitle: "این آموزش چیست و چطور از آن استفاده کنید",
    prerequisites: [],
    description:
      "آموزشی تعاملی درباره اینکه هوش مصنوعی مدرن واقعاً چطور کار می‌کند. هدف، رسیدن به درک عمیق و شهودی است؛ بدون نیاز به پیش‌زمینه ریاضی یا علوم کامپیوتر.",
    ready: true,
    section: "intro",
  },
  {
    id: 1,
    slug: "computation",
    title: "محاسبه",
    searchTitle: "محاسبه: مدل هوش مصنوعی چیست؟",
    subtitle: "همه‌چیز عدد است",
    prerequisites: [],
    description:
      "متن، تصویر و صدا همگی عددند. تفکر نوعی تابع است و مدل‌ها ماشین‌هایی با پیچ‌های تنظیم‌اند. چالش اصلی: پیدا کردن تنظیم درست برای این پیچ‌ها.",
    ready: true,
  },
  {
    id: 2,
    slug: "optimization",
    title: "بهینه‌سازی",
    searchTitle: "بهینه‌سازی: هوش مصنوعی با گرادیان کاهشی چطور یاد می‌گیرد؟",
    subtitle: "قدرت بهبود گام‌به‌گام",
    prerequisites: [1],
    description:
      "تکامل زیستی، آزمون A/B و گرادیان کاهشی در اصل یک الگوریتم‌اند. راز ساختن سیستم‌های پیچیده: تغییرهای کوچک، سنجش در برابر واقعیت، و حفظ یا کنار گذاشتن آن‌ها.",
    ready: true,
  },
  {
    id: 3,
    slug: "neurons",
    title: "شبکه‌های عصبی",
    searchTitle: "شبکه‌های عصبی به زبان تعاملی",
    subtitle: "ساختن یک مغز",
    prerequisites: [2],
    description:
      "نورون یک گیت منطقی هموار است. وقتی آن‌ها را در لایه‌های متوالی روی هم می‌چینید، هر محاسبه‌ای را انجام می‌دهند؛ و پس‌انتشار خطا اجازه می‌دهد همه وزن‌ها را هم‌زمان آموزش دهید.",
    ready: true,
  },
  {
    id: 4,
    slug: "vectors",
    title: "بردارها",
    searchTitle: "بردارها و ضرب داخلی در هوش مصنوعی",
    subtitle: "توصیف جهان با اعداد",
    prerequisites: [3],
    description:
      "بردار فقط فهرستی از اعداد است، اما همین فهرست‌ها می‌توانند مکان، رنگ، جانوران و هر چیز دیگری را توصیف کنند. ضرب داخلی شباهت را می‌سنجد و یک نورون در اصل الگویابی است که با همین ابزار ساخته می‌شود.",
    ready: true,
  },
  {
    id: 5,
    slug: "embeddings",
    title: "امبدینگ‌ها",
    searchTitle: "امبدینگ واژه‌ها به صورت تعاملی",
    subtitle: "از واژه‌ها تا معنا",
    prerequisites: [4],
    description:
      "از کدگذاری وان-هات تا بازنمایی‌های یادگرفته‌شده؛ قیاس‌های واژگانی، ساختار معنایی و هندسه معنا.",
    ready: true,
  },
  {
    id: 6,
    slug: "next-word-prediction",
    title: "پیش‌بینی واژه بعدی",
    searchTitle: "پیش‌بینی واژه بعدی: مدل‌های زبانی چطور متن تولید می‌کنند؟",
    subtitle: "درک کردن از راه پیش‌بینی",
    prerequisites: [5],
    description:
      "اگر بتوانید واژه بعدی را دقیق حدس بزنید، ناچارید دستور زبان، واقعیت‌ها و درک عمومی را بفهمید. از n-gram تا شبکه‌های عصبی: پیش‌بینی دقیق بدون فهمیدن ممکن نیست.",
    ready: true,
  },
  {
    id: 7,
    slug: "attention",
    title: "مکانیزم توجه",
    searchTitle: "مکانیزم توجه (Attention) در ترنسفورمرها به زبان تعاملی",
    subtitle: "وقتی واژه‌ها به یکدیگر نگاه می‌کنند",
    prerequisites: [6],
    description:
      "توجه، یعنی هر واژه تصمیم بگیرد روی کدام واژه‌های دیگر تمرکز کند، نقطه عطف هوش مصنوعی مدرن است؛ ساخته‌شده از همان چیزهایی که می‌شناسید: امبدینگ، ضرب داخلی و شبکه‌های عصبی.",
    ready: true,
  },
  {
    id: 8,
    slug: "positions",
    title: "کدگذاری جایگاه",
    searchTitle: "کدگذاری جایگاه (Positional Encoding) در ترنسفورمرها",
    subtitle: "من کجای جمله‌ام؟",
    prerequisites: [7],
    description:
      "مکانیزم توجه نسبت به ترتیب واژه‌ها کور است و نمی‌داند هر واژه کجای جمله قرار دارد. جریمه فاصله، ترفندهای چرخشی و هندسه ظریف RoPE این مشکل را حل می‌کنند.",
    ready: true,
  },
  {
    id: 9,
    slug: "transformers",
    title: "ترنسفورمرها",
    searchTitle: "ترنسفورمرها: درون مدل‌های زبانی بزرگ چه می‌گذرد؟",
    subtitle: "یک معماری برای همه‌چیز",
    prerequisites: [8],
    description:
      "ترنسفورمر مکانیزم توجه و شبکه‌های عصبی را به هم وصل می‌کند. با اینکه فقط برای پیش‌بینی واژه بعدی آموزش می‌بیند، دستور زبان، روایت و درک عمومی را از دل همین پیش‌بینی یاد می‌گیرد.",
    ready: true,
  },
  {
    id: 10,
    slug: "post-training",
    title: "پس‌آموزش",
    searchTitle: "پس‌آموزش (Post-Training): از مدل پایه تا دستیار هوشمند",
    subtitle: "آموختن مفید بودن به مدل",
    prerequisites: [9],
    description:
      "ترنسفورمری که فقط برای پیش‌بینی واژه بعدی آموزش دیده، به پرسش‌ها جواب نمی‌دهد؛ متن را ادامه می‌دهد. مرحله دوم و بسیار کوچک‌تری از آموزش، آن را به سمت پاسخ‌هایی هدایت می‌کند که واقعاً می‌خواهیم.",
    ready: true,
  },
  {
    id: 11,
    slug: "conversations",
    title: "گفت‌وگوها",
    searchTitle: "گفت‌وگوها: چت‌بات‌های هوش مصنوعی چطور کار می‌کنند؟",
    subtitle: "یک سند طولانی در نقش گفت‌وگو",
    prerequisites: [10],
    description:
      "چت در واقع یک پرامپت و ادامه آن است با نشانگرهایی که می‌گویند چه کسی حرف می‌زند. در هر نوبت کل گفت‌وگو دوباره به مدل فرستاده می‌شود، مدل بین نوبت‌ها چیزی به خاطر نمی‌سپارد و در بالای متن پیامی پنهان وجود دارد که هرگز نمی‌بینید.",
    ready: true,
  },
  {
    id: 12,
    slug: "reasoning",
    title: "استدلال",
    searchTitle: "استدلال: مدل‌های استدلال‌گر هوش مصنوعی چطور فکر می‌کنند؟",
    subtitle: "فکر کردن با بلند حرف زدن با خود",
    prerequisites: [11],
    description:
      "مدلی که در یک مرحله جواب می‌دهد، کاغذ چرک‌نویس ندارد. مدل‌های استدلال‌گر اول مراحل حل را در توکن‌هایی می‌نویسند که شما نمی‌بینید و در هر مسئله چندمرحله‌ای عملکردی به مراتب بهتر دارند.",
    ready: true,
  },
  {
    id: 13,
    slug: "agents",
    title: "عامل‌های هوشمند",
    searchTitle: "عامل‌ها (Agents): عامل‌های هوش مصنوعی چطور کار می‌کنند؟",
    subtitle: "انجام دادن کارها در عمل",
    prerequisites: [11],
    description:
      "وقتی مدلی را درون برنامه‌ای قرار می‌دهید که می‌تواند ابزار اجرا کند، دستورالعمل بخواند و یادداشت ذخیره کند، دیگر فقط با آن حرف نمی‌زنید؛ وارد عمل می‌شود. ابزارها، مهارت‌ها و حافظه، همگی از جنس متن‌اند.",
    ready: true,
  },
  {
    id: 14,
    slug: "society",
    title: "هوش مصنوعی و جامعه",
    searchTitle: "هوش مصنوعی و جامعه: سوگیری، حقیقت و مصرف انرژی",
    subtitle: "تغییر شکل جهان پیرامون ما",
    prerequisites: [13],
    description:
      "ماشین چاپ، کارخانه و خودرو هرکدام جامعه را به شکل‌هایی دگرگون کردند که هیچ‌کس پیش‌بینی نکرده بود. هوش مصنوعی دوباره همین کار را می‌کند: در عدالت، یادگیری، توزیع قدرت و درک جمعی از حقیقت.",
    ready: true,
  },
  {
    id: 15,
    slug: "risk",
    title: "خطرهای فاجعه‌بار",
    searchTitle: "خطرهای فاجعه‌بار: آیا ممکن است هوش مصنوعی فاجعه بیافریند؟",
    subtitle: "آیا ممکن است همه‌چیز به شکل بدی پیش برود؟",
    prerequisites: [14],
    description:
      "هوش مصنوعی که در ساخت سلاح کمک کند، بی‌سروصدا کنترل امور را به دست بگیرد، یا هدفی متفاوت با خواسته ما دنبال کند. مسیرهای واقع‌بینانه به سمت فاجعه و شواهدی که همین امروز در دست داریم.",
    ready: true,
  },
  {
    id: 16,
    slug: "matrix-math",
    title: "ریاضیات ماتریس‌ها",
    subtitle: "تفکر از راه چرخش",
    prerequisites: [4],
    description:
      "هر لایه یک تبدیل در فضاست؛ چرخش، کشش یا تاخوردگی. هندسه فضای چندبعدی همان روشی است که شبکه‌های عصبی با آن بردارهای معنا را شکل می‌دهند.",
  },
  {
    id: 17,
    slug: "training",
    title: "عملی کردن آموزش",
    subtitle: "چرا آموزش مدل در عمل به‌سختی جواب می‌دهد",
    prerequisites: [3],
    description:
      "گرادیان کاهشی ساده روی شبکه عمیق به‌ندرت جواب می‌دهد. توابع فعال‌سازی (ReLU، Swish)، منظم‌سازی، Dropout، زمان‌بندی نرخ یادگیری و بهینه‌ساز Adam ترفندهایی هستند که آموزش مدرن را ممکن می‌کنند.",
  },
  {
    id: 18,
    slug: "mixture-of-experts",
    title: "ترکیب متخصصان",
    subtitle: "فقط متخصصان لازم را بیدار کن",
    prerequisites: [9],
    description:
      "یک مسیریاب هر پرسش را به زیرشبکه‌های متخصص می‌فرستد. یک تریلیون پارامتر، اما در هر پرسش فقط بخش کوچکی از آن‌ها فعال می‌شود؛ هوشمندتر بدون کند شدن.",
  },
  {
    id: 19,
    slug: "long-context",
    title: "زمینه طولانی",
    subtitle: "به خاطر سپردن یک میلیون واژه",
    prerequisites: [9],
    description:
      "هزینه مکانیزم توجه با مربع طول ورودی رشد می‌کند؛ پس مدل‌ها چطور کتاب‌های کامل را می‌خوانند؟ کش KV، توجه پراکنده و ترفندهای مقیاس‌دهی جایگاه، حافظه را از چند جمله به یک کتابخانه می‌رسانند.",
  },
  {
    id: 20,
    slug: "inference",
    title: "استنتاج و سخت‌افزار",
    subtitle: "اجرای سریع مدل‌ها",
    prerequisites: [9],
    description:
      "پردازنده‌های گرافیکی، CUDA، FlashAttention، کش KV، رمزگشایی حدسی و پهنای باند حافظه؛ مهندسی پشت ارزان و سریع شدن اجرای مدل‌ها.",
  },
  {
    id: 21,
    slug: "interpretability",
    title: "تفسیرپذیری",
    subtitle: "نگاه به درون ذهن مدل",
    prerequisites: [9],
    description:
      "مدل‌ها دیگر جعبه‌های سیاه کامل نیستند. خودرمزگذارهای پراکنده و ردیابی مدارها نشان می‌دهند تک‌تک نورون‌ها چه معنایی دارند؛ گاهی تا پیدا کردن یک نورون مشخص برای پل گلدن گیت.",
  },
  {
    id: 22,
    slug: "reinforcement-learning",
    title: "یادگیری تقویتی",
    subtitle: "یادگیری از تجربه",
    prerequisites: [2],
    description:
      "اگر پاسخ درست آماده نباشد و فقط پاداش داشته باشید چه؟ یادگیری تقویتی از آزمون، خطا و پیامد می‌آموزد؛ الگوریتم پشت ربات‌هایی که راه می‌روند و مدل‌هایی که خودشان را بهتر می‌کنند.",
  },
  {
    id: 23,
    slug: "self-play",
    title: "خودبازی",
    subtitle: "بهتر شدن با شکست دادن خود",
    prerequisites: [22],
    description:
      "AlphaZero بدون دیدن حتی یک بازی انسانی، در شطرنج و گو استاد شد؛ فقط با میلیون‌ها بار بازی علیه خودش. همان ایده حالا به مدل‌های استدلال‌گر فکر کردن می‌آموزد.",
  },
  {
    id: 24,
    slug: "alignment",
    title: "هم‌سوسازی",
    subtitle: "آموختن درست و غلط به هوش مصنوعی",
    prerequisites: [10, 22],
    description:
      "RLHF یک تکمیل‌کننده متن را به دستیاری مفید تبدیل می‌کند. اما اگر بیش از حد بهینه‌سازی شود، مدل یاد می‌گیرد حرفی بزند که می‌خواهید بشنوید، نه حقیقت را.",
  },
  {
    id: 25,
    slug: "synthetic-data",
    title: "تقطیر و داده مصنوعی",
    subtitle: "مدل‌هایی که به مدل‌ها درس می‌دهند",
    prerequisites: [9],
    description:
      "آموزش مدل کوچک برای تقلید از مدل بزرگ، یا آموزش مدل قوی از اشتباه‌های مدل ضعیف‌تر. مدل‌ها می‌توانند یکدیگر را آموزش دهند و گاهی شاگرد از استاد پیشی می‌گیرد.",
  },
  {
    id: 26,
    slug: "vision",
    title: "درک تصویر",
    subtitle: "آموختن دیدن به ماشین‌ها",
    prerequisites: [9],
    description:
      "تصویر را به تکه‌های کوچک ببرید، مثل توکن با آن‌ها رفتار کنید و به ترنسفورمر بدهید. CLIP، ViT و ترفندی که باعث می‌شود یک معماری واحد هم متن بخواند و هم تصویر ببیند.",
  },
  {
    id: 27,
    slug: "image-generation",
    title: "تولید تصویر",
    subtitle: "نقاشی کشیدن",
    prerequisites: [9],
    description:
      "مدل‌های انتشار با نویز خالص شروع می‌کنند و گام‌به‌گام تصویر را می‌سازند. فضای نهفته نقشه‌ای از تمام تصویرهای ممکن است و می‌توانید بین هر دو تصویر قدم بزنید.",
  },
  {
    id: 28,
    slug: "world-models",
    title: "مدل‌های جهان",
    subtitle: "شبیه‌سازی واقعیت",
    prerequisites: [27],
    description:
      "Sora و Veo فقط فریم‌ها را به حرکت درنمی‌آورند؛ فیزیک یاد می‌گیرند. Genie جهان‌های بازی قابل اجرا می‌سازد که هرگز ندیده است. ویدیوی مولد به عنوان شبیه‌ساز یادگرفته‌شده واقعیت.",
  },
  {
    id: 29,
    slug: "audio",
    title: "صدا و گفتار",
    subtitle: "شنیدن، صحبت کردن و آواز خواندن",
    prerequisites: [9],
    description:
      "صدا فقط دنباله‌ای از اعداد در طول زمان است. Whisper هر زبانی را پیاده‌سازی می‌کند، شبیه‌سازی صدا با چند ثانیه ممکن می‌شود و مدل‌های موسیقی قطعه می‌سازند.",
  },
  {
    id: 30,
    slug: "hallucination",
    title: "توهم و مستندسازی",
    subtitle: "ساختن چیزهایی که وجود ندارند",
    prerequisites: [9],
    description:
      "مدل‌ها حتی وقتی اشتباه می‌کنند با اعتمادبه‌نفس حرف می‌زنند. آموزش بر پایه پیش‌بینی واژه بعدی تقریباً این رفتار را تضمین می‌کند. چرا توهم رخ می‌دهد و چه چیزهایی واقعاً آن را کم می‌کند.",
  },
  {
    id: 31,
    slug: "context",
    title: "مدیریت زمینه",
    subtitle: "رساندن اطلاعات درست به مدل",
    prerequisites: [5, 9],
    description:
      "هوشمندی یک مدل به همان اندازه که به وزن‌هایش وابسته است، به اطلاعاتی هم بستگی دارد که جلویش می‌گذارید. بازیابی، ساخت پرامپت و سیستم‌های حافظه.",
  },
  {
    id: 32,
    slug: "appendix-pytorch",
    title: "PyTorch از صفر",
    searchTitle: "آموزش PyTorch از صفر برای مبتدی‌ها",
    subtitle: "آشنایی عملی با کد پشت هوش مصنوعی",
    prerequisites: [],
    description:
      "PyTorch را نصب کنید، اولین عملیات تانسوری را بنویسید و یک شبکه عصبی ساده را آموزش دهید. راهنمای مستقل برای خوانندگانی که می‌خواهند از درک مفهوم به ساختن برسند.",
    section: "appendix",
    ready: true,
  },
  {
    id: 33,
    slug: "glossary",
    title: "واژه‌نامه",
    searchTitle: "واژه‌نامه هوش مصنوعی",
    subtitle: "تمام اصطلاحات این آموزش در یک جا",
    prerequisites: [],
    description:
      "هر اصطلاح فنی که در این آموزش به کار رفته، همراه با تعریف کوتاه و پیوند به فصل‌هایی که در آن‌ها آمده است.",
    section: "appendix",
    ready: true,
  },
];

export function getChapter(slug: string): Chapter | undefined {
  return chapters.find((c) => c.slug === slug);
}

export function getMainChapters(): Chapter[] {
  return chapters.filter((c) => !c.section);
}

export function getIntroChapter(): Chapter | undefined {
  return chapters.find((c) => c.section === "intro");
}

export function getAppendixChapters(): Chapter[] {
  return chapters.filter((c) => c.section === "appendix");
}

export function getChapterRefLabel(chapter: Chapter): string {
  if (chapter.section === "appendix") return `ضمیمه ${getAppendixLabel(chapter)}`;
  if (chapter.section === "intro") return chapter.title;
  const idx = getMainChapters().findIndex((c) => c.id === chapter.id);
  return idx === -1 ? chapter.title : `فصل ${toPersianDigits(idx + 1)}`;
}

export function getAppendixLabel(chapter: Chapter): string {
  const appendixes = getAppendixChapters();
  const idx = appendixes.findIndex((c) => c.id === chapter.id);
  return `ض${toPersianDigits(idx + 1)}`;
}

export function getAdjacentChapters(slug: string): {
  prev: Chapter | undefined;
  next: Chapter | undefined;
} {
  const chapter = chapters.find((c) => c.slug === slug);
  const pool =
    chapter?.section === "appendix"
      ? getAppendixChapters()
      : [...(getIntroChapter() ? [getIntroChapter()!] : []), ...getMainChapters()];
  const readyPool = pool.filter((c) => c.ready);
  const idx = readyPool.findIndex((c) => c.slug === slug);
  return {
    prev: idx > 0 ? readyPool[idx - 1] : undefined,
    next: idx < readyPool.length - 1 ? readyPool[idx + 1] : undefined,
  };
}
