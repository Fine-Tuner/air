import React from "react";
import type { Grade } from "../utils/gradeUtils";
import { GRADE_INFO } from "../utils/gradeUtils";
import { getTheme } from "../utils/themeUtils";

interface Props {
  label: "PM10" | "PM2.5";
  value: number;
  grade: Grade;
  isDark: boolean;
}

const GLOW_GRADES = new Set(["best", "good"]);

const LABEL_DISPLAY: Record<string, string> = {
  "PM10": "PM10(미세먼지)",
  "PM2.5": "PM2.5(초미세먼지)",
};

const DANGER_CONFIG: Partial<Record<string, { speed: string; spread: string; size: string; alpha: string }>> = {
  bad:       { speed: "5s",   spread: "24px", size: "4px",  alpha: "44" },
  veryBad:   { speed: "3.8s", spread: "28px", size: "6px",  alpha: "55" },
  hazardous: { speed: "2.8s", spread: "32px", size: "8px",  alpha: "66" },
  worst:     { speed: "2.0s", spread: "36px", size: "10px", alpha: "77" },
};

export function PMCard({ label, value, grade, isDark }: Props) {
  const { color, label: gradeLabel } = GRADE_INFO[grade];
  const t = getTheme(isDark);
  const hasGlow   = GLOW_GRADES.has(grade);
  const dangerCfg = DANGER_CONFIG[grade];

  const dangerVars = dangerCfg
    ? {
        "--pm-vig-speed":  dangerCfg.speed,
        "--pm-vig-spread": dangerCfg.spread,
        "--pm-vig-size":   dangerCfg.size,
        "--pm-vig-color":  `${color}${dangerCfg.alpha}`,
      } as React.CSSProperties
    : {};

  const className = hasGlow ? "pm-card-glow" : dangerCfg ? "pm-card-danger" : undefined;

  return (
    <div
      className={className}
      style={{
        flex: 1,
        background: t.cardBg,
        border: hasGlow ? "none" : `1px solid ${t.cardBorder}`,
        borderRadius: 20,
        padding: "18px 14px 16px",
        textAlign: "center",
        backdropFilter: "blur(12px)",
        WebkitBackdropFilter: "blur(12px)",
        position: "relative",
        overflow: "hidden",
        transition: "background 0.4s, border-color 0.4s",
        ...(hasGlow ? { "--pm-glow": color } as React.CSSProperties : {}),
        ...dangerVars,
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
      <div style={{ fontSize: 10, color: t.textMuted, letterSpacing: 0.5, marginBottom: 8, fontWeight: 500, transition: "color 0.4s" }}>
        {LABEL_DISPLAY[label] ?? label}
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
