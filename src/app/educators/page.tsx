import type { Metadata } from "next";
import Link from "next/link";
import { getChapter, type Chapter } from "@/lib/curriculum";
import { learningPath } from "@/lib/learning-path";
import { getReadingMinutes } from "@/lib/reading-time";
import { PRODUCTION_URL } from "@/lib/site-url";
import { EducatorSignup } from "@/components/feedback/EducatorSignup";

const TITLE = "برای مدرسان";
const DESCRIPTION =
  "راهنمای استفاده از آموزش «یادگیری هوش مصنوعی لایه‌به‌لایه» در کلاس درس: مناسب چه کسانی است، چگونه فصل‌ها را در یک دوره بگنجانید و چگونه تکلیف تعیین کنید. رایگان و بدون نیاز به حساب کاربری.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/educators" },
  openGraph: { title: TITLE, description: DESCRIPTION, images: ["/og/site.png"] },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    images: ["/og/site.png"],
  },
};

function formatMinutes(minutes: number): string {
  if (minutes < 60) return `${minutes.toLocaleString("fa-IR")} دقیقه`;
  const hours = Math.round(minutes / 30) / 2;
  return `حدود ${hours.toLocaleString("fa-IR")} ساعت`;
}

export default function EducatorsPage() {
  const parts = learningPath.map((part) => {
    const chapters = part.slugs
      .map((slug) => getChapter(slug))
      .filter((c): c is Chapter => !!c?.ready);
    const minutes = chapters.reduce((sum, c) => sum + getReadingMinutes(c.slug), 0);
    return { part, chapters, minutes };
  });
  const chapterCount = parts.reduce((sum, p) => sum + p.chapters.length, 0);
  const totalMinutes = parts.reduce((sum, p) => sum + p.minutes, 0);

  return (
    <main className="mx-auto max-w-3xl px-6 pb-24">
      <div className="py-12 sm:py-14">
        <h1 className="text-4xl font-bold tracking-tight text-foreground">برای مدرسان</h1>
        <div className="mt-5 space-y-4 text-lg leading-relaxed text-muted">
          <p>
            «یادگیری هوش مصنوعی لایه‌به‌لایه» توضیح می‌دهد هوش مصنوعی مدرن چگونه
            از اصول پایه ساخته شده است. این آموزش برای علاقه‌مندان و دانش‌آموزان
            از حدود ۱۲ سال تا بزرگسالان نوشته شده و تنها پیش‌نیاز آن حساب ساده است.
          </p>
          <p>
            این سایت کاملاً رایگان، بدون تبلیغات و بدون نیاز به ساخت حساب کاربری
            است. دانش‌آموزان هیچ نیازی به ثبت‌نام یا وارد کردن اطلاعات شخصی
            ندارند.
          </p>
        </div>
        <a
          href="#tell-me"
          className="mt-6 inline-block rounded-lg bg-accent px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-accent-dark"
        >
          در کلاس از آن استفاده می‌کنید؟ به ما اطلاع دهید
        </a>
      </div>

      <section aria-labelledby="course" className="scroll-mt-20">
        <h2 id="course" className="text-2xl font-bold text-foreground">
          گنجاندن در برنامه یک دوره آموزشی
        </h2>
        <p className="mt-2 leading-relaxed text-muted">
          هر فصل بر پایه فصل‌های پیش از خود بنا شده است، بنابراین بهتر است
          دانش‌آموزان فصل‌ها را به ترتیب دنبال کنند. این{" "}
          {chapterCount.toLocaleString("fa-IR")} فصل در{" "}
          {parts.length.toLocaleString("fa-IR")} بخش دسته‌بندی شده‌اند که واحدهای
          درسی منسجمی می‌سازند. با در نظر گرفتن یک فصل برای هر جلسه کلاس یا
          تکلیف خانگی، کل دوره برابر با {chapterCount.toLocaleString("fa-IR")}{" "}
          جلسه (حدود ۶ تا ۸ هفته با دو جلسه در هفته) و در مجموع{" "}
          {formatMinutes(totalMinutes)} زمان مطالعه برای هر دانش‌آموز خواهد بود.
          زمان‌های زیر برآورد تقریبی برای خواندن متن و کار با ابزارک‌های تعاملی است.
        </p>
        <ol className="mt-6 space-y-6">
          {parts.map(({ part, chapters, minutes }, i) => (
            <li key={part.title} className="rounded-xl border border-border bg-widget-bg p-5">
              <div className="h-1.5 w-12 rounded-full" style={{ backgroundColor: part.accent }} />
              <div className="mt-3 flex flex-wrap items-baseline justify-between gap-x-4">
                <h3 className="text-lg font-semibold text-foreground">
                  <span style={{ color: part.inkText }}>
                    بخش {(i + 1).toLocaleString("fa-IR")}:
                  </span>{" "}
                  {part.title}
                </h3>
                <span className="text-sm text-muted">{formatMinutes(minutes)}</span>
              </div>
              <p className="mt-1 text-sm text-muted">{part.promise}</p>
              <ul className="mt-4 divide-y divide-border">
                {chapters.map((c) => (
                  <li key={c.slug} className="flex items-baseline justify-between gap-4 py-2">
                    <span className="min-w-0">
                      <span className="me-2 font-mono text-xs text-muted">{c.id}</span>
                      <Link href={`/${c.slug}`} className="font-medium text-foreground hover:text-accent-dark">
                        {c.title}
                      </Link>
                      <span className="block text-sm text-muted sm:inline sm:before:content-['_·_']">
                        {c.subtitle}
                      </span>
                    </span>
                    <span className="shrink-0 text-sm text-muted">
                      {getReadingMinutes(c.slug).toLocaleString("fa-IR")} دقیقه
                    </span>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
        <p className="mt-4 text-sm text-muted">
          بخش{" "}
          <Link href="/introduction" className="text-accent hover:text-accent-dark">
            مقدمه
          </Link>{" "}
          یک متن کوتاه دو دقیقه‌ای درباره انگیزه نگارش این آموزش است و مطالعه آن
          اختیاری است.
        </p>
      </section>

      <section aria-labelledby="tips" className="mt-14">
        <h2 id="tips" className="text-2xl font-bold text-foreground">نکته‌های تدریس</h2>
        <ul className="mt-4 list-disc space-y-3 ps-5 leading-relaxed text-muted">
          <li>
            <strong className="text-foreground">ابتدا خودتان هر فصل را امتحان کنید.</strong>{" "}
            این‌گونه می‌بینید دانش‌آموزان در چه بخش‌هایی ممکن است گیر کنند و
            ابزارک‌ها چقدر زمان می‌برند؛ دانش‌آموزان کنجکاو معمولاً بیشتر از زمان
            برآوردشده با زمین‌های بازی تعاملی وقت می‌گذرانند.
          </li>
          <li>
            <strong className="text-foreground">دانش‌آموزان را به‌صورت دونفره پشت یک دستگاه بنشانید.</strong>{" "}
            ابزارک‌ها صرفاً نمایشگر نیستند، بلکه زمین بازی‌اند؛ بخش مهمی از
            یادگیری زمانی اتفاق می‌افتد که دانش‌آموزان درباره نتیجه تغییرات با هم
            گفت‌وگو کنند.
          </li>
          <li>
            <strong className="text-foreground">از آزمون پایان هر فصل برای ارزیابی استفاده کنید.</strong>{" "}
            هر فصل با یک آزمون کوتاه از مفاهیم کلیدی تمام می‌شود که هم برای جمع‌بندی
            کلاس و هم برای بررسی تکلیف مناسب است.
          </li>
          <li>
            <strong className="text-foreground">برای دانش‌آموزان برنامه‌نویس چالش بیشتر بگذارید.</strong>{" "}
            در پایان هر فصل لینکی به یک نوت‌بوک پایتون در <bdi>Google Colab</bdi> قرار
            دارد که همان مفاهیم را با کد واقعی <bdi>PyTorch</bdi> اجرا می‌کند.
          </li>
        </ul>
      </section>

      <section aria-labelledby="assign" className="mt-14">
        <h2 id="assign" className="text-2xl font-bold text-foreground">نحوه تعیین تکلیف</h2>
        <ul className="mt-4 list-disc space-y-3 ps-5 leading-relaxed text-muted">
          <li>
            هر فصل یک پیوند دائمی دارد، مانند{" "}
            <a
              href={`${PRODUCTION_URL}/attention`}
              dir="ltr"
              className="ltr-isolate break-all text-accent hover:text-accent-dark"
            >
              {PRODUCTION_URL.replace(/^https:\/\//, "")}/attention
            </a>
            ، که می‌توانید مستقیماً در گوگل کلس‌روم، مودل یا هر سامانه آموزشی
            دیگری قرار دهید.
          </li>
          <li>
            هیچ بخشی نیاز به حساب کاربری ندارد، بنابراین دانش‌آموزان بلافاصله با
            باز کردن لینک می‌توانند شروع کنند.
          </li>
          <li>
            پاسخ‌های آزمون‌ها در مرورگر خود دانش‌آموز ذخیره می‌شود. اگر با همان
            دستگاه برگردد پاسخ‌هایش باقی می‌ماند، اما به دستگاه دیگر منتقل نمی‌شود
            و برای هیچ سروری ارسال نمی‌شود.
          </li>
        </ul>
      </section>

      <section id="tell-me" aria-labelledby="tell-me-heading" className="mt-14 scroll-mt-20 rounded-xl border border-accent/30 bg-accent/5 p-5 sm:p-6">
        <h2 id="tell-me-heading" className="text-2xl font-bold text-foreground">
          در کلاس از آن استفاده می‌کنید؟ به ما اطلاع دهید
        </h2>
        <p className="mt-2 mb-5 leading-relaxed text-muted">
          آگاهی از اینکه چه کسانی با این آموزش تدریس می‌کنند کمک بزرگی به بهبود و
          توسعه مطالب بعدی می‌کند. پر کردن این فرم کمتر از یک دقیقه زمان می‌برد.
        </p>
        <EducatorSignup />
      </section>

      <section aria-labelledby="contact" className="mt-14">
        <h2 id="contact" className="text-2xl font-bold text-foreground">پرسشی دارید؟</h2>
        <p className="mt-2 leading-relaxed text-muted">
          اگر برای گنجاندن این مطالب در دوره خود به راهنمایی نیاز دارید یا پرسش
          دیگری دارید، می‌توانید به نویسنده اصلی پروژه ایمیل بزنید:{" "}
          <a
            href="mailto:rob.ennals@gmail.com"
            dir="ltr"
            className="ltr-isolate text-accent hover:text-accent-dark"
          >
            rob.ennals@gmail.com
          </a>
          .
        </p>
      </section>
    </main>
  );
}
