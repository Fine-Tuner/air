export type Grade =
  | "best"        // 최고
  | "good"        // 좋음
  | "fair"        // 양호
  | "moderate"    // 보통
  | "bad"         // 나쁨
  | "veryBad"     // 상당히 나쁨
  | "hazardous"   // 매우 나쁨
  | "worst";      // 최악

export interface GradeInfo {
  grade: Grade;
  label: string;
  color: string;
  bgGradient: string;
  bgGradientLight: string;
}

export interface WeekDay {
  dayLabel: string;
  isToday: boolean;
  pm10: number;
  pm25: number;
  grade: Grade;
}

export interface HourlyPoint {
  hour: string;
  pm10: number;
  pm25: number;
}

/** WHO 기준 PM10 등급 */
export function calcGrade(pm10: number): Grade {
  if (pm10 <= 10)  return "best";
  if (pm10 <= 22)  return "good";
  if (pm10 <= 35)  return "fair";
  if (pm10 <= 45)  return "moderate";
  if (pm10 <= 75)  return "bad";
  if (pm10 <= 100) return "veryBad";
  if (pm10 <= 150) return "hazardous";
  return "worst";
}

/** WHO 기준 PM2.5 등급 */
export function calcGradePM25(pm25: number): Grade {
  if (pm25 <= 5)  return "best";
  if (pm25 <= 9)  return "good";
  if (pm25 <= 12) return "fair";
  if (pm25 <= 15) return "moderate";
  if (pm25 <= 37) return "bad";
  if (pm25 <= 50) return "veryBad";
  if (pm25 <= 75) return "hazardous";
  return "worst";
}

