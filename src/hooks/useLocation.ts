import { useState, useEffect, useCallback } from "react";

export interface LocationState {
  sidoName: string | null;
  displayName: string | null;
  coords: { lat: number; lng: number } | null;
  loading: boolean;
  error: string | null;
}

function coordsToSido(lat: number, lng: number): string {
  // 특별시/광역시 먼저 (좁은 범위)
  if (lat >= 37.43 && lat <= 37.70 && lng >= 126.76 && lng <= 127.18) return "서울";
  if (lat >= 37.25 && lat <= 37.65 && lng >= 126.37 && lng <= 126.73) return "인천";
  if (lat >= 35.04 && lat <= 35.28 && lng >= 128.90 && lng <= 129.32) return "부산";
  if (lat >= 35.78 && lat <= 36.10 && lng >= 128.38 && lng <= 128.82) return "대구";
  if (lat >= 35.07 && lat <= 35.28 && lng >= 126.75 && lng <= 126.97) return "광주";
  if (lat >= 36.27 && lat <= 36.48 && lng >= 127.28 && lng <= 127.50) return "대전";
  if (lat >= 35.49 && lat <= 35.61 && lng >= 129.18 && lng <= 129.42) return "울산";
  if (lat >= 36.44 && lat <= 36.60 && lng >= 127.22 && lng <= 127.38) return "세종";
  // 경기도: 수원(37.26), 평택(36.99) 등 남부 포함 — 36.9까지 확장
  if (lat >= 36.9 && lat <= 38.35 && lng >= 126.3 && lng <= 127.9) return "경기";
  // 강원 (경기 동쪽)
  if (lat >= 37.0 && lat <= 38.6 && lng >= 127.9 && lng <= 129.4) return "강원";
  // 충청권
  if (lat >= 36.0 && lat <= 36.9 && lng >= 126.3 && lng <= 127.2) return "충남";
  if (lat >= 36.4 && lat <= 37.2 && lng >= 127.2 && lng <= 128.0) return "충북";
  // 경상권
  if (lat >= 35.6 && lat <= 37.1 && lng >= 128.0 && lng <= 129.4) return "경북";
  if (lat >= 34.6 && lat <= 35.7 && lng >= 127.5 && lng <= 129.2) return "경남";
  // 전라권
  if (lat >= 35.4 && lat <= 35.9 && lng >= 126.9 && lng <= 127.7) return "전북";
  if (lat >= 34.0 && lat <= 35.7 && lng >= 125.9 && lng <= 127.6) return "전남";
  // 제주
  if (lat >= 33.1 && lat <= 33.6 && lng >= 126.1 && lng <= 126.9) return "제주";
  return "경기"; // 서울 외곽 기본값
}

const SIDO_DISPLAY: Record<string, string> = {
  서울: "서울특별시",
  경기: "경기도",
  인천: "인천광역시",
  부산: "부산광역시",
  대구: "대구광역시",
  광주: "광주광역시",
  대전: "대전광역시",
  울산: "울산광역시",
  충북: "충청북도",
  충남: "충청남도",
  경북: "경상북도",
  경남: "경상남도",
  전북: "전북특별자치도",
  전남: "전라남도",
  제주: "제주특별자치도",
  세종: "세종특별자치시",
  강원: "강원특별자치도",
};

// DEV 테스트용: localStorage.debugCoords = '{"lat":37.4981,"lng":127.0275}' 설정 시 사용
const _raw = typeof localStorage !== "undefined" ? localStorage.getItem("debugCoords") : null;
const DEBUG_COORDS: { lat: number; lng: number } | null = _raw ? JSON.parse(_raw) : null;

export function useLocation(): LocationState & { refresh: () => void } {
  const [state, setState] = useState<LocationState>(() => {
    if (DEBUG_COORDS) {
      const { lat, lng } = DEBUG_COORDS;
      const sido = coordsToSido(lat, lng);
      return { sidoName: sido, displayName: SIDO_DISPLAY[sido] ?? sido, coords: { lat, lng }, loading: false, error: null };
    }
    return { sidoName: null, displayName: null, coords: null, loading: true, error: null };
  });

  const fetchLocation = useCallback(() => {
    if (DEBUG_COORDS) {
      const { lat, lng } = DEBUG_COORDS;
      const sido = coordsToSido(lat, lng);
      setState({ sidoName: sido, displayName: SIDO_DISPLAY[sido] ?? sido, coords: { lat, lng }, loading: false, error: null });
      return;
    }
    if (!navigator.geolocation) {
      setState({ sidoName: "서울", displayName: "서울특별시", coords: null, loading: false, error: null });
      return;
    }

    setState((s) => ({ ...s, loading: true }));
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude: lat, longitude: lng } = pos.coords;
        const sido = coordsToSido(lat, lng);
        setState({
          sidoName: sido,
          displayName: SIDO_DISPLAY[sido] ?? sido,
          coords: { lat, lng },
          loading: false,
          error: null,
        });
      },
      () => {
        setState({ sidoName: "서울", displayName: "서울특별시", coords: null, loading: false, error: null });
      },
      { timeout: 8000, maximumAge: 0 }
    );
  }, []);

  useEffect(() => {
    fetchLocation();
  }, [fetchLocation]);

  return { ...state, refresh: fetchLocation };
}
