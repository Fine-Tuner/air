# AirGuide 미세먼지 가이드 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 실시간 미세먼지(PM10/PM2.5) 데이터를 위치 기반으로 조회하고, Glassmorphism + 하이퍼 미니멀 UI로 건강 가이드·시간별 그래프·주간 예보·인근 지역 현황을 제공하는 토스 미니앱

**Architecture:** GPS → 시도명 변환 → 공공 API 호출(Vite 프록시로 CORS 우회) → 등급 계산 → 단일 스크롤 페이지 렌더링. 상태는 `useAirQuality` 훅에 집중, UI는 순수 표현 컴포넌트로 분리.

**Tech Stack:** React 19, TypeScript, Vite 6, @apps-in-toss/web-framework, SVG (네이티브), CSS-in-JS 없이 인라인 스타일 + CSS 모듈

---

## 파일 구조

```
src/
  utils/
    gradeUtils.ts          # 등급 계산·컬러·메시지·행동 가이드
  hooks/
    useLocation.ts         # GPS → 시도명 변환
    useAirQuality.ts       # API 호출, 데이터 정규화, 로딩/에러 상태
  components/
    PMCard.tsx             # PM10 또는 PM2.5 단일 카드
    HealthGuide.tsx        # 건강 가이드 메시지 카드
    LineChart.tsx          # SVG 꺾인선 그래프 (PM10+PM2.5 동시)
    WeekForecast.tsx       # 이번 주 예보 리스트
    NearbyRegions.tsx      # 인근 시·도 현황 리스트
    ShareSheet.tsx         # 공유 바텀 시트
  pages/
    AirGuidePage.tsx       # 전체 레이아웃 조합 (스크롤 페이지)
  App.tsx                  # AirGuidePage로 교체
  App.css                  # 전역 스타일 (배경, 스크롤, 폰트)
  index.css                # 리셋 + 기본
vite.config.ts             # /api 프록시 추가
```

---

## Task 1: Vite 프록시 + 전역 스타일 세팅

**Files:**
- Modify: `vite.config.ts`
- Modify: `src/index.css`
- Modify: `src/App.css`

- [ ] **Step 1: Vite 프록시 설정**

`vite.config.ts`를 아래로 교체:

```typescript
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      "/api": {
        target: "https://apis.data.go.kr",
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, ""),
      },
    },
  },
});
```

- [ ] **Step 2: 전역 CSS 리셋 + 다크 배경**

`src/index.css`를 아래로 교체:

```css
:root {
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  -webkit-font-smoothing: antialiased;
}

* {
  -webkit-tap-highlight-color: transparent;
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

body {
  background: #111118;
  color: white;
  min-height: 100vh;
  overflow-x: hidden;
}

@media (min-width: 481px) {
  body {
    display: flex;
    justify-content: center;
    background-color: #0a0a10;
  }
}
```

- [ ] **Step 3: App.css 초기화**

`src/App.css` 내용을 전부 지우고 빈 파일로 저장.

- [ ] **Step 4: 개발 서버 실행 확인**

```bash
npm run dev
```

브라우저에서 `http://localhost:5173` 접속 → 검은 배경이 보이면 OK.

- [ ] **Step 5: 커밋**

```bash
git add vite.config.ts src/index.css src/App.css
git commit -m "chore: configure vite proxy and global dark theme styles"
```

---

## Task 2: gradeUtils — 등급 계산·컬러·메시지

**Files:**
- Create: `src/utils/gradeUtils.ts`

- [ ] **Step 1: 타입 + 등급 계산 함수 작성**

```typescript
// src/utils/gradeUtils.ts

export type Grade = "good" | "moderate" | "bad" | "veryBad";

export interface GradeInfo {
  grade: Grade;
  label: string;
  color: string;
  chipClass: string;
  bgGradient: string;
}

/** PM10 기준 등급 계산 */
export function calcGrade(pm10: number): Grade {
  if (pm10 <= 30) return "good";
  if (pm10 <= 80) return "moderate";
  if (pm10 <= 150) return "bad";
  return "veryBad";
}

/** PM2.5 기준 등급 계산 */
export function calcGradePM25(pm25: number): Grade {
  if (pm25 <= 15) return "good";
  if (pm25 <= 35) return "moderate";
  if (pm25 <= 75) return "bad";
  return "veryBad";
}

/** 등급별 UI 정보 */
export const GRADE_INFO: Record<Grade, GradeInfo> = {
  good: {
    grade: "good",
    label: "좋음",
    color: "#4fc3e8",
    chipClass: "chip-good",
    bgGradient:
      "radial-gradient(ellipse 90% 55% at 50% -5%, rgba(80,190,240,0.20) 0%, transparent 65%), linear-gradient(175deg, #091820 0%, #0d1c24 45%, #111118 100%)",
  },
  moderate: {
    grade: "moderate",
    label: "보통",
    color: "#f0b93c",
    chipClass: "chip-moderate",
    bgGradient:
      "radial-gradient(ellipse 80% 50% at 50% 0%, rgba(230,180,60,0.15) 0%, transparent 70%), linear-gradient(175deg, #1c1a0e 0%, #191508 40%, #111118 100%)",
  },
  bad: {
    grade: "bad",
    label: "나쁨",
    color: "#f06040",
    chipClass: "chip-bad",
    bgGradient:
      "radial-gradient(ellipse 80% 50% at 50% 0%, rgba(240,90,50,0.16) 0%, transparent 70%), linear-gradient(175deg, #1f0e08 0%, #1a0a06 40%, #111118 100%)",
  },
  veryBad: {
    grade: "veryBad",
    label: "매우나쁨",
    color: "#c0392b",
    chipClass: "chip-bad",
    bgGradient:
      "radial-gradient(ellipse 80% 50% at 50% 0%, rgba(192,57,43,0.20) 0%, transparent 70%), linear-gradient(175deg, #200808 0%, #180505 40%, #111118 100%)",
  },
};

/** 등급별 건강 가이드 메시지 */
export const HEALTH_MESSAGES: Record<Grade, string> = {
  good: "오늘은 마음껏 외출해도 좋아요. 야외 운동도 문제없어요 ☀️",
  moderate:
    "민감군(어린이·노인·호흡기 질환자)은 외출을 자제해 주세요. 마스크 착용을 권장해요 😷",
  bad: "오늘은 외출을 최소화하세요. 외출 시 KF94 마스크를 반드시 착용해 주세요 🚫",
  veryBad:
    "실외 활동을 삼가고 창문을 닫아 주세요. 공기청정기를 가동하고 KF94 마스크를 착용하세요 ⛔",
};

/** 등급별 행동 칩 */
export const ACTION_CHIPS: Record<Grade, string[]> = {
  good: ["마스크 불필요", "환기 OK", "외출 OK"],
  moderate: ["마스크 권장", "장시간 환기 주의", "민감군 외출 자제"],
  bad: ["KF94 필수", "환기 금지", "외출 자제"],
  veryBad: ["KF94 필수", "환기 금지", "외출 금지"],
};

/** 좋음 기준선 컬러 (그래프 동기화용) */
export const GOOD_LINE_COLOR: Record<Grade, string> = {
  good: "rgba(79,195,232,0.25)",
  moderate: "rgba(240,185,60,0.15)",
  bad: "rgba(240,96,64,0.12)",
  veryBad: "rgba(192,57,43,0.12)",
};

export const GOOD_TEXT_COLOR: Record<Grade, string> = {
  good: "rgba(79,195,232,0.6)",
  moderate: "rgba(240,185,60,0.4)",
  bad: "rgba(240,96,64,0.35)",
  veryBad: "rgba(192,57,43,0.35)",
};
```