export const GRADE_INFO: Record<Grade, GradeInfo> = {
  best: {
    grade: "best",
    label: "최고",
    color: "#6688CC",
    bgGradient:
      "radial-gradient(ellipse 90% 55% at 50% -5%, rgba(102,136,204,0.28) 0%, transparent 65%), linear-gradient(175deg, #080e1e 0%, #0d1428 45%, #0c1020 100%)",
    bgGradientLight:
      "radial-gradient(ellipse 90% 55% at 50% -5%, rgba(102,136,204,0.32) 0%, transparent 65%), linear-gradient(175deg, #dce6f8 0%, #eaf0fc 50%, #f4f8ff 100%)",
  },
  good: {
    grade: "good",
    label: "좋음",
    color: "#3B7BC8",
    bgGradient:
      "radial-gradient(ellipse 90% 55% at 50% -5%, rgba(59,123,200,0.25) 0%, transparent 65%), linear-gradient(175deg, #071220 0%, #0a1828 45%, #0e1020 100%)",
    bgGradientLight:
      "radial-gradient(ellipse 90% 55% at 50% -5%, rgba(59,123,200,0.32) 0%, transparent 65%), linear-gradient(175deg, #d8eaf8 0%, #e6f2fc 50%, #f2f8ff 100%)",
  },
  fair: {
    grade: "fair",
    label: "양호",
    color: "#28A0C0",
    bgGradient:
      "radial-gradient(ellipse 90% 50% at 50% 0%, rgba(40,160,192,0.22) 0%, transparent 65%), linear-gradient(175deg, #061518 0%, #0a1c22 45%, #0c1618 100%)",
    bgGradientLight:
      "radial-gradient(ellipse 90% 50% at 50% 0%, rgba(40,160,192,0.30) 0%, transparent 65%), linear-gradient(175deg, #d4f0f8 0%, #e4f7fc 50%, #f2fcff 100%)",
  },
  moderate: {
    grade: "moderate",
    label: "보통",
    color: "#4A8C2A",
    bgGradient:
      "radial-gradient(ellipse 80% 50% at 50% 0%, rgba(74,140,42,0.22) 0%, transparent 70%), linear-gradient(175deg, #0a1408 0%, #0e1a0a 40%, #0c1210 100%)",
    bgGradientLight:
      "radial-gradient(ellipse 80% 50% at 50% 0%, rgba(74,140,42,0.28) 0%, transparent 70%), linear-gradient(175deg, #ddf0d4 0%, #eaf7e2 50%, #f4fdf0 100%)",
  },
  bad: {
    grade: "bad",
    label: "나쁨",
    color: "#F0921C",
    bgGradient:
      "radial-gradient(ellipse 80% 50% at 50% 0%, rgba(240,146,28,0.20) 0%, transparent 70%), linear-gradient(175deg, #1e1206 0%, #1a0e04 40%, #141010 100%)",
    bgGradientLight:
      "radial-gradient(ellipse 80% 50% at 50% 0%, rgba(240,146,28,0.30) 0%, transparent 70%), linear-gradient(175deg, #fdeedd 0%, #fef4e6 50%, #fff9f0 100%)",
  },
  veryBad: {
    grade: "veryBad",
    label: "상당히 나쁨",
    color: "#D04020",
    bgGradient:
      "radial-gradient(ellipse 80% 50% at 50% 0%, rgba(208,64,32,0.22) 0%, transparent 70%), linear-gradient(175deg, #1e0c06 0%, #1a0804 40%, #141010 100%)",
    bgGradientLight:
      "radial-gradient(ellipse 80% 50% at 50% 0%, rgba(208,64,32,0.26) 0%, transparent 70%), linear-gradient(175deg, #fde4dc 0%, #feede6 50%, #fff7f4 100%)",
  },
  hazardous: {
    grade: "hazardous",
    label: "매우 나쁨",
    color: "#A02020",
    bgGradient:
      "radial-gradient(ellipse 80% 50% at 50% 0%, rgba(160,32,32,0.24) 0%, transparent 70%), linear-gradient(175deg, #1a0606 0%, #160404 40%, #121010 100%)",
    bgGradientLight:
      "radial-gradient(ellipse 80% 50% at 50% 0%, rgba(160,32,32,0.22) 0%, transparent 70%), linear-gradient(175deg, #fddcdc 0%, #fee8e8 50%, #fff4f4 100%)",
  },
  worst: {
    grade: "worst",
    label: "최악",
    color: "#555555",
    bgGradient:
      "radial-gradient(ellipse 80% 50% at 50% 0%, rgba(60,60,60,0.35) 0%, transparent 70%), linear-gradient(175deg, #0a0a0a 0%, #101010 40%, #0c0c0c 100%)",
    bgGradientLight:
      "radial-gradient(ellipse 80% 50% at 50% 0%, rgba(40,40,40,0.18) 0%, transparent 70%), linear-gradient(175deg, #e0e0e0 0%, #ebebeb 50%, #f4f4f4 100%)",
  },
};

export const HEALTH_MESSAGES: Record<Grade, string> = {
  best:      "공기 상태가 완벽해요. 야외 활동을 마음껏 즐기세요 🌟",
  good:      "오늘은 마음껏 외출해도 좋아요. 야외 운동도 문제없어요 ☀️",
  fair:      "전반적으로 양호해요. 민감한 분은 장시간 야외 활동에 주의하세요 🌤️",
  moderate:  "민감군(어린이·노인·호흡기 질환자)은 장시간 외출을 자제하세요 😐",
  bad:       "외출 시 마스크를 착용하세요. 민감군은 실외 활동을 줄이세요 😷",
  veryBad:   "외출을 최소화하세요. 외출 시 KF94 마스크를 반드시 착용하세요 🚫",
  hazardous: "실외 활동을 삼가고 창문을 닫아 주세요. KF94 마스크를 착용하세요 ⛔",
  worst:     "외출을 절대 삼가세요. 창문을 닫고 공기청정기를 최대로 가동하세요 ☠️",
};

