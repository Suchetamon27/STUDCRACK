import React from 'react';
import { Sparkles } from 'lucide-react';
import { WHEEL_PRIZES } from '../../data/seedData';

function polarToCartesian(cx, cy, r, angleDeg) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function describeSlice(cx, cy, r, startAngle, endAngle) {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArc = endAngle - startAngle <= 180 ? 0 : 1;
  return `M ${cx} ${cy} L ${start.x} ${start.y} A ${r} ${r} 0 ${largeArc} 0 ${end.x} ${end.y} Z`;
}

export function SpinWheel({ rotation = 0, isSpinning = false }) {
  const size = 300;
  const cx = size / 2;
  const cy = size / 2;
  const radius = 136;
  const count = WHEEL_PRIZES.length;
  const sliceAngle = 360 / count;

  return (
    <div className="relative flex items-center justify-center w-[280px] h-[280px] sm:w-[310px] sm:h-[310px] mx-auto select-none">
      {/* Ambient glow */}
      <div className="absolute inset-4 rounded-full bg-indigo-500/20 dark:bg-indigo-400/20 blur-2xl pointer-events-none" />

      {/* Top Pointer */}
      <div className="absolute -top-2 left-1/2 -translate-x-1/2 z-20 drop-shadow-md">
        <div className="w-0 h-0 border-l-[12px] border-l-transparent border-r-[12px] border-r-transparent border-t-[22px] border-t-slate-900 dark:border-t-amber-400" />
      </div>

      {/* Outer Ring */}
      <div className="relative w-full h-full rounded-full p-2.5 bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-800 dark:from-slate-700 dark:via-indigo-900 dark:to-slate-800 shadow-elevated">
        <div
          className="w-full h-full rounded-full overflow-hidden"
          style={{
            transform: `rotate(${rotation}deg)`,
            transition: isSpinning ? 'transform 4s cubic-bezier(0.14, 0.85, 0.16, 1)' : 'transform 0.3s ease-out',
          }}
        >
          <svg viewBox={`0 0 ${size} ${size}`} className="w-full h-full block">
            {WHEEL_PRIZES.map((prize, idx) => {
              const startAngle = idx * sliceAngle;
              const endAngle = startAngle + sliceAngle;
              const midAngle = startAngle + sliceAngle / 2;
              const labelPos = polarToCartesian(cx, cy, radius * 0.66, midAngle);
              const subPos = polarToCartesian(cx, cy, radius * 0.45, midAngle);

              return (
                <g key={prize.label}>
                  <path
                    d={describeSlice(cx, cy, radius, startAngle, endAngle)}
                    fill={prize.fill}
                    stroke="#ffffff"
                    strokeWidth="2.5"
                  />
                  <text
                    x={labelPos.x}
                    y={labelPos.y}
                    fill="#ffffff"
                    fontSize="13"
                    fontWeight="800"
                    textAnchor="middle"
                    dominantBaseline="middle"
                    transform={`rotate(${midAngle}, ${labelPos.x}, ${labelPos.y})`}
                    style={{ fontFamily: 'Outfit, Inter, sans-serif' }}
                  >
                    {prize.label}
                  </text>
                  <text
                    x={subPos.x}
                    y={subPos.y}
                    fill="rgba(255,255,255,0.82)"
                    fontSize="8.5"
                    fontWeight="600"
                    textAnchor="middle"
                    dominantBaseline="middle"
                    transform={`rotate(${midAngle}, ${subPos.x}, ${subPos.y})`}
                  >
                    {prize.badge.toUpperCase()}
                  </text>
                </g>
              );
            })}
            <circle cx={cx} cy={cy} r={radius} fill="none" stroke="rgba(255,255,255,0.28)" strokeWidth="4" />
          </svg>
        </div>

        {/* Center Hub */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-14 h-14 rounded-full bg-white dark:bg-slate-900 border-4 border-indigo-50 dark:border-slate-700 shadow-lg flex items-center justify-center z-10">
          <Sparkles className={`text-indigo-600 dark:text-amber-400 ${isSpinning ? 'animate-spin' : ''}`} size={22} />
        </div>
      </div>
    </div>
  );
}
