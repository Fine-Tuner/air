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
  textPrimary: "rgba(255,255,255,0.90)",
  textSecondary: "rgba(255,255,255,0.45)",
  textMuted: "rgba(255,255,255,0.28)",
  textFaint: "rgba(255,255,255,0.22)",
  divider: "rgba(255,255,255,0.10)",
  barTrack: "rgba(255,255,255,0.06)",
};

export const LIGHT_THEME: ThemeTokens = {
  cardBg: "rgba(255,255,255,0.80)",
  cardBorder: "rgba(0,0,0,0.07)",
  cardBg2: "rgba(255,255,255,0.62)",
  cardBorder2: "rgba(0,0,0,0.05)",
  textPrimary: "rgba(12,12,30,0.88)",
  textSecondary: "rgba(12,12,30,0.52)",
  textMuted: "rgba(12,12,30,0.36)",
  textFaint: "rgba(12,12,30,0.22)",
  divider: "rgba(0,0,0,0.08)",
  barTrack: "rgba(0,0,0,0.06)",
};

export function getTheme(isDark: boolean): ThemeTokens {
  return isDark ? DARK_THEME : LIGHT_THEME;
}
