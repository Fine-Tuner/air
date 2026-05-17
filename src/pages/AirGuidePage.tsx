import { useState, useEffect } from "react";
import { ExternalLink, Moon, Sun, RefreshCcw, MapPin, ChevronDown, Map, LocateFixed } from "lucide-react";
import { useLocation } from "../hooks/useLocation";
import { useAirQuality } from "../hooks/useAirQuality";
import { GRADE_INFO, generateWeekForecast, generateHourlyData } from "../utils/gradeUtils";
import { getTheme } from "../utils/themeUtils";
import { getRelativeTime } from "../utils/timeUtils";
import { AuraBg } from "../components/AuraBg";
import { PMCard } from "../components/PMCard";
import { TempCard } from "../components/TempCard";
import { HealthGuide } from "../components/HealthGuide";
import { LineChart } from "../components/LineChart";
import { WeekForecast } from "../components/WeekForecast";
import { NearbyRegions } from "../components/NearbyRegions";
import { ShareSheet } from "../components/ShareSheet";
import { RegionPicker } from "../components/RegionPicker";
import { AirMap } from "../components/AirMap";
import { useNearestStation } from "../hooks/useNearestStation";
import { useNearbyStations } from "../hooks/useNearbyStations";
import { useTemperature } from "../hooks/useTemperature";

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

const ALL_GRADES: Grade[] = ["best", "good", "fair", "moderate", "bad", "veryBad", "hazardous", "worst"];

