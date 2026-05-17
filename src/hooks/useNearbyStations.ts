import { useState, useEffect } from "react";

const SERVICE_KEY_ENCODED = import.meta.env.VITE_AIR_KOREA_KEY as string;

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
  const tmX = FE + k0 * N * (A + ((1 - T + C) * A ** 3) / 6 + ((5 - 18 * T + T * T + 72 * C - 58 * ep2) * A ** 5) / 120);
  const tmY = FN + k0 * (M - M0 + N * Math.tan(phi) * (A ** 2 / 2 + ((5 - T + 9 * C + 4 * C * C) * A ** 4) / 24 + ((61 - 58 * T + T * T + 600 * C - 330 * ep2) * A ** 6) / 720));
  return { tmX, tmY };
}

const INFO_URL = import.meta.env.DEV
  ? "/api/B552584/MsrstnInfoInqireSvc/getMsrstnList"
  : "https://apis.data.go.kr/B552584/MsrstnInfoInqireSvc/getMsrstnList";

const NEARBY_URL = import.meta.env.DEV
  ? "/api/B552584/MsrstnInfoInqireSvc/getNearbyMsrstnList"
  : "https://apis.data.go.kr/B552584/MsrstnInfoInqireSvc/getNearbyMsrstnList";

// 측정소 이름 기준으로 인근 측정소 이름 목록 반환 (TM 거리순, 자기 자신 제외)
export function useNearbyStations(stationName: string | null): string[] {
  const [names, setNames] = useState<string[]>([]);

  useEffect(() => {
    if (!stationName) {
      setNames([]);
      return;
    }

    let cancelled = false;

    const infoQuery = [
      `serviceKey=${SERVICE_KEY_ENCODED}`,
      `returnType=json`,
      `numOfRows=1`,
      `pageNo=1`,
      `stationName=${encodeURIComponent(stationName)}`,
    ].join("&");

    fetch(`${INFO_URL}?${infoQuery}`)
      .then((res) => res.json())
      .then((json) => {
        if (cancelled) return;
        const item = json?.response?.body?.items?.[0];
        // getMsrstnList에서 dmX = 위도(lat), dmY = 경도(lng)
        const lat = parseFloat(item?.dmX);
        const lng = parseFloat(item?.dmY);
        if (isNaN(lat) || isNaN(lng)) throw new Error("no coords");

        const { tmX, tmY } = wgs84ToKoreaTM(lat, lng);
        const nearbyQuery = [
          `serviceKey=${SERVICE_KEY_ENCODED}`,
          `returnType=json`,
          `numOfRows=5`,
          `pageNo=1`,
          `tmX=${tmX.toFixed(3)}`,
          `tmY=${tmY.toFixed(3)}`,
          `ver=1.1`,
        ].join("&");

        return fetch(`${NEARBY_URL}?${nearbyQuery}`).then((r) => r.json());
      })
      .then((json) => {
        if (cancelled || !json) return;
        const items: Array<{ stationName?: string }> = json?.response?.body?.items ?? [];
        const nearby = items
          .map((item) => item.stationName)
          .filter((name): name is string => !!name && name !== stationName)
          .slice(0, 4);
        setNames(nearby);
      })
      .catch(() => { if (!cancelled) setNames([]); });

    return () => { cancelled = true; };
  }, [stationName]);

  return names;
}
