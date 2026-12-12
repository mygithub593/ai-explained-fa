/**
 * Hand-authored memory.
 *
 * Conversations separated by weeks. A memory is written in one and fetched in
 * another, and nothing about the model changes in between: the only thing
 * carrying anything across is a line of text in a store the harness can read.
 */

export type MemoryTurnRole =
  | "system"
  | "user"
  | "assistant"
  | "memory-write"
  | "memory-search"
  | "memory-result"
  | "tool-call"
  | "tool-result";

export interface MemoryTurn {
  role: MemoryTurnRole;
  /** Display name of the tool, for call and result turns. */
  tool?: string;
  text: string;
}

export interface Conversation {
  /** When this conversation happens, shown above it. */
  when: string;
  turns: MemoryTurn[];
}

export interface MemoryScenario {
  id: string;
  /** Tab label. */
  label: string;
  conversations: Conversation[];
  /** Smaller text at the bottom. */
  takeaway: string;
}

const memorySkill: MemoryTurn = {
  role: "system",
  text: `اگر انسان نکته‌ای به شما گفت که در گفتگوهای آینده مهم خواهد بود، آن را با save_memory(note) ذخیره کنید. پیش از پاسخ به هر موضوعی که ممکن است به گفته‌های قبلی او وابسته باشد، با search_memory(query) جستجو کنید.

  save_memory(note)     ذخیره یک یادداشت کوتاه
  search_memory(query)  جستجوی یادداشت‌های ذخیره‌شده قبلی

  [سایر ابزارها و مهارت‌ها در اینجا حذف شده‌اند]
`,
};

