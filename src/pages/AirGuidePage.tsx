import { useState, useEffect } from "react";
import { useLocation } from "../hooks/useLocation";
import { useAirQuality } from "../hooks/useAirQuality";
import { GRADE_INFO, generateWeekForecast, generateHourlyData } from "../utils/gradeUtils";
import { getTheme } from "../utils/themeUtils";
import { PMCard } from "../components/PMCard";
import { HealthGuide } from "../components/HealthGuide";
import { LineChart } from "../components/LineChart";
import { WeekForecast } from "../components/WeekForecast";
import { NearbyRegions } from "../components/NearbyRegions";
import { ShareSheet } from "../components/ShareSheet";

/** 기기 다크모드 감지 */
function useSystemDark() {
  const mq = window.matchMedia("(prefers-color-scheme: dark)");
  const [sysDark, setSysDark] = useState(mq.matches);
  useEffect(() => {
    const handler = (e: MediaQueryListEvent) => setSysDark(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);
  return sysDark;
}

export function AirGuidePage() {
  const [shareOpen, setShareOpen] = useState(false);
  const sysDark = useSystemDark();
  // null = 기기 설정 따름, true/false = 강제 지정
  const [forceDark, setForceDark] = useState<boolean | null>(null);
  const isDark = forceDark !== null ? forceDark : sysDark;

  const location = useLocation();
  const { current, nearby, loading, error, refresh } = useAirQuality(location.sidoName);

  const grade = current?.pm10Grade ?? "good";
  const { bgGradient, bgGradientLight, color } = GRADE_INFO[grade];
  const t = getTheme(isDark);

  const weekData = current ? generateWeekForecast(current.pm10Value, current.pm25Value) : [];
  const hourlyData = current ? generateHourlyData(current.pm10Value, current.pm25Value) : [];

  const toggleTheme = () => {
    setForceDark(isDark ? false : true);
  };

  return (
    <>
      <style>{`
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(12px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .air-content > * {
          animation: fadeInUp 0.4s ease both;
        }
        .air-content > *:nth-child(1) { animation-delay: 0.05s; }
        .air-content > *:nth-child(2) { animation-delay: 0.10s; }
        .air-content > *:nth-child(3) { animation-delay: 0.15s; }
        .air-content > *:nth-child(4) { animation-delay: 0.20s; }
        .air-content > *:nth-child(5) { animation-delay: 0.25s; }
        .air-content > *:nth-child(6) { animation-delay: 0.30s; }
        .air-content > *:nth-child(7) { animation-delay: 0.35s; }
        .icon-btn:active  { opacity: 0.6; transform: scale(0.90); }
        .share-cta:active { opacity: 0.8; transform: scale(0.99); }
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>

      <div
        style={{
          minHeight: "100vh",
          background: isDark ? bgGradient : bgGradientLight,
          transition: "background 0.7s ease",
          maxWidth: 480,
          margin: "0 auto",
          width: "100%",
        }}
      >
        <div style={{ padding: "22px 16px 100px" }}>

          {/* 헤더 */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16 }}>
            {/* 위치 + 타임스탬프 */}
            <div>
              <div style={{ fontSize: 13, color: t.textSecondary, fontWeight: 500, transition: "color 0.4s" }}>
                📍 {location.loading ? "위치 확인 중..." : (location.displayName ?? "서울특별시")}
              </div>
              {current && (
                <div style={{ fontSize: 10, color: t.textFaint, marginTop: 3, letterSpacing: 0.3, transition: "color 0.4s" }}>
                  {current.dataTime} 기준 · 최신 정보
                </div>
              )}
            </div>

            {/* 버튼 그룹 */}
            <div style={{ display: "flex", gap: 8 }}>
              {/* 테마 토글 */}
              <button
                className="icon-btn"
                onClick={toggleTheme}
                title={isDark ? "라이트 모드로 전환" : "다크 모드로 전환"}
                style={{
                  width: 34, height: 34, borderRadius: "50%",
                  background: t.cardBg, border: `1px solid ${t.cardBorder}`,
                  color: t.textSecondary,
                  fontSize: 15, cursor: "pointer",
                  transition: "background 0.4s, border-color 0.4s, opacity 0.2s, transform 0.1s",
                  display: "flex", alignItems: "center", justifyContent: "center",
                }}
              >
                {isDark ? "☀️" : "🌙"}
              </button>

              {/* 새로고침 */}
              <button
                className="icon-btn"
                onClick={refresh}
                disabled={loading}
                style={{
                  width: 34, height: 34, borderRadius: "50%",
                  background: t.cardBg, border: `1px solid ${t.cardBorder}`,
                  color: t.textSecondary,
                  fontSize: 15, cursor: loading ? "default" : "pointer",
                  opacity: loading ? 0.4 : 1,
                  transition: "background 0.4s, border-color 0.4s, opacity 0.2s, transform 0.1s",
                  display: "flex", alignItems: "center", justifyContent: "center",
                }}
              >
                ↺
              </button>

              {/* 공유 */}
              <button
                className="icon-btn"
                onClick={() => setShareOpen(true)}
                style={{
                  width: 34, height: 34, borderRadius: "50%",
                  background: t.cardBg, border: `1px solid ${t.cardBorder}`,
                  color: t.textSecondary,
                  fontSize: 14, cursor: "pointer",
                  transition: "background 0.4s, border-color 0.4s, opacity 0.2s, transform 0.1s",
                  display: "flex", alignItems: "center", justifyContent: "center",
                }}
              >
                ↑
              </button>
            </div>
          </div>

          {/* 로딩 */}
          {loading && !current && (
            <div style={{ textAlign: "center", padding: "80px 0", color: t.textMuted, fontSize: 13, transition: "color 0.4s" }}>
              <div style={{
                width: 28, height: 28,
                border: `2px solid ${color}33`, borderTop: `2px solid ${color}`,
                borderRadius: "50%", margin: "0 auto 16px",
                animation: "spin 0.8s linear infinite",
              }} />
              데이터를 불러오는 중...
            </div>
          )}

          {/* 에러 */}
          {error && !current && (
            <div style={{ textAlign: "center", padding: "60px 0" }}>
              <div style={{ fontSize: 32, marginBottom: 12, opacity: 0.4 }}>⚠</div>
              <div style={{ color: t.textMuted, fontSize: 13, marginBottom: 20, lineHeight: 1.5, transition: "color 0.4s" }}>
                데이터를 불러오지 못했어요<br />
                <span style={{ fontSize: 11, opacity: 0.6 }}>{error}</span>
              </div>
              <button
                onClick={refresh}
                style={{
                  padding: "10px 24px", borderRadius: 12,
                  background: t.cardBg, border: `1px solid ${t.cardBorder}`,
                  color: t.textSecondary, fontSize: 13, fontWeight: 600, cursor: "pointer",
                  transition: "background 0.4s",
                }}
              >
                다시 시도
              </button>
            </div>
          )}

          {/* 메인 콘텐츠 */}
          {current && (
            <div className="air-content">
              <div style={{ display: "flex", gap: 10, marginBottom: 10 }}>
                <PMCard label="PM10" value={current.pm10Value} grade={current.pm10Grade} isDark={isDark} />
                <PMCard label="PM2.5" value={current.pm25Value} grade={current.pm25Grade} isDark={isDark} />
              </div>

              <HealthGuide grade={grade} isDark={isDark} />
              <LineChart data={hourlyData} grade={grade} isDark={isDark} />
              <WeekForecast days={weekData} isDark={isDark} />
              <NearbyRegions stations={nearby} isDark={isDark} />

              {/* 공유 버튼 */}
              <button
                className="share-cta"
                onClick={() => setShareOpen(true)}
                style={{
                  width: "100%", padding: "15px",
                  background: t.cardBg, border: `1px solid ${t.cardBorder}`,
                  borderRadius: 16,
                  display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
                  fontSize: 14, fontWeight: 600, color: t.textPrimary,
                  cursor: "pointer", backdropFilter: "blur(8px)",
                  transition: "background 0.4s, border-color 0.4s, opacity 0.2s, transform 0.1s",
                  position: "relative", overflow: "hidden",
                }}
              >
                <div style={{
                  position: "absolute", top: 0, left: "30%", right: "30%", height: 1,
                  background: `linear-gradient(90deg, transparent, ${color}55, transparent)`,
                }} />
                <span style={{ fontSize: 16 }}>↑</span>
                지금 공기질 공유하기
              </button>
            </div>
          )}
        </div>
      </div>

      <ShareSheet
        open={shareOpen}
        onClose={() => setShareOpen(false)}
        current={current}
        displayName={location.displayName ?? "서울특별시"}
      />
    </>
  );
}