export const ACTION_CHIPS: Record<Grade, string[]> = {
  best:      ["마스크 불필요", "환기 OK", "운동 OK"],
  good:      ["마스크 불필요", "환기 OK", "외출 OK"],
  fair:      ["마스크 선택", "환기 OK", "외출 OK"],
  moderate:  ["마스크 권장", "짧은 환기만", "민감군 주의"],
  bad:       ["마스크 필요", "환기 주의", "외출 자제"],
  veryBad:   ["KF94 필수", "환기 금지", "외출 자제"],
  hazardous: ["KF94 필수", "환기 금지", "외출 최소화"],
  worst:     ["KF94 필수", "환기 금지", "외출 금지"],
};

export interface ResearchDetail {
  title: string;
  description: string;
  stats: { label: string; value: string }[];
  action: string;
  source: string;
}

export const RESEARCH_SUMMARY: Partial<Record<Grade, string>> = {
  bad:       "단기 노출만으로도 호흡기 자극·기침이 증가해요. 심폐 질환자는 PM2.5 25μg/m³ 이상 시 증상 악화 위험이 약 2배 높아져요.",
  veryBad:   "PM2.5 35μg/m³ 이상에서 심혈관 질환 입원율이 유의하게 상승해요. 반복 노출은 폐 기능 저하와 혈압 상승을 유발한다는 연구가 있어요.",
  hazardous: "PM2.5 75μg/m³ 이상은 WHO 기준 1일 허용치의 3배로, 뇌졸중·폐암 위험이 장기적으로 유의하게 높아져요. 단 하루 노출만으로도 혈관 기능에 악영향을 줄 수 있어요.",
  worst:     "PM10 150μg/m³ 이상의 고농도 오염은 하루 만에 심폐 관련 사망률이 통계적으로 증가해요. 노출 후 수일간 심폐 기능이 저하될 수 있어요.",
};

export const RESEARCH_DETAIL: Partial<Record<Grade, ResearchDetail>> = {
  bad: {
    title: "나쁨 단계 건강 영향",
    description: "PM2.5 하루 평균 25~35μg/m³ 구간에서 기침·호흡 곤란 같은 호흡기 증상 발생률이 약 15~25% 증가해요. 천식·COPD 환자는 증상 악화로 응급실 방문이 늘어나는 경향이 있어요.",
    stats: [
      { label: "PM2.5 위험 시작", value: "25 μg/m³" },
      { label: "호흡기 증상 증가율", value: "+15~25%" },
      { label: "민감군 권고 활동 시간", value: "2시간 이내" },
    ],
    action: "KF80 이상 마스크를 착용하고, 장시간 야외 운동을 피하세요. 귀가 후 손·눈·코를 씻어 오염 물질 노출을 줄이세요.",
    source: "WHO Air Quality Guidelines 2021",
  },
  veryBad: {
    title: "상당히 나쁨 단계 건강 영향",
    description: "PM2.5 35μg/m³ 이상 노출 시 심근경색·부정맥 관련 응급 입원이 약 12~18% 증가한다는 메타분석 결과가 있어요. 혈압 상승과 혈관 염증 반응이 단 수 시간 내에 나타날 수 있어요.",
    stats: [
      { label: "심혈관 입원 증가율", value: "+12~18%" },
      { label: "폐 기능 저하 시작", value: "PM2.5 35μg/m³" },
      { label: "영향 발현 시간", value: "수 시간 이내" },
    ],
    action: "KF94 마스크를 착용하고 외출을 최소화하세요. 창문을 닫고 공기청정기를 운영하세요. 노인·심폐 질환자는 외출을 삼가세요.",
    source: "Lancet Planet Health, 2023",
  },
  hazardous: {
    title: "매우 나쁨 단계 건강 영향",
    description: "PM2.5 75μg/m³ 이상의 반복 노출은 뇌졸중 위험을 약 34%, 폐암 위험을 15~20% 높인다는 대규모 코호트 연구 결과가 있어요. 미세 입자가 혈뇌장벽을 통과해 뇌 염증 반응을 유발할 수 있어요.",
    stats: [
      { label: "WHO 1일 기준", value: "15 μg/m³" },
      { label: "뇌졸중 위험 증가", value: "+34%" },
      { label: "폐암 위험 증가", value: "+15~20%" },
    ],
    action: "불필요한 외출을 전면 자제하세요. 공기청정기를 최대 용량으로 운영하고 환기를 금지하세요. 어린이·노인·임산부는 특히 주의가 필요해요.",
    source: "NEJM 2019 · IARC Monographs Vol.109",
  },
  worst: {
    title: "최악 단계 건강 영향",
    description: "PM10 150μg/m³ 이상의 고농도 오염 사건에서 당일 심폐 관련 사망률이 약 5~10% 상승한다는 연구가 다수 있어요. 눈·코·목 점막 손상, 산소 포화도 저하가 수 시간 내 나타날 수 있어요.",
    stats: [
      { label: "당일 심폐 사망률 상승", value: "+5~10%" },
      { label: "산소 포화도 저하", value: "수 시간 내" },
      { label: "회복 기간", value: "수일" },
    ],
    action: "외출을 절대 삼가세요. 창문과 환기구를 완전히 막으세요. 호흡 곤란·흉통이 느껴지면 즉시 병원을 방문하세요.",
    source: "Environ Health Perspect, 2022",
  },
};