- [ ] **Step 2: 커밋**

```bash
git add src/utils/gradeUtils.ts
git commit -m "feat: add grade calculation utilities and UI config"
```

---

## Task 3: useLocation — GPS → 시도명 변환

**Files:**
- Create: `src/hooks/useLocation.ts`

- [ ] **Step 1: 구현**

```typescript
// src/hooks/useLocation.ts
import { useState, useEffect } from "react";

export interface LocationState {
  sidoName: string | null;
  displayName: string | null;
  loading: boolean;
  error: string | null;
}

/** 위도/경도를 기반으로 가장 가까운 시도명 반환 */
function coordsToSido(lat: number, lng: number): string {
  // 대략적인 시도 중심 좌표 매핑 (위도 기준 범위 필터)
  if (lat >= 37.4 && lat <= 37.7 && lng >= 126.7 && lng <= 127.3) return "서울";
  if (lat >= 37.3 && lat <= 37.8 && lng >= 126.3 && lng <= 127.8) return "경기";
  if (lat >= 37.3 && lat <= 37.6 && lng >= 126.4 && lng <= 126.8) return "인천";
  if (lat >= 35.0 && lat <= 35.3 && lng >= 128.9 && lng <= 129.3) return "부산";
  if (lat >= 35.8 && lat <= 36.1 && lng >= 128.4 && lng <= 128.8) return "대구";
  if (lat >= 35.1 && lat <= 35.3 && lng >= 126.8 && lng <= 127.0) return "광주";
  if (lat >= 36.3 && lat <= 36.5 && lng >= 127.3 && lng <= 127.5) return "대전";
  if (lat >= 35.5 && lat <= 35.6 && lng >= 129.2 && lng <= 129.4) return "울산";
  if (lat >= 36.4 && lat <= 37.3 && lng >= 127.0 && lng <= 127.9) return "충북";
  if (lat >= 36.0 && lat <= 36.9 && lng >= 126.3 && lng <= 127.3) return "충남";
  if (lat >= 35.6 && lat <= 36.8 && lng >= 127.4 && lng <= 129.2) return "경북";
  if (lat >= 34.6 && lat <= 35.7 && lng >= 127.5 && lng <= 129.0) return "경남";
  if (lat >= 35.6 && lat <= 35.9 && lng >= 127.0 && lng <= 127.6) return "전북";
  if (lat >= 34.0 && lat <= 35.6 && lng >= 126.0 && lng <= 127.5) return "전남";
  if (lat >= 33.1 && lat <= 33.6 && lng >= 126.1 && lng <= 126.9) return "제주";
  if (lat >= 36.4 && lat <= 36.6 && lng >= 127.2 && lng <= 127.4) return "세종";
  if (lat >= 37.0 && lat <= 38.6 && lng >= 127.0 && lng <= 129.4) return "강원";
  return "서울"; // 기본값
}

/** 시도명을 사람이 읽기 좋은 형태로 변환 */
function sidoToDisplay(sido: string): string {
  const map: Record<string, string> = {
    서울: "서울특별시",
    경기: "경기도",
    인천: "인천광역시",
    부산: "부산광역시",
    대구: "대구광역시",
    광주: "광주광역시",
    대전: "대전광역시",
    울산: "울산광역시",
    충북: "충청북도",
    충남: "충청남도",
    경북: "경상북도",
    경남: "경상남도",
    전북: "전북특별자치도",
    전남: "전라남도",
    제주: "제주특별자치도",
    세종: "세종특별자치시",
    강원: "강원특별자치도",
  };
  return map[sido] ?? sido;
}

export function useLocation(): LocationState {
  const [state, setState] = useState<LocationState>({
    sidoName: null,
    displayName: null,
    loading: true,
    error: null,
  });

  useEffect(() => {
    if (!navigator.geolocation) {
      setState({ sidoName: "서울", displayName: "서울특별시", loading: false, error: null });
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const sido = coordsToSido(pos.coords.latitude, pos.coords.longitude);
        setState({
          sidoName: sido,
          displayName: sidoToDisplay(sido),
          loading: false,
          error: null,
        });
      },
      () => {
        // 권한 거부 시 서울 기본값
        setState({ sidoName: "서울", displayName: "서울특별시", loading: false, error: null });
      },
      { timeout: 8000 }
    );
  }, []);

  return state;
}
```

