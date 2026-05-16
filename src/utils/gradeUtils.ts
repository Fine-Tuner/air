export type Grade = "good" | "moderate" | "bad" | "veryBad";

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

export function calcGrade(pm10: number): Grade {
  if (pm10 <= 30) return "good";
  if (pm10 <= 80) return "moderate";
  if (pm10 <= 150) return "bad";
  return "veryBad";
}

export function calcGradePM25(pm25: number): Grade {
  if (pm25 <= 15) return "good";
  if (pm25 <= 35) return "moderate";
  if (pm25 <= 75) return "bad";
  return "veryBad";
}

export const GRADE_INFO: Record<Grade, GradeInfo> = {
  good: {
    grade: "good",
    label: "좋음",
    color: "#4fc3e8",
    bgGradient:
      "radial-gradient(ellipse 90% 55% at 50% -5%, rgba(80,190,240,0.20) 0%, transparent 65%), linear-gradient(175deg, #091820 0%, #0d1c24 45%, #111118 100%)",
    bgGradientLight:
      "radial-gradient(ellipse 90% 55% at 50% -5%, rgba(80,190,240,0.35) 0%, transparent 65%), linear-gradient(175deg, #ddf0f8 0%, #eaf6fc 50%, #f4faff 100%)",
  },
  moderate: {
    grade: "moderate",
    label: "보통",
    color: "#f0b93c",
    bgGradient:
      "radial-gradient(ellipse 80% 50% at 50% 0%, rgba(230,180,60,0.15) 0%, transparent 70%), linear-gradient(175deg, #1c1a0e 0%, #191508 40%, #111118 100%)",
    bgGradientLight:
      "radial-gradient(ellipse 80% 50% at 50% 0%, rgba(240,185,40,0.30) 0%, transparent 70%), linear-gradient(175deg, #fdf5d4 0%, #fef8e0 50%, #fffef5 100%)",
  },
  bad: {
    grade: "bad",
    label: "나쁨",
    color: "#f06040",
    bgGradient:
      "radial-gradient(ellipse 80% 50% at 50% 0%, rgba(240,90,50,0.16) 0%, transparent 70%), linear-gradient(175deg, #1f0e08 0%, #1a0a06 40%, #111118 100%)",
    bgGradientLight:
      "radial-gradient(ellipse 80% 50% at 50% 0%, rgba(240,90,50,0.25) 0%, transparent 70%), linear-gradient(175deg, #fde8e0 0%, #fef0ec 50%, #fff8f6 100%)",
  },
  veryBad: {
    grade: "veryBad",
    label: "매우나쁨",
    color: "#c0392b",
    bgGradient:
      "radial-gradient(ellipse 80% 50% at 50% 0%, rgba(192,57,43,0.20) 0%, transparent 70%), linear-gradient(175deg, #200808 0%, #180505 40%, #111118 100%)",
    bgGradientLight:
      "radial-gradient(ellipse 80% 50% at 50% 0%, rgba(192,57,43,0.22) 0%, transparent 70%), linear-gradient(175deg, #fde0de 0%, #feecea 50%, #fff7f6 100%)",
  },
};

export const HEALTH_MESSAGES: Record<Grade, string> = {
  good: "오늘은 마음껏 외출해도 좋아요. 야외 운동도 문제없어요 ☀️",
  moderate:
    "민감군(어린이·노인·호흡기 질환자)은 외출을 자제해 주세요. 마스크 착용을 권장해요 😷",
  bad: "오늘은 외출을 최소화하세요. 외출 시 KF94 마스크를 반드시 착용해 주세요 🚫",
  veryBad:
    "실외 활동을 삼가고 창문을 닫아 주세요. 공기청정기를 가동하고 KF94 마스크를 착용하세요 ⛔",
};

export const ACTION_CHIPS: Record<Grade, string[]> = {
  good: ["마스크 불필요", "환기 OK", "외출 OK"],
  moderate: ["마스크 권장", "장시간 환기 주의", "민감군 외출 자제"],
  bad: ["KF94 필수", "환기 금지", "외출 자제"],
  veryBad: ["KF94 필수", "환기 금지", "외출 금지"],
};

export const GOOD_LINE_COLOR: Record<Grade, string> = {
  good: "rgba(79,195,232,0.25)",
  moderate: "rgba(240,185,60,0.15)",
  bad: "rgba(240,96,64,0.12)",
  veryBad: "rgba(192,57,43,0.12)",
};

export const GOOD_TEXT_COLOR: Record<Grade, string> = {
  good: "rgba(79,195,232,0.6)",
  moderate: "rgba(240,185,60,0.4)",
  bad: "rgba(240,96,64,0.35)",
  veryBad: "rgba(192,57,43,0.35)",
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