export function AirGuidePage() {
  const [shareOpen, setShareOpen] = useState(false);
  const [regionOpen, setRegionOpen] = useState(false);
  const [mapOpen, setMapOpen] = useState(false);
  const [manualRegion, setManualRegion] = useState<{ sido: string; display: string } | null>(null);
  const [manualStationName, setManualStationName] = useState<string | null>(null);
  const [debugGrade, setDebugGrade] = useState<Grade | null>(null);
  const sysDark = useSystemDark();
  // null = 기기 설정 따름, true/false = 강제 지정
  const [forceDark, setForceDark] = useState<boolean | null>(null);
  const isDark = forceDark !== null ? forceDark : sysDark;

  const location = useLocation();
  const nearestStation = useNearestStation(location.coords);
  const { temp, loading: tempLoading } = useTemperature(location.coords);

  // 수동 선택 > GPS 가장 가까운 측정소의 sido > GPS 좌표로 계산한 sido
  const nearestFirst = nearestStation[0] ?? null;
  const activeSido = manualRegion?.sido ?? nearestFirst?.sido ?? location.sidoName;
  const activeDisplay = manualRegion?.display ?? location.displayName ?? "서울특별시";
  const { allStations, loading, error, refresh } = useAirQuality(activeSido);

  // 수동 선택 > GPS 가장 가까운 측정소 > 첫 번째 측정소
  const effectiveStationName = manualStationName ?? nearestFirst?.stationName ?? null;
  const isUsingGPS = !manualRegion && !manualStationName;

  const current = effectiveStationName
    ? (allStations.find((s) => s.stationName === effectiveStationName) ?? allStations[0] ?? null)
    : (allStations[0] ?? null);

  // 현재 표시 중인 측정소 기준 인근 측정소 (GPS/수동 무관)
  const nearbyNames = useNearbyStations(current?.stationName ?? null);
  const nearby = nearbyNames.length > 0
    ? nearbyNames
        .map((name) => allStations.find((s) => s.stationName === name))
        .filter((s): s is NonNullable<typeof s> => s !== undefined)
    : allStations.filter((s) => s.stationName !== current?.stationName).slice(0, 4);

  const activeStationDisplay = current?.stationName ?? effectiveStationName ?? activeDisplay;

  const resetToGPS = () => {
    setManualRegion(null);
    setManualStationName(null);
  };

  const grade = debugGrade ?? current?.pm10Grade ?? "good";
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

      {/* Layer 0: fixed gradient background */}
      <div
        style={{
          position: "fixed",
          top: 0,
          left: "50%",
          transform: "translateX(-50%)",
          width: "min(100vw, 480px)",
          height: "100vh",
          background: isDark ? bgGradient : bgGradientLight,
          transition: "background 0.7s ease",
          zIndex: 0,
          pointerEvents: "none",
        }}
      />

      {/* Layer 1: aurora animation */}
      <AuraBg color={color} isDark={isDark} />

      {/* Layer 2: content */}
      <div
        style={{
          position: "relative",
          zIndex: 2,
          minHeight: "100vh",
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
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <button
                  onClick={() => setRegionOpen(true)}
                  className="icon-btn"
                  style={{
                    display: "flex", alignItems: "center", gap: 5,
                    background: t.cardBg, border: `1px solid ${t.cardBorder}`,
                    borderRadius: 20, padding: "5px 10px 5px 8px",
                    color: t.textPrimary, cursor: "pointer",
                    transition: "background 0.2s, border-color 0.2s, opacity 0.2s, transform 0.1s",
                  }}
                >
                  <MapPin size={13} />
                  <span style={{ fontSize: 13, fontWeight: 600 }}>
                    {location.loading ? "위치 확인 중..." : activeStationDisplay}
                  </span>
                  <ChevronDown size={12} style={{ opacity: 0.6 }} />
                </button>

                {/* 내 위치로 설정 — GPS 기반이면 강조, 수동 선택이면 일반 */}
                <button
                  onClick={resetToGPS}
                  className="icon-btn"
                  title="내 위치로 설정"
                  style={{
                    width: 28, height: 28, borderRadius: "50%",
                    background: isUsingGPS ? `${color}22` : t.cardBg,
                    border: `1px solid ${isUsingGPS ? `${color}66` : t.cardBorder}`,
                    color: isUsingGPS ? color : t.textSecondary,
                    cursor: "pointer",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    transition: "background 0.3s, border-color 0.3s, color 0.3s, opacity 0.2s, transform 0.1s",
                  }}
                >
                  <LocateFixed size={13} />
                </button>
              </div>
              {current && (
                <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 5 }}>
                  <div style={{ fontSize: 10, color: t.textFaint, letterSpacing: 0.3, transition: "color 0.4s" }}>
                    {getRelativeTime(current.dataTime)} · 최신 정보
                  </div>
                  <button
                    onClick={refresh}
                    disabled={loading}
                    style={{
                      background: "none", border: "none", padding: 0,
                      color: t.textFaint, cursor: loading ? "default" : "pointer",
                      opacity: loading ? 0.4 : 1, display: "flex", alignItems: "center",
                      transition: "opacity 0.2s, transform 0.1s",
                    }}
                    className="icon-btn"
                  >
                    <RefreshCcw size={12} />
                  </button>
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
                  cursor: "pointer",
                  transition: "background 0.4s, border-color 0.4s, opacity 0.2s, transform 0.1s",
                  display: "flex", alignItems: "center", justifyContent: "center",
                }}
              >
                {isDark ? <Sun size={16} /> : <Moon size={16} />}
              </button>

              {/* 지도 (준비 중) */}
              <button
                disabled
                style={{
                  width: 34, height: 34, borderRadius: "50%",
                  background: t.cardBg, border: `1px solid ${t.cardBorder}`,
                  color: t.textSecondary,
                  cursor: "not-allowed", opacity: 0.3,
                  display: "flex", alignItems: "center", justifyContent: "center",
                }}
              >
                <Map size={16} />
              </button>

              {/* 공유 */}
              <button
                className="icon-btn"
                onClick={() => setShareOpen(true)}
                style={{
                  width: 34, height: 34, borderRadius: "50%",
                  background: t.cardBg, border: `1px solid ${t.cardBorder}`,
                  color: t.textSecondary,
                  cursor: "pointer",
                  transition: "background 0.4s, border-color 0.4s, opacity 0.2s, transform 0.1s",
                  display: "flex", alignItems: "center", justifyContent: "center",
                }}
              >
                <ExternalLink size={16} />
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
                <TempCard temp={temp} loading={tempLoading} isDark={isDark} />
              </div>

              <HealthGuide grade={grade} pm25Grade={current.pm25Grade} isDark={isDark} />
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
                <ExternalLink size={18} />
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
        displayName={activeStationDisplay}
        grade={grade}
        temp={temp}
        isDark={isDark}
      />

      <AirMap
        open={mapOpen}
        onClose={() => setMapOpen(false)}
        stations={current ? [current, ...nearby] : nearby}
        isDark={isDark}
      />

      <RegionPicker
        open={regionOpen}
        currentSido={activeSido}
        currentStation={effectiveStationName}
        onSelect={(stationName, sido, display) => {
          setManualRegion({ sido, display });
          setManualStationName(stationName);
        }}
        onClose={() => setRegionOpen(false)}
        t={t}
        isDark={isDark}
      />

      {/* 디버그: 단계별 색상 테스트 바 */}
      <div style={{
        position: "fixed", bottom: 0, left: "50%", transform: "translateX(-50%)",
        width: "100%", maxWidth: 480, zIndex: 200,
        background: "rgba(0,0,0,0.85)", backdropFilter: "blur(12px)",
        borderTop: "1px solid rgba(255,255,255,0.1)",
        padding: "8px 12px 12px",
      }}>
        <div style={{ fontSize: 9, color: "rgba(255,255,255,0.35)", marginBottom: 6, textAlign: "center", letterSpacing: 0.5 }}>
          DEBUG · 단계 테스트
        </div>
        <div style={{ display: "flex", gap: 4 }}>
          {ALL_GRADES.map((g) => {
            const info = GRADE_INFO[g];
            const isActive = grade === g;
            return (
              <button
                key={g}
                onClick={() => setDebugGrade(debugGrade === g ? null : g)}
                style={{
                  flex: 1, padding: "5px 2px",
                  background: isActive ? info.color : "rgba(255,255,255,0.07)",
                  border: `1px solid ${isActive ? info.color : "rgba(255,255,255,0.12)"}`,
                  borderRadius: 8,
                  color: isActive ? "#fff" : "rgba(255,255,255,0.45)",
                  fontSize: 8, fontWeight: isActive ? 700 : 400,
                  cursor: "pointer", textAlign: "center",
                  transition: "all 0.2s",
                  lineHeight: 1.3,
                  whiteSpace: "pre-wrap",
                }}
              >
                {info.label.replace(" ", "\n")}
              </button>
            );
          })}
        </div>
      </div>
    </>
  );
}
