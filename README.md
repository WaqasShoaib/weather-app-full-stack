# Weather° — Full-Stack Weather App

**Built by Waqas Shoaib** · AI Engineer Intern — PM Accelerator Technical Assessment

**🔗 Live demo:** [weather-app-full-stack.vercel.app](https://weather-app-full-stack.vercel.app) &nbsp;·&nbsp; **Repository:** [github.com/WaqasShoaib/weather-app-full-stack](https://github.com/WaqasShoaib/weather-app-full-stack)

A full-stack weather application completing **both** Tech Assessment #1 (Frontend) and Tech Assessment #2 (Backend). Search the weather anywhere on earth — by city, ZIP, landmark, or GPS — see a live 5-day forecast on an interactive map, and save, edit, and export weather records backed by a real database.

> **Design note:** the UI uses a deliberate **"Synoptic Station"** visual system — cool chart paper, a faint graph-paper grid, drifting isobar pressure-map motifs, and a weather-reactive accent that shifts to weather-map signal colors (radar-blue rain, violet storms, cyan snow). The signature element is an animated **sun-path instrument** that plots the sun between the location's real sunrise and sunset.

---

## Features

### Tech Assessment #1 — Frontend
- **Universal location search** — city name, US ZIP code, GPS coordinates (`40.71,-74.00`), and **landmarks** ("Eiffel Tower", "Statue of Liberty") via OpenStreetMap geocoding
- **Use my location** — browser Geolocation API → reverse-geocoded local weather
- **Current conditions** — temperature, feels-like, humidity, wind speed & direction, visibility, pressure, cloud cover, plus a live local clock
- **Sun-path instrument** — animated sunrise → now → sunset arc driven by the location's real solar data, with a time-of-day sky wash
- **Clean weather icons** — monochrome glyphs mapped from OpenWeatherMap condition codes (day/night aware)
- **5-day forecast** — daily grid with average and high/low temperatures
- **Interactive map** — Leaflet + OpenStreetMap (no API key), with a loading state
- **Location videos** — YouTube Data API v3 travel videos for the searched place
- **"What to bring" tips** — context-aware suggestions (umbrella, sunscreen, heavy coat…)
- **°C / °F toggle** — instant unit switching with an interruptible temperature counter
- **Responsive** — mobile, tablet, desktop; respects `prefers-reduced-motion`
- **Error handling** — clear messages for invalid location, API failure, and GPS denial

### Tech Assessment #2 — Backend
- **Full CRUD** on `WeatherRecord` in SQLite via Prisma ORM (Create / Read / Update / Delete)
- **Smart date range** — when the saved range falls within the next ~5 days the temperature is **averaged from the forecast across that range** (min/max included); past or far-future ranges store a labeled live snapshot. The History table shows a `FORECAST AVG` / `LIVE SNAPSHOT` badge so the data is never misleading.
- **RESTful API** with proper HTTP status codes (200/201/204/400/404/500)
- **Validation** — Zod schemas enforce valid, ordered date ranges; locations are validated against the geocoder
- **Data export** — download all records as **JSON, CSV, XML, or Markdown**
- **YouTube Data API v3** integration
- **Map integration** — coordinates from every search drive the Leaflet map

### Common
- Author **Waqas Shoaib** and the **PM Accelerator** description in the footer

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 (App Router, TypeScript, React 19) |
| Styling | Tailwind CSS v4 |
| Animation | Motion (Framer Motion) v12 |
| Database | SQLite via Prisma ORM v6 |
| Weather data | OpenWeatherMap — current weather, 5-day forecast |
| Geocoding | OpenStreetMap / Nominatim (landmarks, cities) + OWM ZIP & reverse |
| Map | Leaflet + OpenStreetMap tiles |
| Videos | YouTube Data API v3 |
| Icons | lucide-react |
| Validation | Zod v4 |

---

## Setup

### 1. Clone & install
```bash
git clone https://github.com/WaqasShoaib/weather-app-full-stack.git
cd weather-app-full-stack
npm install
```

### 2. Configure environment variables
```bash
cp .env.example .env.local
```
Then edit `.env.local`:
```env
DATABASE_URL="postgresql://user:password@host.neon.tech/dbname?sslmode=require"
OPENWEATHER_API_KEY="your_key_here"
YOUTUBE_API_KEY="your_key_here"
```

**Getting the keys (all free):**
- **Database** — create a free serverless Postgres at [neon.tech](https://neon.tech), copy its connection string into `DATABASE_URL`
- **OpenWeatherMap** — sign up at [openweathermap.org/api](https://openweathermap.org/api) → *API keys* tab → copy the default key
- **YouTube Data API v3** — [Google Cloud Console](https://console.cloud.google.com) → enable *YouTube Data API v3* → *Credentials* → create an API key

> No key needed for the map or landmark geocoding — those use free OpenStreetMap services.
> The app degrades gracefully: without a YouTube key the videos panel simply doesn't appear.

### 3. Create the database tables
```bash
npx prisma db push
```
This syncs the schema to your Postgres database.

### 4. Run
```bash
npm run dev          # development → http://localhost:3000
```
```bash
npm run build && npm run start   # production
```

---

## Deploy to Vercel

The app is Vercel-ready (it uses serverless Postgres, not a local file DB).

1. Push this repo to GitHub.
2. On [vercel.com](https://vercel.com) → **Add New → Project** → import the repo.
3. Add three **Environment Variables**: `DATABASE_URL` (your Neon URL), `OPENWEATHER_API_KEY`, `YOUTUBE_API_KEY`.
4. **Deploy** → you get a live `*.vercel.app` URL.

> The build runs `prisma generate` automatically. Run `npx prisma db push` once against your Neon database so the tables exist (local and Vercel share the same database).

---

## API Reference

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/weather?location=Tokyo` | Current weather by city / ZIP / landmark / `lat,lon` |
| GET | `/api/weather?lat=40.7&lon=-74.0` | Current weather by GPS coordinates |
| GET | `/api/forecast?location=Tokyo` | 5-day forecast |
| GET | `/api/geocode?q=Paris` | Resolve / validate a location |
| GET | `/api/records` | List all stored records |
| POST | `/api/records` | Create `{ location, startDate, endDate }` |
| GET | `/api/records/:id` | Get a single record |
| PUT | `/api/records/:id` | Update a record (re-geocodes & re-fetches weather) |
| DELETE | `/api/records/:id` | Delete a record |
| GET | `/api/export?format=json` | Export all records — `json` · `csv` · `xml` · `markdown` |
| GET | `/api/youtube?location=Tokyo` | Location travel videos |

All routes return structured `{ error }` JSON with appropriate status codes on failure.

---

## Pages
- **`/`** — weather dashboard: search, current conditions, sun-path, 5-day forecast, map, videos
- **`/history`** — CRUD table for saved records, with inline edit/delete and data export

---

## Project Structure
```
weather-app/
├── app/
│   ├── page.tsx              # dashboard (client)
│   ├── history/page.tsx      # CRUD + export (server)
│   └── api/                  # weather, forecast, geocode, records, records/[id], export, youtube
├── components/               # WeatherCard, ForecastGrid, MapView, SunArc, LocationSearch, …
├── lib/
│   ├── openweather.ts        # OWM + Nominatim wrappers, resolveLocation, forecast aggregation
│   ├── weatherTheme.ts       # condition → signal accent + icon category
│   ├── sky.ts                # time-of-day palette + sun-position math
│   └── exportUtils.ts        # JSON / CSV / XML / Markdown serializers
└── prisma/
    └── schema.prisma         # WeatherRecord model
```

---

## Assessment Checklist

**Tech Assessment #1 — Frontend**
- [x] Location input — city, ZIP, GPS coordinates, **landmarks**
- [x] Current weather with icons
- [x] GPS / current-location detection
- [x] 5-day forecast
- [x] Error handling
- [x] Responsive (mobile / tablet / desktop)
- [x] JavaScript framework (Next.js)

**Tech Assessment #2 — Backend**
- [x] CRUD with SQLite database
- [x] Date-range validation + location validation
- [x] RESTful API architecture
- [x] Data export — JSON, CSV, XML, Markdown
- [x] YouTube Data API v3 integration
- [x] Map integration for the location

**Common**
- [x] Author name displayed — Waqas Shoaib
- [x] PM Accelerator description in footer
- [x] README with setup instructions
- [x] `.env.example` committed
