# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@docs/skills/apps-in-toss.md

## Project Overview

**airguide** (미세먼지가이드) is an Apps in Toss mini-app that shows real-time air quality data for Korean cities. It uses the Korean government Air Korea API (`apis.data.go.kr`) and the Open-Meteo API for temperature.

## Commands

```bash
npm run dev        # Start dev server via granite (wraps vite on port 5173)
npm run build      # Build via ait (Apps in Toss CLI)
npm run deploy     # Deploy to Apps in Toss console
npm run lint       # ESLint
npm run format     # Prettier
```

## Environment Variables

```
VITE_AIR_KOREA_KEY=<URL-encoded API key from data.go.kr>
```

The key is **already URL-encoded** — inserting it into `URLSearchParams` will double-encode it. All hooks inject it directly into the query string.

## Architecture

Single-page app. `App.tsx` renders only `AirGuidePage`. No router.

### Data flow

```
useLocation          → GPS coords → sido name (via bounding-box lookup)
useNearestStation    → coords → WGS84→TM conversion → Air Korea API → closest stations
useAirQuality(sido)  → Air Korea API → all stations in the sido
useNearbyStations    → stationName → station coords → TM → nearby station names
useTemperature       → coords → open-meteo.com
```

`AirGuidePage` owns all state: manual region/station overrides, dark mode override, and the debug grade selector. Priority for which station to show: manual selection > GPS nearest station > first station in sido.

### Key types

- `Grade` (`src/utils/gradeUtils.ts`): 8-level scale — `"best" | "good" | "fair" | "moderate" | "bad" | "veryBad" | "hazardous" | "worst"`. PM10 uses WHO thresholds; PM2.5 uses separate thresholds.
- `StationData` (`src/hooks/useAirQuality.ts`): per-station reading with pm10/pm25 values, grades, coords, and timestamp.

### Proxy (dev only)

`vite.config.ts` proxies `/api` → `https://apis.data.go.kr` to avoid CORS in dev. In production, `useNearestStation` and `useNearbyStations` use the full URL directly; `useAirQuality` always uses the full URL.

### Styling

All styles are inline (`style={{}}`). No CSS framework. `src/index.css` has only CSS custom properties and resets. Theme tokens are computed in `src/utils/themeUtils.ts` (`getTheme(isDark)`). Background gradients per grade are defined in `GRADE_INFO` in `gradeUtils.ts`.

### Debug bar

`AirGuidePage` renders a fixed debug bar at the bottom that lets you force any grade for visual testing. This is intentional — don't remove it.

### granite.config.ts

Configures the Apps in Toss build: `appName`, brand colors, and local dev host/port. Changes here affect the mini-app shell wrapping the web content.

## File Index (before creating anything new, check this list)

### Hooks — `src/hooks/`
| File | Export | 역할 |
|------|--------|------|
| `useLocation.ts` | `useLocation()` | GPS 좌표 + sido/displayName 반환 |
| `useAirQuality.ts` | `useAirQuality(sido)` | Air Korea API → allStations, loading, error, refresh |
| `useNearestStation.ts` | `useNearestStation(coords)` | WGS84→TM 변환 → 가장 가까운 측정소 목록 |
| `useNearbyStations.ts` | `useNearbyStations(stationName)` | 현재 측정소 기준 인근 측정소 이름 목록 |
| `useTemperature.ts` | `useTemperature(coords)` | open-meteo → { temp, loading } |
| `useInAppAds.tsx` | `useInAppAds()` | Apps in Toss 인앱 광고 |
| `useInAppPurchase.ts` | `useInAppPurchase()` | Apps in Toss 인앱 결제 |
| `useNearestSubway.ts` | `useNearestSubway(coords)` | GPS 좌표 → 가장 가까운 지하철역 PM2.5 데이터 (지하역사 API) |

### Components — `src/components/`
| File | Props 요약 |
|------|-----------|
| `PMCard.tsx` | `{ label, value, grade, isDark }` — PM10/PM2.5 수치 카드 |
| `TempCard.tsx` | `{ temp, loading, isDark }` — 기온 카드 |
| `AuraBg.tsx` | `{ color, isDark }` — 오로라 배경 애니메이션 |
| `HealthGuide.tsx` | `{ grade, isDark }` — 건강 가이드 + 액션 칩 |
| `LineChart.tsx` | `{ data: HourlyPoint[], grade, isDark }` — 시간대별 꺾은선 그래프 |
| `WeekForecast.tsx` | `{ days: WeekDay[], isDark }` — 4일 예보 |
| `NearbyRegions.tsx` | `{ stations: StationData[], isDark }` — 인근 측정소 |
| `ShareSheet.tsx` | `{ open, onClose, current, displayName, grade, temp, isDark }` |
| `ShareCard.tsx` | 공유용 카드 이미지 컴포넌트 |
| `RegionPicker.tsx` | `{ open, currentSido, currentStation, onSelect, onClose, t, isDark }` |
| `AirMap.tsx` | `{ open, onClose, stations, isDark }` |
| `SubwayCard.tsx` | `{ subway: NearestSubwayData, t: ThemeTokens, isDark }` — 가장 가까운 지하철역 PM2.5 한 줄 카드 |

### Utils — `src/utils/`
| File | 주요 exports |
|------|-------------|
| `gradeUtils.ts` | `Grade` type, `calcGrade(pm10)`, `calcGradePM25(pm25)`, `GRADE_INFO`, `HEALTH_MESSAGES`, `ACTION_CHIPS`, `generateWeekForecast()`, `generateHourlyData()` |
| `themeUtils.ts` | `getTheme(isDark)` → 테마 토큰 객체 |
| `timeUtils.ts` | `getRelativeTime(dataTime)` → "N분 전" 문자열 |
