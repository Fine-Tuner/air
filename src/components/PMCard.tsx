import type { Grade } from "../utils/gradeUtils";
import { GRADE_INFO } from "../utils/gradeUtils";
import { getTheme } from "../utils/themeUtils";

interface Props {
  label: "PM10" | "PM2.5";
  value: number;
  grade: Grade;
  isDark: boolean;
}

export function PMCard({ label, value, grade, isDark }: Props) {
  const { color, label: gradeLabel } = GRADE_INFO[grade];
  const t = getTheme(isDark);

  return (
    <div
      style={{
        flex: 1,
        background: t.cardBg,
        border: `1px solid ${t.cardBorder}`,
        borderRadius: 20,
        padding: "18px 14px 16px",
        textAlign: "center",
        backdropFilter: "blur(12px)",
        WebkitBackdropFilter: "blur(12px)",
        position: "relative",
        overflow: "hidden",
        transition: "background 0.4s, border-color 0.4s",
      }}
    >
      <div
        style={{
          position: "absolute",
          top: 0,
          left: "50%",
          transform: "translateX(-50%)",
          width: "70%",
          height: 1,
          background: `linear-gradient(90deg, transparent, ${color}88, transparent)`,
        }}
      />
      <div style={{ fontSize: 28, fontWeight: 800, letterSpacing: -1, lineHeight: 1, marginBottom: 4, color, transition: "color 0.5s" }}>
        {gradeLabel}
      </div>
      <div style={{ fontSize: 10, color: t.textMuted, textTransform: "uppercase", letterSpacing: 1.5, marginBottom: 8, fontWeight: 500, transition: "color 0.4s" }}>
        {label}
      </div>
      <div style={{ width: 24, height: 1, background: t.divider, margin: "0 auto 8px", transition: "background 0.4s" }} />
      <div style={{ fontSize: 15, fontWeight: 700, color, opacity: 0.55, fontVariantNumeric: "tabular-nums", transition: "color 0.5s" }}>
        {value}
      </div>
      <div style={{ fontSize: 9, color: t.textFaint, marginTop: 2, letterSpacing: 0.5, transition: "color 0.4s" }}>
        μg/m³
      </div>
    </div>
  );
}
