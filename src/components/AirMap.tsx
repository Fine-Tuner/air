import { useEffect, useRef } from "react";
import { X } from "lucide-react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import type { StationData } from "../hooks/useAirQuality";
import { GRADE_INFO } from "../utils/gradeUtils";

interface AirMapProps {
  open: boolean;
  onClose: () => void;
  stations: StationData[];
  isDark: boolean;
}

export function AirMap({ open, onClose, stations, isDark }: AirMapProps) {
  const mapRef = useRef<L.Map | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open || !containerRef.current) return;

    // 좌표가 있는 측정소만 필터
    const valid = stations.filter((s) => s.lat !== null && s.lng !== null);

    // 지도 초기화
    const center: [number, number] =
      valid.length > 0
        ? [valid[0].lat!, valid[0].lng!]
        : [37.5665, 126.9780]; // 서울 기본

    const map = L.map(containerRef.current, {
      center,
      zoom: 11,
      zoomControl: true,
    });

    // OpenStreetMap 타일
    L.tileLayer(
      isDark
        ? "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        : "https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png",
      {
        attribution: "© OpenStreetMap © CARTO",
        maxZoom: 19,
      }
    ).addTo(map);

    // 측정소 마커 + 말풍선
    valid.forEach((station) => {
      const info = GRADE_INFO[station.pm10Grade];
      const icon = L.divIcon({
        className: "",
        html: `
          <div style="
            background: ${info.color};
            color: #fff;
            border-radius: 10px;
            padding: 5px 9px;
            font-size: 11px;
            font-weight: 700;
            white-space: nowrap;
            box-shadow: 0 2px 8px rgba(0,0,0,0.35);
            border: 2px solid rgba(255,255,255,0.25);
            line-height: 1.4;
            text-align: center;
            position: relative;
          ">
            <div style="font-size: 9px; opacity: 0.85; font-weight: 500; margin-bottom: 1px;">${station.stationName}</div>
            <div>${station.pm10Value} / ${station.pm25Value}</div>
            <div style="
              position: absolute; bottom: -7px; left: 50%; transform: translateX(-50%);
              width: 0; height: 0;
              border-left: 6px solid transparent;
              border-right: 6px solid transparent;
              border-top: 7px solid ${info.color};
            "></div>
          </div>
        `,
        iconAnchor: [40, 45],
        iconSize: [80, 45],
      });

      L.marker([station.lat!, station.lng!], { icon }).addTo(map);
    });

    // 마커 전체가 보이도록 bounds 조정
    if (valid.length > 1) {
      const bounds = L.latLngBounds(valid.map((s) => [s.lat!, s.lng!]));
      map.fitBounds(bounds, { padding: [40, 40] });
    }

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, [open, stations, isDark]);

  if (!open) return null;

  return (
    <div style={{
      position: "fixed", inset: 0, zIndex: 300,
      display: "flex", flexDirection: "column",
      background: isDark ? "#0e1018" : "#f4f4f8",
    }}>
      {/* 헤더 */}
      <div style={{
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "14px 16px",
        background: isDark ? "rgba(14,16,24,0.95)" : "rgba(244,244,248,0.95)",
        borderBottom: `1px solid ${isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.08)"}`,
        backdropFilter: "blur(8px)",
        zIndex: 1,
      }}>
        <div style={{ fontSize: 15, fontWeight: 700, color: isDark ? "#fff" : "#111" }}>
          측정소 지도
        </div>
        <button
          onClick={onClose}
          style={{
            width: 32, height: 32, borderRadius: "50%",
            background: isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.06)",
            border: "none", cursor: "pointer",
            display: "flex", alignItems: "center", justifyContent: "center",
            color: isDark ? "#fff" : "#111",
          }}
        >
          <X size={16} />
        </button>
      </div>

      {/* 지도 영역 */}
      <div ref={containerRef} style={{ flex: 1, width: "100%" }} />

      {/* 범례 */}
      <div style={{
        padding: "10px 16px",
        background: isDark ? "rgba(14,16,24,0.95)" : "rgba(244,244,248,0.95)",
        borderTop: `1px solid ${isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.08)"}`,
        fontSize: 10, color: isDark ? "rgba(255,255,255,0.4)" : "rgba(0,0,0,0.4)",
        textAlign: "center",
      }}>
        말풍선: PM10 / PM2.5 (µg/m³) · 색상은 PM10 등급 기준
      </div>
    </div>
  );
}