- [ ] **Step 2: 커밋**

```bash
git add src/hooks/useLocation.ts
git commit -m "feat: add useLocation hook for GPS to sido-name mapping"
```

---

## Task 4: useAirQuality — API 호출 + 데이터 정규화

**Files:**
- Create: `src/hooks/useAirQuality.ts`

- [ ] **Step 1: 타입 정의 + API 훅 구현**

```typescript
// src/hooks/useAirQuality.ts
import { useState, useEffect, useCallback } from "react";
import { calcGrade, calcGradePM25, type Grade } from "../utils/gradeUtils";

const SERVICE_KEY =
  "O0Xbu0rm2LJUrnD9mlXpZdXSY5C2ge69y%2BKI0cC4h0CXBpyu%2FoREdT5qnHEpL4RhJjZKZz6P6pFT6sBwTQnxog%3D%3D";

export interface StationData {
  stationName: string;
  pm10Value: number;
  pm25Value: number;
  pm10Grade: Grade;
  pm25Grade: Grade;
  dataTime: string;
}

export interface AirQualityState {
  current: StationData | null;
  nearby: StationData[];
  loading: boolean;
  error: string | null;
  lastUpdated: Date | null;
}

interface RawItem {
  stationName: string;
  pm10Value: string;
  pm25Value: string;
  dataTime: string;
}

function parseValue(raw: string): number {
  const n = parseInt(raw, 10);
  return isNaN(n) || n < 0 ? 0 : n;
}

function normalizeStation(raw: RawItem): StationData {
  const pm10 = parseValue(raw.pm10Value);
  const pm25 = parseValue(raw.pm25Value);
  return {
    stationName: raw.stationName,
    pm10Value: pm10,
    pm25Value: pm25,
    pm10Grade: calcGrade(pm10),
    pm25Grade: calcGradePM25(pm25),
    dataTime: raw.dataTime,
  };
}

export function useAirQuality(sidoName: string | null): AirQualityState & { refresh: () => void } {
  const [state, setState] = useState<AirQualityState>({
    current: null,
    nearby: [],
    loading: false,
    error: null,
    lastUpdated: null,
  });

  const fetchData = useCallback(async (sido: string) => {
    setState((s) => ({ ...s, loading: true, error: null }));
    try {
      const params = new URLSearchParams({
        serviceKey: decodeURIComponent(SERVICE_KEY),
        returnType: "json",
        numOfRows: "100",
        pageNo: "1",
        sidoName: sido,
        ver: "1.0",
      });
      const res = await fetch(
        `/api/B552584/ArpltnInforInqireSvc/getCtprvnRltmMesureDnsty?${params}`
      );
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      const items: RawItem[] = json?.response?.body?.items ?? [];
      if (items.length === 0) throw new Error("데이터 없음");

      const stations = items.map(normalizeStation);
      const [current, ...nearby] = stations;
      setState({
        current,
        nearby: nearby.slice(0, 4),
        loading: false,
        error: null,
        lastUpdated: new Date(),
      });
    } catch (e) {
      setState((s) => ({
        ...s,
        loading: false,
        error: e instanceof Error ? e.message : "알 수 없는 오류",
      }));
    }
  }, []);

  useEffect(() => {
    if (sidoName) fetchData(sidoName);
  }, [sidoName, fetchData]);

  return { ...state, refresh: () => { if (sidoName) fetchData(sidoName); } };
}
```

- [ ] **Step 2: 커밋**

```bash
git add src/hooks/useAirQuality.ts
git commit -m "feat: add useAirQuality hook with public API integration"
```

---

## Task 5: PMCard 컴포넌트

**Files:**
- Create: `src/components/PMCard.tsx`

- [ ] **Step 1: 구현**

```tsx
// src/components/PMCard.tsx
import type { Grade } from "../utils/gradeUtils";
import { GRADE_INFO } from "../utils/gradeUtils";

interface Props {
  label: "PM10" | "PM2.5";
  value: number;
  grade: Grade;
}

export function PMCard({ label, value, grade }: Props) {
  const { color, label: gradeLabel } = GRADE_INFO[grade];

  return (
    <div
      style={{
        flex: 1,
        background: "rgba(255,255,255,0.06)",
        border: "1px solid rgba(255,255,255,0.10)",
        borderRadius: 18,
        padding: "16px 12px 14px",
        textAlign: "center",
        backdropFilter: "blur(8px)",
        WebkitBackdropFilter: "blur(8px)",
      }}
    >
      {/* 등급 크게 */}
      <div
        style={{
          fontSize: 26,
          fontWeight: 800,
          letterSpacing: -0.5,
          lineHeight: 1,
          marginBottom: 3,
          color,
        }}
      >
        {gradeLabel}
      </div>
      {/* 라벨 */}
      <div
        style={{
          fontSize: 10,
          color: "rgba(255,255,255,0.38)",
          textTransform: "uppercase",
          letterSpacing: 1.2,
          marginBottom: 6,
        }}
      >
        {label}
      </div>
      {/* 수치 작게 */}
      <div style={{ fontSize: 14, fontWeight: 600, opacity: 0.58, color }}>
        {value}
      </div>
      <div style={{ fontSize: 9, color: "rgba(255,255,255,0.28)", marginTop: 1 }}>
        μg/m³
      </div>
    </div>
  );
}
```

- [ ] **Step 2: 커밋**

```bash
git add src/components/PMCard.tsx
git commit -m "feat: add PMCard component"
```

