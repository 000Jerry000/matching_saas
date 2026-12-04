"use client";

import { useState } from "react";

type Point = { day: string; clicks: number };

/** Round the axis max up to a clean 1/2/5×10ⁿ step so ticks read 0 / 50 / 100 … */
function niceScale(max: number, ticks = 4) {
  const raw = Math.max(1, max) / ticks;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 5, 10].map((m) => m * mag).find((s) => s >= raw)!;
  return { step, top: step * ticks };
}

const W = 720;
const H = 220;
const M = { top: 12, right: 8, bottom: 26, left: 40 };

/**
 * Daily 送客 clicks, last 30 days (JST). Single series → one hue, no legend (the title names it).
 * Columns ≤24px with a 4px rounded data-end and square baseline; hairline grid; hover/focus tooltip;
 * table view for screen readers and exact values.
 */
export function ClicksChart({ data }: { data: Point[] }) {
  const [active, setActive] = useState<number | null>(null);
  const { step, top } = niceScale(Math.max(...data.map((d) => d.clicks)));
  const innerW = W - M.left - M.right;
  const innerH = H - M.top - M.bottom;
  const slot = innerW / data.length;
  const barW = Math.min(24, slot * 0.6); // never fill the slot: the leftover is air between columns
  const y = (v: number) => M.top + innerH - (v / top) * innerH;
  const label = (day: string) => `${Number(day.slice(5, 7))}/${Number(day.slice(8, 10))}`;

  const column = (x: number, v: number) => {
    const h = (v / top) * innerH;
    if (h <= 0) return "";
    const r = Math.min(4, h, barW / 2);
    const yTop = M.top + innerH - h;
    const yBase = M.top + innerH;
    return `M${x},${yBase} V${yTop + r} Q${x},${yTop} ${x + r},${yTop} H${x + barW - r} Q${x + barW},${yTop} ${x + barW},${yTop + r} V${yBase} Z`;
  };

  const a = active != null ? data[active] : null;
  const ax = active != null ? M.left + active * slot + slot / 2 : 0;

  return (
    <figure className="space-y-2">
      <div className="relative">
        <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="直近30日間の日別送客数（棒グラフ）">
          {Array.from({ length: top / step + 1 }, (_, i) => i * step).map((t) => (
            <g key={t}>
              <line x1={M.left} x2={W - M.right} y1={y(t)} y2={y(t)} stroke="var(--border)" strokeWidth={1} />
              <text x={M.left - 6} y={y(t)} dy="0.32em" textAnchor="end" fontSize={11} fill="var(--muted-foreground)">
                {t.toLocaleString()}
              </text>
            </g>
          ))}
          {data.map((d, i) => {
            const x = M.left + i * slot + (slot - barW) / 2;
            return (
              <g key={d.day}>
                <path d={column(x, d.clicks)} fill="var(--primary)" opacity={active == null || active === i ? 1 : 0.45} />
                {(i % 5 === 0 || i === data.length - 1) && (
                  <text x={M.left + i * slot + slot / 2} y={H - 8} textAnchor="middle" fontSize={11} fill="var(--muted-foreground)">
                    {label(d.day)}
                  </text>
                )}
                {/* hit target: the whole slot, taller than the mark */}
                <rect
                  x={M.left + i * slot}
                  y={M.top}
                  width={slot}
                  height={innerH}
                  fill="transparent"
                  tabIndex={0}
                  aria-label={`${label(d.day)}：${d.clicks}件`}
                  onMouseEnter={() => setActive(i)}
                  onMouseLeave={() => setActive(null)}
                  onFocus={() => setActive(i)}
                  onBlur={() => setActive(null)}
                  style={{ outline: "none", cursor: "default" }}
                />
              </g>
            );
          })}
        </svg>
        {a && (
          <div
            className="pointer-events-none absolute top-0 -translate-x-1/2 rounded-md border bg-popover px-2.5 py-1.5 text-xs shadow-md"
            style={{ left: `${(ax / W) * 100}%` }}
          >
            <div className="text-muted-foreground">{a.day.replaceAll("-", "/")}</div>
            <div className="font-semibold tabular-nums">{a.clicks.toLocaleString()} 件</div>
            {active === data.length - 1 && <div className="text-[10px] text-muted-foreground">本日（集計中）</div>}
          </div>
        )}
      </div>
      <details className="text-xs">
        <summary className="cursor-pointer text-muted-foreground">表で見る</summary>
        <table className="mt-2 w-full max-w-xs tabular-nums">
          <thead>
            <tr className="border-b text-left text-muted-foreground">
              <th className="py-1 font-normal">日付</th>
              <th className="py-1 text-right font-normal">送客数</th>
            </tr>
          </thead>
          <tbody>
            {data.map((d) => (
              <tr key={d.day} className="border-b last:border-0">
                <td className="py-0.5">{d.day}</td>
                <td className="py-0.5 text-right">{d.clicks.toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  );
}
