/**
 * Earlier technologies that reshaped society, for the "good and the bad"
 * widget. Each one has a good side and a bad side, and a record of
 * how societies adapted to it, so the reader sees the same pattern repeat:
 * real benefits, real harms, and laws and institutions that came later.
 */

import type { Source } from "@/components/widgets/shared/caseTypes";

export interface Side {
  stat?: { value: string; caption: string };
  text: string;
}

export interface Adaptation {
  /** Short bold lead, e.g. "Copyright (1710)". */
  what: string;
  detail: string;
}

export interface Technology {
  id: string;
  label: string;
  era: string;
  good: Side;
  bad: Side;
  adapted: Adaptation[];
  /** One line on how well, or how fast, the adapting worked. */
  verdict: string;
  sources: Source[];
}

export const technologies: Technology[] = [
  {
    id: "printing",
    label: "دستگاه چاپ",
    era: "دهه ۱۴۵۰",
    good: {
      stat: { value: "۶۰٪", caption: "رشد سریع‌تر در طول قرن شانزدهم برای شهرهای اروپایی که زودتر به دستگاه چاپ دست یافتند" },
      text: "کتاب‌ها ارزان شدند. خواندن گسترش یافت، دانشمندان توانستند بر کار یکدیگر بنا کنند و ایده‌های تازه به‌جای چند نفر، به دست هزاران نفر رسید.",
    },
    bad: {
      stat: { value: "بیش از ۱۰۰ سال", caption: "جنگ‌های مذهبی پس از اصلاحات دینی که صنعت چاپ به گسترش آن کمک کرد" },
      text: "چاپ همان‌قدر که دانش را پخش کرد، نفرت و هراس را هم رواج داد. یک کتابچه راهنمای شکار جادوگران دست‌کم ۲۹ بار تجدیدچاپ شد و حدود ۴۵ هزار نفر در طول سه قرن به اتهام جادوگری اعدام شدند.",
    },
    adapted: [
      { what: "سانسور (که بیشتر شکست خورد)", detail: "کلیساها و دولت‌ها کوشیدند برای چاپخانه‌ها مجوز بگذارند و کتاب‌ها را ممنوع کنند، اما کتاب‌های ممنوعه باز هم چاپ می‌شدند." },
      { what: "حق تکثیر (۱۷۱۰)", detail: "قانون «اساسنامه آن» در بریتانیا حق آثار را به نویسندگان داد تا نوشتن بتواند منبع درآمد باشد." },
      { what: "قانون افترا", detail: "دادگاه‌ها به مردم اجازه دادند بابت مطالب دروغ و زیان‌باری که درباره آن‌ها چاپ می‌شد شکایت کنند." },
      { what: "مطبوعات آزاد", detail: "انگلستان در سال ۱۶۹۵ مجوز اجباری چاپخانه‌ها را لغو کرد و آمریکا در سال ۱۷۹۱ از آزادی مطبوعات حمایت قانونی به عمل آورد." },
      { what: "مدارس", detail: "آموزش همگانی در نهایت به بیشتر مردم یاد داد بخوانند و درباره آنچه می‌خوانند داوری کنند." },
    ],
    verdict: "حدود دو قرن طول کشید تا قواعدی جا بیفتد که بخش عمده فواید چاپ را حفظ کند.",
    sources: [
      { label: "Dittmar 2011", url: "https://ideas.repec.org/a/oup/qjecon/v126y2011i3p1133-1172.html" },
      { label: "Atlas Obscura on the Malleus", url: "https://www.atlasobscura.com/articles/witch-hunting-for-dummies-the-15th-century-witchcraft-manual" },
      { label: "England's Licensing Acts", url: "https://www.ebsco.com/research-starters/history/englands-licensing-acts" },
      { label: "IPKat on the Statute of Anne", url: "https://ipkitten.blogspot.com/2020/09/copyright-history-and-unappreciated.html" },
    ],
  },
  {
    id: "factories",
    label: "کارخانه‌ها",
    era: "دهه ۱۷۸۰",
    good: {
      stat: { value: "+۱۲۳٪", caption: "افزایش دستمزد واقعی کارگران بریتانیایی از ۱۸۴۰ تا ۱۹۰۰، پس از آنکه منافع صنعت سرانجام به آن‌ها رسید" },
      text: "ماشین‌ها کالاها را بسیار ارزان‌تر کردند و به مرور مردم عادی را از هر نسل پیش از خود ثروتمندتر ساختند.",
    },
    bad: {
      stat: { value: "۴۶٪ در برابر ۱۲٪", caption: "رشد تولید به ازای هر کارگر در برابر رشد دستمزدها در بریتانیا از ۱۷۸۰ تا ۱۸۴۰" },
      text: "تا دو نسل، سود اصلی نصیب کارخانه‌داران شد. کودکان شیفت‌های طولانی در کارگاه‌ها کار می‌کردند و شهرهای صنعتی تازه شلوغ و آکنده از بیماری بودند.",
    },
    adapted: [
      { what: "قوانین کارخانه (از ۱۸۳۳)", detail: "بریتانیا کار کودکان خردسال در کارخانه‌های نساجی را ممنوع کرد، ساعات کار را محدود ساخت و بازرسانی برای نظارت گماشت." },
      { what: "بهداشت عمومی (۱۸۴۸)", detail: "شهرها موظف شدند شبکه فاضلاب بسازند و آب آشامیدنی سالم فراهم کنند." },
      { what: "اتحادیه‌های کارگری", detail: "کارگران حق تشکل‌یابی و چانه‌زنی برای گرفتن سهمی از منافع تولید را به دست آوردند." },
      { what: "آموزش همگانی (دهه ۱۸۷۰)", detail: "تحصیل اجباری شد و کودکان از کارخانه‌ها به کلاس‌های درس آمدند." },
    ],
    verdict: "اصلاحات جواب داد، اما تنها پس از دهه‌ها آسیب و رنج.",
    sources: [{ label: "Allen, Engels' pause", url: "https://www.nuffield.ox.ac.uk/Users/Allen/engelspause.pdf" }],
  },
  {
    id: "cars",
    label: "خودروها",
    era: "دهه ۱۹۰۰",
    good: {
      stat: { value: "۳٫۳ تریلیون", caption: "مایل رانندگی در جاده‌های آمریکا در سال ۲۰۲۴" },
      text: "مردم توانستند بسیار آزادانه‌تر زندگی، کار و سفر کنند و کالاها تقریباً به هر نقطه‌ای برسند.",
    },
    bad: {
      stat: { value: "۱٫۱۹ میلیون", caption: "نفر که هر سال در جاده‌های جهان جان خود را از دست می‌دهند" },
      text: "خودروها با بنزین سرب‌دار هوا را پر از سرب کردند؛ امری که به برآورد پژوهشگران در مجموع حدود ۸۲۴ میلیون امتیاز بهره هوشی از آمریکایی‌های زنده در سال ۲۰۱۵ کم کرد.",
    },
    adapted: [
      { what: "گواهینامه و قوانین راهنمایی و رانندگی", detail: "آزمون رانندگی، محدودیت سرعت و قوانین منع رانندگی در حالت مستی." },
      { what: "خودروهای ایمن‌تر", detail: "قوانین کمربند ایمنی، آزمون‌های تصادف و کیسه‌های هوا. در آمریکا مرگ‌ومیر به ازای هر مایل رانندگی از سال ۱۹۷۵ حدود دو سوم کاهش یافته است." },
      { what: "ممنوعیت بنزین سرب‌دار", detail: "کشور به کشور اجرا شد تا اینکه الجزایر در سال ۲۰۲۱ آخرین ذخایر جهان را تمام کرد. سازمان ملل برآورد می‌کند این کار هر سال از بیش از یک میلیون مرگ زودرس جلوگیری می‌کند." },
    ],
    verdict: "هر اصلاح پس از آشکار شدن آسیب‌ها آمد و مرگ‌ومیر جاده‌ای هنوز هم بسیار بالاست.",
    sources: [
      { label: "FHWA", url: "https://www.fhwa.dot.gov/policyinformation/pubs/our_nations_highways_2026/travel.cfm" },
      { label: "WHO", url: "https://www.who.int/news/item/13-12-2023-despite-notable-progress-road-safety-remains-urgent-global-issue" },
      { label: "McFarland et al. 2022", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC8931364" },
      { label: "NHTSA", url: "https://crashstats.nhtsa.dot.gov/Api/Public/ViewPublication/813509" },
      { label: "UNEP via Al Jazeera", url: "https://www.aljazeera.com/news/2021/8/30/un-hails-milestone-as-use-of-leaded-petrol-ended-globally" },
    ],
  },
  {
    id: "chemistry",
    label: "شیمی",
    era: "دهه ۱۹۱۰",
    good: {
      stat: { value: "حدود ۵ برابر", caption: "گندم بیشتر از زمین کوددهی‌شده نسبت به زمینی که هرگز کود نخورده، در آزمایشی در انگلستان که از ۱۸۴۳ ادامه دارد" },
      text: "در سال ۱۹۰۹، شیمی‌دان آلمانی فریتز هابر راهی برای ساخت کود از نیتروژن هوا پیدا کرد. محصولاتی که با این کود به دست می‌آیند اکنون حدود نیمی از جمعیت جهان را تغذیه می‌کنند. بعدها شیمی‌دان‌ها مبردهایی ساختند که یخچال‌های خانگی را ممکن کرد.",
    },
    bad: {
      stat: { value: "حدود ۱۰۰ هزار", caption: "کشته بر اثر گاز سمی در جنگ جهانی اول، از میان بیش از یک میلیون مجروح" },
      text: "همین هابر نخستین حمله با گاز سمی آلمان را در سال ۱۹۱۵ در ایپر هدایت کرد و سلاح‌های شیمیایی در سراسر جنگ جهانی اول به کار رفتند. دهه‌ها بعد، مواد شیمیایی یخچال‌ها و افشانه‌ها حفره‌ای در لایه ازن ایجاد کردند.",
    },
    adapted: [
      { what: "ممنوعیت سلاح‌های شیمیایی", detail: "پروتکل ژنو (۱۹۲۵) استفاده از آن‌ها را ممنوع کرد و کنوانسیون سلاح‌های شیمیایی (۱۹۹۷) داشتن آن‌ها را با سازوکار بازرسی قدغن ساخت. همه ذخایر اعلام‌شده تا ۲۰۲۳ نابود شدند، هرچند سوریه و روسیه پس از آن نیز از سلاح شیمیایی استفاده کرده‌اند." },
      { what: "نجات لایه ازن", detail: "پروتکل مونترال (۱۹۸۷) دو سال پس از تأیید وجود حفره ازن امضا شد و مواد مخرب آن را به‌تدریج حذف کرد. این نخستین پیمان سازمان ملل بود که همه کشورها پذیرفتند و انتظار می‌رود لایه ازن تا حدود ۲۰۶۶ ترمیم شود." },
    ],
    verdict: "دو نمونه از موفق‌ترین پیمان‌های تاریخ، که هر دو راهی برای راستی‌آزمایی پایبندی کشورها داشتند.",
    sources: [
      { label: "Rothamsted, Lessons from Broadbalk", url: "https://test.rothamsted.ac.uk/sites/default/files/Download/Lessons_from_Broadbalk_Instructions_11092020.pdf" },
      { label: "Rothamsted guide (1984)", url: "https://era.rothamsted.ac.uk/eradoc/OCR/guide1984-9-18" },
      { label: "Our World in Data on fertiliser", url: "https://ourworldindata.org/how-many-people-does-synthetic-fertilizer-feed" },
      { label: "OPCW", url: "https://www.opcw.org/media-centre/news/2015/03/exhibition-chemical-weapons-wwi-opens-opcw" },
      { label: "WMO on the ozone layer", url: "https://wmo.int/node/20737" },
    ],
  },
  {
    id: "nuclear",
    label: "هسته‌ای",
    era: "دهه ۱۹۴۰",
    good: {
      stat: { value: "۲۲٪", caption: "سهم انرژی هسته‌ای از برق کم‌کربن جهان در سال ۲۰۲۴، بیشتر از هر منبع دیگری به جز برق‌آبی" },
      text: "انرژی هسته‌ای یکی از بزرگ‌ترین منابع برق کم‌کربن است و پرتودرمانی سرطان میلیون‌ها نفر را درمان می‌کند.",
    },
    bad: {
      stat: { value: "حدود ۷۰ هزار", caption: "کلاهک هسته‌ای در جهان در اوج جنگ سرد در دهه ۱۹۸۰" },
      text: "دو بمب اتمی تا پایان سال ۱۹۴۵ حدود ۲۰۰ هزار نفر را در هیروشیما و ناکازاکی کشتند و جهان دهه‌ها با خطر جنگی زیست که می‌توانست تمدن را نابود کند.",
    },
    adapted: [
      { what: "بازرسی‌ها (۱۹۵۷)", detail: "آژانس بین‌المللی انرژی اتمی تشکیل شد تا اطمینان یابد انرژی هسته‌ای پنهانی برای ساخت سلاح به کار نمی‌رود." },
      { what: "ممنوعیت آزمایش‌ها (۱۹۶۳)", detail: "کشورها توافق کردند آزمایش بمب در جو را، که غبار رادیواکتیو آن در سراسر جهان پخش می‌شد، متوقف کنند." },
      { what: "پیمان منع گسترش سلاح‌های هسته‌ای (۱۹۷۰)", detail: "رئیس‌جمهور کندی در سال ۱۹۶۳ بیم داشت ۱۵ تا ۲۵ کشور به‌زودی سلاح هسته‌ای داشته باشند. امروز ۹ کشور دارند. آفریقای جنوبی شش بمب ساخت و سپس آن‌ها را برچید." },
      { what: "کنترل تسلیحات", detail: "پیمان‌های آمریکا و روسیه ذخایر جهانی را به حدود ۱۲ هزار کلاهک کاهش داد." },
    ],
    verdict: "تا امروز از بدترین سناریو پرهیز شده، اما سلاح‌ها همچنان پابرجایند و روند کاهش آن‌ها متوقف شده است.",
    sources: [
      { label: "Ember", url: "https://ember-climate.org/topics/nuclear/" },
      { label: "Anadolu on Ember's 2024 review", url: "https://www.aa.com.tr/en/energy/renewable/clean-power-generates-record-409-of-global-electricity-ember/48465" },
      { label: "SIPRI Yearbook 2025 via FAS", url: "https://fas.org/publication/sipri-yearbook-2025/" },
      { label: "Our World in Data", url: "https://archive.ourworldindata.org/20250903-083611/grapher/nuclear-warhead-stockpiles.html" },
      { label: "ICAN", url: "https://www.icanw.org/hiroshima_and_nagasaki_bombings" },
      { label: "Council for a Livable World", url: "https://livableworld.org/jfks-nuclear-proliferation-warnings-up-to-25-countries-with-nuclear-weapons/" },
    ],
  },
  {
    id: "biotech",
    label: "زیست‌فناوری",
    era: "دهه ۱۹۷۰",
    good: {
      stat: { value: "۵٪ ← ۰٫۶٪", caption: "سهم کودکان خردسال جهان با عفونت مزمن هپاتیت B، پیش از واکسیناسیون و در سال ۲۰۲۴" },
      text: "دانشمندان یاد گرفتند DNA را ویرایش کنند. از سال ۱۹۸۲ انسولین بیماران دیابتی با باکتری‌های مهندسی‌شده تولید شد، از ۱۹۸۶ واکسن هپاتیت B با مخمر دارای ژن افزوده ساخته شد و بسیاری از داروهای دیگر در پی آن آمدند.",
    },
    bad: {
      stat: { value: "بیش از ۳۰ هزار", caption: "نفری که اتحاد شوروی پس از امضای پیمان منع سلاح‌های زیستی، پنهانی برای ساخت این سلاح‌ها به کار گرفت" },
      text: "همان ابزارهایی که دارو می‌سازند، می‌توانند بیماری‌ها را خطرناک‌تر کنند.",
    },
    adapted: [
      { what: "توقف داوطلبانه دانشمندان (۱۹۷۴ تا ۱۹۷۵)", detail: "پژوهشگران به‌طور داوطلبانه برخی آزمایش‌ها را متوقف کردند و سپس در کنفرانس آسیلومار کالیفرنیا بر سر قواعد ایمنی به توافق رسیدند که دولت آمریکا هم آن را پذیرفت." },
      { what: "ممنوعیت سلاح‌ها (۱۹۷۲)", detail: "کنوانسیون سلاح‌های زیستی این سلاح‌ها را ممنوع کرد، اما سازوکار بازرسی نداشت؛ به همین دلیل برنامه شوروی تا دهه ۱۹۹۰ پنهان ماند." },
      { what: "غربالگری سفارش‌های DNA", detail: "شرکت‌هایی که به سفارش مشتری DNA می‌سازند، اکنون درخواست‌ها را با فهرست توالی‌های خطرناک تطبیق می‌دهند." },
    ],
    verdict: "دانشمندان زود دست به کار شدند، اما ممنوعیتی که کسی نتواند آن را راستی‌آزمایی کند نقض شد.",
    sources: [
      { label: "WHO on hepatitis B", url: "https://www.who.int/news-room/fact-sheets/detail/hepatitis-b" },
      { label: "CDC on the first recombinant vaccine", url: "https://www.cdc.gov/mmwr/preview/mmwrhtml/00019181.htm" },
      { label: "NLM on Asilomar", url: "https://profiles.nlm.nih.gov/spotlight/ff/feature/rdna" },
      { label: "Biopreparat", url: "https://en.wikipedia.org/wiki/Biopreparat" },
    ],
  },
];
