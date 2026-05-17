import { useState, useRef } from "react";
import type { Grade, HourlyPoint } from "../utils/gradeUtils";
import { calcGrade, calcGradePM25 } from "../utils/gradeUtils";
import { getTheme } from "../utils/themeUtils";

interface Props {
  data: HourlyPoint[];
  grade: Grade;
  isDark: boolean;
}

const W = 300;
const H = 180;
const MAX_PM10 = 150;
const MAX_PM25 = 75;
const CHART_START_HOUR = 6;
const CHART_END_HOUR = 24;

// 차트 전용 등급 색상 (rgb는 box-shadow 합성에 사용)
const GRADE_COLOR: Record<string, { color: string; rgb: string; label: string }> = {
  best:      { color: "#6688CC", rgb: "102,136,204", label: "최고"        },
  good:      { color: "#3B7BC8", rgb: "59,123,200",  label: "좋음"        },
  fair:      { color: "#28A0C0", rgb: "40,160,192",  label: "양호"        },
  moderate:  { color: "#4A8C2A", rgb: "74,140,42",   label: "보통"        },
  bad:       { color: "#F0921C", rgb: "240,146,28",  label: "나쁨"        },
  veryBad:   { color: "#D04020", rgb: "208,64,32",   label: "상당히 나쁨" },
  hazardous: { color: "#A02020", rgb: "160,32,32",   label: "매우 나쁨"   },
  worst:     { color: "#555555", rgb: "85,85,85",    label: "최악"        },
};

// PM10 기준선 (gradeUtils calcGrade 상한값)
const PM10_LINES = [
  { val: 100, key: "veryBad",  label: "상당나쁨" },
  { val: 75,  key: "bad",      label: "나쁨"     },
  { val: 45,  key: "moderate", label: "보통"     },
  { val: 35,  key: "fair",     label: "양호"     },
  { val: 22,  key: "good",     label: "좋음"     },
  { val: 10,  key: "best",     label: "최고"     },
] as const;

// PM2.5 기준선 (gradeUtils calcGradePM25 상한값, 밀집 구간 제외)
const PM25_LINES = [
  { val: 50, key: "veryBad",  label: "상당나쁨" },
  { val: 37, key: "bad",      label: "나쁨"     },
  { val: 15, key: "moderate", label: "보통"     },
  { val: 9,  key: "good",     label: "좋음"     },
] as const;

const Y_TICKS = {
  pm10: ["150", "100", "50", "0"],
  pm25: ["75",  "50",  "15", "0"],
} as const;

const HOUR_LABELS = ["06시", "12시", "18시", "24시"];

function toY(val: number, maxVal: number): number {
  return H - Math.round((Math.min(val, maxVal) / maxVal) * H);
}

function getCurrentTimeX(): number | null {
  const now = new Date();
  const h = now.getHours() + now.getMinutes() / 60;
  if (h < CHART_START_HOUR || h > CHART_END_HOUR) return null;
  return Math.round(((h - CHART_START_HOUR) / (CHART_END_HOUR - CHART_START_HOUR)) * W);
}

