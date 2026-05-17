# HealthGuide 연구 요약 + Modal 설계

## 목표

미세먼지(PM10/PM2.5)가 나쁨 이상일 때 건강 가이드 카드 아래에 논문 기반 연구 요약(2줄)과 문서 아이콘을 추가하고, 아이콘 클릭 시 화면 중앙 Modal로 상세 연구 정보를 보여준다.

## 표시 조건

`grade`가 `bad | veryBad | hazardous | worst`일 때만 렌더링한다. `HealthGuide`는 이미 단일 `grade` prop을 받으므로 조건 분기는 컴포넌트 내부에서 처리한다.

## 레이아웃 (Option A)

기존 건강 가이드 카드 **아래에** 별도 "연구 요약" 카드를 추가한다.

```
[액션 칩]
[건강 가이드 카드]      ← 기존 유지
[연구 요약 카드]        ← 신규: 요약 텍스트 + 문서 아이콘 버튼
[Modal Backdrop]        ← 아이콘 클릭 시 표시
```

## 데이터 구조

`gradeUtils.ts`에 두 Record를 추가한다. 키는 `bad | veryBad | hazardous | worst`만 포함한다.

```ts
export const RESEARCH_SUMMARY: Partial<Record<Grade, string>> = { ... }  // 카드 2줄 요약
export const RESEARCH_DETAIL: Partial<Record<Grade, ResearchDetail>> = { ... }

interface ResearchDetail {
  title: string;
  description: string;       // 단락 설명
  stats: { label: string; value: string }[];
  action: string;            // 권고 행동 문장
  source: string;            // 출처 표기
}
```

## 컴포넌트 변경

### HealthGuide.tsx

- `useState(false)` 로 `modalOpen` 관리
- `RESEARCH_SUMMARY[grade]`가 존재할 때만 연구 카드 렌더링
- Modal: `position:fixed`, `inset:0`, `backdrop-filter:blur`, 외부 클릭 닫힘
- 모든 스타일 인라인 (기존 패턴 유지)

## 연구 콘텐츠 (등급별)

| 등급 | 카드 요약 핵심 | Modal 핵심 수치 | 출처 |
|------|--------------|----------------|------|
| bad | 단기 호흡기 증상 +15~25% | 25μg/m³ 이상 위험 시작 | WHO AQG 2021 |
| veryBad | 심혈관 입원 +12~18% | 폐 기능 저하, 혈압 상승 | Lancet Planet Health 2023 |
| hazardous | 뇌졸중 +34%, 폐암 +15~20% | WHO 기준 3배 초과 | NEJM 2019, IARC Vol.109 |
| worst | 당일 심폐 사망률 +5~10% | 산소 포화도 저하 수 시간 내 | Environ Health Perspect 2022 |

## 변경 파일

1. `src/utils/gradeUtils.ts` — `RESEARCH_SUMMARY`, `RESEARCH_DETAIL` 추가
2. `src/components/HealthGuide.tsx` — 연구 카드 + Modal 렌더링 추가
