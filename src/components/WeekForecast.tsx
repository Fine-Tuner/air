import type { WeekDay } from "../utils/gradeUtils";
import { GRADE_INFO } from "../utils/gradeUtils";
import { getTheme } from "../utils/themeUtils";

interface Props {
  days: WeekDay[];
  isDark: boolean;
}

export function WeekForecast({ days, isDark }: Props) {
  const t = getTheme(isDark);

  return (
    <div
      style={{
        background: t.cardBg2,
        border: `1px solid ${t.cardBorder2}`,
        borderRadius: 16,
        padding: "14px 14px 12px",
        marginBottom: 10,
        backdropFilter: "blur(8px)",
        WebkitBackdropFilter: "blur(8px)",
        transition: "background 0.4s, border-color 0.4s",
      }}
    >
      <div style={{ fontSize: 9, textTransform: "uppercase", letterSpacing: 1.8, color: t.textMuted, marginBottom: 12, fontWeight: 600, transition: "color 0.4s" }}>
        이번 주 예보
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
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
                background: d.isToday ? (isDark ? "rgba(255,255,255,0.07)" : "rgba(0,0,0,0.05)") : "transparent",
                borderRadius: 10,
                border: `1px solid ${d.isToday ? t.cardBorder : "transparent"}`,
                gap: 10,
                transition: "background 0.3s",
              }}
            >
              <div style={{ width: 34, flexShrink: 0 }}>
                <div
                  style={{
                    fontSize: d.isToday ? 13 : 12,
                    fontWeight: d.isToday ? 700 : 400,
                    color: d.isToday ? t.textPrimary : t.textSecondary,
                    lineHeight: 1,
                    letterSpacing: d.isToday ? -0.2 : 0,
                    transition: "color 0.4s",
                  }}
                >
                  {d.dayLabel}
                </div>
              </div>

              <div style={{ flex: 1, height: 5, background: t.barTrack, borderRadius: 3, overflow: "hidden", transition: "background 0.4s" }}>
                <div
                  style={{
                    width: `${barPct}%`,
                    height: "100%",
                    background: `linear-gradient(90deg, ${color}99, ${color}55)`,
                    borderRadius: 3,
                  }}
                />
              </div>

              <div style={{ fontSize: 10, color: t.textMuted, width: 92, textAlign: "right", flexShrink: 0, fontVariantNumeric: "tabular-nums", transition: "color 0.4s" }}>
                PM10{" "}
                <span style={{ color: t.textPrimary, fontWeight: 600 }}>{d.pm10}</span>
                {" · "}
                <span style={{ color: "rgba(240,96,112,0.80)", fontWeight: 600 }}>{d.pm25}</span>
              </div>

              <div
                style={{
                  fontSize: 10, fontWeight: 700,
                  padding: "3px 8px", borderRadius: 8,
                  background: `${color}1a`, color,
                  flexShrink: 0, minWidth: 34, textAlign: "center",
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
