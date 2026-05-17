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
      <div
        style={{
          fontSize: 9,
          textTransform: "uppercase",
          letterSpacing: 1.8,
          color: t.textMuted,
          marginBottom: 12,
          fontWeight: 600,
          transition: "color 0.4s",
        }}
      >
        이번 주 예보
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(5, 1fr)",
          gap: 6,
        }}
      >
        {days.map((d) => {
          const color = GRADE_INFO[d.grade].color;
          const glowStrong = isDark
            ? `0 0 8px ${color}, 0 0 3px ${color}`
            : `0 0 6px ${color}80`;
          const glowNormal = isDark
            ? `0 0 6px ${color}`
            : `0 0 4px ${color}60`;

          return (
            <div
              key={d.dayLabel}
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 7,
                padding: "10px 4px",
                borderRadius: 12,
                background: d.isToday
                  ? isDark
                    ? "rgba(255,255,255,0.10)"
                    : "rgba(0,0,0,0.06)"
                  : "rgba(255,255,255,0.04)",
                border: `1px solid ${d.isToday ? t.cardBorder : "transparent"}`,
                transition: "background 0.3s",
              }}
            >
              <span
                style={{
                  fontSize: 9,
                  fontWeight: d.isToday ? 700 : 500,
                  color: d.isToday ? t.textPrimary : t.textMuted,
                  letterSpacing: 0.2,
                  transition: "color 0.4s",
                }}
              >
                {d.dayLabel}
              </span>

              <div
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: "50%",
                  background: color,
                  boxShadow: d.isToday ? glowStrong : glowNormal,
                  flexShrink: 0,
                }}
              />

              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 1,
                }}
              >
                <span
                  style={{
                    fontSize: 10,
                    fontWeight: d.isToday ? 600 : 400,
                    color: d.isToday ? t.textPrimary : t.textSecondary,
                    fontVariantNumeric: "tabular-nums",
                    transition: "color 0.4s",
                  }}
                >
                  {d.pm10}
                </span>
                <span
                  style={{
                    fontSize: 9,
                    color: d.isToday ? t.textSecondary : t.textMuted,
                    opacity: 0.7,
                    fontVariantNumeric: "tabular-nums",
                    transition: "color 0.4s",
                  }}
                >
                  {d.pm25}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
