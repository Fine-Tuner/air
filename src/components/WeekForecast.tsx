import type { WeekDay } from "../utils/gradeUtils";
import { GRADE_INFO, calcGrade, calcGradePM25 } from "../utils/gradeUtils";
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

      <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
        {days.map((d) => {
          const pm10Grade = calcGrade(d.pm10);
          const pm25Grade = calcGradePM25(d.pm25);
          const { color, label: gradeLabel } = GRADE_INFO[d.grade];
          const pm10Color = GRADE_INFO[pm10Grade].color;
          const pm25Color = GRADE_INFO[pm25Grade].color;
          const pm10Pct = Math.min(100, Math.round((d.pm10 / 150) * 100));
          const pm25Pct = Math.min(100, Math.round((d.pm25 / 75) * 100));

          return (
            <div
              key={d.dayLabel}
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 6,
                padding: "8px 10px",
                background: d.isToday ? (isDark ? "rgba(255,255,255,0.07)" : "rgba(0,0,0,0.05)") : "transparent",
                borderRadius: 10,
                border: `1px solid ${d.isToday ? t.cardBorder : "transparent"}`,
                transition: "background 0.3s",
              }}
            >
              {/* 헤더: 날짜 + 등급 뱃지 */}
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span
                  style={{
                    fontSize: d.isToday ? 13 : 12,
                    fontWeight: d.isToday ? 700 : 400,
                    color: d.isToday ? t.textPrimary : t.textSecondary,
                    letterSpacing: d.isToday ? -0.2 : 0,
                    transition: "color 0.4s",
                  }}
                >
                  {d.dayLabel}
                </span>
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

              {/* PM10 바 */}
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <span style={{ fontSize: 9, fontWeight: 600, width: 32, flexShrink: 0, color: t.textMuted, transition: "color 0.4s" }}>
                  PM10
                </span>
                <div style={{ flex: 1, height: 14, background: t.barTrack, borderRadius: 3, transition: "background 0.4s" }}>
                  <div
                    style={{
                      width: `${pm10Pct}%`,
                      height: "100%",
                      background: `linear-gradient(90deg, ${pm10Color}cc, ${pm10Color}55)`,
                      borderRadius: 3,
                      position: "relative",
                      minWidth: 4,
                    }}
                  >
                    <span
                      style={{
                        position: "absolute",
                        left: "100%",
                        top: "50%",
                        transform: "translateY(-50%)",
                        paddingLeft: 4,
                        fontSize: 10,
                        fontWeight: 700,
                        color: pm10Color,
                        whiteSpace: "nowrap",
                      }}
                    >
                      {d.pm10}
                    </span>
                  </div>
                </div>
              </div>

              {/* PM2.5 바 */}
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <span style={{ fontSize: 9, fontWeight: 600, width: 32, flexShrink: 0, color: t.textMuted, opacity: 0.7, transition: "color 0.4s" }}>
                  PM2.5
                </span>
                <div style={{ flex: 1, height: 14, background: t.barTrack, borderRadius: 3, transition: "background 0.4s" }}>
                  <div
                    style={{
                      width: `${pm25Pct}%`,
                      height: "100%",
                      background: `linear-gradient(90deg, ${pm25Color}99, ${pm25Color}33)`,
                      borderRadius: 3,
                      position: "relative",
                      minWidth: 4,
                    }}
                  >
                    <span
                      style={{
                        position: "absolute",
                        left: "100%",
                        top: "50%",
                        transform: "translateY(-50%)",
                        paddingLeft: 4,
                        fontSize: 10,
                        fontWeight: 700,
                        color: pm25Color,
                        whiteSpace: "nowrap",
                      }}
                    >
                      {d.pm25}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
