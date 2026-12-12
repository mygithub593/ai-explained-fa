"use client";

import * as Popover from "@radix-ui/react-popover";
import Link from "next/link";
import {
  Children,
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
} from "react";
import {
  glossaryAliasMap,
  glossaryBySlug,
} from "@/lib/glossary/index.generated";

interface GProps {
  term?: string;
  children: ReactNode;
}

interface GlossaryRenderInfo {
  inside: boolean;
  currentSlug?: string;
}

const GlossaryRenderContext = createContext<GlossaryRenderInfo>({ inside: false });
const GlossaryPlainContext = createContext(false);

export function GlossaryPlainProvider({ children }: { children: ReactNode }) {
  return (
    <GlossaryPlainContext.Provider value={true}>
      {children}
    </GlossaryPlainContext.Provider>
  );
}

export function GlossaryRenderProvider({
  currentSlug,
  children,
}: {
  currentSlug?: string;
  children: ReactNode;
}) {
  return (
    <GlossaryRenderContext.Provider value={{ inside: true, currentSlug }}>
      {children}
    </GlossaryRenderContext.Provider>
  );
}

function extractText(children: ReactNode): string {
  let out = "";
  Children.forEach(children, (c) => {
    if (typeof c === "string" || typeof c === "number") out += String(c);
  });
  return out.trim();
}

function resolveSlug(input: string): string | null {
  const lookup = input.toLowerCase();
  if (glossaryBySlug[lookup]) return lookup;
  const viaAlias = glossaryAliasMap[lookup];
  if (viaAlias && glossaryBySlug[viaAlias]) return viaAlias;
  return null;
}

function slugFromHref(href: string | null): string | null {
  if (!href || !href.startsWith("/glossary#")) return null;
  const s = decodeURIComponent(href.slice("/glossary#".length));
  return glossaryBySlug[s] ? s : null;
}

interface NavigatorProps {
  initialSlug: string;
}

function PopoverNavigator({ initialSlug }: NavigatorProps) {
  const [history, setHistory] = useState<string[]>([initialSlug]);
  const currentSlug = history[history.length - 1];
  const previousSlug = history.length > 1 ? history[history.length - 2] : null;
  const entry = glossaryBySlug[currentSlug];
  const Body = entry.Body;
  const bodyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (bodyRef.current) bodyRef.current.scrollTop = 0;
  }, [currentSlug]);

  function handleBodyClick(e: MouseEvent<HTMLDivElement>) {
    const target = e.target as HTMLElement;
    const a = target.closest("a");
    if (!a) return;
    const next = slugFromHref(a.getAttribute("href"));
    if (!next || next === currentSlug) return;
    e.preventDefault();
    setHistory((h) => [...h, next]);
  }

  function goBack() {
    setHistory((h) => h.slice(0, -1));
  }

  return (
    <div className="glossary-popover-inner">
      {previousSlug && (
        <button
          type="button"
          onClick={goBack}
          className="glossary-popover-back"
          aria-label={`بازگشت به ${glossaryBySlug[previousSlug].term}`}
        >
          <span aria-hidden="true">→</span>
          <span>{glossaryBySlug[previousSlug].term}</span>
        </button>
      )}
      <div ref={bodyRef} className="glossary-popover-body prose prose-sm max-w-none">
        <div onClick={handleBodyClick}>
          <GlossaryRenderProvider currentSlug={currentSlug}>
            <Body />
          </GlossaryRenderProvider>
        </div>
        <p className="glossary-popover-outlink">
          <Link href={`/glossary#${currentSlug}`}>مشاهده در واژه‌نامه ←</Link>
        </p>
      </div>
    </div>
  );
}

export function G({ term, children }: GProps) {
  const input = term ?? extractText(children);
  const slug = resolveSlug(input);
  const entry = slug ? glossaryBySlug[slug] : undefined;
  const ctx = useContext(GlossaryRenderContext);
  const plain = useContext(GlossaryPlainContext);

  if (plain) {
    return <>{children}</>;
  }

  if (!entry) {
    if (process.env.NODE_ENV !== "production") {
      console.warn(`<G>: no glossary entry for "${input}"`);
    }
    return <>{children}</>;
  }

  if (ctx.inside && entry.slug === ctx.currentSlug) {
    return <>{children}</>;
  }

  if (ctx.inside) {
    return <a href={`/glossary#${entry.slug}`}>{children}</a>;
  }

  return (
    <Popover.Root>
      <Popover.Trigger asChild>
        <button
          type="button"
          className="glossary-term"
          aria-label={`واژه‌نامه: ${entry.term}`}
        >
          {children}
        </button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          side="bottom"
          align="start"
          sideOffset={6}
          collisionPadding={16}
          className="glossary-popover"
        >
          <PopoverNavigator initialSlug={entry.slug} />
          <Popover.Arrow className="glossary-popover-arrow" />
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
