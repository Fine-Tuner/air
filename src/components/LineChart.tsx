import type { Grade, HourlyPoint } from "../utils/gradeUtils";
import { GOOD_LINE_COLOR, GOOD_TEXT_COLOR } from "../utils/gradeUtils";
import { getTheme } from "../utils/themeUtils";

interface Props {
  data: HourlyPoint[];
  grade: Grade;
  isDark: boolean;
}

const W = 280;
const H = 120; // 높이 증가 (72 → 120)
const MAX_VAL = 150;
const CHART_START_HOUR = 6;
const CHART_END_HOUR = 21;

function toY(val: number): number {
  return H - Math.round((Math.min(val, MAX_VAL) / MAX_VAL) * H);
}

function buildPoints(data: HourlyPoint[], key: "pm10" | "pm25"): string {
  if (data.length < 2) return "";
  return data
    .map((d, i) => {
      const x = Math.round((i / (data.length - 1)) * W);
      return `${x},${toY(d[key])}`;
    })
    .join(" ");
}

function buildArea(pts: string): string {
  if (!pts) return "";
  const arr = pts.split(" ");
  const x0 = arr[0].split(",")[0];
  const xN = arr[arr.length - 1].split(",")[0];
  return `M${pts.replace(/ /g, " L")} L${xN},${H} L${x0},${H} Z`;
}

function getCurrentTimeX(): number | null {
  const now = new Date();
  const hour = now.getHours() + now.getMinutes() / 60;
  if (hour < CHART_START_HOUR || hour > CHART_END_HOUR) return null;
  return Math.round(((hour - CHART_START_HOUR) / (CHART_END_HOUR - CHART_START_HOUR)) * W);
}

const Y_BAD = toY(81);
const Y_MODERATE = toY(31);
const HOUR_LABELS = ["06시", "10시", "14시", "18시", "22시"];

const THRESHOLD_LINES = [
  { y: Y_BAD, key: "bad" as const, label: "나쁨" },
  { y: Y_MODERATE, key: "moderate" as const, label: "보통" },
  { y: H, key: "good" as const, label: "좋음" },
];

