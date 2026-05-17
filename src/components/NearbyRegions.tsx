import type { StationData } from "../hooks/useAirQuality";
import { GRADE_INFO, calcGrade, calcGradePM25 } from "../utils/gradeUtils";
import { getTheme } from "../utils/themeUtils";

interface Props {
  stations: StationData[];
  isDark: boolean;
}

export function NearbyRegions({ stations, isDark }: Props) {
  const t = getTheme(isDark);
  if (stations.length === 0) return null;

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
        인근 측정소 현황
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
        {stations.map((s) => {
          const pm10Grade = calcGrade(s.pm10Value);
          const pm25Grade = calcGradePM25(s.pm25Value);
          const { color, label } = GRADE_INFO[s.pm10Grade];
          const pm10Color = GRADE_INFO[pm10Grade].color;
          const pm25Color = GRADE_INFO[pm25Grade].color;
          const pm10Pct = Math.min(100, Math.round((s.pm10Value / 150) * 100));
          const pm25Pct = Math.min(100, Math.round((s.pm25Value / 75) * 100));
          return (
            <div
              key={s.stationName}
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 6,
                padding: "8px 10px",
                background: isDark ? "rgba(255,255,255,0.035)" : "rgba(0,0,0,0.025)",
                borderRadius: 10,
                border: `1px solid ${t.cardBorder2}`,
                transition: "background 0.4s",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ fontSize: 12, fontWeight: 500, color: t.textSecondary, transition: "color 0.4s" }}>
                  {s.stationName}
                </span>
                <div style={{ fontSize: 10, fontWeight: 700, padding: "3px 8px", borderRadius: 8, background: `${color}1a`, color, flexShrink: 0, minWidth: 34, textAlign: "center" }}>
                  {label}
                </div>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <span style={{ fontSize: 9, fontWeight: 600, width: 32, flexShrink: 0, color: t.textMuted, transition: "color 0.4s" }}>
                  PM10
                </span>
                <div style={{ flex: 1, height: 14, background: t.barTrack, borderRadius: 3, transition: "background 0.4s" }}>
                  <div style={{ width: `${pm10Pct}%`, height: "100%", background: `linear-gradient(90deg, ${pm10Color}cc, ${pm10Color}55)`, borderRadius: 3, position: "relative", minWidth: 4 }}>
                    <span style={{ position: "absolute", left: "100%", top: "50%", transform: "translateY(-50%)", paddingLeft: 4, fontSize: 10, fontWeight: 700, color: pm10Color, whiteSpace: "nowrap" }}>
                      {s.pm10Value}
                    </span>
                  </div>
                </div>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <span style={{ fontSize: 9, fontWeight: 600, width: 32, flexShrink: 0, color: t.textMuted, opacity: 0.7, transition: "color 0.4s" }}>
                  PM2.5
                </span>
                <div style={{ flex: 1, height: 14, background: t.barTrack, borderRadius: 3, transition: "background 0.4s" }}>
                  <div style={{ width: `${pm25Pct}%`, height: "100%", background: `linear-gradient(90deg, ${pm25Color}99, ${pm25Color}33)`, borderRadius: 3, position: "relative", minWidth: 4 }}>
                    <span style={{ position: "absolute", left: "100%", top: "50%", transform: "translateY(-50%)", paddingLeft: 4, fontSize: 10, fontWeight: 700, color: pm25Color, whiteSpace: "nowrap" }}>
                      {s.pm25Value}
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
