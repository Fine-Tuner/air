# 알림 기능 구현 TODO

## 목표

매일 사용자가 설정한 시간(오전 5시 ~ 오후 10시)에 미세먼지 정보를 푸시 알림으로 발송.

## UI (이미 구현됨)

- **위치**: `src/components/NotificationSheet.tsx`
- **진입점**: 헤더 우측 상단 `BellPlus` 아이콘 (공유 버튼 왼쪽) — AirGuidePage에 추가 필요
- **기능**:
  - 오전 5시 ~ 오후 10시 3열 그리드 버튼
  - 다중 시간 선택 가능
  - 선택 시간은 `localStorage("airguide_notification_hours")`에 저장
  - "확인" 클릭 시 저장 후 시트 닫힘
  - "알림은 다음날부터 적용돼요" 안내 문구 포함

### AirGuidePage 연결 방법

```tsx
// 1. import 추가
import { BellPlus } from "lucide-react";
import { NotificationSheet } from "../components/NotificationSheet";

// 2. state 추가
const [notifOpen, setNotifOpen] = useState(false);

// 3. 헤더 버튼 — 지도 버튼(disabled)과 공유 버튼 사이에 삽입
<button
  className="icon-btn"
  onClick={() => setNotifOpen(true)}
  style={{
    width: 34, height: 34, borderRadius: "50%",
    background: t.cardBg, border: `1px solid ${t.cardBorder}`,
    color: t.textSecondary, cursor: "pointer",
    display: "flex", alignItems: "center", justifyContent: "center",
    transition: "background 0.4s, border-color 0.4s, opacity 0.2s, transform 0.1s",
  }}
>
  <BellPlus size={16} />
</button>

// 4. 시트 렌더링 — RegionPicker 위에 추가
<NotificationSheet
  open={notifOpen}
  onClose={() => setNotifOpen(false)}
  t={t}
  isDark={isDark}
  color={color}
/>
```

## 실제 알림 발송 — 백엔드 필요

### 앱인토스 스마트 발송 API

- **베이스 URL**: `https://apps-in-toss-api.toss.im`
- **엔드포인트**: `POST /api-partner/v1/apps-in-toss/messenger/send-message`
- **인증**: `x-toss-user-key` 헤더 (사용자 식별키)
- **문서**: https://developers-apps-in-toss.toss.im/smart-message/develop.md

이 API는 **서버에서 호출**하는 방식으로, 클라이언트(브라우저/WebView)에서 직접 호출 불가.

### 필요한 작업

1. **백엔드 서버 구축** (Node.js, Next.js API Route 등)
   - 사용자별 알림 시간 설정 저장 (DB 또는 KV 스토어)
   - 매 정시마다 cron job 실행 → 해당 시간에 알림 설정한 사용자에게 스마트 발송 API 호출

2. **클라이언트 → 서버 연동**
   - 알림 시간 설정 시 localStorage 저장 외에 서버로 POST 요청
   - 토스 로그인으로 사용자 식별 (`x-toss-user-key` 획득 필요)

3. **메시지 템플릿** 콘솔에서 사전 등록 필요
   - https://developers-apps-in-toss.toss.im/smart-message/console.md

### 토스 로그인 연동

알림을 특정 사용자에게 보내려면 `x-toss-user-key`가 필요하며, 이를 위해 토스 로그인이 선행되어야 함.
- 문서: https://developers-apps-in-toss.toss.im/login/develop.md

## 구현 순서 (추후 작업 시)

1. `NotificationSheet`를 `AirGuidePage`에 연결 (위 코드 참조)
2. 토스 로그인 연동으로 `userKey` 획득
3. 백엔드 서버 구성 + cron job 설정
4. 스마트 발송 메시지 템플릿 콘솔 등록
5. 클라이언트 알림 설정 → 서버 저장 API 연동
