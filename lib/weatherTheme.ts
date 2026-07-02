// Maps OpenWeatherMap conditions to a weather-map "signal" accent + icon
// category. Hues borrow from synoptic charts: radar blues for rain, violet
// for storms, cyan for snow, slate for cloud, warm vermilion for sun.

export type WeatherCategory =
  | 'sun' | 'moon' | 'cloud-sun' | 'cloud-moon' | 'cloud'
  | 'drizzle' | 'rain' | 'thunder' | 'snow' | 'fog'

export interface WeatherTheme {
  accent: string      // hex used for --accent
  accentSoft: string  // translucent wash for backgrounds
  category: WeatherCategory
  label: string       // short family name, e.g. "Rain"
}

/** OWM icon codes: 01..04, 09, 10, 11, 13, 50 with d/n suffix. */
export function weatherTheme(iconCode: string): WeatherTheme {
  const code = iconCode.slice(0, 2)
  const night = iconCode.endsWith('n')

  switch (code) {
    case '01': // clear
      return night
        ? { accent: '#5B62E0', accentSoft: 'rgba(91,98,224,0.12)', category: 'moon', label: 'Clear' }
        : { accent: '#E8632B', accentSoft: 'rgba(232,99,43,0.12)', category: 'sun', label: 'Clear' }
    case '02': // few clouds
      return { accent: night ? '#6E76E6' : '#E07B2E', accentSoft: 'rgba(224,123,46,0.12)', category: night ? 'cloud-moon' : 'cloud-sun', label: 'Partly Cloudy' }
    case '03': // scattered
    case '04': // broken / overcast
      return { accent: '#5B7186', accentSoft: 'rgba(91,113,134,0.14)', category: 'cloud', label: 'Cloudy' }
    case '09': // shower drizzle
      return { accent: '#2A86C9', accentSoft: 'rgba(42,134,201,0.14)', category: 'drizzle', label: 'Drizzle' }
    case '10': // rain
      return { accent: '#1E73B8', accentSoft: 'rgba(30,115,184,0.14)', category: 'rain', label: 'Rain' }
    case '11': // thunderstorm
      return { accent: '#6B4FD0', accentSoft: 'rgba(107,79,208,0.14)', category: 'thunder', label: 'Storm' }
    case '13': // snow
      return { accent: '#17A8C9', accentSoft: 'rgba(23,168,201,0.14)', category: 'snow', label: 'Snow' }
    case '50': // mist/fog
      return { accent: '#7E8A90', accentSoft: 'rgba(126,138,144,0.16)', category: 'fog', label: 'Fog' }
    default:
      return { accent: '#5B7186', accentSoft: 'rgba(91,113,134,0.14)', category: 'cloud', label: 'Weather' }
  }
}
