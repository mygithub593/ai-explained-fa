"use client";

import { useState, useCallback } from "react";
import { WidgetContainer } from "../shared/WidgetContainer";
import { WidgetTabs } from "../shared/WidgetTabs";
import { toPersianDigits } from "@/lib/persian";

interface Stage {
  icon: string;
  name: string;
  when: string;
  change: string;
  better: string;
}

interface Story {
  id: StoryId;
  label: string;
  /** Labels for a stage's two lines; the first stage uses startLabel instead of changeLabel */
  startLabel: string;
  changeLabel: string;
  betterLabel: string;
  /** Show each stage's change as a quotation (for stories about wording) */
  changeIsQuote?: boolean;
  stages: Stage[];
}

type StoryId = "eye" | "airplane" | "phone" | "medicine" | "english";

const INVENTION_LABELS = {
  startLabel: "نقطه شروع: ",
  changeLabel: "تغییر کوچک: ",
  betterLabel: "چه چیزی بهتر شد: ",
};

const STORIES: Story[] = [
  {
    id: "eye",
    label: "چشم",
    ...INVENTION_LABELS,
    stages: [
      {
        icon: "🟤",
        name: "لکه حساس به نور",
        when: "بیش از ۵۰۰ میلیون سال پیش",
        change: "چند سلول پوستی شروع به واکنش نشان دادن به نور می‌کنند",
        better: "جانور می‌تواند روز را از شب تشخیص دهد یا عبور سایه‌ای را از بالای سرش متوجه شود",
      },
      {
        icon: "🥣",
        name: "گودی فنجانی‌شکل",
        when: "نسل‌های بسیار بعد",
        change: "لکه کمی به درون فرورفتگی می‌رود",
        better: "نور از جهت‌های مختلف به سلول‌های متفاوتی می‌تابد، پس جانور می‌فهمد سایه از کدام سمت آمده است",
      },
      {
        icon: "🕳️",
        name: "چشم روزنه‌ای",
        when: "نسل‌های بسیار بعد",
        change: "دهانه این گودی باریک‌تر می‌شود",
        better: "دهانه باریک مثل دوربین روزنه‌ای تصویر تار و ساده‌ای می‌سازد",
      },
      {
        icon: "💧",
        name: "چشم بسته و پر از مایع",
        when: "نسل‌های بسیار بعد",
        change: "لایه شفافی از پوست روی دهانه را می‌پوشاند",
        better: "گردوغبار و انگل‌ها بیرون می‌مانند و مایع درون چشم شروع به شکستن نور می‌کند",
      },
      {
        icon: "🔍",
        name: "چشم دارای عدسی",
        when: "نسل‌های بسیار بعد",
        change: "پوشش شفاف ضخیم‌تر می‌شود و به شکل عدسی درمی‌آید",
        better: "نور متمرکز می‌شود و تصویر واضحی می‌سازد",
      },
      {
        icon: "👁️",
        name: "چشم امروزی",
        when: "امروز",
        change: "ماهیچه‌هایی برای تغییر شکل عدسی و عنبیه‌ای برای تنظیم اندازه مردمک",
        better: "روی دور و نزدیک فوکوس می‌کند و هم زیر نور ستارگان و هم زیر آفتاب تند کار می‌کند",
      },
    ],
  },
  {
    id: "airplane",
    label: "هواپیما",
    ...INVENTION_LABELS,
    stages: [
      {
        icon: "🪁",
        name: "بادبادک",
        when: "۱۸۹۹",
        change: "برادران رایت نوک بال‌های یک بادبادک را تاب می‌دهند",
        better: "تاب دادن بال‌ها باعث می‌شود بتوانند آن را به چپ و راست هدایت کنند",
      },
      {
        icon: "🛩️",
        name: "نخستین گلایدر",
        when: "۱۹۰۰",
        change: "بادبادک را آن‌قدر بزرگ می‌کنند که بتواند یک انسان را حمل کند",
        better: "پرواز می‌کند، اما نیروی بالابرش بسیار کمتر از چیزی است که جدول‌های علمی آن زمان پیش‌بینی کرده بودند",
      },
      {
        icon: "🛩️",
        name: "گلایدر بزرگ‌تر",
        when: "۱۹۰۱",
        change: "بال‌های بزرگ‌تر با انحنای عمیق‌تر",
        better: "هنوز ناامیدکننده است. کم‌کم شک می‌کنند که شاید جدول‌های منتشرشده نیروی بالابر اشتباه باشند",
      },
      {
        icon: "🌬️",
        name: "تونل باد",
        when: "اواخر ۱۹۰۱",
        change: "یک تونل باد می‌سازند و حدود ۲۰۰ شکل کوچک بال را آزمایش می‌کنند",
        better: "حالا اندازه‌گیری‌های دقیق خودشان را دارند که نشان می‌دهد کدام شکل بال بهتر بالا می‌رود",
      },
      {
        icon: "🛩️",
        name: "گلایدر بازطراحی‌شده",
        when: "۱۹۰۲",
        change: "بال‌های بلندتر و باریک‌تر بر اساس داده‌های تونل باد، به‌علاوه سکان متحرک",
        better: "صدها پرواز سرشی کنترل‌شده؛ مشکل هدایت و فرمان‌پذیری حل می‌شود",
      },
      {
        icon: "✈️",
        name: "فلایر (Flyer)",
        when: "۱۹۰۳",
        change: "افزودن یک موتور سبک و ملخ‌هایی که خودشان طراحی کرده بودند",
        better: "نخستین پرواز با موتور: ۱۲ ثانیه و حدود ۳۶ متر",
      },
      {
        icon: "✈️",
        name: "فلایر ۳",
        when: "۱۹۰۵",
        change: "اصلاح‌های کوچک فراوان در کنترل و تعادل",
        better: "پروازهای بیش از نیم ساعت با چرخش، دور زدن و مسیرهای دایره‌ای",
      },
    ],
  },
  {
    id: "phone",
    label: "تلفن",
    ...INVENTION_LABELS,
    stages: [
      {
        icon: "☎️",
        name: "تلفن سیمی",
        when: "۱۸۷۶",
        change: "ارسال صدا از طریق یک سیم",
        better: "می‌توان با فرد دیگری حرف زد، اما فقط با همان یک تلفنی که مستقیم به سیم شما وصل است",
      },
      {
        icon: "🔌",
        name: "مرکز تلفن دستی",
        when: "۱۸۷۸",
        change: "وصل کردن همه تلفن‌های شهر به یک دفتر مرکزی که اپراتور در آن کابل‌ها را برای برقراری تماس جابه‌جا می‌کند",
        better: "از اپراتور می‌خواهید به هر کسی در شبکه وصلتان کند و او تماس را برقرار می‌کند",
      },
      {
        icon: "⚙️",
        name: "مراکز تلفن خودکار",
        when: "۱۸۹۲",
        change: "جایگزینی اپراتور با کلیدهای مکانیکی که تماس‌گیرنده با دکمه و بعدها با شماره‌گیر چرخشی کنترلشان می‌کند",
        better: "تماس‌ها شبانه‌روز و بدون نیاز به اپراتور خودبه‌خود وصل می‌شوند",
      },
      {
        icon: "📞",
        name: "تلفن خودرویی",
        when: "۱۹۴۶",
        change: "جایگزینی سیم با ارتباط رادیویی",
        better: "امکان تماس در حال حرکت، با جعبه‌ای که در صندوق عقب ماشین نصب بود",
      },
      {
        icon: "🧱",
        name: "گوشی دستی «آجری»",
        when: "۱۹۸۳",
        change: "کوچک کردن فرستنده رادیویی تا حدی که در دست جا بگیرد",
        better: "امکان تماس هنگام راه رفتن (حدود ۳۰ دقیقه مکالمه با هر شارژ)",
      },
      {
        icon: "📱",
        name: "گوشی تاشو",
        when: "۱۹۹۶",
        change: "قطعات کوچک‌تر، بدنه تاشو و نمایشگر کوچک",
        better: "در جیب جا می‌شود و می‌توان پیامک‌های کوتاه فرستاد",
      },
      {
        icon: "⌨️",
        name: "بلک‌بری",
        when: "۲۰۰۲",
        change: "نمایشگر بزرگ‌تر و صفحه‌کلید ریز",
        better: "خواندن و نوشتن ایمیل در هر مکان",
      },
      {
        icon: "📱",
        name: "آیفون",
        when: "۲۰۰۷",
        change: "جایگزینی صفحه‌کلید با نمایشگر لمسی",
        better: "کل روی گوشی به نمایشگری تبدیل می‌شود که هر چیزی از جمله وب را نشان می‌دهد",
      },
    ],
  },
  {
    id: "medicine",
    label: "پزشکی",
    startLabel: "باور مردم: ",
    changeLabel: "شناخت تازه: ",
    betterLabel: "کار پزشکان: ",
    stages: [
      {
        icon: "🔮",
        name: "ارواح و خدایان",
        when: "دوران باستان",
        change: "بیماری مجازات خدایان یا کار ارواح خبیث است",
        better: "دعا، طلسم، نذری و آیین‌هایی برای راندن ارواح",
      },
      {
        icon: "⚖️",
        name: "اخلاط چهارگانه",
        when: "حدود ۴۰۰ پیش از میلاد",
        change: "بیماری علت طبیعی دارد: برهم خوردن تعادل چهار مایع بدن (خون، بلغم، صفرا و سودا)",
        better: "رگ‌زنی، پاک‌سازی و رژیم‌های خاص برای متعادل کردن اخلاط، که اغلب ضررش از سودش بیشتر بود",
      },
      {
        icon: "🌫️",
        name: "هوای آلوده (میاسما)",
        when: "قرون وسطی تا سده ۱۸۰۰",
        change: "بیماری‌هایی مثل وبا از طریق هوای بدبو به نام «میاسما» منتقل می‌شوند",
        better: "خیابان‌ها را تمیز کردند و فاضلاب ساختند که واقعاً بیماری را کم کرد، هرچند دلیلش اشتباه بود",
      },
      {
        icon: "🚰",
        name: "آب آلوده",
        when: "۱۸۵۴",
        change: "وبا از طریق آب آشامیدنی آلوده به فاضلاب پخش می‌شود",
        better: "جان اسنو دسته یک پمپ آب در مرکز شیوع وبا در لندن را باز کرد و شهرها تصفیه آب را آغاز کردند",
      },
      {
        icon: "🦠",
        name: "میکروب‌ها",
        when: "دهه‌های ۱۸۶۰ تا ۱۸۸۰",
        change: "موجودات زنده بسیار ریز عامل بیماری‌اند و هر بیماری میکروب خاص خود را دارد",
        better: "جراحان دست‌ها و ابزارشان را ضدعفونی کردند و نخستین واکسن‌های آزمایشگاهی مثل واکسن هاری ساخته شدند",
      },
      {
        icon: "💊",
        name: "آنتی‌بیوتیک‌ها",
        when: "۱۹۲۸ تا دهه ۱۹۴۰",
        change: "برخی قارچ‌ها موادی مانند پنی‌سیلین می‌سازند که باکتری‌ها را بدون آسیب به انسان از بین می‌برند",
        better: "تولید انبوه پنی‌سیلین و درمان عفونت‌هایی که پیش‌تر مرگبار بودند",
      },
      {
        icon: "🧬",
        name: "ژن‌ها و DNA",
        when: "۱۹۵۳ تا امروز",
        change: "ژن‌ها که در DNA نوشته شده‌اند دستورالعمل ساخت بدن ما هستند و ویروس‌ها هم ژن‌های خودشان را دارند",
        better: "آزمایش بیماری‌های ارثی و طراحی واکسن مستقیم از روی ژن ویروس، مانند واکسن‌های کووید در سال ۲۰۲۰",
      },
    ],
  },
  {
    id: "english",
    label: "زبان انگلیسی",
    startLabel: "آنچه مردم می‌گفتند: ",
    changeLabel: "آنچه مردم می‌گفتند: ",
    betterLabel: "چه اتفاقی افتاد: ",
    changeIsQuote: true,
    stages: [
      {
        icon: "📜",
        name: "انگلیسی باستان",
        when: "حدود سال ۱۰۰۰",
        change: "“Fæder ūre, þū þe eart on heofonum”",
        better: "این سطر آغازین دعای ربانی است. هیچ‌کس انگلیسی باستان را طراحی نکرد؛ آرام‌آرام و از زبان قبایل ژرمنی، از نسلی به نسل دیگر شکل گرفت",
      },
      {
        icon: "📜",
        name: "انگلیسی میانه",
        when: "۱۳۸۹",
        change: "“Oure fadir that art in heuenes”",
        better: "هر نسل چند تلفظ و املا را کمی تغییر داد و واژه‌هایی مثل «þū þe» جای خود را به «that» دادند",
      },
      {
        icon: "📖",
        name: "انگلیسی مدرن اولیه",
        when: "۱۶۱۱",
        change: "“Our Father which art in heaven”",
        better: "با کمک صنعت چاپ، املای واژه‌ها آرام‌آرام تثبیت شد",
      },
      {
        icon: "💬",
        name: "انگلیسی امروزی",
        when: "امروز",
        change: "“Our Father in heaven”",
        better: "واژه‌های «art» و «which» از گفتار روزمره کنار رفتند و اینجا هم حذف شدند",
      },
    ],
  },
];

