// Where readers sign up to hear about new chapters. Currently the original
// author's English blog; swap this URL if you set up Persian updates.
const SIGNUP_URL = "https://messyprogress.substack.com";

export function NewChaptersSignup() {
  return (
    <div className="mt-6 flex flex-col items-center gap-4 rounded-2xl bg-accent/5 px-6 py-6 text-center ring-1 ring-inset ring-accent/20 sm:flex-row sm:text-start">
      <div className="flex-1">
        <h3 className="font-semibold text-foreground">
          می‌خواهید از انتشار فصل‌های جدید باخبر شوید؟
        </h3>
        <p className="mt-1 text-sm text-muted">
          نویسنده اصلی هر فصل جدید را در وبلاگ انگلیسی خود (<bdi>Messy Progress</bdi>) معرفی می‌کند. با عضویت در خبرنامه، ایمیل اطلاع‌رسانی دریافت می‌کنید.
        </p>
      </div>
      <a
        href={SIGNUP_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="shrink-0 rounded-lg bg-accent px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-accent-dark dark:text-slate-950"
      >
        عضویت در خبرنامه اصلی ←
      </a>
    </div>
  );
}
