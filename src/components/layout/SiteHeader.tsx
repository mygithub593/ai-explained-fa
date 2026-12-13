"use client";

import Link from "next/link";
import { useHideOnScroll } from "./useHideOnScroll";
import { ThemeToggle } from "./ThemeToggle";

export function SiteHeader() {
  const hidden = useHideOnScroll();
  return (
    <header
      className={`sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80 transition-transform duration-200 ${
        hidden ? "-translate-y-full" : "translate-y-0"
      } lg:!translate-y-0`}
    >
      <div className="mx-auto flex h-14 max-w-7xl items-center ps-14 pe-6 lg:px-6">
        <Link
          href="/"
          className="flex items-center gap-2.5 font-semibold text-foreground"
        >
          <span className="text-base sm:text-lg">
            یادگیری هوش مصنوعی لایه به لایه
          </span>
        </Link>
        <nav className="ms-auto flex items-center gap-4 text-sm text-muted sm:gap-6">
          <Link
            href="/educators"
            className="whitespace-nowrap transition-colors hover:text-foreground"
          >
            برای مدرسان
          </Link>
          <a
            href="https://github.com/robennals/ai-explained"
            target="_blank"
            rel="noopener noreferrer"
            className="hidden transition-colors hover:text-foreground sm:inline"
          >
            گیت‌هاب اصلی
          </a>
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}