export function LineChart({ data, grade, isDark }: Props) {
  const pts10 = buildPoints(data, "pm10");
  const pts25 = buildPoints(data, "pm25");
  const goodLineColor = GOOD_LINE_COLOR[grade];
  const goodTextColor = GOOD_TEXT_COLOR[grade];
  const nowX = getCurrentTimeX();
  const t = getTheme(isDark);

  const lineStroke = (key: "bad" | "moderate" | "good") => {
    if (key === "good") return goodLineColor;
    if (key === "bad") return isDark ? "rgba(240,96,64,0.22)" : "rgba(240,96,64,0.30)";
    return isDark ? "rgba(240,185,60,0.22)" : "rgba(240,185,60,0.30)";
  };

  const labelColor = (key: "bad" | "moderate" | "good") => {
    if (key === "good") return goodTextColor;
    if (key === "bad") return isDark ? "rgba(240,96,64,0.55)" : "rgba(220,60,30,0.65)";
    return isDark ? "rgba(240,185,60,0.55)" : "rgba(200,140,0,0.65)";
  };

  return (
    <div
      style={{
        background: t.cardBg2,
        border: `1px solid ${t.cardBorder2}`,
        borderRadius: 16,
        padding: "14px 14px 10px",
        marginBottom: 10,
        backdropFilter: "blur(8px)",
        WebkitBackdropFilter: "blur(8px)",
        transition: "background 0.4s, border-color 0.4s",
      }}
    >
      {/* 헤더 */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
        <div style={{ fontSize: 9, textTransform: "uppercase", letterSpacing: 1.8, color: t.textMuted, fontWeight: 600, transition: "color 0.4s" }}>
          오늘 24시간 추이
        </div>
        <div style={{ display: "flex", gap: 12 }}>
          {([
            { color: "#f5943a", label: "PM10", dashed: false },
            { color: "#f06070", label: "PM2.5", dashed: true },
          ] as const).map(({ color, label, dashed }) => (
            <div key={label} style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 9, color: t.textMuted, fontWeight: 500, transition: "color 0.4s" }}>
              <svg width="16" height="3" style={{ flexShrink: 0 }}>
                <line x1="0" y1="1.5" x2="16" y2="1.5" stroke={color} strokeWidth="2"
                  strokeDasharray={dashed ? "4,2" : undefined} strokeLinecap="round" />
              </svg>
              {label}
            </div>
          ))}
        </div>
      </div>

      {/* 본체 */}
      <div style={{ display: "flex", gap: 8, alignItems: "stretch" }}>
        {/* Y축 */}
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: 22, flexShrink: 0, paddingBottom: 2, height: H }}>
          {["150", "80", "30", "0"].map((tick) => (
            <div key={tick} style={{ fontSize: 8, color: t.textFaint, textAlign: "right", lineHeight: 1, fontVariantNumeric: "tabular-nums", transition: "color 0.4s" }}>
              {tick}
            </div>
          ))}
        </div>

        {/* SVG */}
        <div style={{ flex: 1, minWidth: 0, position: "relative" }}>
          <svg
            width="100%"
            height={H}
            viewBox={`0 0 ${W} ${H}`}
            preserveAspectRatio="none"
            style={{ display: "block", overflow: "visible" }}
          >
            <defs>
              <linearGradient id="g10" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#f5943a" stopOpacity={0.22} />
                <stop offset="100%" stopColor="#f5943a" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="g25" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#f06070" stopOpacity={0.16} />
                <stop offset="100%" stopColor="#f06070" stopOpacity={0} />
              </linearGradient>
            </defs>

            {/* 기준선 */}
            {THRESHOLD_LINES.map(({ y, key, label }) => (
              <line key={label} x1="0" y1={y} x2={W} y2={y}
                stroke={lineStroke(key)}
                strokeWidth="1"
                strokeDasharray={key === "good" ? undefined : "4,3"}
              />
            ))}

            {/* PM10 */}
            {pts10 && <path d={buildArea(pts10)} fill="url(#g10)" />}
            {pts10 && <polyline points={pts10} fill="none" stroke="#f5943a" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />}

            {/* PM2.5 */}
            {pts25 && <path d={buildArea(pts25)} fill="url(#g25)" />}
            {pts25 && <polyline points={pts25} fill="none" stroke="#f06070" strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round" strokeDasharray="5,3" />}

            {/* 현재 시각 수직선 */}
            {nowX !== null && (
              <>
                <line x1={nowX} y1={0} x2={nowX} y2={H}
                  stroke={isDark ? "rgba(255,255,255,0.30)" : "rgba(0,0,0,0.22)"}
                  strokeWidth="1" strokeDasharray="3,3" />
                <polygon
                  points={`${nowX - 4},0 ${nowX + 4},0 ${nowX},6`}
                  fill={isDark ? "rgba(255,255,255,0.45)" : "rgba(0,0,0,0.30)"}
                />
              </>
            )}
          </svg>

          {/* Y축 기준선 레이블 (SVG 외부 HTML — 찌그러짐 없음) */}
          <div style={{ position: "absolute", right: -28, top: 0, height: H, width: 26, pointerEvents: "none" }}>
            {THRESHOLD_LINES.map(({ y, key, label }) => (
              <div
                key={label}
                style={{
                  position: "absolute",
                  top: `${(y / H) * 100}%`,
                  transform: "translateY(-50%)",
                  fontSize: 8,
                  color: labelColor(key),
                  whiteSpace: "nowrap",
                  fontWeight: 500,
                  lineHeight: 1,
                  transition: "color 0.5s",
                }}
              >
                {label}
              </div>
            ))}
          </div>
        </div>

        {/* 우측 레이블 공간 확보 */}
        <div style={{ width: 26, flexShrink: 0 }} />
      </div>

      {/* X축 */}
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 6, paddingLeft: 30, paddingRight: 26 }}>
        {HOUR_LABELS.map((h) => (
          <span key={h} style={{ fontSize: 8, color: t.textFaint, transition: "color 0.4s" }}>{h}</span>
        ))}
      </div>
    </div>
  );
}
