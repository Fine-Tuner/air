export interface ThemeTokens {
  /* 카드 */
  cardBg: string;
  cardBorder: string;
  cardBg2: string;
  cardBorder2: string;
  /* 텍스트 */
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  textFaint: string;
  /* 구분선 */
  divider: string;
  /* 바 배경 */
  barTrack: string;
}

export const DARK_THEME: ThemeTokens = {
  cardBg: "rgba(255,255,255,0.055)",
  cardBorder: "rgba(255,255,255,0.10)",
  cardBg2: "rgba(255,255,255,0.04)",
  cardBorder2: "rgba(255,255,255,0.07)",
  textPrimary: "rgb(255,255,255)",
  textSecondary: "rgb(255,255,255)",
  textMuted: "rgb(255,255,255)",
  textFaint: "rgb(255,255,255)",
  divider: "rgba(255,255,255,0.10)",
  barTrack: "rgba(255,255,255,0.06)",
};

export const LIGHT_THEME: ThemeTokens = {
  cardBg: "rgba(255,255,255,0.80)",
  cardBorder: "rgba(0,0,0,0.07)",
  cardBg2: "rgba(255,255,255,0.62)",
  cardBorder2: "rgba(0,0,0,0.05)",
  textPrimary: "rgb(12,12,30)",
  textSecondary: "rgb(12,12,30)",
  textMuted: "rgb(12,12,30)",
  textFaint: "rgb(12,12,30)",
  divider: "rgba(0,0,0,0.08)",
  barTrack: "rgba(0,0,0,0.06)",
};

export function getTheme(isDark: boolean): ThemeTokens {
  return isDark ? DARK_THEME : LIGHT_THEME;
}