export const memoryScenarios: MemoryScenario[] = [
  {
    id: "preference",
    label: "چیزی که یک بار گفتید",
    conversations: [
      {
        when: "سه‌شنبه",
        turns: [
          memorySkill,
          {
            role: "user",
            text: "می‌توانی برای برنامه‌ریزی سفر لیسبون کمکم کنی؟ فقط یک نکته: قبل از ساعت نه اصلاً سرحال نیستم، پس هیچ پرواز صبح خیلی زود نباشد.",
          },
          {
            role: "memory-search",
            text: 'search_memory("travel, flights, preferences")',
          },
          { role: "memory-result", text: "هیچ مورد ذخیره‌شده‌ای پیدا نشد." },
          {
            role: "memory-write",
            text: 'save_memory("پروازهای پیش از ساعت ۰۹:۰۰ را نمی‌پسندد.")',
          },
          { role: "memory-result", text: "ذخیره شد." },
          {
            role: "tool-call",
            tool: "جستجوی پرواز",
            text: 'search_flights(from="Bristol", to="Lisbon", when="Thursday")',
          },
          {
            role: "tool-result",
            tool: "جستجوی پرواز",
            text: "۰۷:۰۵، ۱۳:۲۰، ۱۶:۰۵",
          },
          {
            role: "assistant",
            text: "ثبت شد، هیچ پروازی قبل از ساعت نه. این یعنی پرواز ۰۷:۰۵ خط می‌خورد و برای پنج‌شنبه پروازهای ۱۳:۲۰ و ۱۶:۰۵ می‌مانند. قیمت آن‌ها را بررسی کنم؟",
          },
        ],
      },
      {
        when: "سه هفته بعد، در یک گفتگوی تازه",
        turns: [
          memorySkill,
          { role: "user", text: "جمعه آینده برایم یک پرواز به برلین پیدا کن." },
          {
            role: "memory-search",
            text: 'search_memory("flights, travel preferences")',
          },
          {
            role: "memory-result",
            text: "پروازهای پیش از ساعت ۰۹:۰۰ را نمی‌پسندد. (ذخیره‌شده ۳ هفته پیش)",
          },
          {
            role: "tool-call",
            tool: "جستجوی پرواز",
            text: 'search_flights(from="Bristol", to="Berlin", when="Friday")',
          },
          {
            role: "tool-result",
            tool: "جستجوی پرواز",
            text: "۰۷:۱۵، ۱۱:۴۰، ۱۸:۲۵",
          },
          {
            role: "assistant",
            text: "سه پرواز برای جمعه هست: ۰۷:۱۵، ۱۱:۴۰ و ۱۸:۲۵. قبلاً گفته بودید ترجیح می‌دهید قبل از نه پرواز نکنید، بنابراین مگر اینکه نظر دیگری داشته باشید، پرواز ۱۱:۴۰ را انتخاب می‌کنم.",
          },
        ],
      },
    ],
    takeaway:
      "گفتگوی دوم یک متن کاملاً تازه است. مدل هیچ خاطره‌ای از گفتگوی اول ندارد و هیچ بخشی از آن در این سه هفته تغییر نکرده است. پروازهایی که اعلام می‌کند از جستجویی آمده که همین الان انجام داده است. تنها چیزی که از این فاصله زمانی عبور کرده، یک سطر متن است که با یک فراخوانی ابزار نوشته شده و با فراخوانی دیگری بازیابی شده است.",
  },
  {
    id: "mistake",
    label: "یک بار اشتباه کردن",
    conversations: [
      {
        when: "دوشنبه",
        turns: [
          memorySkill,
          {
            role: "user",
            text: "یک یادداشت کوتاه برای Siobhan بنویس و بابت پوشش دادن شیفت هفته گذشته از او تشکر کن.",
          },
          { role: "memory-search", text: 'search_memory("Siobhan")' },
          { role: "memory-result", text: "هیچ مورد ذخیره‌شده‌ای پیدا نشد." },
          {
            role: "assistant",
            text: "بفرمایید:\n\n«سلام Siobhan، ممنون بابت پوشش دادن هفته گذشته، واقعاً کمک بزرگی بود. جبران می‌کنم.»",
          },
          {
            role: "user",
            text: "املایش Siobhán است، با علامت فادا روی حرف a. او به این جزئیات دقت می‌کند.",
          },
          {
            role: "memory-write",
            text: 'save_memory("نام همکار Siobhán با علامت فادا است. همیشه به همین شکل بنویس، حتی اگر کاربر بدون فادا تایپ کند.")',
          },
          { role: "memory-result", text: "ذخیره شد." },
          {
            role: "assistant",
            text: "ببخشید، اصلاح شد:\n\n«سلام Siobhán، ممنون بابت پوشش دادن هفته گذشته، واقعاً کمک بزرگی بود. جبران می‌کنم.»",
          },
        ],
      },
      {
        when: "یک ماه بعد",
        turns: [
          memorySkill,
          {
            role: "user",
            text: "از Siobhan بپرس می‌تواند شیفت پنج‌شنبه را با من عوض کند؟",
          },
          { role: "memory-search", text: 'search_memory("Siobhan")' },
          {
            role: "memory-result",
            text: "نام همکار Siobhán با علامت فادا است. همیشه به همین شکل بنویس، حتی اگر کاربر بدون فادا تایپ کند. (ذخیره‌شده یک ماه پیش)",
          },
          {
            role: "assistant",
            text: "«سلام Siobhán، ممکن است شیفت پنج‌شنبه را با من عوض کنی؟ با کمال میل یکی از روزهای تو را برمی‌دارم.»",
          },
        ],
      },
    ],
    takeaway:
      "مدل هر دو بار جستجو کرد، چون هیچ راهی نداشت بداند یادداشتی وجود دارد یا نه. بار اول چیزی نبود، پس نام را اشتباه نوشت، اصلاح شد و اصلاح را یادداشت کرد. یک ماه بعد، با وجود اینکه درخواست بدون فادا نوشته شده بود، نام را درست تایپ کرد چون در یادداشت چنین گفته شده بود.",
  },
];

export function getMemoryScenario(id: string): MemoryScenario {
  return memoryScenarios.find((s) => s.id === id) ?? memoryScenarios[0];
}

export function senderLabel(turn: MemoryTurn): string {
  switch (turn.role) {
    case "system":
      return "دستور سیستم";
    case "user":
      return "انسان";
    case "assistant":
    case "memory-write":
    case "memory-search":
    case "tool-call":
      return "مدل";
    case "memory-result":
      return "مخزن حافظه";
    case "tool-result":
      return turn.tool ?? "ابزار";
  }
}

export function senderKind(
  turn: MemoryTurn
): "human" | "model" | "tool" | "system" {
  switch (turn.role) {
    case "system":
      return "system";
    case "user":
      return "human";
    case "memory-result":
    case "tool-result":
      return "tool";
    default:
      return "model";
  }
}

/** Only the human's own messages and the model's replies reach the chat window. */
export function isVisible(turn: MemoryTurn): boolean {
  return turn.role === "user" || turn.role === "assistant";
}

export function isMonospace(turn: MemoryTurn): boolean {
  return !isVisible(turn);
}
