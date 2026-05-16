import type { Grade } from "../utils/gradeUtils";
import { GRADE_INFO, HEALTH_MESSAGES, ACTION_CHIPS } from "../utils/gradeUtils";
import { getTheme } from "../utils/themeUtils";

interface Props {
  grade: Grade;
  isDark: boolean;
}

export function HealthGuide({ grade, isDark }: Props) {
  const { color } = GRADE_INFO[grade];
  const chips = ACTION_CHIPS[grade];
  const message = HEALTH_MESSAGES[grade];
  const t = getTheme(isDark);

  return (
    <>
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 10 }}>
        {chips.map((chip) => (
          <div
            key={chip}
            style={{
              borderRadius: 20,
              padding: "5px 12px",
              fontSize: 11,
              fontWeight: 600,
              border: `1px solid ${color}44`,
              background: `${color}14`,
              color,
              letterSpacing: 0.2,
              transition: "all 0.4s",
            }}
          >
            {chip}
          </div>
        ))}
      </div>

      <div
        style={{
          background: t.cardBg2,
          border: `1px solid ${t.cardBorder2}`,
          borderRadius: 16,
          padding: "14px 16px",
          marginBottom: 10,
          backdropFilter: "blur(8px)",
          WebkitBackdropFilter: "blur(8px)",
          position: "relative",
          overflow: "hidden",
          transition: "background 0.4s, border-color 0.4s",
        }}
      >
        <div
          style={{
            position: "absolute",
            left: 0, top: "20%", bottom: "20%",
            width: 3, borderRadius: "0 3px 3px 0",
            background: `linear-gradient(180deg, ${color}00, ${color}aa, ${color}00)`,
          }}
        />
        <div style={{ fontSize: 9, textTransform: "uppercase", letterSpacing: 1.8, color: t.textMuted, marginBottom: 6, paddingLeft: 10, fontWeight: 600, transition: "color 0.4s" }}>
          건강 가이드
        </div>
        <div style={{ fontSize: 13, color: t.textPrimary, lineHeight: 1.6, paddingLeft: 10, transition: "color 0.4s" }}>
          {message}
        </div>
      </div>
    </>
  );
}