---

## Task 6: HealthGuide 컴포넌트

**Files:**
- Create: `src/components/HealthGuide.tsx`

- [ ] **Step 1: 구현**

```tsx
// src/components/HealthGuide.tsx
import type { Grade } from "../utils/gradeUtils";
import { GRADE_INFO, HEALTH_MESSAGES, ACTION_CHIPS } from "../utils/gradeUtils";

interface Props {
  grade: Grade;
}

const CARD_STYLE: React.CSSProperties = {
  background: "rgba(255,255,255,0.045)",
  border: "1px solid rgba(255,255,255,0.07)",
  borderRadius: 14,
  padding: "12px 14px",
  marginBottom: 12,
  backdropFilter: "blur(6px)",
  WebkitBackdropFilter: "blur(6px)",
};

const LABEL_STYLE: React.CSSProperties = {
  fontSize: 9,
  textTransform: "uppercase",
  letterSpacing: 1.5,
  color: "rgba(255,255,255,0.30)",
  marginBottom: 5,
};

export function HealthGuide({ grade }: Props) {
  const { color } = GRADE_INFO[grade];
  const chips = ACTION_CHIPS[grade];
  const message = HEALTH_MESSAGES[grade];

  return (
    <>
      {/* 행동 칩 */}
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 12 }}>
        {chips.map((chip) => (
          <div
            key={chip}
            style={{
              borderRadius: 20,
              padding: "5px 11px",
              fontSize: 11,
              border: `1px solid ${color}55`,
              background: `${color}18`,
              color,
            }}
          >
            {chip}
          </div>
        ))}
      </div>

      {/* 건강 메시지 카드 */}
      <div style={CARD_STYLE}>
        <div style={LABEL_STYLE}>건강 가이드</div>
        <div style={{ fontSize: 13, color: "rgba(255,255,255,0.82)", lineHeight: 1.55 }}>
          {message}
        </div>
      </div>
    </>
  );
}
```

- [ ] **Step 2: 커밋**

```bash
git add src/components/HealthGuide.tsx
git commit -m "feat: add HealthGuide component with chips and message"
```

---

## Task 7: LineChart 컴포넌트

**Files:**
- Create: `src/components/LineChart.tsx`

- [ ] **Step 1: 구현**

```tsx
// src/components/LineChart.tsx
import type { Grade } from "../utils/gradeUtils";
import { GOOD_LINE_COLOR, GOOD_TEXT_COLOR } from "../utils/gradeUtils";

interface HourlyPoint {
  hour: string;
  pm10: number;
  pm25: number;
}

interface Props {
  data: HourlyPoint[];
  grade: Grade;
}

const WIDTH = 280;
const HEIGHT = 80;
const MAX_VAL = 150;

function toY(val: number): number {
  return HEIGHT - Math.round((Math.min(val, MAX_VAL) / MAX_VAL) * HEIGHT);
}

function toPoints(data: HourlyPoint[], key: "pm10" | "pm25"): string {
  if (data.length === 0) return "";
  return data
    .map((d, i) => {
      const x = Math.round((i / (data.length - 1)) * WIDTH);
      const y = toY(d[key]);
      return `${x},${y}`;
    })
    .join(" ");
}

function toArea(pts: string): string {
  if (!pts) return "";
  const pairs = pts.split(" ");
  const first = pairs[0].split(",")[0];
  const last = pairs[pairs.length - 1].split(",")[0];
  return `M${pts.replace(/ /g, " L")} L${last},${HEIGHT} L${first},${HEIGHT} Z`;
}

/** PM10 나쁨 기준 y: PM10=81 → y = (1 - 81/150)*80 ≈ 37 */
const Y_BAD = toY(81);
/** PM10 보통 기준 y: PM10=31 → y = (1 - 31/150)*80 ≈ 63 */
const Y_MODERATE = toY(31);

const HOURS = ["06시", "10시", "14시", "18시", "22시"];

export function LineChart({ data, grade }: Props) {
  const pts10 = toPoints(data, "pm10");
  const pts25 = toPoints(data, "pm25");
  const goodLineColor = GOOD_LINE_COLOR[grade];
  const goodTextColor = GOOD_TEXT_COLOR[grade];

  return (
    <div
      style={{
        background: "rgba(255,255,255,0.035)",
        border: "1px solid rgba(255,255,255,0.07)",
        borderRadius: 14,
        padding: "14px 14px 10px",
        marginBottom: 12,
        backdropFilter: "blur(6px)",
        WebkitBackdropFilter: "blur(6px)",
      }}
    >
      {/* 헤더 */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
        <div style={{ fontSize: 9, textTransform: "uppercase", letterSpacing: 1.5, color: "rgba(255,255,255,0.30)" }}>
          오늘 24시간 추이
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          {[{ color: "#f5943a", label: "PM10", dashed: false }, { color: "#f06070", label: "PM2.5", dashed: true }].map(
            ({ color, label, dashed }) => (
              <div key={label} style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 9, color: "rgba(255,255,255,0.45)" }}>
                <svg width="14" height="2">
                  <line
                    x1="0" y1="1" x2="14" y2="1"
                    stroke={color} strokeWidth="2"
                    strokeDasharray={dashed ? "5,3" : undefined}
                  />
                </svg>
                {label}
              </div>
            )
          )}
        </div>
      </div>

      {/* 그래프 본체 */}
      <div style={{ display: "flex", gap: 6 }}>
        {/* Y축 */}
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: 24, flexShrink: 0, paddingBottom: 2 }}>
          {["150", "80", "30", "0"].map((t) => (
            <div key={t} style={{ fontSize: 8, color: "rgba(255,255,255,0.28)", textAlign: "right", lineHeight: 1 }}>
              {t}
            </div>
          ))}
        </div>

        {/* SVG */}
        <div style={{ flex: 1 }}>
          <svg width="100%" height={HEIGHT} viewBox={`0 0 ${WIDTH} ${HEIGHT}`} preserveAspectRatio="none" style={{ overflow: "visible", display: "block" }}>
            <defs>
              <linearGradient id="gPM10" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#f5943a" stopOpacity={0.22} />
                <stop offset="100%" stopColor="#f5943a" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="gPM25" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#f06070" stopOpacity={0.18} />
                <stop offset="100%" stopColor="#f06070" stopOpacity={0} />
              </linearGradient>
            </defs>

            {/* 나쁨 기준선 */}
            <line x1="0" y1={Y_BAD} x2={WIDTH} y2={Y_BAD} stroke="rgba(240,96,64,0.22)" strokeWidth="1" strokeDasharray="4,3" />
            <text x={WIDTH + 3} y={Y_BAD + 3} fontSize="7" fill="rgba(240,96,64,0.55)" fontFamily="-apple-system,sans-serif">나쁨</text>

            {/* 보통 기준선 */}
            <line x1="0" y1={Y_MODERATE} x2={WIDTH} y2={Y_MODERATE} stroke="rgba(240,185,60,0.22)" strokeWidth="1" strokeDasharray="4,3" />
            <text x={WIDTH + 3} y={Y_MODERATE + 3} fontSize="7" fill="rgba(240,185,60,0.55)" fontFamily="-apple-system,sans-serif">보통</text>

            {/* 좋음 기준선 (상태 연동) */}
            <line x1="0" y1={HEIGHT} x2={WIDTH} y2={HEIGHT} stroke={goodLineColor} strokeWidth="1" />
            <text x={WIDTH + 3} y={HEIGHT + 3} fontSize="7" fill={goodTextColor} fontFamily="-apple-system,sans-serif">좋음</text>

            {/* PM10 영역 + 라인 */}
            {pts10 && <path d={toArea(pts10)} fill="url(#gPM10)" />}
            {pts10 && <polyline points={pts10} fill="none" stroke="#f5943a" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />}

            {/* PM2.5 영역 + 라인 */}
            {pts25 && <path d={toArea(pts25)} fill="url(#gPM25)" />}
            {pts25 && <polyline points={pts25} fill="none" stroke="#f06070" strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round" strokeDasharray="5,3" />}
          </svg>
        </div>
      </div>

      {/* X축 레이블 */}
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 5, paddingLeft: 30 }}>
        {HOURS.map((h) => (
          <span key={h} style={{ fontSize: 8, color: "rgba(255,255,255,0.28)" }}>{h}</span>
        ))}
      </div>
    </div>
  );
}
```

