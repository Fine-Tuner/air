import type { StationData } from "../hooks/useAirQuality";
import { GRADE_INFO } from "../utils/gradeUtils";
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
      <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
        {stations.map((s) => {
          const { color, label } = GRADE_INFO[s.pm10Grade];
          return (
            <div
              key={s.stationName}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "9px 12px",
                background: isDark ? "rgba(255,255,255,0.035)" : "rgba(0,0,0,0.025)",
                borderRadius: 10,
                border: `1px solid ${t.cardBorder2}`,
                transition: "background 0.4s",
              }}
            >
              <div style={{ fontSize: 12, color: t.textSecondary, fontWeight: 500, flex: 1, transition: "color 0.4s" }}>
                {s.stationName}
              </div>
              <div style={{ fontSize: 10, color: t.textMuted, marginRight: 10, fontVariantNumeric: "tabular-nums", transition: "color 0.4s" }}>
                PM10 <span style={{ color: t.textPrimary, fontWeight: 600 }}>{s.pm10Value}</span>
                {" · "}
                PM2.5 <span style={{ color: t.textPrimary, fontWeight: 600 }}>{s.pm25Value}</span>
              </div>
              <div style={{ fontSize: 10, fontWeight: 700, padding: "3px 9px", borderRadius: 8, background: `${color}1a`, color, flexShrink: 0, minWidth: 34, textAlign: "center" }}>
                {label}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
