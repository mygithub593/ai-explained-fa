"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  getIntroChapter,
  getMainChapters,
  getAppendixChapters,
  getAppendixLabel,
  type Chapter,
} from "@/lib/curriculum";
import { toPersianDigits } from "@/lib/persian";

interface ChapterItemProps {
  ch: Chapter;
  isActive: boolean;
  label: string;
  onNavigate?: () => void;
}

function ChapterItem({ ch, isActive, label, onNavigate }: ChapterItemProps) {
  const href = `/${ch.slug}`;

  return (
    <li>
      <Link
        href={href}
        onClick={onNavigate}
        className={`flex items-start gap-3 rounded-lg px-3 py-2 text-sm transition-colors ${
          isActive
            ? "bg-accent/10 text-accent-dark font-medium"
            : "text-muted hover:text-foreground hover:bg-surface"
        }`}
      >
        <span className="mt-0.5 shrink-0 w-5 text-end text-xs text-muted">
          {label}
        </span>
        <span className="leading-snug">
          {ch.title}
          {ch.polishing && (
            <span
              title="این فصل همچنان در حال ویرایش و ساده‌سازی بیشتر است."
              className="ms-1.5 inline-flex items-center rounded-full bg-amber-50 dark:bg-amber-950/40 px-1.5 py-0 text-[10px] font-semibold text-amber-800 dark:text-amber-200 ring-1 ring-inset ring-amber-200 align-middle"
            >
              در حال ویرایش
            </span>
          )}
        </span>
      </Link>
    </li>
  );
}

interface ChapterListProps {
  /** Called when the user clicks a chapter link. Used by mobile drawer to close itself. */
  onNavigate?: () => void;
}

export function ChapterList({ onNavigate }: ChapterListProps) {
  const pathname = usePathname();
  const introChapter = getIntroChapter();
  const mainChapters = getMainChapters().filter((ch) => ch.ready);
  const appendixChapters = getAppendixChapters().filter((ch) => ch.ready);

  return (
    <>
      <h2 className="mb-4 px-3 text-xs font-semibold text-muted">فصل‌ها</h2>
      <ul className="space-y-0.5">
        {introChapter?.ready && (
          <ChapterItem
            key={introChapter.id}
            ch={introChapter}
            isActive={pathname === `/${introChapter.slug}`}
            label=""
            onNavigate={onNavigate}
          />
        )}
        {mainChapters.map((ch) => (
          <ChapterItem
            key={ch.id}
            ch={ch}
            isActive={pathname === `/${ch.slug}`}
            label={toPersianDigits(ch.id)}
            onNavigate={onNavigate}
          />
        ))}
      </ul>

      {appendixChapters.length > 0 && (
        <>
          <div className="my-4 mx-3 border-t border-border" />
          <h2 className="mb-4 px-3 text-xs font-semibold text-muted">ضمائم</h2>
          <ul className="space-y-0.5">
            {appendixChapters.map((ch) => (
              <ChapterItem
                key={ch.id}
                ch={ch}
                isActive={pathname === `/${ch.slug}`}
                label={getAppendixLabel(ch)}
                onNavigate={onNavigate}
              />
            ))}
          </ul>
        </>
      )}
    </>
  );
}
