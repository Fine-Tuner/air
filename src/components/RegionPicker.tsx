import { useState, useEffect } from "react";
import { MapPin, ChevronRight, ArrowLeft, Search } from "lucide-react";
import type { ThemeTokens } from "../utils/themeUtils";
import { GRADE_INFO, calcGrade, calcGradePM25 } from "../utils/gradeUtils";

const SERVICE_KEY_ENCODED = import.meta.env.VITE_AIR_KOREA_KEY as string;

const API_BASE =
  "https://apis.data.go.kr/B552584/ArpltnInforInqireSvc/getCtprvnRltmMesureDnsty";

const REGIONS: { sido: string; display: string }[] = [
  { sido: "서울", display: "서울특별시" },
  { sido: "경기", display: "경기도" },
  { sido: "인천", display: "인천광역시" },
  { sido: "부산", display: "부산광역시" },
  { sido: "대구", display: "대구광역시" },
  { sido: "광주", display: "광주광역시" },
  { sido: "대전", display: "대전광역시" },
  { sido: "울산", display: "울산광역시" },
  { sido: "세종", display: "세종특별자치시" },
  { sido: "강원", display: "강원특별자치도" },
  { sido: "충북", display: "충청북도" },
  { sido: "충남", display: "충청남도" },
  { sido: "전북", display: "전북특별자치도" },
  { sido: "전남", display: "전라남도" },
  { sido: "경북", display: "경상북도" },
  { sido: "경남", display: "경상남도" },
  { sido: "제주", display: "제주특별자치도" },
];

const HIGHLIGHT_COLOR = "#3b82f6";

function highlight(text: string, query: string) {
  if (!query) return <>{text}</>;
  const parts = text.split(query);
  return (
    <>
      {parts.map((part, i) => (
        <span key={i}>
          {part}
          {i < parts.length - 1 && (
            <span style={{ color: HIGHLIGHT_COLOR, fontWeight: 600 }}>{query}</span>
          )}
        </span>
      ))}
    </>
  );
}

interface StationItem {
  stationName: string;
  pm10Value: number;
  pm25Value: number;
}

interface RegionPickerProps {
  open: boolean;
  currentSido: string | null;
  currentStation: string | null;
  onSelect: (stationName: string, sido: string, display: string) => void;
  onClose: () => void;
  t: ThemeTokens;
  isDark: boolean;
}

