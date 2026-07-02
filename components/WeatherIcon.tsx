'use client'

import {
  Sun, Moon, CloudSun, CloudMoon, Cloud, CloudDrizzle,
  CloudRain, CloudLightning, CloudSnow, CloudFog,
} from 'lucide-react'
import { weatherTheme, type WeatherCategory } from '@/lib/weatherTheme'

const MAP: Record<WeatherCategory, typeof Sun> = {
  sun: Sun,
  moon: Moon,
  'cloud-sun': CloudSun,
  'cloud-moon': CloudMoon,
  cloud: Cloud,
  drizzle: CloudDrizzle,
  rain: CloudRain,
  thunder: CloudLightning,
  snow: CloudSnow,
  fog: CloudFog,
}

interface Props {
  code: string
  className?: string
  strokeWidth?: number
  style?: React.CSSProperties
}

/** Clean monochrome weather glyph mapped from an OWM icon code. */
export default function WeatherIcon({ code, className, strokeWidth = 1.5, style }: Props) {
  const { category } = weatherTheme(code)
  const Icon = MAP[category]
  return <Icon className={className} strokeWidth={strokeWidth} style={style} />
}
