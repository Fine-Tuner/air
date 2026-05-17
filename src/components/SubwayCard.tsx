import { ChevronRight } from "lucide-react";
import type { ThemeTokens } from "../utils/themeUtils";
import { GRADE_INFO } from "../utils/gradeUtils";
import type { NearestSubwayData } from "../hooks/useNearestSubway";

const LINE_COLORS: Record<string, string> = {
  "1호선": "#0052A4",
  "2호선": "#00A84D",
  "3호선": "#EF7C1C",
  "4호선": "#00A5DE",
  "5호선": "#996CAC",
  "6호선": "#CD7C2F",
  "7호선": "#747F00",
  "8호선": "#E6186C",
  "9호선": "#BDB092",
};

function lineNumber(slineNm: string): string {
  const m = /^(\d+)/.exec(slineNm ?? "");
  return m ? m[1] : (slineNm ?? "?").charAt(0);
}

function SubwayGlyph({ size = 14, color = "currentColor" }: { size?: number; color?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ flexShrink: 0 }}
    >
      <rect x="5" y="3" width="14" height="15" rx="4" />
      <path d="M5 13h14" />
      <circle cx="9" cy="15.5" r="0.8" fill={color} stroke="none" />
      <circle cx="15" cy="15.5" r="0.8" fill={color} stroke="none" />
      <path d="m8 18-2 3" />
      <path d="m16 18 2 3" />
    </svg>
  );
}

function LineBadge({ line, size = 14 }: { line: string; size?: number }) {
  const bg = LINE_COLORS[line] ?? "#888";
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        width: size,
        height: size,
        borderRadius: "50%",
        background: bg,
        color: "#fff",
        fontSize: size * 0.62,
        fontWeight: 800,
        lineHeight: 1,
        flexShrink: 0,
      }}
    >
      {lineNumber(line)}
    </span>
  );
}

interface Props {
  subway: NearestSubwayData;
  t: ThemeTokens;
  isDark?: boolean;
}

export function SubwayCard({ subway, t }: Props) {
  const gradeInfo = GRADE_INFO[subway.pm25Grade];
  const accentColor = gradeInfo.color;

  return (
    <div
      style={{
        background: t.cardBg,
        border: `1px solid ${t.cardBorder}`,
        borderRadius: 14,
        padding: "8px 12px 10px",
        marginBottom: 10,
        cursor: "pointer",
        transition: "background 0.2s, border-color 0.2s",
      }}
    >
      <div
        style={{
          fontSize: 9,
          textTransform: "uppercase",
          letterSpacing: 1.8,
          color: t.textMuted,
          fontWeight: 600,
          marginBottom: 6,
        }}
      >
        가장 가까운 지하역사 측정소가 있는 곳
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
      <span style={{ color: accentColor, display: "inline-flex" }}>
        <SubwayGlyph size={14} color={accentColor} />
      </span>

      <LineBadge line={subway.line} size={14} />

      <div
        style={{
          flex: 1,
          minWidth: 0,
          display: "flex",
          alignItems: "baseline",
          gap: 6,
          whiteSpace: "nowrap",
          overflow: "hidden",
        }}
      >
        <span
          style={{
            fontSize: 14,
            fontWeight: 700,
            color: t.textPrimary,
            letterSpacing: -0.3,
            overflow: "hidden",
            textOverflow: "ellipsis",
          }}
        >
          {subway.stationName}
        </span>
        <span style={{ fontSize: 11, color: t.textFaint, flexShrink: 0 }}>
          도보 {subway.walkMin}분
        </span>
      </div>

      <span
        style={{
          fontSize: 10,
          fontWeight: 700,
          color: accentColor,
          padding: "2px 6px",
          background: `${accentColor}1a`,
          borderRadius: 5,
          flexShrink: 0,
        }}
      >
        {subway.statusLabel}
      </span>

      <span
        style={{
          fontSize: 18,
          fontWeight: 800,
          color: accentColor,
          fontVariantNumeric: "tabular-nums",
          letterSpacing: -0.6,
          minWidth: 26,
          textAlign: "right",
          flexShrink: 0,
        }}
      >
        {subway.pm25}
      </span>

      <span style={{ color: t.textFaint, display: "inline-flex", flexShrink: 0 }}>
        <ChevronRight size={12} />
      </span>
      </div>
    </div>
  );
}
