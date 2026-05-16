import { useEffect } from "react";
import type { StationData } from "../hooks/useAirQuality";
import { GRADE_INFO } from "../utils/gradeUtils";

interface Props {
  open: boolean;
  onClose: () => void;
  current: StationData | null;
  displayName: string;
}

export function ShareSheet({ open, onClose, current, displayName }: Props) {
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  if (!open) return null;

  const grade = current?.pm10Grade ?? "good";
  const { color, label } = GRADE_INFO[grade];
  const pm25Info = GRADE_INFO[current?.pm25Grade ?? "good"];

  async function handleShare() {
    const text = [
      `📍 ${displayName} 현재 공기질`,
      `PM10: ${current?.pm10Value ?? "-"} μg/m³ (${label})`,
      `PM2.5: ${current?.pm25Value ?? "-"} μg/m³ (${pm25Info.label})`,
      ``,
      `미세먼지 가이드에서 확인하세요`,
    ].join("\n");

    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const toss = (window as any).__TOSS_BRIDGE__;
      if (toss?.share) {
        await toss.share({ text });
      } else if (navigator.share) {
        await navigator.share({ text });
      } else {
        await navigator.clipboard.writeText(text);
        alert("클립보드에 복사되었어요!");
      }
    } catch {
      // 사용자 취소
    }
    onClose();
  }

  return (
    <>
      {/* 딤드 오버레이 */}
      <div
        onClick={onClose}
        style={{
          position: "fixed",
          inset: 0,
          background: "rgba(0,0,0,0.50)",
          zIndex: 99,
          animation: "fadeInOverlay 0.2s ease forwards",
        }}
      />

      {/* 바텀 시트 */}
      <div
        style={{
          position: "fixed",
          bottom: 0,
          left: "50%",
          transform: "translateX(-50%)",
          width: "100%",
          maxWidth: 480,
          background:
            "linear-gradient(180deg, rgba(22,22,32,0.98) 0%, rgba(18,18,26,1) 100%)",
          border: "1px solid rgba(255,255,255,0.10)",
          borderRadius: "22px 22px 0 0",
          padding: "20px 20px 44px",
          zIndex: 100,
          backdropFilter: "blur(20px)",
          WebkitBackdropFilter: "blur(20px)",
          animation: "slideUpSheet 0.28s cubic-bezier(0.32,0.72,0,1) forwards",
        }}
      >
        <style>{`
          @keyframes slideUpSheet {
            from { transform: translateX(-50%) translateY(100%); }
            to   { transform: translateX(-50%) translateY(0); }
          }
          @keyframes fadeInOverlay {
            from { opacity: 0; }
            to   { opacity: 1; }
          }
        `}</style>

        {/* 드래그 핸들 */}
        <div
          style={{
            width: 36,
            height: 4,
            background: "rgba(255,255,255,0.15)",
            borderRadius: 2,
            margin: "0 auto 20px",
          }}
        />

        <div
          style={{
            fontSize: 16,
            fontWeight: 700,
            color: "rgba(255,255,255,0.92)",
            marginBottom: 4,
          }}
        >
          공기질 공유하기
        </div>
        <div
          style={{
            fontSize: 12,
            color: "rgba(255,255,255,0.38)",
            marginBottom: 20,
          }}
        >
          현재 위치의 미세먼지 정보를 공유해요
        </div>

        {/* 미리보기 카드 */}
        <div
          style={{
            background: "rgba(255,255,255,0.05)",
            border: "1px solid rgba(255,255,255,0.08)",
            borderRadius: 14,
            padding: "16px",
            marginBottom: 16,
            position: "relative",
            overflow: "hidden",
          }}
        >
          {/* 상단 글로우 */}
          <div
            style={{
              position: "absolute",
              top: 0,
              left: "20%",
              right: "20%",
              height: 1,
              background: `linear-gradient(90deg, transparent, ${color}66, transparent)`,
            }}
          />

          <div
            style={{
              fontSize: 11,
              color: "rgba(255,255,255,0.40)",
              marginBottom: 14,
            }}
          >
            📍 {displayName} · 지금
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-end",
            }}
          >
            <div>
              <div
                style={{
                  fontSize: 8,
                  color: "rgba(255,255,255,0.30)",
                  letterSpacing: 1,
                  textTransform: "uppercase",
                  marginBottom: 3,
                }}
              >
                PM10
              </div>
              <div style={{ fontSize: 14, fontWeight: 700, color }}>
                {current?.pm10Value ?? "—"}{" "}
                <span
                  style={{
                    fontSize: 11,
                    fontWeight: 500,
                    opacity: 0.6,
                  }}
                >
                  {label}
                </span>
              </div>
            </div>

            <div>
              <div
                style={{
                  fontSize: 8,
                  color: "rgba(255,255,255,0.30)",
                  letterSpacing: 1,
                  textTransform: "uppercase",
                  marginBottom: 3,
                }}
              >
                PM2.5
              </div>
              <div style={{ fontSize: 14, fontWeight: 700, color: pm25Info.color }}>
                {current?.pm25Value ?? "—"}{" "}
                <span style={{ fontSize: 11, fontWeight: 500, opacity: 0.6 }}>
                  {pm25Info.label}
                </span>
              </div>
            </div>

            <div
              style={{
                fontSize: 20,
                fontWeight: 800,
                color,
                letterSpacing: -0.5,
              }}
            >
              {label}
            </div>
          </div>
        </div>

        {/* 버튼 */}
        <div style={{ display: "flex", gap: 10 }}>
          <button
            onClick={onClose}
            style={{
              flex: 1,
              padding: "13px 0",
              borderRadius: 12,
              background: "rgba(255,255,255,0.07)",
              border: "1px solid rgba(255,255,255,0.10)",
              fontSize: 14,
              fontWeight: 600,
              color: "rgba(255,255,255,0.65)",
              cursor: "pointer",
            }}
          >
            취소
          </button>
          <button
            onClick={handleShare}
            style={{
              flex: 2,
              padding: "13px 0",
              borderRadius: 12,
              background: `${color}22`,
              border: `1px solid ${color}55`,
              fontSize: 14,
              fontWeight: 700,
              color,
              cursor: "pointer",
              position: "relative",
              overflow: "hidden",
            }}
          >
            공유하기
          </button>
        </div>
      </div>
    </>
  );
}
