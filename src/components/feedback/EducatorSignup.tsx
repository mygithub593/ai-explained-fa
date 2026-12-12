"use client";

import { HoneypotField, useMessageForm } from "./useMessageForm";

const INPUT_CLASS = "rounded-md border border-foreground/20 bg-background px-3 py-2";

/** The "tell me you're using it" form on /educators. */
export function EducatorSignup() {
  const { status, error, handleSubmit } = useMessageForm((field) => ({
    type: "educator",
    name: field("name"),
    email: field("email"),
    organization: field("organization"),
    course: field("course"),
    students: field("students"),
    message: field("message"),
  }));

  if (status === "success") {
    return (
      <p className="rounded-md bg-success/10 p-4 text-sm">
        سپاسگزاریم! دانستن اینکه از این آموزش در کلاس درس استفاده می‌شود برای ما
        بسیار ارزشمند است. اگر پرسشی مطرح کرده باشید، پاسخ خواهیم داد.
      </p>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
      <HoneypotField />
      <label className="grid gap-1 text-sm">
        <span>نام شما (اختیاری)</span>
        <input type="text" name="name" maxLength={100} className={INPUT_CLASS} />
      </label>
      <label className="grid gap-1 text-sm">
        <span>ایمیل شما</span>
        <input type="email" dir="ltr" name="email" required maxLength={200} className={`${INPUT_CLASS} ltr-isolate text-left`} />
      </label>
      <label className="grid gap-1 text-sm">
        <span>مدرسه، دانشگاه یا سازمان</span>
        <input type="text" name="organization" required maxLength={200} className={INPUT_CLASS} />
      </label>
      <label className="grid gap-1 text-sm">
        <span>نام درس یا دوره</span>
        <input type="text" name="course" required maxLength={200} className={INPUT_CLASS} />
      </label>
      <label className="grid gap-1 text-sm sm:col-span-2">
        <span>حدوداً چند دانش‌آموز یا دانشجو دارید؟ (اختیاری)</span>
        <input type="text" name="students" maxLength={50} className={`${INPUT_CLASS} sm:max-w-48`} />
      </label>
      <label className="grid gap-1 text-sm sm:col-span-2">
        <span>توضیحات بیشتر (اختیاری)</span>
        <textarea name="message" maxLength={5000} rows={3} className={INPUT_CLASS} />
      </label>
      {status === "error" && error && (
        <p className="text-sm text-warning sm:col-span-2" role="alert">
          {error}
        </p>
      )}
      <div className="sm:col-span-2">
        <button
          type="submit"
          disabled={status === "submitting"}
          className="rounded-md bg-accent px-4 py-2 text-sm font-semibold text-background disabled:opacity-60"
        >
          {status === "submitting" ? "در حال ارسال..." : "ارسال"}
        </button>
      </div>
    </form>
  );
}
