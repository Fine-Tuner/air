import { Thermometer } from "lucide-react";
import { getTheme } from "../utils/themeUtils";

interface Props {
  temp: number | null;
  loading: boolean;
  isDark: boolean;
}

function getTempInfo(temp: number): { label: string; color: string } {
  if (temp <= -5)  return { label: "혹한",   color: "#90CAF9" };
  if (temp <= 3)   return { label: "추움",   color: "#64B5F6" };
  if (temp <= 12)  return { label: "선선함", color: "#4FC3F7" };
  if (temp <= 20)  return { label: "쾌적함", color: "#81C784" };
  if (temp <= 27)  return { label: "따뜻함", color: "#FFB74D" };
  if (temp <= 33)  return { label: "더움",   color: "#FF8A65" };
  return             { label: "폭염",   color: "#EF5350" };
}

export function TempCard({ temp, loading, isDark }: Props) {
  const t = getTheme(isDark);
  const { label, color } = temp !== null ? getTempInfo(temp) : { label: "—", color: t.textMuted };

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
      {/* 라벨 — PMCard의 gradeLabel과 동일한 위치/스타일 */}
      <div style={{ fontSize: 18, fontWeight: 800, letterSpacing: -0.5, lineHeight: 1, marginBottom: 4, color, transition: "color 0.5s" }}>
        {loading ? "—" : label}
      </div>
      {/* 아이콘 + TEMP */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 3, marginBottom: 8 }}>
        <Thermometer size={10} color={t.textMuted} strokeWidth={2} style={{ transition: "color 0.4s" }} />
        <span style={{ fontSize: 10, color: t.textMuted, textTransform: "uppercase", letterSpacing: 1.5, fontWeight: 500, transition: "color 0.4s" }}>
          TEMP
        </span>
      </div>
      <div style={{ width: 24, height: 1, background: t.divider, margin: "0 auto 8px", transition: "background 0.4s" }} />
      <div style={{ fontSize: 15, fontWeight: 700, color, opacity: 0.55, fontVariantNumeric: "tabular-nums", transition: "color 0.5s" }}>
        {loading || temp === null ? "—" : temp}
      </div>
      <div style={{ fontSize: 9, color: t.textFaint, marginTop: 2, letterSpacing: 0.5, transition: "color 0.4s" }}>
        °C
      </div>
    </div>
  );
}