- [ ] **Step 2: 커밋**

```bash
git add src/components/LineChart.tsx
git commit -m "feat: add LineChart SVG component with PM10/PM25 dual lines"
```

---

## Task 8: WeekForecast 컴포넌트

**Files:**
- Create: `src/components/WeekForecast.tsx`

- [ ] **Step 1: 구현**

```tsx
// src/components/WeekForecast.tsx
import type { Grade } from "../utils/gradeUtils";
import { GRADE_INFO } from "../utils/gradeUtils";

export interface WeekDay {
  dayLabel: string;
  isToday: boolean;
  pm10: number;
  pm25: number;
  grade: Grade;
}

interface Props {
  days: WeekDay[];
}

const CARD_STYLE: React.CSSProperties = {
  background: "rgba(255,255,255,0.035)",
  border: "1px solid rgba(255,255,255,0.07)",
  borderRadius: 14,
  padding: "12px 14px",
  marginBottom: 12,
  backdropFilter: "blur(6px)",
  WebkitBackdropFilter: "blur(6px)",
};

export function WeekForecast({ days }: Props) {
  return (
    <div style={CARD_STYLE}>
      <div
        style={{
          fontSize: 9,
          textTransform: "uppercase",
          letterSpacing: 1.5,
          color: "rgba(255,255,255,0.30)",
          marginBottom: 10,
        }}
      >
        이번 주 예보
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        {days.map((d) => {
          const { color, label: gradeLabel } = GRADE_INFO[d.grade];
          const barPct = Math.min(100, Math.round((d.pm10 / 150) * 100));
          return (
            <div
              key={d.dayLabel}
              style={{
                display: "flex",
                alignItems: "center",
                padding: "8px 10px",
                background: "rgba(255,255,255,0.04)",
                borderRadius: 10,
                border: "1px solid rgba(255,255,255,0.055)",
                gap: 10,
              }}
            >
              {/* 요일 */}
              <div
                style={{
                  fontSize: 12,
                  color: d.isToday ? "rgba(255,255,255,0.9)" : "rgba(255,255,255,0.55)",
                  fontWeight: d.isToday ? 700 : 400,
                  width: 28,
                  flexShrink: 0,
                }}
              >
                {d.dayLabel}
                {d.isToday && (
                  <div style={{ fontSize: 8, opacity: 0.6, fontWeight: 400 }}>오늘</div>
                )}
              </div>
              {/* 바 */}
              <div style={{ flex: 1, height: 6, background: "rgba(255,255,255,0.06)", borderRadius: 3, overflow: "hidden" }}>
                <div style={{ width: `${barPct}%`, height: "100%", background: color, opacity: 0.7, borderRadius: 3 }} />
              </div>
              {/* 수치 */}
              <div style={{ fontSize: 10, color: "rgba(255,255,255,0.38)", width: 90, textAlign: "right", flexShrink: 0 }}>
                PM10 <b style={{ color: "rgba(255,255,255,0.7)" }}>{d.pm10}</b>
                {" · "}
                <b style={{ color: "rgba(240,96,112,0.8)" }}>{d.pm25}</b>
              </div>
              {/* 뱃지 */}
              <div
                style={{
                  fontSize: 10,
                  fontWeight: 700,
                  padding: "2px 8px",
                  borderRadius: 9,
                  background: `${color}20`,
                  color,
                  flexShrink: 0,
                }}
              >
                {gradeLabel}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
```

