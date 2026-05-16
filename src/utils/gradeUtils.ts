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

const RELATIVE_LABELS = ["오늘", "내일", "모레", "글피"];
const FORECAST_FACTORS = [1.0, 1.2, 0.9, 1.15];

export function generateWeekForecast(pm10: number, pm25: number): WeekDay[] {
  return RELATIVE_LABELS.map((label, i) => {
    const factor = FORECAST_FACTORS[i];
    const dayPm10 = Math.max(5, Math.round(pm10 * factor));
    const dayPm25 = Math.max(3, Math.round(pm25 * factor));
    return {
      dayLabel: label,
      isToday: i === 0,
      pm10: dayPm10,
      pm25: dayPm25,
      grade: calcGrade(dayPm10),
    };
  });
}

export function generateHourlyData(pm10: number, pm25: number): HourlyPoint[] {
  const hours = ["06시", "09시", "12시", "15시", "18시", "21시"];
  const pm10Factors = [0.85, 1.0, 1.15, 1.05, 0.95, 0.8];
  const pm25Factors = [0.9, 1.05, 1.1, 1.0, 0.9, 0.75];
  return hours.map((hour, i) => ({
    hour,
    pm10: Math.max(3, Math.round(pm10 * pm10Factors[i])),
    pm25: Math.max(2, Math.round(pm25 * pm25Factors[i])),
  }));
}
