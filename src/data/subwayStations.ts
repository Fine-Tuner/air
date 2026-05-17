/** 서울 주요 지하철역 정적 좌표 데이터 */
export interface SubwayStation {
  name: string;   // 역명 (e.g. "시청역")
  line: string;   // 호선명 (e.g. "1호선") — API의 slineNm과 일치
  lat: number;
  lng: number;
}

export const SUBWAY_STATIONS: SubwayStation[] = [
  // 1호선
  { name: "서울역",   line: "1호선", lat: 37.5548, lng: 126.9706 },
  { name: "시청역",   line: "1호선", lat: 37.5664, lng: 126.9775 },
  { name: "종각역",   line: "1호선", lat: 37.5700, lng: 126.9831 },
  { name: "종로3가역", line: "1호선", lat: 37.5715, lng: 126.9917 },
  { name: "종로5가역", line: "1호선", lat: 37.5715, lng: 126.9999 },
  { name: "동대문역", line: "1호선", lat: 37.5713, lng: 127.0094 },
  { name: "신설동역", line: "1호선", lat: 37.5757, lng: 127.0211 },
  { name: "청량리역", line: "1호선", lat: 37.5803, lng: 127.0467 },
  // 2호선
  { name: "시청역",   line: "2호선", lat: 37.5654, lng: 126.9771 },
  { name: "을지로입구역", line: "2호선", lat: 37.5661, lng: 126.9822 },
  { name: "을지로3가역",  line: "2호선", lat: 37.5660, lng: 126.9925 },
  { name: "동대문역사문화공원역", line: "2호선", lat: 37.5656, lng: 127.0091 },
  { name: "신당역",   line: "2호선", lat: 37.5651, lng: 127.0192 },
  { name: "왕십리역", line: "2호선", lat: 37.5611, lng: 127.0377 },
  { name: "성수역",   line: "2호선", lat: 37.5445, lng: 127.0559 },
  { name: "건대입구역", line: "2호선", lat: 37.5403, lng: 127.0705 },
  { name: "강변역",   line: "2호선", lat: 37.5344, lng: 127.0940 },
  { name: "잠실나루역", line: "2호선", lat: 37.5186, lng: 127.0907 },
  { name: "잠실역",   line: "2호선", lat: 37.5133, lng: 127.0998 },
  { name: "삼성역",   line: "2호선", lat: 37.5088, lng: 127.0633 },
  { name: "선릉역",   line: "2호선", lat: 37.5045, lng: 127.0491 },
  { name: "역삼역",   line: "2호선", lat: 37.5006, lng: 127.0367 },
  { name: "강남역",   line: "2호선", lat: 37.4981, lng: 127.0275 },
  { name: "교대역",   line: "2호선", lat: 37.4935, lng: 127.0139 },
  { name: "서초역",   line: "2호선", lat: 37.4917, lng: 127.0123 },
  { name: "방배역",   line: "2호선", lat: 37.4814, lng: 126.9978 },
  { name: "사당역",   line: "2호선", lat: 37.4765, lng: 126.9816 },
  { name: "신대방역", line: "2호선", lat: 37.4878, lng: 126.9123 },
  { name: "신도림역", line: "2호선", lat: 37.5088, lng: 126.8912 },
  { name: "문래역",   line: "2호선", lat: 37.5178, lng: 126.8960 },
  { name: "당산역",   line: "2호선", lat: 37.5339, lng: 126.9034 },
  { name: "합정역",   line: "2호선", lat: 37.5497, lng: 126.9149 },
  { name: "홍대입구역", line: "2호선", lat: 37.5572, lng: 126.9255 },
  { name: "신촌역",   line: "2호선", lat: 37.5553, lng: 126.9369 },
  { name: "이대역",   line: "2호선", lat: 37.5570, lng: 126.9461 },
  { name: "아현역",   line: "2호선", lat: 37.5570, lng: 126.9561 },
  { name: "충정로역", line: "2호선", lat: 37.5597, lng: 126.9643 },
  // 3호선
  { name: "경복궁역", line: "3호선", lat: 37.5793, lng: 126.9773 },
  { name: "안국역",   line: "3호선", lat: 37.5758, lng: 126.9852 },
  { name: "종로3가역", line: "3호선", lat: 37.5715, lng: 126.9917 },
  { name: "을지로3가역",  line: "3호선", lat: 37.5659, lng: 126.9919 },
  { name: "충무로역", line: "3호선", lat: 37.5614, lng: 126.9945 },
  { name: "동대입구역", line: "3호선", lat: 37.5589, lng: 127.0059 },
  { name: "약수역",   line: "3호선", lat: 37.5563, lng: 127.0135 },
  { name: "금호역",   line: "3호선", lat: 37.5530, lng: 127.0202 },
  { name: "옥수역",   line: "3호선", lat: 37.5439, lng: 127.0191 },
  { name: "압구정역", line: "3호선", lat: 37.5270, lng: 127.0291 },
  { name: "신사역",   line: "3호선", lat: 37.5168, lng: 127.0204 },
  { name: "고속터미널역", line: "3호선", lat: 37.5047, lng: 127.0047 },
  { name: "교대역",   line: "3호선", lat: 37.4935, lng: 127.0139 },
  { name: "남부터미널역", line: "3호선", lat: 37.4852, lng: 127.0157 },
  { name: "양재역",   line: "3호선", lat: 37.4848, lng: 127.0346 },
  { name: "수서역",   line: "3호선", lat: 37.4875, lng: 127.1008 },
  { name: "오금역",   line: "3호선", lat: 37.5020, lng: 127.1271 },
  // 4호선
  { name: "혜화역",   line: "4호선", lat: 37.5824, lng: 127.0019 },
  { name: "동대문역", line: "4호선", lat: 37.5713, lng: 127.0094 },
  { name: "동대문역사문화공원역", line: "4호선", lat: 37.5656, lng: 127.0091 },
  { name: "충무로역", line: "4호선", lat: 37.5614, lng: 126.9945 },
  { name: "명동역",   line: "4호선", lat: 37.5607, lng: 126.9856 },
  { name: "회현역",   line: "4호선", lat: 37.5575, lng: 126.9772 },
  { name: "서울역",   line: "4호선", lat: 37.5548, lng: 126.9706 },
  { name: "삼각지역", line: "4호선", lat: 37.5380, lng: 126.9724 },
  { name: "이촌역",   line: "4호선", lat: 37.5218, lng: 126.9717 },
  { name: "동작역",   line: "4호선", lat: 37.5018, lng: 126.9819 },
  { name: "사당역",   line: "4호선", lat: 37.4765, lng: 126.9816 },
  { name: "노원역",   line: "4호선", lat: 37.6548, lng: 127.0565 },
  { name: "창동역",   line: "4호선", lat: 37.6534, lng: 127.0472 },
  { name: "쌍문역",   line: "4호선", lat: 37.6482, lng: 127.0325 },
  { name: "수유역",   line: "4호선", lat: 37.6376, lng: 127.0253 },
  { name: "미아사거리역", line: "4호선", lat: 37.6283, lng: 127.0257 },
  { name: "길음역",   line: "4호선", lat: 37.6040, lng: 127.0254 },
  { name: "성신여대입구역", line: "4호선", lat: 37.5924, lng: 127.0161 },
  { name: "한성대입구역",   line: "4호선", lat: 37.5885, lng: 127.0076 },
  // 5호선
  { name: "광화문역", line: "5호선", lat: 37.5714, lng: 126.9769 },
  { name: "종로3가역", line: "5호선", lat: 37.5715, lng: 126.9917 },
  { name: "을지로4가역", line: "5호선", lat: 37.5661, lng: 127.0020 },
  { name: "동대문역사문화공원역", line: "5호선", lat: 37.5656, lng: 127.0091 },
  { name: "왕십리역", line: "5호선", lat: 37.5611, lng: 127.0377 },
  { name: "천호역",   line: "5호선", lat: 37.5388, lng: 127.1239 },
  { name: "강동역",   line: "5호선", lat: 37.5305, lng: 127.1262 },
  { name: "여의도역", line: "5호선", lat: 37.5214, lng: 126.9242 },
  { name: "마포역",   line: "5호선", lat: 37.5415, lng: 126.9508 },
  { name: "공덕역",   line: "5호선", lat: 37.5438, lng: 126.9517 },
  { name: "충정로역", line: "5호선", lat: 37.5597, lng: 126.9643 },
  // 6호선
  { name: "이태원역", line: "6호선", lat: 37.5343, lng: 126.9946 },
  { name: "합정역",   line: "6호선", lat: 37.5494, lng: 126.9145 },
  { name: "공덕역",   line: "6호선", lat: 37.5443, lng: 126.9517 },
  { name: "삼각지역", line: "6호선", lat: 37.5380, lng: 126.9724 },
  { name: "약수역",   line: "6호선", lat: 37.5563, lng: 127.0135 },
  { name: "녹사평역", line: "6호선", lat: 37.5369, lng: 126.9899 },
  { name: "불광역",   line: "6호선", lat: 37.6108, lng: 126.9293 },
  { name: "연신내역", line: "6호선", lat: 37.6192, lng: 126.9210 },
  { name: "월드컵경기장역", line: "6호선", lat: 37.5690, lng: 126.8978 },
  // 7호선
  { name: "논현역",   line: "7호선", lat: 37.5119, lng: 127.0222 },
  { name: "고속터미널역", line: "7호선", lat: 37.5052, lng: 127.0051 },
  { name: "건대입구역", line: "7호선", lat: 37.5403, lng: 127.0705 },
  { name: "이수역",   line: "7호선", lat: 37.4858, lng: 126.9823 },
  { name: "노원역",   line: "7호선", lat: 37.6548, lng: 127.0565 },
  { name: "가산디지털단지역", line: "7호선", lat: 37.4810, lng: 126.8832 },
  { name: "남구로역", line: "7호선", lat: 37.4939, lng: 126.8909 },
  { name: "대림역",   line: "7호선", lat: 37.4946, lng: 126.9015 },
  { name: "청담역",   line: "7호선", lat: 37.5203, lng: 127.0534 },
  { name: "강남구청역", line: "7호선", lat: 37.5174, lng: 127.0441 },
  // 8호선
  { name: "잠실역",   line: "8호선", lat: 37.5133, lng: 127.0998 },
  { name: "석촌역",   line: "8호선", lat: 37.5042, lng: 127.1064 },
  { name: "방이역",   line: "8호선", lat: 37.5115, lng: 127.1245 },
  { name: "가락시장역", line: "8호선", lat: 37.4923, lng: 127.1165 },
  { name: "복정역",   line: "8호선", lat: 37.4762, lng: 127.1275 },
  { name: "모란역",   line: "8호선", lat: 37.4362, lng: 127.1297 },
  // 신분당선 (Suwon ~ Gangnam)
  { name: "광교역",     line: "신분당선", lat: 37.2758, lng: 127.0540 },
  { name: "광교중앙역", line: "신분당선", lat: 37.2783, lng: 127.0459 },
  { name: "상현역",     line: "신분당선", lat: 37.3012, lng: 127.0404 },
  { name: "성복역",     line: "신분당선", lat: 37.3168, lng: 127.0403 },
  { name: "수지구청역", line: "신분당선", lat: 37.3285, lng: 127.0453 },
  { name: "동천역",     line: "신분당선", lat: 37.3419, lng: 127.0486 },
  { name: "기흥역",     line: "신분당선", lat: 37.2750, lng: 127.1143 },
  { name: "청계산입구역", line: "신분당선", lat: 37.3956, lng: 127.0571 },
  { name: "판교역",     line: "신분당선", lat: 37.3943, lng: 127.1112 },
  { name: "정자역",     line: "신분당선", lat: 37.3619, lng: 127.1057 },
  { name: "미금역",     line: "신분당선", lat: 37.3537, lng: 127.1162 },
  { name: "양재시민의숲역", line: "신분당선", lat: 37.4704, lng: 127.0381 },
  { name: "양재역",     line: "신분당선", lat: 37.4847, lng: 127.0346 },
  { name: "강남역",     line: "신분당선", lat: 37.4981, lng: 127.0275 },
  // 수인·분당선 (Suwon ~ Bundang)
  { name: "수원역",   line: "수인·분당선", lat: 37.2662, lng: 127.0007 },
  { name: "화서역",   line: "수인·분당선", lat: 37.2846, lng: 126.9847 },
  { name: "성균관대역", line: "수인·분당선", lat: 37.2964, lng: 126.9710 },
  { name: "망포역",   line: "수인·분당선", lat: 37.2598, lng: 127.0588 },
  { name: "영통역",   line: "수인·분당선", lat: 37.2607, lng: 127.0477 },
  { name: "매탄권선역", line: "수인·분당선", lat: 37.2671, lng: 127.0389 },
  { name: "수원시청역", line: "수인·분당선", lat: 37.2689, lng: 127.0253 },
  { name: "고색역",   line: "수인·분당선", lat: 37.2571, lng: 126.9857 },
  { name: "죽전역",   line: "수인·분당선", lat: 37.3183, lng: 127.1084 },
  { name: "보정역",   line: "수인·분당선", lat: 37.3330, lng: 127.1076 },
  { name: "구성역",   line: "수인·분당선", lat: 37.3487, lng: 127.1148 },
  { name: "신갈역",   line: "수인·분당선", lat: 37.3254, lng: 127.1198 },
  { name: "기흥역",   line: "수인·분당선", lat: 37.2750, lng: 127.1143 },
  // 9호선
  { name: "여의도역", line: "9호선", lat: 37.5213, lng: 126.9234 },
  { name: "고속터미널역", line: "9호선", lat: 37.5047, lng: 127.0047 },
  { name: "신논현역", line: "9호선", lat: 37.5046, lng: 127.0241 },
  { name: "선정릉역", line: "9호선", lat: 37.5087, lng: 127.0477 },
  { name: "삼성중앙역", line: "9호선", lat: 37.5087, lng: 127.0609 },
  { name: "봉은사역", line: "9호선", lat: 37.5145, lng: 127.0600 },
  { name: "종합운동장역", line: "9호선", lat: 37.5100, lng: 127.0731 },
  { name: "노량진역", line: "9호선", lat: 37.5138, lng: 126.9428 },
  { name: "당산역",   line: "9호선", lat: 37.5339, lng: 126.9034 },
  { name: "가양역",   line: "9호선", lat: 37.5614, lng: 126.8545 },
  { name: "김포공항역", line: "9호선", lat: 37.5631, lng: 126.8006 },
];