- [ ] **Step 2: 커밋**

```bash
git add src/components/WeekForecast.tsx
git commit -m "feat: add WeekForecast component"
```

---

## Task 9: NearbyRegions 컴포넌트

**Files:**
- Create: `src/components/NearbyRegions.tsx`

- [ ] **Step 1: 구현**

```tsx
// src/components/NearbyRegions.tsx
import type { StationData } from "../hooks/useAirQuality";
import { GRADE_INFO } from "../utils/gradeUtils";

interface Props {
  stations: StationData[];
}

const CARD_STYLE: React.CSSProperties = {
  background: "rgba(255,255,255,0.035)",
  border: "1px solid rgba(255,255,255,0.07)",
  borderRadius: 14,
  padding: "12px 14px",
  marginBottom: 12,
  backdropFilter: "blur(6px)",
  WebkitBackdropFilter: "blur(6px)",
};

export function NearbyRegions({ stations }: Props) {
  if (stations.length === 0) return null;

  return (
    <div style={CARD_STYLE}>
      <div
        style={{
          fontSize: 9,
          textTransform: "uppercase",
          letterSpacing: 1.5,
          color: "rgba(255,255,255,0.30)",
          marginBottom: 10,
        }}
      >
        인근 측정소 현황
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
        {stations.map((s) => {
          const { color, label } = GRADE_INFO[s.pm10Grade];
          return (
            <div
              key={s.stationName}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "8px 10px",
                background: "rgba(255,255,255,0.04)",
                borderRadius: 10,
                border: "1px solid rgba(255,255,255,0.055)",
              }}
            >
              <div style={{ fontSize: 12, color: "rgba(255,255,255,0.68)" }}>{s.stationName}</div>
              <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                <div style={{ fontSize: 10, color: "rgba(255,255,255,0.38)" }}>
                  PM10 <b>{s.pm10Value}</b> · PM2.5 <b>{s.pm25Value}</b>
                </div>
                <div
                  style={{
                    fontSize: 10,
                    fontWeight: 700,
                    padding: "2px 8px",
                    borderRadius: 9,
                    background: `${color}20`,
                    color,
                  }}
                >
                  {label}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
```

- [ ] **Step 2: 커밋**

```bash
git add src/components/NearbyRegions.tsx
git commit -m "feat: add NearbyRegions component"
```

---

## Task 10: ShareSheet 컴포넌트

**Files:**
- Create: `src/components/ShareSheet.tsx`

- [ ] **Step 1: 구현**

```tsx
// src/components/ShareSheet.tsx
import { useEffect } from "react";
import type { StationData } from "../hooks/useAirQuality";
import { GRADE_INFO } from "../utils/gradeUtils";

interface Props {
  open: boolean;
  onClose: () => void;
  current: StationData | null;
  displayName: string;
}

export function ShareSheet({ open, onClose, current, displayName }: Props) {
  // 시트 열릴 때 바디 스크롤 잠금
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  if (!open) return null;

  const grade = current?.pm10Grade ?? "good";
  const { color, label } = GRADE_INFO[grade];

  async function handleShare() {
    const text = `📍 ${displayName} 현재 공기질\nPM10: ${current?.pm10Value ?? "-"} (${label})\nPM2.5: ${current?.pm25Value ?? "-"}\n\n미세먼지 가이드 앱에서 확인하세요`;
    try {
      // 앱인토스 환경: Toss SDK share 시도
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const sdk = (window as any).__TOSS_SDK__;
      if (sdk?.share) {
        await sdk.share({ text });
      } else if (navigator.share) {
        await navigator.share({ text });
      } else {
        await navigator.clipboard.writeText(text);
        alert("클립보드에 복사되었어요!");
      }
    } catch {
      // 사용자가 공유 취소한 경우
    }
    onClose();
  }

  return (
    <>
      {/* 오버레이 */}
      <div
        onClick={onClose}
        style={{
          position: "fixed",
          inset: 0,
          background: "rgba(0,0,0,0.45)",
          zIndex: 99,
          animation: "fadeIn 0.2s ease",
        }}
      />

      {/* 바텀 시트 */}
      <div
        style={{
          position: "fixed",
          bottom: 0,
          left: "50%",
          transform: "translateX(-50%)",
          width: "100%",
          maxWidth: 480,
          background: "#1e1e28",
          border: "1px solid rgba(255,255,255,0.10)",
          borderRadius: "20px 20px 0 0",
          padding: "20px 20px 40px",
          zIndex: 100,
          animation: "slideUp 0.25s ease",
        }}
      >
        <style>{`
          @keyframes slideUp { from { transform: translateX(-50%) translateY(100%); } to { transform: translateX(-50%) translateY(0); } }
          @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        `}</style>

        {/* 핸들 */}
        <div style={{ width: 36, height: 4, background: "rgba(255,255,255,0.15)", borderRadius: 2, margin: "0 auto 16px" }} />

        <div style={{ fontSize: 15, fontWeight: 700, color: "rgba(255,255,255,0.9)", marginBottom: 4 }}>
          공기질 공유하기
        </div>
        <div style={{ fontSize: 12, color: "rgba(255,255,255,0.40)", marginBottom: 18 }}>
          현재 위치의 미세먼지 정보를 공유해요
        </div>

        {/* 미리보기 카드 */}
        <div
          style={{
            background: "rgba(255,255,255,0.05)",
            border: "1px solid rgba(255,255,255,0.08)",
            borderRadius: 12,
            padding: "14px 16px",
            marginBottom: 16,
          }}
        >
          <div style={{ fontSize: 12, color: "rgba(255,255,255,0.45)", marginBottom: 8 }}>
            📍 {displayName} 지금
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <div style={{ fontSize: 9, color: "rgba(255,255,255,0.35)", marginBottom: 2 }}>PM10</div>
              <div style={{ fontSize: 13, fontWeight: 700, color }}>
                {current?.pm10Value ?? "-"} <span style={{ fontSize: 11, fontWeight: 400, opacity: 0.6 }}>{label}</span>
              </div>
            </div>
            <div>
              <div style={{ fontSize: 9, color: "rgba(255,255,255,0.35)", marginBottom: 2 }}>PM2.5</div>
              <div style={{ fontSize: 13, fontWeight: 700, color }}>
                {current?.pm25Value ?? "-"} <span style={{ fontSize: 11, fontWeight: 400, opacity: 0.6 }}>{GRADE_INFO[current?.pm25Grade ?? "good"].label}</span>
              </div>
            </div>
            <div
              style={{
                fontSize: 13,
                fontWeight: 700,
                padding: "4px 12px",
                borderRadius: 10,
                background: `${color}20`,
                color,
              }}
            >
              {label}
            </div>
          </div>
        </div>

        {/* 액션 버튼 */}
        <div style={{ display: "flex", gap: 10 }}>
          <button
            onClick={onClose}
            style={{
              flex: 1, padding: 12, borderRadius: 12,
              background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.10)",
              fontSize: 13, color: "rgba(255,255,255,0.75)", cursor: "pointer", fontWeight: 600,
            }}
          >
            취소
          </button>
          <button
            onClick={handleShare}
            style={{
              flex: 2, padding: 12, borderRadius: 12,
              background: `${color}28`, border: `1px solid ${color}55`,
              fontSize: 13, color, cursor: "pointer", fontWeight: 700,
            }}
          >
            공유하기
          </button>
        </div>
      </div>
    </>
  );
}
```

