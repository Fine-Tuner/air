import { forwardRef } from "react";
import { MapPin } from "lucide-react";
import type { StationData } from "../hooks/useAirQuality";
import type { Grade } from "../utils/gradeUtils";
import { GRADE_INFO, ACTION_CHIPS, HEALTH_MESSAGES } from "../utils/gradeUtils";

interface Props {
  current: StationData | null;
  displayName: string;
  grade: Grade;
  temp: number | null;
  isDark: boolean;
}

function getTempInfo(temp: number): { label: string; color: string } {
  if (temp <= -5) return { label: "혹한",   color: "#90CAF9" };
  if (temp <= 3)  return { label: "추움",   color: "#64B5F6" };
  if (temp <= 12) return { label: "선선함", color: "#4FC3F7" };
  if (temp <= 20) return { label: "쾌적함", color: "#81C784" };
  if (temp <= 27) return { label: "따뜻함", color: "#FFB74D" };
  if (temp <= 33) return { label: "더움",   color: "#FF8A65" };
  return           { label: "폭염",   color: "#EF5350" };
}

// Capture-only component. No backdrop-filter/blur — html2canvas incompatible.
// Solid backgrounds derived from grade theme.
export const ShareCard = forwardRef<HTMLDivElement, Props>(
  ({ current, displayName, grade, temp, isDark }, ref) => {
    const { color, label: pm10Label, bgGradient, bgGradientLight } = GRADE_INFO[grade];
    const pm25Info = GRADE_INFO[current?.pm25Grade ?? "good"];
    const tempInfo = temp !== null ? getTempInfo(temp) : null;
    const chips = ACTION_CHIPS[grade];
    const message = HEALTH_MESSAGES[grade];

    const bg = isDark ? bgGradient : bgGradientLight;
    const cardBg = isDark ? "rgba(255,255,255,0.11)" : "rgba(255,255,255,0.88)";
    const cardBorder = isDark ? "rgba(255,255,255,0.14)" : "rgba(0,0,0,0.09)";
    const textPrimary = isDark ? "rgba(255,255,255,0.92)" : "rgba(12,12,30,0.90)";
    const textMuted = isDark ? "rgba(255,255,255,0.45)" : "rgba(12,12,30,0.45)";
    const divider = isDark ? "rgba(255,255,255,0.10)" : "rgba(0,0,0,0.08)";
    const guideBg = isDark ? "rgba(255,255,255,0.07)" : "rgba(255,255,255,0.80)";
    const guideBorder = isDark ? "rgba(255,255,255,0.10)" : "rgba(0,0,0,0.07)";

    const metricCard = (
      gradeColor: string,
      gradeLabel: string,
      subLabel: string,
      value: number | undefined,
    ) => (
      <div
        style={{
          flex: 1,
          background: cardBg,
          border: `1px solid ${cardBorder}`,
          borderRadius: 18,
          padding: "16px 10px 14px",
          textAlign: "center",
          position: "relative",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: 0,
            left: "15%",
            right: "15%",
            height: 1,
            background: `linear-gradient(90deg, transparent, ${gradeColor}80, transparent)`,
          }}
        />
        <div
          style={{
            fontSize: 22,
            fontWeight: 800,
            letterSpacing: -0.5,
            lineHeight: 1,
            marginBottom: 4,
            color: gradeColor,
          }}
        >
          {gradeLabel}
        </div>
        <div
          style={{
            fontSize: 9,
            color: textMuted,
            textTransform: "uppercase",
            letterSpacing: 1.5,
            marginBottom: 8,
            fontWeight: 500,
          }}
        >
          {subLabel}
        </div>
        <div
          style={{
            width: 24,
            height: 1,
            background: divider,
            margin: "0 auto 8px",
          }}
        />
        <div
          style={{
            fontSize: 14,
            fontWeight: 700,
            color: gradeColor,
            opacity: 0.6,
            fontVariantNumeric: "tabular-nums",
          }}
        >
          {value ?? "—"}
        </div>
        <div style={{ fontSize: 8, color: textMuted, marginTop: 2 }}>μg/m³</div>
      </div>
    );

    return (
      <div
        ref={ref}
        style={{
          width: 375,
          background: bg,
          padding: "28px 20px 24px",
          fontFamily:
            "-apple-system, BlinkMacSystemFont, 'Helvetica Neue', sans-serif",
          boxSizing: "border-box",
        }}
      >
        {/* Location */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 5,
            marginBottom: 18,
          }}
        >
          <MapPin size={13} color={textMuted} />
          <span style={{ fontSize: 12, fontWeight: 600, color: textPrimary }}>
            {displayName}
          </span>
          <span style={{ fontSize: 11, color: textMuted }}>· 지금</span>
        </div>

        {/* Metric cards */}
        <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
          {metricCard(color, pm10Label, "PM10", current?.pm10Value)}
          {metricCard(pm25Info.color, pm25Info.label, "PM2.5", current?.pm25Value)}

          {/* Temp card */}
          <div
            style={{
              flex: 1,
              background: cardBg,
              border: `1px solid ${cardBorder}`,
              borderRadius: 18,
              padding: "16px 10px 14px",
              textAlign: "center",
              position: "relative",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                position: "absolute",
                top: 0,
                left: "15%",
                right: "15%",
                height: 1,
                background: `linear-gradient(90deg, transparent, ${(tempInfo?.color ?? textMuted)}80, transparent)`,
              }}
            />
            <div
              style={{
                fontSize: 18,
                fontWeight: 800,
                letterSpacing: -0.5,
                lineHeight: 1,
                marginBottom: 4,
                color: tempInfo?.color ?? textMuted,
              }}
            >
              {tempInfo?.label ?? "—"}
            </div>
            <div
              style={{
                fontSize: 9,
                color: textMuted,
                textTransform: "uppercase",
                letterSpacing: 1.5,
                marginBottom: 8,
                fontWeight: 500,
              }}
            >
              TEMP
            </div>
            <div
              style={{
                width: 24,
                height: 1,
                background: divider,
                margin: "0 auto 8px",
              }}
            />
            <div
              style={{
                fontSize: 14,
                fontWeight: 700,
                color: tempInfo?.color ?? textMuted,
                opacity: 0.6,
                fontVariantNumeric: "tabular-nums",
              }}
            >
              {temp ?? "—"}
            </div>
            <div style={{ fontSize: 8, color: textMuted, marginTop: 2 }}>°C</div>
          </div>
        </div>

        {/* Action chips */}
        <div
          style={{
            display: "flex",
            gap: 6,
            flexWrap: "wrap",
            justifyContent: "center",
            marginBottom: 12,
          }}
        >
          {chips.map((chip) => (
            <div
              key={chip}
              style={{
                borderRadius: 20,
                padding: "5px 12px",
                fontSize: 11,
                fontWeight: 600,
                border: `1px solid ${color}44`,
                background: `${color}18`,
                color,
              }}
            >
              #{chip}
            </div>
          ))}
        </div>

        {/* Health guide */}
        <div
          style={{
            background: guideBg,
            border: `1px solid ${guideBorder}`,
            borderRadius: 14,
            padding: "12px 14px 12px 18px",
            position: "relative",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              position: "absolute",
              left: 0,
              top: "15%",
              bottom: "15%",
              width: 3,
              borderRadius: "0 3px 3px 0",
              background: `linear-gradient(180deg, ${color}00, ${color}aa, ${color}00)`,
            }}
          />
          <div
            style={{
              fontSize: 9,
              textTransform: "uppercase",
              letterSpacing: 1.8,
              color: textMuted,
              marginBottom: 5,
              fontWeight: 600,
            }}
          >
            건강 가이드
          </div>
          <div
            style={{ fontSize: 12, color: textPrimary, lineHeight: 1.6 }}
          >
            {message}
          </div>
        </div>

        {/* Watermark */}
        <div
          style={{
            textAlign: "center",
            marginTop: 14,
            fontSize: 10,
            color: textMuted,
            letterSpacing: 0.5,
          }}
        >
          AirGuide · 미세먼지 가이드
        </div>
      </div>
    );
  }
);
ShareCard.displayName = "ShareCard";