const STORY_TABS = STORIES.map((s) => ({ id: s.id, label: s.label }));

export function BuiltStepByStep() {
  const [storyId, setStoryId] = useState<StoryId>("eye");
  const [stageIndex, setStageIndex] = useState(0);

  const story = STORIES.find((s) => s.id === storyId)!;
  const stage = story.stages[stageIndex];
  const isFirst = stageIndex === 0;
  const isLast = stageIndex === story.stages.length - 1;

  const changeStory = useCallback((id: StoryId) => {
    setStoryId(id);
    setStageIndex(0);
  }, []);

  const reset = useCallback(() => {
    setStoryId("eye");
    setStageIndex(0);
  }, []);

  return (
    <WidgetContainer
      title="ساخته‌شده گام‌به‌گام"
      description="ببینید برخی چیزهای پیچیده چطور در طول زمان و با تغییرهای کوچک شکل گرفتند"
      onReset={reset}
    >
      <WidgetTabs tabs={STORY_TABS} activeTab={storyId} onTabChange={changeStory} />

      {/* Timeline of stages: click any one to jump to it */}
      <div className="mb-4 flex items-center">
        {story.stages.map((s, i) => (
          <div key={i} className="flex flex-1 items-center last:flex-none">
            <button
              onClick={() => setStageIndex(i)}
              aria-label={s.name}
              title={s.name}
              className={`flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border-2 text-lg transition-all hover:scale-110 hover:border-accent ${
                i === stageIndex
                  ? "scale-110 border-accent bg-accent/15"
                  : i < stageIndex
                    ? "border-accent/40 bg-surface"
                    : "border-border bg-surface opacity-60 hover:opacity-100"
              }`}
            >
              {s.icon}
            </button>
            {i < story.stages.length - 1 && (
              <div
                className={`h-0.5 flex-1 transition-colors ${
                  i < stageIndex ? "bg-accent/40" : "bg-border"
                }`}
              />
            )}
          </div>
        ))}
      </div>

      {/* The selected stage */}
      <div className="min-h-[12rem] rounded-lg border border-border bg-surface/50 px-4 py-3 text-sm sm:min-h-[10rem]">
        <div className="mb-2 flex items-baseline justify-between gap-3">
          <span className="font-semibold text-foreground">
            {toPersianDigits(stageIndex + 1)}. {stage.name}
          </span>
          <span className="shrink-0 text-xs text-muted">{stage.when}</span>
        </div>
        <div className="space-y-1.5">
          <div>
            <span className="font-semibold text-foreground">
              {isFirst ? story.startLabel : story.changeLabel}
            </span>
            {story.changeIsQuote ? (
              <bdi dir="ltr" className="italic text-foreground">
                {stage.change}
              </bdi>
            ) : (
              <span className="text-muted">{stage.change}</span>
            )}
          </div>
          <div>
            <span className="font-semibold text-foreground">
              {story.betterLabel}
            </span>
            <span className="text-muted">{stage.better}</span>
          </div>
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between gap-2">
        <button
          onClick={() => setStageIndex((i) => i - 1)}
          disabled={isFirst}
          className="rounded-md bg-surface px-3 py-1.5 text-xs font-medium text-muted transition-colors hover:text-foreground disabled:opacity-40 disabled:hover:text-muted"
        >
          → قبلی
        </button>
        <span className="text-xs text-muted">
          گام {toPersianDigits(stageIndex + 1)} از {toPersianDigits(story.stages.length)}
        </span>
        <button
          onClick={() => setStageIndex((i) => i + 1)}
          disabled={isLast}
          className="rounded-md bg-accent px-3 py-1.5 text-xs font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-40"
        >
          تغییر کوچک بعدی ←
        </button>
      </div>
    </WidgetContainer>
  );
}