/** Haversine 거리 (m) */
export function haversineMeters(
  lat1: number, lng1: number,
  lat2: number, lng2: number,
): number {
  const R = 6371000;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
    Math.cos((lat2 * Math.PI) / 180) *
    Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

/** GPS 좌표 기준 가장 가까운 역 반환 */
export function findNearestStation(
  lat: number,
  lng: number,
): (SubwayStation & { distanceM: number }) | null {
  if (!SUBWAY_STATIONS.length) return null;
  let best = SUBWAY_STATIONS[0];
  let bestDist = haversineMeters(lat, lng, best.lat, best.lng);
  for (const s of SUBWAY_STATIONS) {
    const d = haversineMeters(lat, lng, s.lat, s.lng);
    if (d < bestDist) { best = s; bestDist = d; }
  }
  return { ...best, distanceM: bestDist };
}

/** GPS 좌표 기준 가까운 역 최대 N개 반환 (거리순, maxDistanceM 이내) */
export function findNearestStations(
  lat: number,
  lng: number,
  maxCount = 8,
  maxDistanceM = 5000,
): (SubwayStation & { distanceM: number })[] {
  return SUBWAY_STATIONS
    .map(s => ({ ...s, distanceM: haversineMeters(lat, lng, s.lat, s.lng) }))
    .filter(s => s.distanceM <= maxDistanceM)
    .sort((a, b) => a.distanceM - b.distanceM)
    .slice(0, maxCount);
}