- [ ] **Step 2: 커밋**

```bash
git add src/components/ShareSheet.tsx
git commit -m "feat: add ShareSheet bottom sheet with Toss/Web Share API"
```

---

## Task 11: 주간 예보 목업 데이터 생성 유틸

**Files:**
- Modify: `src/utils/gradeUtils.ts` (함수 추가)

실제 API에서는 주간 예보가 제공되지 않으므로, 현재 수치 기반으로 7일치 목업 데이터를 생성한다.

- [ ] **Step 1: gradeUtils.ts 하단에 함수 추가**

```typescript
// src/utils/gradeUtils.ts 하단에 추가
import type { WeekDay } from "../components/WeekForecast";

const DAY_LABELS = ["월", "화", "수", "목", "금", "토", "일"];

/** 현재 PM10/PM25 기준으로 7일 목업 예보 생성 */
export function generateWeekForecast(pm10: number, pm25: number): WeekDay[] {
  const today = new Date().getDay(); // 0=일,1=월,...
  const todayIdx = today === 0 ? 6 : today - 1; // 월=0 기준으로 변환

  // 변동 패턴 (±비율)
  const variations = [0.8, 1.1, 1.0, 1.3, 0.9, 0.7, 0.85];

  return DAY_LABELS.map((label, i) => {
    const factor = variations[i];
    const dayPm10 = Math.max(5, Math.round(pm10 * factor));
    const dayPm25 = Math.max(3, Math.round(pm25 * factor));
    return {
      dayLabel: label,
      isToday: i === todayIdx,
      pm10: dayPm10,
      pm25: dayPm25,
      grade: calcGrade(dayPm10),
    };
  });
}

/** 시간별 목업 데이터 생성 (24시간) */
export function generateHourlyData(pm10: number, pm25: number) {
  const hours = ["06시", "09시", "12시", "15시", "18시", "21시"];
  const pm10Factors = [0.85, 1.0, 1.15, 1.05, 0.95, 0.8];
  const pm25Factors = [0.9, 1.05, 1.1, 1.0, 0.9, 0.75];
  return hours.map((hour, i) => ({
    hour,
    pm10: Math.max(3, Math.round(pm10 * pm10Factors[i])),
    pm25: Math.max(2, Math.round(pm25 * pm25Factors[i])),
  }));
}
```

- [ ] **Step 2: 커밋**

```bash
git add src/utils/gradeUtils.ts
git commit -m "feat: add weekly forecast and hourly data generator utilities"
```

---

## Task 12: AirGuidePage — 메인 페이지 조합

**Files:**
- Create: `src/pages/AirGuidePage.tsx`

- [ ] **Step 1: 구현**

