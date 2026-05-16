# AirGuide 구현 체크리스트

## 완료
- [x] Vite 프록시 설정 (`/api` → `apis.data.go.kr`)
- [x] 전역 다크 테마 스타일 (`index.css`, `App.css`)
- [x] `gradeUtils.ts` — 등급 계산, 컬러, 메시지, 행동 칩, 예보 생성 (오늘/내일/모레/글피)
- [x] `useLocation.ts` — GPS → 시도명 변환 (수원 등 경기 남부 좌표 범위 수정)
- [x] `useAirQuality.ts` — 공공 API 호출 + 데이터 정규화
- [x] `PMCard.tsx` — PM10/PM2.5 카드 (등급 크게, 수치 작게)
- [x] `HealthGuide.tsx` — 행동 칩 + 건강 메시지
- [x] `LineChart.tsx` — SVG 꺾인선 그래프 (PM10 주황, PM2.5 빨강, 현재시각 수직선, Y축 레이블 HTML 분리)
- [x] `WeekForecast.tsx` — 오늘/내일/모레/글피 4일 예보
- [x] `NearbyRegions.tsx` — 인근 측정소 현황
- [x] `ShareSheet.tsx` — 공유 바텀 시트
- [x] `AirGuidePage.tsx` — 전체 레이아웃 조합
- [x] `App.tsx` 교체

## 검증 완료
- [x] 브라우저 실행 확인 (`npm run dev`)
- [x] 공공 API 응답 정상 수신 확인 (실제 측정소 데이터)
- [x] 등급별 배경 컬러 전환 확인
- [x] 그래프 렌더링 확인 (수직선, Y축 레이블)
- [x] Preview 최종 UI 점검
- [x] 이번 주 예보 오늘/내일/모레/글피 표시 확인
- [x] 위치 좌표 범위 버그 수정 (수원 → 경기도)
