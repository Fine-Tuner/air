import { useState, useEffect, useRef } from "react";
import type { Grade } from "../utils/gradeUtils";
import { GRADE_INFO, HEALTH_MESSAGES, ACTION_CHIPS, RESEARCH_SUMMARY, RESEARCH_DETAIL } from "../utils/gradeUtils";
import { getTheme } from "../utils/themeUtils";

interface Props {
  grade: Grade;
  pm25Grade?: Grade;
  isDark: boolean;
}

const DocIcon = ({ color }: { color: string }) => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
    <polyline points="14 2 14 8 20 8" />
    <line x1="16" y1="13" x2="8" y2="13" />
    <line x1="16" y1="17" x2="8" y2="17" />
  </svg>
);

const BAD_GRADES = new Set<Grade>(["bad", "veryBad", "hazardous", "worst"]);
const CHAR_SPEED = 60;

export function HealthGuide({ grade, pm25Grade, isDark }: Props) {
  const [modalOpen, setModalOpen] = useState(false);
  const [typedText, setTypedText] = useState('');
  const [typingDone, setTypingDone] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const revealRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const { color } = GRADE_INFO[grade];
  const chips = ACTION_CHIPS[grade];
  const message = HEALTH_MESSAGES[grade];
  const t = getTheme(isDark);

  const researchGrade = (pm25Grade && BAD_GRADES.has(pm25Grade) && !BAD_GRADES.has(grade))
    ? pm25Grade
    : grade;
  const summary = RESEARCH_SUMMARY[researchGrade];
  const detail = RESEARCH_DETAIL[researchGrade];

  useEffect(() => {
    // Clear any running timers
    if (intervalRef.current) clearInterval(intervalRef.current);
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    if (revealRef.current) clearTimeout(revealRef.current);

    setTypedText('');
    setTypingDone(false);

    let i = 0;
    timeoutRef.current = setTimeout(() => {
      intervalRef.current = setInterval(() => {
        i++;
        setTypedText(message.slice(0, i));
        if (i >= message.length) {
          clearInterval(intervalRef.current!);
          intervalRef.current = null;
          revealRef.current = setTimeout(() => setTypingDone(true), 300);
        }
      }, CHAR_SPEED);
    }, 200);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      if (revealRef.current) clearTimeout(revealRef.current);
    };
  }, [grade]);

  return (
    <>
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 10, justifyContent: "center" }}>
        {chips.map((chip) => (
          <div
            key={chip}
            style={{
              borderRadius: 20,
              padding: "5px 12px",
              fontSize: 11,
              fontWeight: 600,
              border: `1px solid ${color}44`,
              background: `${color}14`,
              color,
              letterSpacing: 0.2,
              transition: "all 0.4s",
            }}
          >
            #{chip}
          </div>
        ))}
      </div>

      <div
        style={{
          background: t.cardBg2,
          border: `1px solid ${t.cardBorder2}`,
          borderRadius: 16,
          padding: "14px 16px",
          marginBottom: 10,
          backdropFilter: "blur(8px)",
          WebkitBackdropFilter: "blur(8px)",
          position: "relative",
          overflow: "hidden",
          transition: "background 0.4s, border-color 0.4s",
        }}
      >
        <div
          style={{
            position: "absolute",
            left: 0, top: "20%", bottom: "20%",
            width: 3, borderRadius: "0 3px 3px 0",
            background: `linear-gradient(180deg, ${color}00, ${color}aa, ${color}00)`,
          }}
        />
        <div style={{ fontSize: 9, textTransform: "uppercase", letterSpacing: 1.8, color: t.textMuted, marginBottom: 6, paddingLeft: 10, fontWeight: 600, transition: "color 0.4s" }}>
          건강 가이드
        </div>
        <div style={{ fontSize: 13, color: t.textPrimary, lineHeight: 1.6, paddingLeft: 10, minHeight: 21, transition: "color 0.4s" }}>
          {typedText}
          {!typingDone && <span className="type-cursor" />}
        </div>
      </div>

      {summary && detail && (
        <div
          style={{
            background: `${color}10`,
            border: `1px solid ${color}28`,
            borderRadius: 12,
            padding: "12px 14px",
            marginBottom: 10,
            display: "flex",
            alignItems: "flex-start",
            gap: 10,
            // Blur reveal transition
            filter: typingDone ? "blur(0px)" : "blur(8px)",
            opacity: typingDone ? 1 : 0,
            transform: typingDone ? "translateY(0)" : "translateY(4px)",
            transition: "filter 0.6s cubic-bezier(0.22,1,0.36,1), opacity 0.5s ease, transform 0.5s cubic-bezier(0.22,1,0.36,1)",
            pointerEvents: typingDone ? "auto" : "none",
          }}
        >
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 9, textTransform: "uppercase", letterSpacing: 1.5, color: `${color}bb`, marginBottom: 5, fontWeight: 600 }}>
              연구 요약
            </div>
            <div style={{ fontSize: 12, color: isDark ? "rgba(255,255,255,0.72)" : "rgba(0,0,0,0.65)", lineHeight: 1.65 }}>
              {summary}
            </div>
          </div>
          <button
            onClick={() => setModalOpen(true)}
            title="상세 연구 보기"
            style={{
              width: 32,
              height: 32,
              borderRadius: 8,
              background: `${color}20`,
              border: `1px solid ${color}35`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
              cursor: "pointer",
              padding: 0,
              // Icon pop-in transition (slightly delayed)
              opacity: typingDone ? 1 : 0,
              transform: typingDone ? "scale(1)" : "scale(0.7)",
              transition: "opacity 0.35s ease 0.15s, transform 0.35s cubic-bezier(0.34,1.56,0.64,1) 0.15s",
            }}
          >
            <DocIcon color={color} />
          </button>
        </div>
      )}

      {modalOpen && detail && (
        <div
          onClick={() => setModalOpen(false)}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.7)",
            backdropFilter: "blur(6px)",
            WebkitBackdropFilter: "blur(6px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 24,
            zIndex: 200,
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: isDark ? "#141e36" : "#ffffff",
              border: `1px solid ${isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.08)"}`,
              borderRadius: 20,
              width: "100%",
              maxWidth: 360,
              maxHeight: "80vh",
              overflowY: "auto",
              padding: 20,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <div style={{ width: 32, height: 32, borderRadius: 8, background: `${color}20`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <DocIcon color={color} />
                </div>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 700, color: isDark ? "#fff" : "#111" }}>{detail.title}</div>
                  <div style={{ fontSize: 11, color: isDark ? "rgba(255,255,255,0.45)" : "rgba(0,0,0,0.45)", marginTop: 2 }}>건강 영향 연구</div>
                </div>
              </div>
              <button
                onClick={() => setModalOpen(false)}
                style={{
                  width: 28, height: 28, borderRadius: "50%",
                  background: isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.06)",
                  border: "none", cursor: "pointer",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  color: isDark ? "rgba(255,255,255,0.6)" : "rgba(0,0,0,0.5)",
                  fontSize: 14,
                }}
              >
                ✕
              </button>
            </div>

            <div style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: 1.6, color: isDark ? "rgba(255,255,255,0.4)" : "rgba(0,0,0,0.4)", fontWeight: 600, marginBottom: 8 }}>
                단기 노출 영향
              </div>
              <div style={{ fontSize: 13, color: isDark ? "rgba(255,255,255,0.8)" : "rgba(0,0,0,0.75)", lineHeight: 1.7 }}>
                {detail.description}
              </div>
            </div>

            <div style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: 1.6, color: isDark ? "rgba(255,255,255,0.4)" : "rgba(0,0,0,0.4)", fontWeight: 600, marginBottom: 8 }}>
                주요 수치
              </div>
              {detail.stats.map((s) => (
                <div
                  key={s.label}
                  style={{
                    display: "flex", alignItems: "center", gap: 10,
                    padding: "8px 0",
                    borderBottom: `1px solid ${isDark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.05)"}`,
                  }}
                >
                  <span style={{ flex: 1, fontSize: 12, color: isDark ? "rgba(255,255,255,0.6)" : "rgba(0,0,0,0.55)" }}>{s.label}</span>
                  <span style={{ fontSize: 12, fontWeight: 600, color }}>{s.value}</span>
                </div>
              ))}
            </div>

            <div style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: 1.6, color: isDark ? "rgba(255,255,255,0.4)" : "rgba(0,0,0,0.4)", fontWeight: 600, marginBottom: 8 }}>
                권고 행동
              </div>
              <div style={{ fontSize: 13, color: isDark ? "rgba(255,255,255,0.8)" : "rgba(0,0,0,0.75)", lineHeight: 1.7 }}>
                {detail.action}
              </div>
            </div>

            <div
              style={{
                display: "inline-block",
                padding: "3px 8px",
                borderRadius: 6,
                fontSize: 10,
                background: isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.05)",
                color: isDark ? "rgba(255,255,255,0.4)" : "rgba(0,0,0,0.4)",
              }}
            >
              출처: {detail.source}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
