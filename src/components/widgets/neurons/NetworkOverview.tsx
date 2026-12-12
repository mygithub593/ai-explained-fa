"use client";

import { useRef, useState } from "react";
import { WidgetContainer } from "../shared/WidgetContainer";
import { useSvgFontSize } from "../shared/useSvgScale";

const W = 500;
const H = 240;

const LAYERS = [
  { key: "Input", label: "ورودی", count: 3, color: "#3b82f6", bg: "#f0f4ff" },
  { key: "Hidden", label: "پنهان", count: 5, color: "#f59e0b", bg: "#fef9ee" },
  { key: "Hidden", label: "پنهان", count: 4, color: "#f59e0b", bg: "#fef9ee" },
  { key: "Output", label: "خروجی", count: 2, color: "#10b981", bg: "#f0fdf4" },
];

const LAYER_XS = [80, 200, 320, 430];
const NODE_R = 14;
const LABEL_Y = H - 8;

function getNodeY(count: number, index: number): number {
  const totalSpacing = Math.min(40, (H - 80) / (count - 1 || 1));
  const startY = H / 2 - ((count - 1) * totalSpacing) / 2;
  return startY + index * totalSpacing;
}

const LAYER_DESCRIPTIONS: Record<string, string> = {
  Input:
    "این یک **نورون ورودی** است که اطلاعات را از دنیای بیرون دریافت می‌کند. در یک سیستم تشخیص تصویر، هر ورودی می‌تواند میزان روشنایی یک پیکسل باشد.",
  Hidden:
    "این یک **نورون پنهان** است؛ نه ورودی است و نه خروجی، بلکه مفهومی میانی را محاسبه می‌کند. مثلاً یک نورون پنهان ممکن است خز را تشخیص دهد و نورون دیگر چشم‌ها را.",
  Output:
    "این یک **نورون خروجی** است که پاسخ نهایی شبکه را تولید می‌کند. در یک سیستم تشخیص تصویر، یک خروجی می‌تواند به معنای «گربه» و دیگری به معنای «سگ» باشد.",
};

export function NetworkOverview() {
  const [selected, setSelected] = useState<{
    layer: number;
    index: number;
  } | null>(null);

  const nodePositions = LAYERS.map((layer, li) => {
    const x = LAYER_XS[li];
    return Array.from({ length: layer.count }, (_, ni) => ({
      x,
      y: getNodeY(layer.count, ni),
    }));
  });

  const selectedKey = selected ? LAYERS[selected.layer].key : null;
  const svgRef = useRef<SVGSVGElement>(null);
  const fontSize = useSvgFontSize(svgRef, W);

  return (
    <WidgetContainer
      title="یک شبکه عصبی"
      description="لایه‌هایی از نورون‌ها که به هم متصل شده‌اند"
      onReset={() => setSelected(null)}
    >
      <svg
        ref={svgRef}
        viewBox={`0 0 ${W} ${H}`}
        className="ltr-isolate mx-auto w-full max-w-[560px]"
        aria-label="نمودار شبکه عصبی با لایه‌های ورودی، پنهان و خروجی"
      >
        {/* Connections between layers */}
        {nodePositions.map((layerNodes, li) => {
          if (li === 0) return null;
          const prevNodes = nodePositions[li - 1];
          return prevNodes.map((from, fi) =>
            layerNodes.map((to, ti) => {
              const isHighlighted =
                selected !== null &&
                ((li === selected.layer &&
                  ti === selected.index) ||
                  (li === selected.layer + 1 &&
                    fi === selected.index));
              return (
                <line
                  key={`${li}-${fi}-${ti}`}
                  x1={from.x + NODE_R}
                  y1={from.y}
                  x2={to.x - NODE_R}
                  y2={to.y}
                  stroke={isHighlighted ? LAYERS[selected!.layer].color : "#d1d5db"}
                  strokeWidth={isHighlighted ? 1.8 : 0.8}
                  opacity={isHighlighted ? 0.8 : 0.5}
                />
              );
            })
          );
        })}

        {/* Nodes */}
        {LAYERS.map((layer, li) =>
          nodePositions[li].map((pos, ni) => {
            const isSelected =
              selected !== null &&
              selected.layer === li &&
              selected.index === ni;
            return (
              <g
                key={`${li}-${ni}`}
                className="cursor-pointer"
                onClick={() => setSelected({ layer: li, index: ni })}
              >
                <circle cx={pos.x} cy={pos.y} r={20} fill="transparent" />
                <circle
                  cx={pos.x}
                  cy={pos.y}
                  r={NODE_R}
                  fill={layer.bg}
                  stroke={layer.color}
                  strokeWidth="1.5"
                />
                {isSelected && (
                  <circle
                    cx={pos.x}
                    cy={pos.y}
                    r={NODE_R + 4}
                    fill="none"
                    stroke={layer.color}
                    strokeWidth="2"
                    strokeDasharray="4,3"
                    opacity={0.8}
                  />
                )}
              </g>
            );
          })
        )}

        {/* Layer labels */}
        {LAYERS.map((layer, li) => (
          <text
            key={li}
            x={LAYER_XS[li]}
            y={LABEL_Y}
            textAnchor="middle"
            direction="rtl"
            className="fill-muted"
            fontSize={fontSize(10)}
          >
            {layer.label}
          </text>
        ))}
      </svg>

      {selectedKey ? (
        <p className="mx-auto mt-3 max-w-[560px] text-sm leading-relaxed text-foreground">
          {LAYER_DESCRIPTIONS[selectedKey].split("**").map((part, i) =>
            i % 2 === 1 ? (
              <strong key={i}>{part}</strong>
            ) : (
              <span key={i}>{part}</span>
            )
          )}
        </p>
      ) : (
        <div className="mx-auto mt-3 max-w-[560px] rounded-lg border-2 border-dashed border-accent/40 bg-accent/5 px-4 py-3 text-center text-sm font-medium text-accent">
          👆 روی هر نورون کلیک کنید تا ببینید چه نقشی دارد.
        </div>
      )}
    </WidgetContainer>
  );
}
