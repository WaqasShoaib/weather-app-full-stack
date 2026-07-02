'use client'

// An organic closed contour, rendered at concentric scales = one isobar
// "pressure system." A few of these drifting slowly reads as a synoptic chart.
const CONTOUR = 'M 0,-46 C 26,-46 50,-26 50,2 C 50,28 30,48 2,50 C -26,52 -50,30 -50,2 C -50,-26 -28,-46 0,-46 Z'
const SCALES = [0.5, 0.82, 1.14, 1.46, 1.78, 2.1]

const CENTERS = [
  { cx: 250,  cy: 210, mark: 'H', dur: '44s', delay: '0s' },
  { cx: 1060, cy: 360, mark: 'L', dur: '54s', delay: '-9s' },
  { cx: 660,  cy: 700, mark: 'H', dur: '48s', delay: '-16s' },
]

/** Ambient landing background: drifting isobar pressure-map + soft accent glow. */
export default function HomeBackground() {
  return (
    <div aria-hidden className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
      {/* soft accent glow — warm front over the cool chart */}
      <div
        className="absolute rounded-full blur-3xl opacity-[0.16] aurora-a"
        style={{ width: 620, height: 620, top: '-12%', left: '52%', background: 'radial-gradient(circle, var(--accent), transparent 68%)' }}
      />

      <svg className="absolute inset-0 w-full h-full" viewBox="0 0 1320 880" preserveAspectRatio="xMidYMid slice">
        {CENTERS.map((c, i) => (
          <g
            key={i}
            className="isobar-drift"
            style={{ transformOrigin: `${c.cx}px ${c.cy}px`, animationDuration: c.dur, animationDelay: c.delay }}
          >
            {SCALES.map((s, j) => (
              <path
                key={j}
                d={CONTOUR}
                transform={`translate(${c.cx} ${c.cy}) scale(${s})`}
                fill="none"
                stroke="var(--ink)"
                strokeWidth={1.1 / s}
                style={{ opacity: 0.06 }}
              />
            ))}
            <text
              x={c.cx}
              y={c.cy + 5}
              textAnchor="middle"
              fontFamily="var(--font-mono)"
              fontSize="14"
              fill="var(--ink)"
              style={{ opacity: 0.11 }}
            >
              {c.mark}
            </text>
          </g>
        ))}
      </svg>
    </div>
  )
}