export function LineChart({ data, grade, isDark }: Props) {
  const [mode, setMode]       = useState<"pm10" | "pm25">("pm10");
  const [activeIdx, setActive] = useState<number | null>(null);
  const touchTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const t = getTheme(isDark);

  const maxVal     = mode === "pm10" ? MAX_PM10 : MAX_PM25;
  const thresholds = mode === "pm10" ? PM10_LINES : PM25_LINES;
  const lineColor  = mode === "pm10" ? "#f5943a" : "#f06070";
  const calcFn     = mode === "pm10" ? calcGrade : calcGradePM25;

  // 각 데이터 포인트에 등급·색상 주입
  const pts = data.map((d, i) => {
    const val    = mode === "pm10" ? d.pm10 : d.pm25;
    const gk     = calcFn(val);
    const { color, rgb, label } = GRADE_COLOR[gk] ?? GRADE_COLOR.worst;
    return {
      x: Math.round((i / (data.length - 1)) * W),
      y: toY(val, maxVal),
      val, gk, color, rgb, label,
      hour: d.hour,
    };
  });

  const nowX = getCurrentTimeX();

  // 툴팁 표시
  function showTip(i: number) {
    setActive(i);
    if (touchTimer.current) clearTimeout(touchTimer.current);
  }

  function hideTip() {
    setActive(null);
  }

  function handleTouch(i: number) {
    showTip(i);
    touchTimer.current = setTimeout(hideTip, 2000);
  }

  const activePt = activeIdx !== null ? pts[activeIdx] : null;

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
      {/* ── 헤더 ───────────────────────────────────── */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
        <div style={{ fontSize: 9, textTransform: "uppercase", letterSpacing: 1.8, color: t.textMuted, fontWeight: 600 }}>
          오늘 24시간 추이
        </div>

        {/* PM10 / PM2.5 슬라이딩 토글 */}
        <div style={{ position: "relative", display: "flex", background: isDark ? "rgba(255,255,255,0.07)" : "rgba(0,0,0,0.07)", borderRadius: 20, padding: 2 }}>
          {/* 슬라이딩 인디케이터 */}
          <div style={{
            position: "absolute",
            top: 2, bottom: 2, left: 2,
            width: "calc(50% - 2px)",
            borderRadius: 18,
            background: mode === "pm10" ? "#f5943a" : "#f06070",
            transform: mode === "pm25" ? "translateX(100%)" : "translateX(0)",
            transition: "transform 0.22s cubic-bezier(.4,0,.2,1), background 0.22s",
            pointerEvents: "none",
          }} />
          {(["pm10", "pm25"] as const).map((m) => (
            <button
              key={m}
              onClick={() => { setMode(m); setActive(null); }}
              style={{
                position: "relative",
                zIndex: 1,
                flex: 1,
                padding: "3px 9px",
                borderRadius: 18,
                fontSize: 9,
                fontWeight: 700,
                border: "none",
                background: "transparent",
                color: mode === m ? "#fff" : isDark ? "rgba(255,255,255,0.42)" : "rgba(0,0,0,0.42)",
                cursor: "pointer",
                transition: "color 0.22s",
                letterSpacing: 0.4,
                lineHeight: 1,
                outline: "none",
                whiteSpace: "nowrap",
              }}
            >
              {m === "pm10" ? "PM10" : "PM2.5"}
            </button>
          ))}
        </div>
      </div>

      {/* ── 본체 ───────────────────────────────────── */}
      <div style={{ display: "flex", gap: 8, alignItems: "flex-start" }}>

        {/* Y축 */}
        <div style={{
          display: "flex", flexDirection: "column", justifyContent: "space-between",
          width: 22, flexShrink: 0, height: H, paddingBottom: 2,
        }}>
          {Y_TICKS[mode].map((tick) => (
            <div key={tick} style={{ fontSize: 8, color: t.textFaint, textAlign: "right", lineHeight: 1, fontVariantNumeric: "tabular-nums" }}>
              {tick}
            </div>
          ))}
        </div>

        {/* 차트 영역 */}
        <div style={{ flex: 1, minWidth: 0, position: "relative" }}>

          {/* SVG: 배경 밴드 + 기준선 + 영역 fill + 그라데이션 선분 + 현재 시각 */}
          <svg
            width="100%"
            height={H}
            viewBox={`0 0 ${W} ${H}`}
            preserveAspectRatio="none"
            style={{ display: "block", overflow: "visible" }}
          >
            <defs>
              {/* 수직 등급 그라데이션 fill: 높이(값 수준)에 따라 등급색 적용 */}
              <linearGradient id={`vg-${mode}`} x1="0" y1="0" x2="0" y2={H} gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor={GRADE_COLOR.hazardous.color} />
                {thresholds.map(({ val, key }) => (
                  <stop
                    key={key}
                    offset={`${((toY(val, maxVal) / H) * 100).toFixed(1)}%`}
                    stopColor={GRADE_COLOR[key].color}
                  />
                ))}
                <stop offset="100%" stopColor={GRADE_COLOR.best.color} />
              </linearGradient>
              {/* fill 수직 페이드 마스크 */}
              <linearGradient id={`mf-${mode}`} x1="0" y1="0" x2="0" y2={H} gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="white" stopOpacity={1} />
                <stop offset="60%" stopColor="white" stopOpacity={0.4} />
                <stop offset="100%" stopColor="white" stopOpacity={0} />
              </linearGradient>
              <mask id={`fm-${mode}`}>
                <rect x={0} y={0} width={W} height={H} fill={`url(#mf-${mode})`} />
              </mask>

              {/* 선분별 등급-to-등급 그라데이션 */}
              {pts.map((p, i) => {
                if (i >= pts.length - 1) return null;
                const q = pts[i + 1];
                return (
                  <linearGradient
                    key={i}
                    id={`sg-${mode}-${i}`}
                    x1={p.x} y1={p.y} x2={q.x} y2={q.y}
                    gradientUnits="userSpaceOnUse"
                  >
                    <stop offset="0%" stopColor={p.color} />
                    <stop offset="100%" stopColor={q.color} />
                  </linearGradient>
                );
              })}
            </defs>

            {/* 등급 구간 배경 밴드 */}
            {thresholds.map(({ val, key }, i) => {
              const yBot = toY(val, maxVal);
              const yTop = i === 0 ? 0 : toY(thresholds[i - 1].val, maxVal);
              if (yTop >= yBot) return null;
              return (
                <rect key={key} x={0} y={yTop} width={W} height={yBot - yTop}
                  fill={`rgba(${GRADE_COLOR[key].rgb},0.042)`} />
              );
            })}
            {/* 하단 best 구간 */}
            {(() => {
              const yLast = toY(thresholds[thresholds.length - 1].val, maxVal);
              return <rect x={0} y={yLast} width={W} height={H - yLast} fill={`rgba(${GRADE_COLOR.best.rgb},0.032)`} />;
            })()}

            {/* 등급 기준선 */}
            {thresholds.map(({ val, key }) => (
              <line key={key}
                x1={0} y1={toY(val, maxVal)} x2={W} y2={toY(val, maxVal)}
                stroke={`rgba(${GRADE_COLOR[key].rgb},0.22)`}
                strokeWidth={1} strokeDasharray="4,3"
              />
            ))}

            {/* 영역 fill */}
            <path
              d={`M${pts.map(p => `${p.x},${p.y}`).join(" L")} L${pts.at(-1)!.x},${H} L${pts[0].x},${H} Z`}
              fill={`url(#vg-${mode})`}
              fillOpacity={0.28}
              mask={`url(#fm-${mode})`}
            />

            {/* 선분 (등급 그라데이션) */}
            {pts.map((p, i) => {
              if (i >= pts.length - 1) return null;
              const q = pts[i + 1];
              return (
                <line key={i}
                  x1={p.x} y1={p.y} x2={q.x} y2={q.y}
                  stroke={`url(#sg-${mode}-${i})`}
                  strokeWidth={2.5} strokeLinecap="round"
                />
              );
            })}

            {/* 현재 시각 수직선 */}
            {nowX !== null && (
              <>
                <line x1={nowX} y1={0} x2={nowX} y2={H}
                  stroke={isDark ? "rgba(255,255,255,0.28)" : "rgba(0,0,0,0.20)"}
                  strokeWidth={1} strokeDasharray="3,3" />
                <polygon
                  points={`${nowX - 4},0 ${nowX + 4},0 ${nowX},7`}
                  fill={isDark ? "rgba(255,255,255,0.42)" : "rgba(0,0,0,0.28)"}
                />
              </>
            )}
          </svg>

          {/* ── HTML 도트 오버레이 (항상 완벽한 원) ── */}
          <div style={{ position: "absolute", top: 0, left: 0, width: "100%", height: H, pointerEvents: "none" }}>
            {pts.map((p, i) => {
              const isActive = activeIdx === i;
              return (
                <div
                  key={i}
                  onMouseEnter={() => showTip(i)}
                  onMouseLeave={hideTip}
                  onTouchStart={e => { e.preventDefault(); handleTouch(i); }}
                  style={{
                    position: "absolute",
                    left: `${(p.x / W * 100).toFixed(3)}%`,
                    top: p.y,
                    width: 10,
                    height: 10,
                    borderRadius: "50%",
                    background: p.color,
                    border: "2px solid rgba(8,12,24,0.85)",
                    transform: isActive
                      ? "translate(-50%, -50%) scale(1.7)"
                      : "translate(-50%, -50%)",
                    boxShadow: isActive
                      ? `0 0 0 8px rgba(${p.rgb},0.22), 0 0 14px 4px rgba(${p.rgb},0.32)`
                      : `0 0 0 6px rgba(${p.rgb},0.12)`,
                    cursor: "pointer",
                    pointerEvents: "auto",
                    transition: "transform 0.15s cubic-bezier(.34,1.56,.64,1), box-shadow 0.15s",
                    zIndex: isActive ? 10 : 5,
                  }}
                />
              );
            })}
          </div>

          {/* ── 툴팁 ─────────────────────────────────── */}
          {activePt && (
            <div
              style={{
                position: "absolute",
                left: `${(activePt.x / W * 100).toFixed(3)}%`,
                top: activePt.y,
                transform: "translate(-50%, calc(-100% - 16px))",
                pointerEvents: "none",
                zIndex: 20,
                minWidth: 80,
              }}
            >
              <div style={{
                background: "rgba(6,10,22,0.97)",
                border: "1px solid rgba(255,255,255,0.1)",
                borderRadius: 11,
                padding: "7px 12px",
                textAlign: "center",
                boxShadow: "0 8px 32px rgba(0,0,0,0.7)",
                position: "relative",
              }}>
                <div style={{ fontSize: 9, color: "rgba(255,255,255,0.38)", marginBottom: 3 }}>
                  {activePt.hour}
                </div>
                <div style={{ fontSize: 16, fontWeight: 800, lineHeight: 1, color: activePt.color, fontVariantNumeric: "tabular-nums" }}>
                  {activePt.val}
                  <span style={{ fontSize: 9, color: "rgba(255,255,255,0.38)", fontWeight: 400, marginLeft: 2 }}>μg/m³</span>
                </div>
                <div style={{ fontSize: 10, fontWeight: 600, marginTop: 3, color: activePt.color }}>
                  {activePt.label}
                </div>
                {/* 아래 화살표 */}
                <div style={{
                  position: "absolute",
                  bottom: -5, left: "50%",
                  transform: "translateX(-50%) rotate(45deg)",
                  width: 8, height: 8,
                  background: "rgba(6,10,22,0.97)",
                  borderRight: "1px solid rgba(255,255,255,0.1)",
                  borderBottom: "1px solid rgba(255,255,255,0.1)",
                }} />
              </div>
            </div>
          )}

          {/* ── 등급 레이블 (차트 우측 오버레이) ──────── */}
          <div style={{ position: "absolute", right: 0, top: 0, height: H, width: 46, pointerEvents: "none" }}>
            {thresholds.map(({ val, key, label }) => {
              const y = toY(val, maxVal);
              return (
                <div
                  key={key}
                  style={{
                    position: "absolute",
                    top: `${(y / H * 100).toFixed(2)}%`,
                    right: 0,
                    transform: "translateY(-50%)",
                    fontSize: 8,
                    fontWeight: 500,
                    whiteSpace: "nowrap",
                    color: `rgba(${GRADE_COLOR[key].rgb},0.6)`,
                    lineHeight: 1,
                  }}
                >
                  {label}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* ── X축 ────────────────────────────────────── */}
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 6, paddingLeft: 30, paddingRight: 6 }}>
        {HOUR_LABELS.map(h => (
          <span key={h} style={{ fontSize: 8, color: t.textFaint }}>{h}</span>
        ))}
      </div>
    </div>
  );
}
