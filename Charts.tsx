"use client";

import { useMemo, useState } from "react";
import type { Candle } from "@/lib/market";

export function CandleChart({ data, width = 720, height = 320, upColor = "#17a34a", downColor = "#d43d3d" }: {
  data: Candle[]; width?: number; height?: number; upColor?: string; downColor?: string;
}) {
  const [hover, setHover] = useState<number | null>(null);

  const { points, min, max } = useMemo(() => {
    const prices = data.flatMap((d) => [d.h, d.l]);
    const rawMin = Math.min(...prices);
    const rawMax = Math.max(...prices);
    const pad = (rawMax - rawMin) * 0.08 || 1;
    return { min: rawMin - pad, max: rawMax + pad, points: data };
  }, [data]);

  const padX = 8;
  const innerW = width - padX * 2;
  const slot = innerW / data.length;
  const candleW = Math.max(2, Math.floor(slot * 0.62));
  const y = (p: number) => ((max - p) / (max - min)) * (height - 34) + 16;

  const hovered = hover !== null ? data[hover] : null;

  return (
    <div className="relative">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-auto w-full select-none"
        onMouseLeave={() => setHover(null)}
      >
        <line x1={0} y1={height - 18} x2={width} y2={height - 18} stroke="#233a63" strokeWidth="1" />
        {data.map((d, i) => {
          const x = padX + i * slot + slot / 2;
          const up = d.c >= d.o;
          const color = up ? upColor : downColor;
          return (
            <g key={i} onMouseEnter={() => setHover(i)}>
              <rect x={x - slot / 2} y={0} width={slot} height={height} fill="transparent" />
              <line x1={x} y1={y(d.h)} x2={x} y2={y(d.l)} stroke={color} strokeWidth="1.4" />
              <rect
                x={x - candleW / 2}
                y={y(Math.max(d.o, d.c))}
                width={candleW}
                height={Math.max(1.5, Math.abs(y(d.o) - y(d.c)))}
                fill={color}
                rx={1.5}
              />
            </g>
          );
        })}
        {hovered && (
          <line x1={padX + hover! * slot + slot / 2} y1={0} x2={padX + hover! * slot + slot / 2} y2={height} stroke="#c9a227" strokeOpacity="0.35" strokeDasharray="3 4" />
        )}
      </svg>
      {hovered && (
        <div className="pointer-events-none absolute right-1 top-1 rounded-lg border border-gold-500/40 bg-navy-950/95 px-3 py-2 text-[0.68rem] leading-relaxed text-cream-100 shadow-xl backdrop-blur">
          <p className="font-mono">{new Date(hovered.t).toLocaleString("en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}</p>
          <p>O <span className="font-mono text-gold-300">{hovered.o.toFixed(2)}</span></p>
          <p>H <span className="font-mono text-green-400">{hovered.h.toFixed(2)}</span></p>
          <p>L <span className="font-mono text-red-400">{hovered.l.toFixed(2)}</span></p>
          <p>C <span className={`font-mono ${hovered.c >= hovered.o ? "text-green-400" : "text-red-400"}`}>{hovered.c.toFixed(2)}</span></p>
        </div>
      )}
    </div>
  );
}

export function Sparkline({ data, width = 160, height = 44, stroke = "#c9a227", fill = true }: {
  data: number[]; width?: number; height?: number; stroke?: string; fill?: boolean;
}) {
  if (!data || data.length < 2) return null;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const span = max - min || 1;
  const stepX = width / (data.length - 1);
  const pts = data.map((v, i) => [i * stepX, height - 6 - ((v - min) / span) * (height - 12)] as const);
  const path = pts.map(([x, yy], i) => `${i === 0 ? "M" : "L"}${x.toFixed(1)},${yy.toFixed(1)}`).join(" ");
  const area = `${path} L${width},${height} L0,${height} Z`;
  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="h-auto w-full" preserveAspectRatio="none">
      {fill && <path d={area} fill={stroke} opacity={0.14} stroke="none" />}
      <path d={path} fill="none" stroke={stroke} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function MiniBar({ value, max, color = "#c9a227" }: { value: number; max: number; color?: string }) {
  const pct = max > 0 ? Math.min(100, (value / max) * 100) : 0;
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-navy-700/70">
      <div className="h-full rounded-full transition-all duration-700" style={{ width: `${pct}%`, background: color }} />
    </div>
  );
}
