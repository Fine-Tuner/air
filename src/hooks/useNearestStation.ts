import { useState, useEffect } from "react";

const SERVICE_KEY_ENCODED = import.meta.env.VITE_AIR_KOREA_KEY as string;

// WGS84 → 한국 TM 중부원점 (GRS80, 중앙경선 127°, 원점위도 38°, FE=200000, FN=500000)
function wgs84ToKoreaTM(lat: number, lng: number): { tmX: number; tmY: number } {
  const toRad = (d: number) => (d * Math.PI) / 180;
  const a = 6378137.0;
  const f = 1 / 298.257222101;
  const e2 = 2 * f - f * f;
  const ep2 = e2 / (1 - e2);
  const e4 = e2 * e2;
  const e6 = e4 * e2;

  const phi0 = toRad(38);
  const lam0 = toRad(127);
  const k0 = 1.0;
  const FE = 200000;
  const FN = 500000;

  const phi = toRad(lat);
  const lam = toRad(lng);

  const arc = (p: number) =>
    a * (
      (1 - e2 / 4 - (3 * e4) / 64 - (5 * e6) / 256) * p
      - ((3 * e2) / 8 + (3 * e4) / 32 + (45 * e6) / 1024) * Math.sin(2 * p)
      + ((15 * e4) / 256 + (45 * e6) / 1024) * Math.sin(4 * p)
      - ((35 * e6) / 3072) * Math.sin(6 * p)
    );

  const N = a / Math.sqrt(1 - e2 * Math.sin(phi) ** 2);
  const T = Math.tan(phi) ** 2;
  const C = ep2 * Math.cos(phi) ** 2;
  const A = Math.cos(phi) * (lam - lam0);
  const M = arc(phi);
  const M0 = arc(phi0);

  const tmX =
    FE + k0 * N * (
      A + ((1 - T + C) * A ** 3) / 6
      + ((5 - 18 * T + T * T + 72 * C - 58 * ep2) * A ** 5) / 120
    );

  const tmY =
    FN + k0 * (
      M - M0 + N * Math.tan(phi) * (
        A ** 2 / 2
        + ((5 - T + 9 * C + 4 * C * C) * A ** 4) / 24
        + ((61 - 58 * T + T * T + 600 * C - 330 * ep2) * A ** 6) / 720
      )
    );

  return { tmX, tmY };
}

const BASE_URL = import.meta.env.DEV
  ? "/api/B552584/MsrstnInfoInqireSvc/getNearbyMsrstnList"
  : "https://apis.data.go.kr/B552584/MsrstnInfoInqireSvc/getNearbyMsrstnList";

const SIDO_MAP: Record<string, string> = {
  서울: "서울", 부산: "부산", 대구: "대구", 인천: "인천",
  광주: "광주", 대전: "대전", 울산: "울산", 세종: "세종",
  경기: "경기", 강원: "강원", 충북: "충북", 충남: "충남",
  전북: "전북", 전남: "전남", 경북: "경북", 경남: "경남", 제주: "제주",
};

function extractSido(addr: string): string | null {
  for (const [key, value] of Object.entries(SIDO_MAP)) {
    if (addr.startsWith(key)) return value;
  }
  return null;
}

export interface NearestStationResult {
  stationName: string;
  sido: string | null;
}

export function useNearestStation(
  coords: { lat: number; lng: number } | null,
  refreshKey: number = 0
): NearestStationResult[] {
  const [results, setResults] = useState<NearestStationResult[]>([]);

  useEffect(() => {
    if (!coords) return;

    const { tmX, tmY } = wgs84ToKoreaTM(coords.lat, coords.lng);
    const query = [
      `serviceKey=${SERVICE_KEY_ENCODED}`,
      `returnType=json`,
      `numOfRows=5`,
      `pageNo=1`,
      `tmX=${tmX.toFixed(3)}`,
      `tmY=${tmY.toFixed(3)}`,
      `ver=1.1`,
    ].join("&");

    fetch(`${BASE_URL}?${query}`)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((json) => {
        const items: Array<{ stationName?: string; addr?: string }> =
          json?.response?.body?.items ?? [];
        const parsed = items
          .filter((item) => !!item.stationName)
          .map((item) => ({
            stationName: item.stationName!,
            sido: item.addr ? extractSido(item.addr) : null,
          }));
        if (parsed.length > 0) setResults(parsed);
      })
      .catch(() => {/* 실패 시 빈 배열 유지 */});
  }, [coords?.lat, coords?.lng, refreshKey]);

  return results;
}
