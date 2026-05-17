import { useState, useEffect } from "react";
import { calcGradePM25 } from "../utils/gradeUtils";
import type { Grade } from "../utils/gradeUtils";
import { findNearestStations } from "../data/subwayStations";

const SERVICE_KEY = "O0Xbu0rm2LJUrnD9mlXpZdXSY5C2ge69y%2BKI0cC4h0CXBpyu%2FoREdT5qnHEpL4RhJjZKZz6P6pFT6sBwTQnxog%3D%3D";

const BASE_URL = import.meta.env.DEV
  ? "/api/B552584/udgdScnAutoMntnwRltmUlfdInfoService/getUlfdInfo"
  : "https://apis.data.go.kr/B552584/udgdScnAutoMntnwRltmUlfdInfoService/getUlfdInfo";

interface RawItem {
  msinSttsIndctSeNm: string;
  msrmtDt: string;
  slineNm: string;
  pstnNm: string;
  brnchNm: string;
  operInstNm: string;
  artclNm: string;
  msrmtVlNumv: number;
}

export interface NearestSubwayData {
  stationName: string;
  line: string;
  pm25: number;
  pm25Grade: Grade;
  statusLabel: string;
  walkMin: number;
  distanceM: number;
  msrmtDt: string;
}

export interface NearestSubwayState {
  data: NearestSubwayData | null;
  loading: boolean;
  error: string | null;
}

const GRADE_LABELS: Record<string, string> = {
  best: "최고", good: "좋음", fair: "양호", moderate: "보통",
  bad: "나쁨", veryBad: "상당히 나쁨", hazardous: "매우 나쁨", worst: "최악",
};

export function useNearestSubway(
  coords: { lat: number; lng: number } | null,
): NearestSubwayState {
  const [state, setState] = useState<NearestSubwayState>({
    data: null,
    loading: false,
    error: null,
  });

  useEffect(() => {
    if (!coords) return;

    const candidates = findNearestStations(coords.lat, coords.lng);
    if (candidates.length === 0) return;

    setState((s) => ({ ...s, loading: true, error: null }));

    // slineNm 필터 없이 전체 조회: 서울 역은 slineNm 필터 시 타 도시 역이 먼저 반환되어
    // numOfRows 범위 내에 포함되지 않는 문제가 있음
    const url = `${BASE_URL}?serviceKey=${SERVICE_KEY}&returnType=json&numOfRows=1000&pageNo=1`;

    fetch(url)
      .then((r) => r.json())
      .then((json) => {
        const items: RawItem[] = Array.isArray(json?.body?.items)
          ? json.body.items
          : (json?.body?.items?.item ?? []);

        const pm25Items = items.filter(
          (it) => it.artclNm?.includes("PM2.5") || it.artclNm?.includes("초미세먼지"),
        );

        console.log("[subway] items:", items.length, "pm25:", pm25Items.length, "candidates:", candidates.map(c => c.name));

        // 가까운 역 순서로 PM2.5 데이터 있는 역 탐색
        for (const candidate of candidates) {
          const stationName = candidate.name.replace(/역$/, "");
          const matches = pm25Items.filter(
            (it) =>
              it.brnchNm === stationName ||
              it.brnchNm === candidate.name ||
              it.pstnNm?.includes(stationName),
          );

          console.log("[subway] candidate:", candidate.name, "stationName:", stationName, "matches:", matches.length);

          if (matches.length === 0) continue;

          const item = matches.sort((a, b) => b.msrmtDt.localeCompare(a.msrmtDt))[0];
          const pm25 = Math.round(Number(item.msrmtVlNumv)) || 0;
          const pm25Grade = calcGradePM25(pm25);
          const walkMin = Math.max(1, Math.round(candidate.distanceM / 67));
          const displayName = item.brnchNm ? item.brnchNm + "역" : candidate.name;

          setState({
            data: {
              stationName: displayName,
              line: item.slineNm ?? candidate.line,
              pm25,
              pm25Grade,
              statusLabel: GRADE_LABELS[pm25Grade] ?? "보통",
              walkMin,
              distanceM: candidate.distanceM,
              msrmtDt: item.msrmtDt,
            },
            loading: false,
            error: null,
          });
          return;
        }

        setState({ data: null, loading: false, error: null });
      })
      .catch(() => {
        setState({ data: null, loading: false, error: null });
      });
  }, [coords?.lat, coords?.lng]);

  return state;
}