export const GOOD_LINE_COLOR: Record<Grade, string> = {
  best:      "rgba(56,201,240,0.25)",
  good:      "rgba(79,195,232,0.22)",
  fair:      "rgba(82,214,138,0.22)",
  moderate:  "rgba(240,200,60,0.18)",
  bad:       "rgba(240,146,60,0.18)",
  veryBad:   "rgba(240,96,64,0.15)",
  hazardous: "rgba(217,64,64,0.15)",
  worst:     "rgba(155,44,155,0.18)",
};

export const GOOD_TEXT_COLOR: Record<Grade, string> = {
  best:      "rgba(56,201,240,0.7)",
  good:      "rgba(79,195,232,0.6)",
  fair:      "rgba(82,214,138,0.6)",
  moderate:  "rgba(240,200,60,0.5)",
  bad:       "rgba(240,146,60,0.5)",
  veryBad:   "rgba(240,96,64,0.45)",
  hazardous: "rgba(217,64,64,0.45)",
  worst:     "rgba(155,44,155,0.5)",
};

const KO_DAY = ["일", "월", "화", "수", "목", "금", "토"];
const FORECAST_FACTORS = [1.0, 1.2, 0.9, 1.15, 1.05];

export function generateWeekForecast(pm10: number, pm25: number): WeekDay[] {
  const today = new Date();
  return FORECAST_FACTORS.map((factor, i) => {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    const dayPm10 = Math.max(5, Math.round(pm10 * factor));
    const dayPm25 = Math.max(3, Math.round(pm25 * factor));
    return {
      dayLabel: i === 0 ? "오늘" : KO_DAY[d.getDay()],
      isToday: i === 0,
      pm10: dayPm10,
      pm25: dayPm25,
      grade: calcGrade(dayPm10),
    };
  });
}

export function generateHourlyData(pm10: number, pm25: number): HourlyPoint[] {
  const hours =       ["06시", "09시", "12시", "15시", "18시", "21시", "24시"];
  const pm10Factors = [0.85,   1.0,    1.15,   1.05,   0.95,   0.8,    0.65];
  const pm25Factors = [0.9,    1.05,   1.1,    1.0,    0.9,    0.75,   0.60];
  return hours.map((hour, i) => ({
    hour,
    pm10: Math.max(3, Math.round(pm10 * pm10Factors[i])),
    pm25: Math.max(2, Math.round(pm25 * pm25Factors[i])),
  }));
}