export function RegionPicker({
  open, currentSido, currentStation,
  onSelect, onClose, t, isDark,
}: RegionPickerProps) {
  const [step, setStep] = useState<1 | 2>(1);
  const [pendingSido, setPendingSido] = useState<string | null>(null);
  const [pendingDisplay, setPendingDisplay] = useState<string>("");
  const [stations, setStations] = useState<StationItem[]>([]);
  const [loadingStations, setLoadingStations] = useState(false);
  const [regionQuery, setRegionQuery] = useState("");
  const [stationQuery, setStationQuery] = useState("");

  // 시도 선택 시 내부적으로 측정소 목록 fetch
  useEffect(() => {
    if (!pendingSido) return;
    setLoadingStations(true);
    setStations([]);

    const query = [
      `serviceKey=${SERVICE_KEY_ENCODED}`,
      `returnType=json`,
      `numOfRows=100`,
      `pageNo=1`,
      `sidoName=${encodeURIComponent(pendingSido)}`,
      `ver=1.3`,
    ].join("&");

    fetch(`${API_BASE}?${query}`)
      .then((r) => r.json())
      .then((json) => {
        const items = json?.response?.body?.items ?? [];
        const parsed: StationItem[] = items
          .filter((it: { pm10Value: string; pm25Value: string }) => it.pm10Value !== "-" && it.pm25Value !== "-")
          .map((it: { stationName: string; pm10Value: string; pm25Value: string }) => ({
            stationName: it.stationName,
            pm10Value: parseInt(it.pm10Value, 10) || 0,
            pm25Value: parseInt(it.pm25Value, 10) || 0,
          }));
        setStations(parsed);
      })
      .catch(() => setStations([]))
      .finally(() => setLoadingStations(false));
  }, [pendingSido]);

  const filteredRegions = REGIONS.filter(({ display }) =>
    display.includes(regionQuery.trim())
  );

  const filteredStations = stations.filter(({ stationName }) =>
    stationName.includes(stationQuery.trim())
  );

  const handleSidoSelect = (sido: string, display: string) => {
    setStationQuery("");
    setPendingSido(sido);
    setPendingDisplay(display);
    setStep(2);
  };

  const handleBack = () => {
    setStationQuery("");
    setStep(1);
  };

  const handleStationSelect = (stationName: string) => {
    if (!pendingSido) return;
    onSelect(stationName, pendingSido, pendingDisplay);
    setStep(1);
    onClose();
  };

  const handleClose = () => {
    setRegionQuery("");
    setStationQuery("");
    setStep(1);
    onClose();
  };

  if (!open) return null;

  const sheetBg = isDark ? "rgb(18,22,34)" : "rgb(245,246,250)";
  const searchBg = isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.05)";

  return (
    <>
      <div onClick={handleClose} style={{ position: "fixed", inset: 0, zIndex: 100, background: "rgba(0,0,0,0.5)" }} />

      <div style={{
        position: "fixed", bottom: 0, left: "50%", transform: "translateX(-50%)",
        width: "100%", maxWidth: 480, zIndex: 101,
        background: sheetBg,
        borderRadius: "20px 20px 0 0",
        height: "75vh", display: "flex", flexDirection: "column",
      }}>
        <div style={{ width: 36, height: 4, borderRadius: 2, background: t.divider, margin: "12px auto 0" }} />

        <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "14px 16px 10px" }}>
          {step === 2 && (
            <button
              onClick={handleBack}
              style={{ background: "none", border: "none", padding: 4, cursor: "pointer", color: t.textPrimary, display: "flex" }}
            >
              <ArrowLeft size={18} />
            </button>
          )}
          <div style={{ fontSize: 15, fontWeight: 700, color: t.textPrimary }}>
            {step === 1 ? "지역 선택" : `${pendingDisplay} 측정소`}
          </div>
        </div>

        <div style={{ padding: "0 12px 10px" }}>
          {step === 1 ? (
            <div style={{
              display: "flex", alignItems: "center", gap: 8,
              background: searchBg, borderRadius: 10, padding: "8px 12px",
            }}>
              <Search size={14} style={{ color: t.textMuted, opacity: 0.6, flexShrink: 0 }} />
              <input
                type="text"
                placeholder="지역 검색"
                value={regionQuery}
                onChange={(e) => setRegionQuery(e.target.value)}
                style={{
                  flex: 1, background: "none", border: "none", outline: "none",
                  fontSize: 13, color: t.textPrimary,
                }}
              />
            </div>
          ) : (
            <div style={{
              display: "flex", alignItems: "center", gap: 8,
              background: searchBg, borderRadius: 10, padding: "8px 12px",
            }}>
              <Search size={14} style={{ color: t.textMuted, opacity: 0.6, flexShrink: 0 }} />
              <input
                type="text"
                placeholder="측정소 검색"
                value={stationQuery}
                onChange={(e) => setStationQuery(e.target.value)}
                style={{
                  flex: 1, background: "none", border: "none", outline: "none",
                  fontSize: 13, color: t.textPrimary,
                }}
              />
            </div>
          )}
        </div>

        <div style={{ overflowY: "auto", padding: "0 12px 40px", flex: 1 }}>
          {step === 1 ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
              {filteredRegions.length === 0 ? (
                <div style={{ textAlign: "center", color: t.textMuted, opacity: 0.5, padding: "32px 0", fontSize: 13 }}>
                  검색 결과가 없어요
                </div>
              ) : (
                filteredRegions.map(({ sido, display }) => {
                  const isSelected = sido === currentSido;
                  return (
                    <button
                      key={sido}
                      onClick={() => handleSidoSelect(sido, display)}
                      style={{
                        display: "flex", alignItems: "center", justifyContent: "space-between",
                        padding: "12px 12px",
                        background: isSelected ? t.cardBg : "transparent",
                        border: `1px solid ${isSelected ? t.cardBorder : "transparent"}`,
                        borderRadius: 12,
                        color: isSelected ? t.textPrimary : t.textMuted,
                        fontSize: 14, fontWeight: isSelected ? 600 : 400,
                        cursor: "pointer", textAlign: "left",
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <MapPin size={14} style={{ opacity: isSelected ? 1 : 0.5 }} />
                        {highlight(display, regionQuery.trim())}
                      </div>
                      <ChevronRight size={14} style={{ opacity: 0.4 }} />
                    </button>
                  );
                })
              )}
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
              {loadingStations || stations.length === 0 ? (
                <>
                  <style>{`
                    @keyframes shimmer {
                      0% { background-position: -200% 0; }
                      100% { background-position: 200% 0; }
                    }
                  `}</style>
                  {Array.from({ length: 10 }).map((_, i) => (
                    <div key={i} style={{
                      display: "flex", alignItems: "center", justifyContent: "space-between",
                      padding: "11px 12px", borderRadius: 12,
                    }}>
                      <div style={{
                        height: 14, width: `${55 + (i % 3) * 15}px`, borderRadius: 6,
                        background: `linear-gradient(90deg, ${t.cardBg} 25%, ${t.cardBorder} 50%, ${t.cardBg} 75%)`,
                        backgroundSize: "200% 100%",
                        animation: "shimmer 1.4s infinite",
                        animationDelay: `${i * 0.06}s`,
                      }} />
                      <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                        <div style={{
                          height: 12, width: 40, borderRadius: 4,
                          background: `linear-gradient(90deg, ${t.cardBg} 25%, ${t.cardBorder} 50%, ${t.cardBg} 75%)`,
                          backgroundSize: "200% 100%",
                          animation: "shimmer 1.4s infinite",
                          animationDelay: `${i * 0.06 + 0.1}s`,
                        }} />
                        <div style={{
                          height: 20, width: 38, borderRadius: 6,
                          background: `linear-gradient(90deg, ${t.cardBg} 25%, ${t.cardBorder} 50%, ${t.cardBg} 75%)`,
                          backgroundSize: "200% 100%",
                          animation: "shimmer 1.4s infinite",
                          animationDelay: `${i * 0.06 + 0.2}s`,
                        }} />
                      </div>
                    </div>
                  ))}
                </>
              ) : filteredStations.length === 0 ? (
                <div style={{ textAlign: "center", color: t.textMuted, opacity: 0.5, padding: "32px 0", fontSize: 13 }}>
                  검색 결과가 없어요
                </div>
              ) : (
                filteredStations.map((station) => {
                  const isSelected = station.stationName === currentStation;
                  const grade = calcGrade(station.pm10Value);
                  const info = GRADE_INFO[grade];
                  return (
                    <button
                      key={station.stationName}
                      onClick={() => handleStationSelect(station.stationName)}
                      style={{
                        display: "flex", alignItems: "center", justifyContent: "space-between",
                        padding: "11px 12px",
                        background: isSelected ? t.cardBg : "transparent",
                        border: `1px solid ${isSelected ? t.cardBorder : "transparent"}`,
                        borderRadius: 12,
                        color: isSelected ? t.textPrimary : t.textMuted,
                        fontSize: 14, fontWeight: isSelected ? 600 : 400,
                        cursor: "pointer", textAlign: "left",
                      }}
                    >
                      <span>{highlight(station.stationName, stationQuery.trim())}</span>
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <span style={{ fontSize: 12, color: t.textMuted }}>
                          {station.pm10Value} / {station.pm25Value}
                        </span>
                        <span style={{
                          fontSize: 11, fontWeight: 600, color: info.color,
                          background: `${info.color}18`, borderRadius: 6, padding: "2px 7px",
                        }}>
                          {info.label}
                        </span>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
