import { useState, useEffect } from "react";

const SERVICE_KEY_ENCODED = import.meta.env.VITE_AIR_KOREA_KEY as string;

// 개발 환경에서는 Vite 프록시로 CORS/403 우회
const BASE_URL = import.meta.env.DEV
  ? "/api/B552584/MsrstnInfoInqireSvc/getNearbyMsrstnList"
  : "https://apis.data.go.kr/B552584/MsrstnInfoInqireSvc/getNearbyMsrstnList";

// 에어코리아 addr 필드에서 시도 추출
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
  coords: { lat: number; lng: number } | null
): NearestStationResult | null {
  const [result, setResult] = useState<NearestStationResult | null>(null);

  useEffect(() => {
    if (!coords) return;

    const query = [
      `serviceKey=${SERVICE_KEY_ENCODED}`,
      `returnType=json`,
      `numOfRows=1`,
      `pageNo=1`,
      `tmX=${coords.lng}`,
      `tmY=${coords.lat}`,
      `ver=1.1`,
    ].join("&");

    fetch(`${BASE_URL}?${query}`)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((json) => {
        const item = json?.response?.body?.items?.[0];
        if (item?.stationName) {
          setResult({
            stationName: item.stationName,
            sido: item.addr ? extractSido(item.addr) : null,
          });
        }
      })
      .catch(() => {/* 실패 시 null 유지 */});
  }, [coords?.lat, coords?.lng]);

  return result;
}
