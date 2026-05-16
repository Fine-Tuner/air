import { useState, useEffect, useCallback } from "react";
import { calcGrade, calcGradePM25, type Grade } from "../utils/gradeUtils";

// 이미 URL 인코딩된 키 — URLSearchParams에 넣으면 이중 인코딩되므로 쿼리스트링에 직접 삽입
const SERVICE_KEY_ENCODED = import.meta.env.VITE_AIR_KOREA_KEY as string;

const API_BASE =
  "https://apis.data.go.kr/B552584/ArpltnInforInqireSvc/getCtprvnRltmMesureDnsty";

export interface StationData {
  stationName: string;
  pm10Value: number;
  pm25Value: number;
  pm10Grade: Grade;
  pm25Grade: Grade;
  dataTime: string;
  lat: number | null;
  lng: number | null;
}

export interface AirQualityState {
  current: StationData | null;
  nearby: StationData[];
  allStations: StationData[];
  loading: boolean;
  error: string | null;
  lastUpdated: Date | null;
}

interface RawItem {
  stationName: string;
  pm10Value: string;
  pm25Value: string;
  dataTime: string;
  dmX?: string; // 경도 (longitude)
  dmY?: string; // 위도 (latitude)
}

function parseValue(raw: string): number {
  const n = parseInt(raw, 10);
  return isNaN(n) || n < 0 ? 0 : n;
}

function parseCoord(raw?: string): number | null {
  if (!raw) return null;
  const n = parseFloat(raw);
  return isNaN(n) ? null : n;
}

function normalizeStation(raw: RawItem): StationData {
  const pm10 = parseValue(raw.pm10Value);
  const pm25 = parseValue(raw.pm25Value);
  return {
    stationName: raw.stationName,
    pm10Value: pm10,
    pm25Value: pm25,
    pm10Grade: calcGrade(pm10),
    pm25Grade: calcGradePM25(pm25),
    dataTime: raw.dataTime,
    lat: parseCoord(raw.dmY),
    lng: parseCoord(raw.dmX),
  };
}

export function useAirQuality(
  sidoName: string | null
): AirQualityState & { refresh: () => void } {
  const [state, setState] = useState<AirQualityState>({
    current: null,
    nearby: [],
    allStations: [],
    loading: false,
    error: null,
    lastUpdated: null,
  });

  const fetchData = useCallback(async (sido: string) => {
    setState((s) => ({ ...s, loading: true, error: null }));
    try {
      // serviceKey는 이미 인코딩되어 있으므로 직접 삽입
      // sidoName 등 나머지 파라미터만 encodeURIComponent 처리
      const query = [
        `serviceKey=${SERVICE_KEY_ENCODED}`,
        `returnType=json`,
        `numOfRows=100`,
        `pageNo=1`,
        `sidoName=${encodeURIComponent(sido)}`,
        `ver=1.3`,
      ].join("&");

      const res = await fetch(`${API_BASE}?${query}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      const items: RawItem[] = json?.response?.body?.items ?? [];
      if (items.length === 0) throw new Error("데이터 없음");

      const stations = items
        .filter((item) => item.pm10Value !== "-" && item.pm25Value !== "-")
        .map(normalizeStation);

      if (stations.length === 0) throw new Error("유효한 데이터 없음");

      const [current, ...rest] = stations;
      setState({
        current,
        nearby: rest.slice(0, 4),
        allStations: stations,
        loading: false,
        error: null,
        lastUpdated: new Date(),
      });
    } catch (e) {
      setState((s) => ({
        ...s,
        loading: false,
        error: e instanceof Error ? e.message : "알 수 없는 오류",
      }));
    }
  }, []);

  useEffect(() => {
    if (sidoName) {
      // 시도 변경 시 즉시 초기화해서 이전 데이터가 보이지 않도록
      setState({ current: null, nearby: [], allStations: [], loading: true, error: null, lastUpdated: null });
      fetchData(sidoName);
    }
  }, [sidoName, fetchData]);

  return {
    ...state,
    refresh: () => {
      if (sidoName) fetchData(sidoName);
    },
  };
}
