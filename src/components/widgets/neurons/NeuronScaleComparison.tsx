"use client";

import { useRef } from "react";
import { WidgetContainer } from "../shared/WidgetContainer";
import { MIN_SVG_TEXT_PX, useSvgScale } from "../shared/useSvgScale";
import { toPersianDigits } from "@/lib/persian";

interface Entry {
  label: string;
  count: number;
  type: "bio" | "ai";
}

const DATA: Entry[] = [
  { label: "کرم C. elegans", count: 7_600, type: "bio" },
  { label: "مگس میوه", count: 50_000_000, type: "bio" },
  { label: "زنبور عسل", count: 1_000_000_000, type: "bio" },
  { label: "موش", count: 1_000_000_000_000, type: "bio" },
  { label: "GPT-3 (۲۰۲۰)", count: 175_000_000_000, type: "ai" },
  { label: "GPT-5 (۲۰۲۵، برآورد)", count: 2_000_000_000_000, type: "ai" },
  { label: "مغز انسان", count: 100_000_000_000_000, type: "bio" },
  { label: "فیل", count: 300_000_000_000_000, type: "bio" },
  { label: "نهنگ عنبر", count: 500_000_000_000_000, type: "bio" },
];

function formatCount(n: number): string {
  if (n >= 1_000_000_000_000) {
    return `${toPersianDigits((n / 1_000_000_000_000).toFixed(n >= 10_000_000_000_000 ? 0 : 1))} تریلیون`;
  }
  if (n >= 1_000_000_000) return `${toPersianDigits((n / 1_000_000_000).toFixed(0))} میلیارد`;
  if (n >= 1_000_000) return `${toPersianDigits((n / 1_000_000).toFixed(0))} میلیون`;
  if (n >= 1_000) return `${toPersianDigits((n / 1_000).toFixed(1))} هزار`;
  return toPersianDigits(String(n));
}

const BAR_H = 26;
const GAP = 6;
const LABEL_W = 190;
const COUNT_W = 90;
const BAR_MAX_W = 260;

export function NeuronScaleComparison() {
  const svgRef = useRef<SVGSVGElement>(null);
  const maxLog = Math.log10(Math.max(...DATA.map((d) => d.count)));
  const minLog = Math.log10(Math.min(...DATA.map((d) => d.count)));
  const svgW = LABEL_W + BAR_MAX_W + COUNT_W + 10;
  const scale = useSvgScale(svgRef, svgW);
  const squeezed = scale > 1;
  const legendPx = squeezed ? MIN_SVG_TEXT_PX : 9;
  const legendRowH = legendPx * scale + 6;
  const totalH = DATA.length * (BAR_H + GAP) - GAP + 24 + (squeezed ? legendRowH : 0);

  return (
    <WidgetContainer
      title="شبکه‌های عصبی چقدر بزرگ‌اند؟"
      description="مقایسه مغزهای زیستی و مدل‌های هوش مصنوعی بر اساس تعداد اتصال‌ها"
    >
      <svg ref={svgRef} viewBox={`0 0 ${svgW} ${totalH}`} className="ltr-isolate mx-auto w-full max-w-[600px]">
        {DATA.map((entry, i) => {
          const y = i * (BAR_H + GAP);
          const logVal = Math.log10(entry.count);
          const barW = ((logVal - minLog) / (maxLog - minLog)) * BAR_MAX_W;
          const color = entry.type === "bio" ? "#3b82f6" : "#f59e0b";
          const bgColor = entry.type === "bio" ? "#3b82f620" : "#f59e0b20";

          return (
            <g key={i}>
              <text
                x={LABEL_W - 8}
                y={y + BAR_H / 2 + 1}
                textAnchor="end"
                dominantBaseline="middle"
                fontSize={11 * scale}
                direction="rtl"
                className="fill-foreground"
              >
                {entry.label}
              </text>
              <rect
                x={LABEL_W}
                y={y + 2}
                width={BAR_MAX_W}
                height={BAR_H - 4}
                rx={4}
                fill={bgColor}
              />
              <rect
                x={LABEL_W}
                y={y + 2}
                width={Math.max(4, barW)}
                height={BAR_H - 4}
                rx={4}
                fill={color}
                opacity={0.8}
              />
              <text
                x={LABEL_W + BAR_MAX_W + 8}
                y={y + BAR_H / 2 + 1}
                dominantBaseline="middle"
                fontSize={10 * scale}
                direction="rtl"
                textAnchor="start"
                className="fill-muted"
              >
                {formatCount(entry.count)}
              </text>
            </g>
          );
        })}
        {/* Legend */}
        <g transform={`translate(${LABEL_W}, ${totalH - 16 - (squeezed ? legendRowH : 0)})`}>
          <rect x={0} y={0} width={10} height={10} rx={2} fill="#3b82f6" opacity={0.8} />
          <text x={14} y={9} fontSize={legendPx * scale} direction="rtl" textAnchor="start" className="fill-muted">
            سیناپس‌های زیستی
          </text>
          <rect x={squeezed ? 0 : 140} y={squeezed ? legendRowH : 0} width={10} height={10} rx={2} fill="#f59e0b" opacity={0.8} />
          <text x={squeezed ? 14 : 154} y={squeezed ? legendRowH + 9 : 9} fontSize={legendPx * scale} direction="rtl" textAnchor="start" className="fill-muted">
            پارامترهای هوش مصنوعی (وزن‌ها)
          </text>
        </g>
      </svg>
      <div className="mt-2 text-[11px] leading-relaxed text-muted">
        اتصال‌ها: سیناپس برای مغزهای زیستی و پارامتر برای هوش مصنوعی. مقیاس لگاریتمی است (هر پله ۱۰ برابر بزرگ‌تر است).
      </div>
    </WidgetContainer>
  );
}
