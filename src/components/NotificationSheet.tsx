import { useState, useEffect } from "react";
import type { ThemeTokens } from "../utils/themeUtils";

const HOURS = Array.from({ length: 18 }, (_, i) => i + 5); // 5 ~ 22

function formatHour(h: number): string {
  if (h < 12) return `오전 ${h}시`;
  if (h === 12) return "오후 12시";
  return `오후 ${h - 12}시`;
}

const STORAGE_KEY = "airguide_notification_hours";

function loadSavedHours(): number[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

interface NotificationSheetProps {
  open: boolean;
  onClose: () => void;
  t: ThemeTokens;
  isDark: boolean;
  color: string;
}

export function NotificationSheet({ open, onClose, t, isDark, color }: NotificationSheetProps) {
  const [selected, setSelected] = useState<number[]>([]);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (open) {
      setSelected(loadSavedHours());
      setSaved(false);
    }
  }, [open]);

  const toggle = (h: number) => {
    setSelected((prev) =>
      prev.includes(h) ? prev.filter((x) => x !== h) : [...prev, h].sort((a, b) => a - b)
    );
    setSaved(false);
  };

  const handleConfirm = () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(selected));
    setSaved(true);
    setTimeout(onClose, 600);
  };

  if (!open) return null;

  const sheetBg = isDark ? "rgb(18,22,34)" : "rgb(245,246,250)";

  return (
    <>
      <div onClick={onClose} style={{ position: "fixed", inset: 0, zIndex: 100, background: "rgba(0,0,0,0.5)" }} />

      <div style={{
        position: "fixed", bottom: 0, left: "50%", transform: "translateX(-50%)",
        width: "100%", maxWidth: 480, zIndex: 101,
        background: sheetBg,
        borderRadius: "20px 20px 0 0",
        padding: "12px 16px 40px",
      }}>
        {/* 핸들 */}
        <div style={{ width: 36, height: 4, borderRadius: 2, background: t.divider, margin: "0 auto 16px" }} />

        {/* 제목 */}
        <div style={{ marginBottom: 6 }}>
          <div style={{ fontSize: 16, fontWeight: 700, color: t.textPrimary }}>알림 시간 설정</div>
          <div style={{ fontSize: 12, color: t.textMuted, marginTop: 4 }}>
            매일 선택한 시간에 미세먼지 정보를 알려드려요
          </div>
        </div>

        {/* 시간 버튼 그리드 */}
        <div style={{
          display: "grid", gridTemplateColumns: "repeat(3, 1fr)",
          gap: 8, margin: "16px 0",
        }}>
          {HOURS.map((h) => {
            const isOn = selected.includes(h);
            return (
              <button
                key={h}
                onClick={() => toggle(h)}
                style={{
                  padding: "10px 0",
                  borderRadius: 12,
                  border: `1.5px solid ${isOn ? color : t.cardBorder}`,
                  background: isOn ? `${color}18` : t.cardBg,
                  color: isOn ? color : t.textMuted,
                  fontSize: 13, fontWeight: isOn ? 700 : 400,
                  cursor: "pointer",
                  transition: "all 0.15s",
                }}
              >
                {formatHour(h)}
              </button>
            );
          })}
        </div>

        {/* 선택 요약 */}
        <div style={{
          fontSize: 12, color: t.textMuted,
          minHeight: 18, marginBottom: 16, textAlign: "center",
        }}>
          {selected.length === 0
            ? "시간을 선택하면 해당 시각에 알림이 와요"
            : `${selected.map(formatHour).join(", ")} 알림 설정`}
        </div>

        {/* 확인 버튼 */}
        <button
          onClick={handleConfirm}
          style={{
            width: "100%", padding: "14px",
            borderRadius: 14,
            background: saved ? `${color}33` : color,
            border: "none",
            color: "#fff", fontSize: 15, fontWeight: 700,
            cursor: "pointer",
            transition: "background 0.2s",
          }}
        >
          {saved ? "저장됨 ✓" : "확인"}
        </button>

        {/* 안내 */}
        <div style={{ fontSize: 11, color: t.textFaint, textAlign: "center", marginTop: 12, lineHeight: 1.6 }}>
          알림은 다음날부터 적용돼요
        </div>
      </div>
    </>
  );
}
