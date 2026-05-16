# AirGuide — 미세먼지 & 건강 가이드 설계 스펙

## 제품 개요
토스 미니앱으로 제공하는 실시간 미세먼지 & 건강 행동 가이드. 위치 기반 PM10/PM2.5 수치를 청량하고 직관적인 UI로 전달.

## 기술 스택
- React 19 + TypeScript + Vite (기존 스캐폴드)
- `@apps-in-toss/web-framework` SDK
- Vite 개발 프록시 → 공공 API CORS 우회

## API
- **엔드포인트**: `https://apis.data.go.kr/B552584/ArpltnInforInqireSvc/getCtprvnRltmMesureDnsty`
- **파라미터**: `serviceKey`, `returnType=json`, `numOfRows=100`, `pageNo=1`, `sidoName={시도명}`, `ver=1.0`
- **위치 매핑**: GPS → 위도/경도 → 시도명 변환 (Geolocation API)
- **CORS**: Vite proxy `/api` → `https://apis.data.go.kr`

## 화면 구조 (단일 스크롤 페이지)

### 1. 헤더
- 현재 위치(시도·구 이름) + 새로고침 아이콘 + 공유 아이콘

### 2. PM 카드 (2열 그리드)
- PM10 / PM2.5 각각: **등급 크게(위)** → 라벨 → **수치 작게(아래)**
- 등급별 컬러: 좋음=하늘색`#4fc3e8`, 보통=황금`#f0b93c`, 나쁨=주황빨강`#f06040`

### 3. 행동 칩
- 등급에 따른 마스크/환기/외출 상태 칩 3개

### 4. 건강 가이드 카드
- 등급별 맞춤 문구

### 5. 24시간 추이 그래프 (꺾인선)
- PM10 주황 실선 + PM2.5 빨강 점선 동시 표시
- Y축 수치(0/30/80/150) + 나쁨/보통/좋음 가로 기준선
- 좋음 기준선은 현재 상태 컬러와 동기화

### 6. 이번 주 예보
- 요일별 PM10/PM2.5 수치 + 수평 바 + 등급 뱃지

### 7. 인근 시·도 현황
- 인접 시도 목록: PM10/PM2.5 + 등급 뱃지

### 8. 공유 버튼
- 하단 고정 버튼 → 바텀 시트 → Toss SDK `share()` 호출

## 배경 컬러 시스템
- **좋음**: `radial-gradient` 하늘빛 + 짙은 네이비
- **보통**: `radial-gradient` 황금빛 + 짙은 갈색
- **나쁨**: `radial-gradient` 붉은빛 + 짙은 다크

## 등급 기준 (PM10)
| 등급 | 범위 |
|------|------|
| 좋음 | 0–30 |
| 보통 | 31–80 |
| 나쁨 | 81–150 |
| 매우나쁨 | 151+ |

## 컴포넌트 파일 구조
```
src/
  components/
    PMCard.tsx
    HealthGuide.tsx
    LineChart.tsx
    WeekForecast.tsx
    NearbyRegions.tsx
    ShareSheet.tsx
  hooks/
    useAirQuality.ts   # API 호출 + 상태 관리
    useLocation.ts     # GPS → 시도명 변환
  utils/
    gradeUtils.ts      # 등급 계산, 컬러, 메시지
  pages/
    AirGuidePage.tsx   # 메인 조합 페이지
  App.tsx
```
