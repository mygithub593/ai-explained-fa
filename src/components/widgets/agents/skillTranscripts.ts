/**
 * Hand-authored skill loading.
 *
 * A skill is a tool whose result is a page of instructions, so these are
 * ordinary transcripts: the available skills arrive as one line each in the
 * system prompt, and the model asks for the full document only when one looks
 * relevant. Each scenario is written so the reply can be checked against the
 * instructions that came back. Nothing here comes from a real model.
 */

export type SkillTurnRole =
  | "system"
  | "user"
  | "assistant"
  | "skill-request"
  | "skill-document"
  | "tool-call"
  | "tool-result";

export interface SkillTurn {
  role: SkillTurnRole;
  /** Display name of the tool, for call and result turns. */
  tool?: string;
  text: string;
}

export interface SkillScenario {
  id: string;
  /** Tab label. */
  label: string;
  turns: SkillTurn[];
  /** Smaller text at the bottom. */
  takeaway: string;
}

function offered(text: string): SkillTurn {
  return {
    role: "system",
    text: `این مهارت‌ها در دسترس شما هستند. برای بارگذاری هر کدام از load_skill(name) استفاده کنید:\n\n${text}`,
  };
}

export const skillScenarios: SkillScenario[] = [
  {
    id: "tool-use",
    label: "استفاده درست از یک ابزار",
    turns: [
      offered(
        `  report-fault  گزارش خرابی به شهرداری
  bin-day       چه زباله‌ای در کدام سطل می‌رود و چه زمانی جمع‌آوری می‌شوند
  bus-times     بررسی زمان رسیدن اتوبوس بعدی`
      ),
      {
        role: "user",
        text: "می‌توانی خرابی چراغ خیابان روبه‌روی داروخانه در خیابان فور را گزارش بدهی؟ یک هفته است خاموش مانده.",
      },
      { role: "skill-request", text: 'load_skill("report-fault")' },
      {
        role: "skill-document",
        text: `گزارش خرابی به شهرداری

اگر چیزی خراب شده است، آن را با ابزار report_fault گزارش کنید که به این شکل تعریف شده است:

report_fault(
  service: "lighting" | "roads" | "waste" | "parks"
  street:  فقط نام خیابان، بدون پلاک
  detail:  محل دقیق در آن خیابان، در چند واژه
  urgent:  فقط زمانی true که پیش از تعمیر ممکن است به کسی آسیب برسد
)

خاموش بودن یک چراغ خیابان فوری نیست. تاریک بودن کل یک خیابان فوری است.`,
      },
      {
        role: "tool-call",
        tool: "وب‌سایت شهرداری",
        text: 'report_fault(service="lighting", street="Fore Street",\n             detail="outside the chemist", urgent=false)',
      },
      {
        role: "tool-result",
        tool: "وب‌سایت شهرداری",
        text: "با شماره پیگیری FS-40118 ثبت شد. خرابی‌های روشنایی ظرف پنج روز کاری تعمیر می‌شوند.",
      },
      {
        role: "assistant",
        text: "گزارش ثبت شد. شماره پیگیری FS-40118 است و خرابی روشنایی را ظرف پنج روز کاری برطرف می‌کنند. آن را فوری علامت نزدم، چون فقط یک چراغ خاموش است نه کل خیابان.",
      },
    ],
    takeaway:
      "کل این مهارت درباره نحوه استفاده از یک ابزار است: نام چهار ورودی آن چیست، چه مقادیری می‌پذیرند و یک قانون برای تشخیص اینکه چه چیزی فوری محسوب می‌شود. مدل پیش از این هرگز وب‌سایت این شهرداری را ندیده بود.",
  },
  {
    id: "rules",
    label: "پیروی از قوانین یک نفر",
    turns: [
      offered(
        `  family-food  این خانواده چه غذاهایی می‌خورد
  weekly-shop  چه چیزی را از کجا می‌خریم و حدوداً چقدر هزینه دارد
  birthdays    چه کسی کارت تبریک می‌گیرد و چه زمانی`
      ),
      {
        role: "user",
        text: "شنبه چه غذایی بپزم؟ هشت نفر هستیم و ترجیح می‌دهم یک غذای یک‌تکه در فر درست کنم.",
      },
      { role: "skill-request", text: 'load_skill("family-food")' },
      {
        role: "skill-document",
        text: `این خانواده چه غذاهایی می‌خورد

پیش از برنامه‌ریزی غذا یا رزرو رستوران این متن را بخوانید.

هرگز مغزها و آجیل سر میز نباشد؛ حساسیت شدید وجود دارد.
دو نفر از ما گیاه‌خوارند، اما هر دوی آن‌ها ماهی می‌خورند.
هیچ‌کس گشنیز دوست ندارد، پس به‌جای گذاشتن آن کنار غذا، کلاً حذفش کنید.
یکشنبه‌ها گوشت بریان داریم، بنابراین شنبه باید غذای دیگری باشد.`,
      },
      {
        role: "assistant",
        text: "پای ماهی چطور است؟ یک غذای یک‌تکه در فر است، برای هشت نفر کافی است و با سلیقه همه جور درمی‌آید: نه آجیل دارد، نه گشنیز، و دو نفری که گوشت نمی‌خورند ماهی می‌خورند. گوشت بریان هم برای یکشنبه محفوظ می‌ماند.",
      },
    ],
    takeaway:
      "هیچ ابزاری در کار نیست. این مهارت صرفاً قوانین یک خانواده است که یک بار نوشته شده، و تک‌تک محدودیت‌های آن در پاسخ دیده می‌شود. هیچ بخشی از این اطلاعات نمی‌توانست در وزن‌های مدل باشد، چون فقط درباره همین خانواده صدق می‌کند.",
  },
  {
    id: "chained",
    label: "مهارتی که به مهارت دیگر می‌رسد",
    turns: [
      offered(
        `  restaurant-search  پیدا کردن جایی برای غذا خوردن
  book-a-table       رزرو میز پس از انتخاب رستوران
  weekly-shop        چه چیزی را از کجا می‌خریم`
      ),
      {
        role: "user",
        text: "برای ناهار فردا یک رستوران ایتالیایی نزدیک دفتر رزرو کن. چهار نفر هستیم.",
      },
      { role: "skill-request", text: 'load_skill("restaurant-search")' },
      {
        role: "skill-document",
        text: `پیدا کردن جایی برای غذا خوردن

ابزار find_restaurants را با این تعریف صدا بزنید:

find_restaurants(
  area:    محدوده جستجو
  cuisine: نوع غذا
  people:  تعداد نفرات
)

موارد با امتیاز کمتر از ۴٫۰ را نادیده بگیرید. پس از انتخاب یک رستوران، آن را با load_skill("book-a-table") رزرو کنید.`,
      },
      {
        role: "tool-call",
        tool: "رستوران‌یاب",
        text: 'find_restaurants(area="near the office", cuisine="Italian", people=4)',
      },
      {
        role: "tool-result",
        tool: "رستوران‌یاب",
        text: `Trattoria Vera   ۴٫۵   ۱۰ دقیقه پیاده‌روی، امکان رزرو دارد
Pizza Nova       ۳٫۷   ۵ دقیقه پیاده‌روی`,
      },
      { role: "skill-request", text: 'load_skill("book-a-table")' },
      {
        role: "skill-document",
        text: `رزرو میز

ابزار book_table را با این تعریف صدا بزنید:

book_table(
  place:  نام رستوران
  date:   زمان رزرو، به همان شکلی که کاربر گفته است
  people: تعداد نفرات
)

در پایان نام رستوران و ساعت را برای کاربر تأیید کنید.`,
      },
      {
        role: "tool-call",
        tool: "سایت رزرو",
        text: 'book_table(place="Trattoria Vera", date="tomorrow 12:30", people=4)',
      },
      {
        role: "tool-result",
        tool: "سایت رزرو",
        text: "رزرو شد. Trattoria Vera، فردا ساعت ۱۲:۳۰، میز چهار نفره.",
      },
      {
        role: "assistant",
        text: "رزرو انجام شد: Trattoria Vera، فردا ساعت ۱۲:۳۰، میز چهار نفره و در فاصله ده دقیقه‌ای دفتر. Pizza Nova نزدیک‌تر بود اما امتیازش فقط ۳٫۷ بود، پس آن را کنار گذاشتم.",
      },
    ],
    takeaway:
      "دو مهارت کوچک در کار بودند و مهارت اول پیشنهاد کرد در گام بعدی از مهارت دوم استفاده شود. یک عامل اغلب چندین مهارت را به هم زنجیر می‌کند تا یک کار را به سرانجام برساند.",
  },
];

export function getSkillScenario(id: string): SkillScenario {
  return skillScenarios.find((s) => s.id === id) ?? skillScenarios[0];
}

export function skillSenderLabel(turn: SkillTurn): string {
  switch (turn.role) {
    case "system":
      return "دستور سیستم";
    case "user":
      return "انسان";
    case "assistant":
    case "skill-request":
    case "tool-call":
      return "مدل";
    case "skill-document":
      return "کتابخانه مهارت‌ها";
    case "tool-result":
      return turn.tool ?? "ابزار";
  }
}

export function skillSenderKind(
  turn: SkillTurn
): "human" | "model" | "tool" | "system" {
  switch (turn.role) {
    case "system":
      return "system";
    case "user":
      return "human";
    case "skill-document":
    case "tool-result":
      return "tool";
    default:
      return "model";
  }
}

/** Whether a turn is rendered as code rather than prose. */
export function isMonospace(turn: SkillTurn): boolean {
  return turn.role !== "user" && turn.role !== "assistant";
}

/** Only the human's own messages and the model's replies reach the chat window. */
export function isSkillTurnVisible(turn: SkillTurn): boolean {
  return turn.role === "user" || turn.role === "assistant";
}
