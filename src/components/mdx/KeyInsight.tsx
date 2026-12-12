interface KeyInsightProps {
  children: React.ReactNode;
}

export function KeyInsight({ children }: KeyInsightProps) {
  return (
    <div className="my-8 rounded-xl border border-accent/20 bg-gradient-to-l from-accent/5 to-transparent p-6">
      <p className="mb-2 text-xs font-bold text-accent">نکته کلیدی</p>
      <div className="text-lg leading-relaxed text-foreground [&>p]:my-1">
        {children}
      </div>
    </div>
  );
}
