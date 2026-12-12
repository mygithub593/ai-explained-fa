"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

interface Section {
  id: string;
  title: string;
}

const ACTIVE_OFFSET_PX = 100;

function findSectionElements(): HTMLElement[] {
  return Array.from(
    document.querySelectorAll<HTMLElement>(
      "article :is(h2[id], [id][data-nav-title])",
    ),
  );
}

function useChapterSections(): {
  sections: Section[] | null;
  activeId: string | null;
} {
  const pathname = usePathname();
  const [sections, setSections] = useState<Section[] | null>(null);
  const [activeId, setActiveId] = useState<string | null>(null);

  useEffect(() => {
    const elements = findSectionElements();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSections(
      elements.map((el) => ({
        id: el.id,
        title: el.dataset.navTitle ?? el.textContent ?? "",
      })),
    );

    let ticking = false;
    const updateActive = () => {
      ticking = false;
      const reachedCount = elements.filter(
        (el) => el.getBoundingClientRect().top <= ACTIVE_OFFSET_PX,
      ).length;
      const atPageBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 1;
      if (!atPageBottom) {
        setActiveId(elements[reachedCount - 1]?.id ?? null);
        return;
      }
      const jumpedTo = elements
        .slice(reachedCount)
        .find((el) => el.id === window.location.hash.slice(1));
      setActiveId((jumpedTo ?? elements.at(-1))?.id ?? null);
    };
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(updateActive);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("hashchange", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("hashchange", onScroll);
    };
  }, [pathname]);

  return { sections, activeId };
}

interface ChapterSectionsProps {
  onNavigate?: () => void;
  fallback: React.ReactNode;
}

export function ChapterSections({ onNavigate, fallback }: ChapterSectionsProps) {
  const { sections, activeId } = useChapterSections();

  if (sections === null) return null;
  if (sections.length === 0) return fallback;

  return (
    <>
      <h2 className="mb-4 px-3 text-xs font-semibold text-muted">
        در این فصل
      </h2>
      <ul className="space-y-0.5">
        {sections.map((section) => (
          <li key={section.id}>
            <a
              href={`#${section.id}`}
              onClick={onNavigate}
              aria-current={section.id === activeId ? "location" : undefined}
              className={`block rounded-lg px-3 py-2 text-sm leading-snug transition-colors ${
                section.id === activeId
                  ? "bg-accent/10 text-accent-dark font-medium"
                  : "text-muted hover:text-foreground hover:bg-surface"
              }`}
            >
              {section.title}
            </a>
          </li>
        ))}
      </ul>
    </>
  );
}
