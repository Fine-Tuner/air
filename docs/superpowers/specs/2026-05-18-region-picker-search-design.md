# RegionPicker 검색 기능 설계

**날짜:** 2026-05-18  
**브랜치:** worktree-feat+search-in-region-picker

---

## 개요

RegionPicker BottomSheet 상단에 검색 기능을 추가한다. 기존 2단계 UI(지역 선택 → 측정소 선택)를 유지하면서 각 단계에 독립적인 검색창을 배치한다.

---

## 접근법: 단계별 검색 (A)

통합검색(전국 17개 시도 API 일괄 호출)은 요청 비용이 크고 로딩 전 검색이 불가하여 채택하지 않는다. 각 단계의 데이터는 이미 클라이언트에 존재하므로 추가 API 없이 클라이언트 필터링만으로 충분하다.

---

## 컴포넌트 설계

### 변경 파일

`src/components/RegionPicker.tsx` 단일 파일만 수정한다.

### 추가 상태

```ts
const [regionQuery, setRegionQuery] = useState("");   // Step 1 검색어
const [stationQuery, setStationQuery] = useState(""); // Step 2 검색어
```

### 필터링 로직

```ts
// Step 1: 지역 필터
const filteredRegions = REGIONS.filter(({ display }) =>
  display.includes(regionQuery.trim())
);

// Step 2: 측정소 필터
const filteredStations = stations.filter(({ stationName }) =>
  stationName.includes(stationQuery.trim())
);
```

- 대소문자 구분 없음 (한글이므로 사실상 무관)
- 공백 trim 처리
- 즉각 반응 (onChange)

### Step 전환 시 초기화

```ts
const handleSidoSelect = (sido, display) => {
  setStationQuery(""); // Step 2 진입 시 측정소 검색어 초기화
  setPendingSido(sido);
  ...
};

// Step 1 복귀 시 regionQuery는 유지 — 필터 상태를 보존하여
// 사용자가 다시 선택할 수 있게 한다
const handleBack = () => {
  setStationQuery("");
  setStep(1);
};
```

### 검색창 UI

헤더(타이틀) 바로 아래, 스크롤 영역 외부에 고정 배치한다.

```
BottomSheet
├── drag handle
├── header row (← 버튼 + 타이틀)
├── [검색창] ← 여기 (fixed, 스크롤 안됨)
└── 스크롤 영역
    └── 리스트
```

검색창 스타일:
- 배경: `isDark ? "rgba(0,0,0,0.3)" : "rgba(0,0,0,0.06)"`
- 테두리: 포커스 시 `t.accent` 색상 (기존 테마 토큰 활용)
- 아이콘: `lucide-react`의 `Search` 아이콘

### 검색어 하이라이트

일치하는 글자를 파란색(`#3b82f6`)으로 강조한다. `ThemeTokens`에 accent 토큰이 없으므로 하드코딩한다. `display.split(query)` 방식으로 구현한다.

```tsx
const HIGHLIGHT_COLOR = "#3b82f6";

function highlight(text: string, query: string) {
  if (!query) return <>{text}</>;
  const parts = text.split(query);
  return (
    <>
      {parts.map((part, i) => (
        <span key={i}>
          {part}
          {i < parts.length - 1 && (
            <span style={{ color: HIGHLIGHT_COLOR, fontWeight: 600 }}>{query}</span>
          )}
        </span>
      ))}
    </>
  );
}
```

### 빈 결과 처리

```tsx
{filteredRegions.length === 0 && (
  <div style={{ textAlign: "center", color: t.textMuted, padding: "32px 0", fontSize: 13 }}>
    검색 결과가 없어요
  </div>
)}
```

---

## 동작 명세

| 상황 | 동작 |
|------|------|
| Step 1 검색창 입력 | 17개 지역 즉시 필터링 |
| Step 1에서 지역 선택 | Step 2 진입, `stationQuery` 초기화 |
| Step 2 검색창 입력 | 로드된 측정소 즉시 필터링 |
| Step 2에서 ← 뒤로 | Step 1 복귀, `regionQuery` 유지 (필터 상태 보존) |
| 검색 결과 없음 | "검색 결과가 없어요" 표시 |
| 시트 닫기 | 모든 검색어 초기화 (`handleClose`) |

---

## 다크/라이트 테마

기존 `t: ThemeTokens`를 그대로 사용한다. 검색창에 새로운 색상 토큰을 추가하지 않는다.

- 검색창 배경: 반투명 오버레이
- 포커스 테두리: `rgba(59,130,246,0.5)` (파란 계열 하드코딩)
- placeholder: `t.textMuted`
- 하이라이트: `#3b82f6` (하드코딩)

---

## 범위 외 (이번 작업에서 하지 않는 것)

- 통합검색 (전국 측정소 사전 로드)
- 검색 히스토리/자동완성
- 초성 검색
- 다른 컴포넌트 수정
