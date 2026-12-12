"use client";

import { Callout } from "@/components/mdx/Callout";
import { HoneypotField, useMessageForm } from "./useMessageForm";

export function Feedback() {
  const { status, error, handleSubmit } = useMessageForm((field) => ({
    type: "feedback",
    name: field("name"),
    email: field("email"),
    message: field("message"),
  }));

  return (
    <section className="mt-12 border-t border-foreground/10 pt-8">
      <Callout type="info" title="خوشحال می‌شویم نظرتان را بشنویم">
        هدف ما این است که هر فصل برای همه قابل فهم و شفاف باشد. اگر بخشی مبهم
        بود، دوست داشتید موضوعی عمیق‌تر توضیح داده شود یا نکته‌ای در این بخش از
        هوش مصنوعی جایش خالی بود، لطفاً پیام بفرستید.
      </Callout>
      {status === "success" ? (
        <p className="mt-4 rounded-md bg-success/10 p-4 text-sm">
          سپاسگزاریم! پیام شما ارسال شد و در نخستین فرصت پاسخ خواهیم داد.
        </p>
      ) : (
        <form onSubmit={handleSubmit} className="mt-4 grid gap-4">
          <HoneypotField />
          <label className="grid gap-1 text-sm">
            <span>نام شما (اختیاری)</span>
            <input
              type="text"
              name="name"
              maxLength={100}
              className="rounded-md border border-foreground/20 bg-background px-3 py-2"
            />
          </label>
          <label className="grid gap-1 text-sm">
            <span>
              ایمیل شما{" "}
              <span className="text-foreground/60">
                (الزامی، برای ارسال پاسخ)
              </span>
            </span>
            <input
              type="email"
              dir="ltr"
              name="email"
              required
              maxLength={200}
              className="ltr-isolate rounded-md border border-foreground/20 bg-background px-3 py-2 text-left"
            />
          </label>
          <label className="grid gap-1 text-sm">
            <span>پیام</span>
            <textarea
              name="message"
              required
              minLength={1}
              maxLength={5000}
              rows={5}
              className="rounded-md border border-foreground/20 bg-background px-3 py-2"
            />
          </label>
          {status === "error" && error && (
            <p className="text-sm text-warning" role="alert">
              {error}
            </p>
          )}
          <div>
            <button
              type="submit"
              disabled={status === "submitting"}
              className="rounded-md bg-accent px-4 py-2 text-sm font-semibold text-background disabled:opacity-60"
            >
              {status === "submitting" ? "در حال ارسال..." : "ارسال"}
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