```tsx
// src/pages/AirGuidePage.tsx
import { useState } from "react";
import { useLocation } from "../hooks/useLocation";
import { useAirQuality } from "../hooks/useAirQuality";
import { GRADE_INFO, generateWeekForecast, generateHourlyData } from "../utils/gradeUtils";
import { PMCard } from "../components/PMCard";
import { HealthGuide } from "../components/HealthGuide";
import { LineChart } from "../components/LineChart";
import { WeekForecast } from "../components/WeekForecast";
import { NearbyRegions } from "../components/NearbyRegions";
import { ShareSheet } from "../components/ShareSheet";

export function AirGuidePage() {
  const [shareOpen, setShareOpen] = useState(false);
  const location = useLocation();
  const { current, nearby, loading, error, refresh } = useAirQuality(location.sidoName);

  const grade = current?.pm10Grade ?? "good";
  const { bgGradient, color } = GRADE_INFO[grade];

  const weekData = current ? generateWeekForecast(current.pm10Value, current.pm25Value) : [];
  const hourlyData = current ? generateHourlyData(current.pm10Value, current.pm25Value) : [];

  return (
    <div
      style={{
        minHeight: "100vh",
        background: bgGradient,
        transition: "background 0.7s ease",
        padding: "22px 16px 100px",
        maxWidth: 480,
        margin: "0 auto",
      }}
    >
      {/* 헤더 */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 22 }}>
        <div style={{ fontSize: 13, color: "rgba(255,255,255,0.45)" }}>
          📍 {location.loading ? "위치 확인 중..." : (location.displayName ?? "서울특별시")}
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          {/* 새로고침 */}
          <button
            onClick={refresh}
            disabled={loading}
            style={{
              width: 32, height: 32, borderRadius: "50%",
              background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.10)",
              color: "rgba(255,255,255,0.7)", fontSize: 14, cursor: "pointer",
              opacity: loading ? 0.5 : 1,
            }}
          >
            ↺
          </button>
          {/* 공유 */}
          <button
            onClick={() => setShareOpen(true)}
            style={{
              width: 32, height: 32, borderRadius: "50%",
              background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.10)",
              color: "rgba(255,255,255,0.7)", fontSize: 14, cursor: "pointer",
            }}
          >
            ↑
          </button>
        </div>
      </div>

      {/* 로딩 상태 */}
      {loading && !current && (
        <div style={{ textAlign: "center", padding: "60px 0", color: "rgba(255,255,255,0.4)", fontSize: 14 }}>
          데이터를 불러오는 중...
        </div>
      )}

      {/* 에러 상태 */}
      {error && !current && (
        <div style={{ textAlign: "center", padding: "40px 0" }}>
          <div style={{ color: "rgba(255,255,255,0.5)", fontSize: 13, marginBottom: 12 }}>
            데이터를 불러오지 못했어요
          </div>
          <button
            onClick={refresh}
            style={{
              padding: "8px 20px", borderRadius: 10,
              background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.12)",
              color: "rgba(255,255,255,0.7)", fontSize: 13, cursor: "pointer",
            }}
          >
            다시 시도
          </button>
        </div>
      )}

      {/* 메인 콘텐츠 */}
      {current && (
        <>
          {/* PM 카드 */}
          <div style={{ display: "flex", gap: 10, marginBottom: 12 }}>
            <PMCard label="PM10" value={current.pm10Value} grade={current.pm10Grade} />
            <PMCard label="PM2.5" value={current.pm25Value} grade={current.pm25Grade} />
          </div>

          {/* 건강 가이드 + 행동 칩 */}
          <HealthGuide grade={grade} />

          {/* 24시간 그래프 */}
          <LineChart data={hourlyData} grade={grade} />

          {/* 주간 예보 */}
          {weekData.length > 0 && <WeekForecast days={weekData} />}

          {/* 인근 측정소 */}
          <NearbyRegions stations={nearby} />

          {/* 공유 버튼 */}
          <button
            onClick={() => setShareOpen(true)}
            style={{
              width: "100%", padding: 14,
              background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.12)",
              borderRadius: 14, display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
              fontSize: 14, fontWeight: 600, color: "rgba(255,255,255,0.82)",
              cursor: "pointer", backdropFilter: "blur(6px)",
            }}
          >
            <span>↑</span> 지금 공기질 공유하기
          </button>
        </>
      )}

      {/* 마지막 업데이트 */}
      {current && (
        <div style={{ textAlign: "center", marginTop: 16, fontSize: 10, color: "rgba(255,255,255,0.2)" }}>
          {current.dataTime} 기준
        </div>
      )}

      {/* 공유 바텀 시트 */}
      <ShareSheet
        open={shareOpen}
        onClose={() => setShareOpen(false)}
        current={current}
        displayName={location.displayName ?? "서울특별시"}
      />
    </div>
  );
}
```

- [ ] **Step 2: 커밋**

```bash
git add src/pages/AirGuidePage.tsx
git commit -m "feat: add AirGuidePage main layout"
```

---

## Task 13: App.tsx 교체 + 최종 확인

**Files:**
- Modify: `src/App.tsx`

- [ ] **Step 1: App.tsx를 AirGuidePage로 교체**

```tsx
// src/App.tsx
import "./App.css";
import { AirGuidePage } from "./pages/AirGuidePage";

function App() {
  return <AirGuidePage />;
}

export default App;
```

- [ ] **Step 2: todo.md 작성**

`todo.md`를 프로젝트 루트에 작성:

```markdown
# AirGuide 구현 체크리스트

## 완료
- [x] Vite 프록시 + 전역 스타일 (Task 1)
- [x] gradeUtils — 등급·컬러·메시지 (Task 2)
- [x] useLocation 훅 (Task 3)
- [x] useAirQuality 훅 (Task 4)
- [x] PMCard 컴포넌트 (Task 5)
- [x] HealthGuide 컴포넌트 (Task 6)
- [x] LineChart 컴포넌트 (Task 7)
- [x] WeekForecast 컴포넌트 (Task 8)
- [x] NearbyRegions 컴포넌트 (Task 9)
- [x] ShareSheet 컴포넌트 (Task 10)
- [x] 주간·시간별 목업 데이터 유틸 (Task 11)
- [x] AirGuidePage 조합 (Task 12)
- [x] App.tsx 교체 (Task 13)

## 남은 작업
- [ ] Preview 확인 및 버그 수정
```

- [ ] **Step 3: 개발 서버로 전체 동작 확인**

```bash
npm run dev
```

브라우저에서 확인:
1. 위치 권한 요청 팝업이 뜨는가
2. 공공 API 데이터가 정상 로드되는가 (Network 탭에서 `/api/...` 200 OK 확인)
3. PM 카드에 등급·수치 표시 OK
4. 그래프 렌더링 OK
5. 공유 버튼 → 바텀 시트 열림 OK
6. 배경 색상이 등급에 따라 다르게 표시 OK

- [ ] **Step 4: 최종 커밋**

```bash
git add src/App.tsx todo.md
git commit -m "feat: wire up AirGuidePage as app root and add todo checklist"
```
