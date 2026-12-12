/**
 * Hand-authored agent loops.
 *
 * Every turn below is a message in one conversation. The model writes the
 * replies and the tool calls; the tools write the results. The product shows
 * the human only the messages between them and the model, which is why an
 * agent looks like it acts when it only ever writes.
 */

export type TurnRole =
  | "system"
  | "user"
  | "assistant"
  | "tool-call"
  | "tool-result";

export interface Turn {
  role: TurnRole;
  /** Display name of the tool, for call and result turns. */
  tool?: string;
  text: string;
}

export interface Scenario {
  id: string;
  /** Tab label. */
  label: string;
  turns: Turn[];
  /** Smaller text at the bottom, carrying whatever is not obvious. */
  takeaway: string;
}

function offered(text: string): Turn {
  return {
    role: "system",
    text: `این ابزارها در دسترس شما هستند:\n\n${text}`,
  };
}

export const scenarios: Scenario[] = [
  {
    id: "search",
    label: "جستجوی یک اطلاعات",
    turns: [
      offered(
        `  get_weather(location, hours)  پیش‌بینی هوا برای یک مکان
  get_time(place)               زمان محلی یک مکان
  web_search(query)             جستجو در وب`
      ),
      {
        role: "user",
        text: "آیا امروز بعدازظهر در بریستول باران می‌آید؟ ساعت ۶ با دوچرخه برمی‌گردم خانه.",
      },
      {
        role: "tool-call",
        tool: "سرویس هواشناسی",
        text: 'get_weather(location="Bristol, UK", hours=12)',
      },
      {
        role: "tool-result",
        tool: "سرویس هواشناسی",
        text: "۱۵:۰۰ ابری، احتمال بارش ۱۰٪\n۱۷:۰۰ ابری، احتمال بارش ۲۵٪\n۱۸:۰۰ بارانی، احتمال بارش ۷۰٪\n۲۰:۰۰ بارانی، احتمال بارش ۶۰٪",
      },
      {
        role: "assistant",
        text: "حتماً بارانی همراه ببرید. الان هوا خشک است، اما پیش‌بینی نشان می‌دهد حوالی ساعت ۶ عصر با احتمال ۷۰٪ باران می‌بارد، یعنی دقیقاً زمانی که می‌خواهید راه بیفتید. اگر ۴۵ دقیقه زودتر حرکت کنید احتمالاً خیس نمی‌شوید.",
      },
    ],
    takeaway:
      "پیش‌بینی هوا هرگز در وزن‌های مدل نبود. این اطلاعات به‌صورت متن رسید و مدل آن را درست همان‌طور خواند که پرسش شما را خوانده بود. مدل خودش هم هیچ سرویسی را صدا نزد: فقط یک پیام نوشت و برنامه میزبان به جای او ابزار را اجرا کرد.",
  },
  {
    id: "websearch",
    label: "جستجو در وب",
    turns: [
      offered(
        `  web_search(query)  جستجو در وب، برگرداندن عنوان‌ها و پیوندها
  fetch_page(url)    خواندن یک صفحه و برگرداندن متن آن
  get_time(place)    زمان محلی یک مکان`
      ),
      {
        role: "user",
        text: "آیا پل معلق کلیفتون آخر این هفته برای خودروها باز است؟",
      },
      {
        role: "tool-call",
        tool: "جستجوی وب",
        text: 'web_search("Clifton Suspension Bridge closure this weekend")',
      },
      {
        role: "tool-result",
        tool: "جستجوی وب",
        text: "۱. گزارش‌های ترافیکی | بنیاد پل معلق کلیفتون\n   cliftonbridge.org.uk/visit/traffic\n۲. بازدید از پل: ساعت‌های کاری و پارکینگ\n   cliftonbridge.org.uk/visit\n۳. بسته شدن پل برای چهار شب | بریستول پست، ۲۰۱۹\n   bristolpost.co.uk/news/bridge-closure-8814",
      },
      {
        role: "tool-call",
        tool: "صفحه‌خوان",
        text: 'fetch_page("cliftonbridge.org.uk/visit/traffic")',
      },
      {
        role: "tool-result",
        tool: "صفحه‌خوان",
        text: "گزارش‌های ترافیکی\n\nتعمیرات برنامه‌ریزی‌شده. پل از ساعت ۰۶:۰۰ روز شنبه تا ۱۸:۰۰ روز یکشنبه به روی خودروها بسته خواهد بود. عابران پیاده و دوچرخه‌سواران می‌توانند عبور کنند. مسیر جایگزین از طریق کامبرلند بیسین مشخص شده است.",
      },
      {
        role: "assistant",
        text: "نه، برای خودروها بسته است. در صفحه ترافیک بنیاد پل آمده که به دلیل تعمیرات، از ساعت ۶ صبح شنبه تا ۶ عصر یکشنبه خودروها اجازه عبور ندارند و مسیر جایگزین از طریق کامبرلند بیسین است. البته همچنان می‌توانید پیاده یا با دوچرخه از آن رد شوید.",
      },
    ],
    takeaway:
      "جستجو فقط عنوان‌ها و پیوندها را برمی‌گرداند، نه پاسخ مستقیم را؛ بنابراین مدل صفحه‌ای را باز می‌کند که بیشترین احتمال دارد پاسخ در آن باشد. به محض اینکه متن صفحه وارد گفتگو می‌شود، به یک بافت عادی تبدیل می‌شود و مدل آن را درست مثل پرسش شما می‌خواند.",
  },
  {
    id: "code",
    label: "اجرای کد",
    turns: [
      offered(
        `  run_python(code)   اجرای یک برنامه کوتاه و برگرداندن خروجی چاپ‌شده
  web_search(query)  جستجو در وب`
      ),
      {
        role: "user",
        text: "سه پرداخت ۱٬۲۴۹٫۹۹ پوندی و یک پرداخت ۸۷۴ پوندی دارم. جمع کل چقدر می‌شود و مالیات بر ارزش افزوده ۲۰٪ روی آن چقدر است؟",
      },
      {
        role: "tool-call",
        tool: "محیط اجرای پایتون",
        text: 'run_python("total = 3 * 1249.99 + 874\nprint(total, total * 0.2)")',
      },
      {
        role: "tool-result",
        tool: "محیط اجرای پایتون",
        text: "4623.97 924.794",
      },
      {
        role: "assistant",
        text: "جمع کل ۴٬۶۲۳٫۹۷ پوند است. مالیات بر ارزش افزوده ۲۰٪ روی این مبلغ برابر با ۹۲۴٫۷۹ پوند می‌شود، پس مبلغ نهایی با احتساب مالیات ۵٬۵۴۸٫۷۶ پوند خواهد بود.",
      },
    ],
    takeaway:
      "مدل به‌جای نوشتن مستقیم جواب، برنامه آن را می‌نویسد و سپس اعداد را از متن خروجی می‌خواند. به همین دلیل است که مدل‌ها در حساب‌وکتاب بسیار بهتر شدند، بی‌آنکه کسی خود مدل را در حساب کردن قوی‌تر کرده باشد: کار به ابزاری سپرده شد که دقیق است.",
  },
  {
    id: "chained",
    label: "یک ابزار، سپس ابزاری دیگر",
    turns: [
      offered(
        `  search_email(query, limit)     یافتن ایمیل‌ها، برگرداندن شناسه‌ها و موضوع‌ها
  read_email(id)                 خواندن یک ایمیل
  send_email(to, subject, body)  ارسال یک ایمیل`
      ),
      {
        role: "user",
        text: "آیا فاکتور شرکت براملی بالاخره پرداخت شد؟",
      },
      {
        role: "tool-call",
        tool: "جستجوی ایمیل",
        text: 'search_email(query="Bramley invoice", limit=5)',
      },
      {
        role: "tool-result",
        tool: "جستجوی ایمیل",
        text: 'msg_4471  ۱۲ اوت   "Re: Invoice 2214" از accounts@bramley.co.uk\nmsg_4102  ۲۸ ژوئیه "Invoice 2214 attached" به accounts@bramley.co.uk\nmsg_3980  ۱۴ ژوئیه "Quote for July work" از accounts@bramley.co.uk',
      },
      {
        role: "tool-call",
        tool: "ایمیل‌خوان",
        text: 'read_email(id="msg_4471")',
      },
      {
        role: "tool-result",
        tool: "ایمیل‌خوان",
        text: "«پرداخت مبلغ ۲٬۴۰۰ پوند روز دوازدهم انجام شد، بابت تأخیر پوزش می‌خواهیم. باید تا جمعه به حسابتان بنشیند.»",
      },
      {
        role: "assistant",
        text: "بله. شرکت براملی در ۱۲ اوت پاسخ داد که مبلغ ۲٬۴۰۰ پوند همان روز واریز شده است، بابت تأخیر عذرخواهی کرد و گفت انتظار دارند روز جمعه به حسابتان برسد.",
      },
    ],
    takeaway:
      "هیچ‌کس این توالی را از پیش برنامه‌ریزی نکرده بود. مدل یک فراخوانی نوشت، نتیجه را خواند و بعد فراخوانی دوم را با شناسه‌ای نوشت که تا پیش از برگشتن نتیجه اول اصلاً وجود نداشت. حلقه‌ای از تصمیم‌های تک‌گامی مانند همین، بخش عمده چیزی است که مردم هنگام «عامل» نامیدن یک مدل در ذهن دارند.",
  },
];

export function getScenario(id: string): Scenario {
  return scenarios.find((s) => s.id === id) ?? scenarios[0];
}

/** Who wrote a turn. */
export function senderLabel(turn: Turn): string {
  switch (turn.role) {
    case "system":
      return "دستور سیستم";
    case "user":
      return "انسان";
    case "assistant":
    case "tool-call":
      return "مدل";
    case "tool-result":
      return turn.tool ?? "ابزار";
  }
}

/** Which of the three actors wrote a turn, for colouring their name. */
export function senderKind(
  turn: Turn
): "human" | "model" | "tool" | "system" {
  if (turn.role === "system") return "system";
  if (turn.role === "user") return "human";
  if (turn.role === "tool-result") return "tool";
  return "model";
}

/**
 * Whether a turn appears in the chat window. The traffic between the model and
 * the tools is in the same transcript as everything else; the product just
 * does not show it.
 */
export function isVisibleToUser(turn: Turn): boolean {
  return turn.role === "user" || turn.role === "assistant";
}
