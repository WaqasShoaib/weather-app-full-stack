'use client'

import { motion } from 'motion/react'
import WeatherIcon from './WeatherIcon'
import { staggerContainer, revealItem } from '@/lib/motion'
import type { ForecastItem } from '@/lib/openweather'

interface Props {
  days: ForecastItem[][]
  units?: 'metric' | 'imperial'
}

function dayLabel(dtTxt: string) {
  return new Date(dtTxt).toLocaleDateString('en-US', { weekday: 'short' })
}
function dateLabel(dtTxt: string) {
  return new Date(dtTxt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}
function avgTemp(items: ForecastItem[]) {
  return items.reduce((s, i) => s + i.main.temp, 0) / items.length
}
function minTemp(items: ForecastItem[]) {
  return Math.min(...items.map(i => i.main.temp_min))
}
function maxTemp(items: ForecastItem[]) {
  return Math.max(...items.map(i => i.main.temp_max))
}
function dominant(items: ForecastItem[]) {
  return items[Math.floor(items.length / 2)].weather[0]
}

export default function ForecastGrid({ days }: Props) {
  return (
    <section>
      <div className="flex items-baseline justify-between border-b border-hairline pb-3 mb-px">
        <h3 className="font-display text-lg font-semibold tracking-tight text-ink">5-Day Forecast</h3>
        <span className="label">Next 120h</span>
      </div>
      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="show"
        className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-px bg-hairline frame border-t-0"
      >
        {days.map((dayItems, i) => {
          const w = dominant(dayItems)
          return (
            <motion.div key={i} variants={revealItem} className="bg-surface p-5 flex flex-col gap-3 hover:bg-paper transition-colors">
              <div className="flex items-baseline justify-between">
                <span className="font-display font-semibold text-ink">{dayLabel(dayItems[0].dt_txt)}</span>
                <span className="font-mono-ui text-[0.65rem] text-ink-faint">{dateLabel(dayItems[0].dt_txt)}</span>
              </div>
              <WeatherIcon code={w.icon} className="w-7 h-7" style={{ color: 'var(--accent)' }} strokeWidth={1.5} />
              <p className="font-mono-ui text-[0.7rem] text-ink-muted capitalize leading-tight">{w.description}</p>
              <div className="mt-auto flex items-baseline gap-2">
                <span className="font-display text-2xl font-bold text-ink tabular-nums">{Math.round(avgTemp(dayItems))}°</span>
                <span className="font-mono-ui text-[0.7rem] text-ink-faint tabular-nums">
                  {Math.round(maxTemp(dayItems))}/{Math.round(minTemp(dayItems))}
                </span>
              </div>
            </motion.div>
          )
        })}
      </motion.div>
    </section>
  )
}
