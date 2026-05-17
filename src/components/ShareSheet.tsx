import { useEffect, useRef, useState } from "react";
import { MapPin } from "lucide-react";
import html2canvas from "html2canvas";
import type { StationData } from "../hooks/useAirQuality";
import type { Grade } from "../utils/gradeUtils";
import { GRADE_INFO, ACTION_CHIPS, HEALTH_MESSAGES } from "../utils/gradeUtils";
import { ShareCard } from "./ShareCard";

interface Props {
  open: boolean;
  onClose: () => void;
  current: StationData | null;
  displayName: string;
  grade: Grade;
  temp: number | null;
  isDark: boolean;
}

export function ShareSheet({
  open,
  onClose,
  current,
  displayName,
  grade,
  temp,
  isDark,
}: Props) {
  const captureRef = useRef<HTMLDivElement>(null);
  const [capturing, setCapturing] = useState(false);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const { color, label } = GRADE_INFO[grade];
  const pm25Info = GRADE_INFO[current?.pm25Grade ?? "good"];
  const chips = ACTION_CHIPS[grade];
  const message = HEALTH_MESSAGES[grade];

  async function handleShare() {
    if (!captureRef.current || capturing) return;
    setCapturing(true);
    try {
      const canvas = await html2canvas(captureRef.current, {
        scale: 2,
        useCORS: true,
        allowTaint: true,
        logging: false,
        backgroundColor: null,
      });

      const blob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob(
          (b) => (b ? resolve(b) : reject(new Error("capture failed"))),
          "image/png"
        );
      });

      const file = new File([blob], "air-quality.png", { type: "image/png" });

      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], title: `${displayName} 공기질` });
      } else {
        // Fallback: text share
        const text = [
          `📍 ${displayName} 현재 공기질`,
          `PM10: ${current?.pm10Value ?? "-"} μg/m³ (${label})`,
          `PM2.5: ${current?.pm25Value ?? "-"} μg/m³ (${pm25Info.label})`,
          ``,
          `미세먼지 가이드에서 확인하세요`,
        ].join("\n");

        if (navigator.share) {
          await navigator.share({ text });
        } else {
          await navigator.clipboard.writeText(text);
          alert("클립보드에 복사되었어요!");
        }
      }
    } catch {
      // user cancelled
    } finally {
      setCapturing(false);
      onClose();
    }
  }

  return (
    <>
      {/* Off-screen capture target — always in DOM so html2canvas can reach it */}
      <div
        style={{
          position: "fixed",
          left: -9999,
          top: 0,
          pointerEvents: "none",
          zIndex: -100,
        }}
      >
        <ShareCard
          ref={captureRef}
          current={current}
          displayName={displayName}
          grade={grade}
          temp={temp}
          isDark={isDark}
        />
      </div>

      {open && (
        <>
          {/* Dimmed overlay */}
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

          {/* Bottom sheet */}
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
              animation:
                "slideUpSheet 0.28s cubic-bezier(0.32,0.72,0,1) forwards",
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
              @keyframes spin {
                to { transform: rotate(360deg); }
              }
            `}</style>

            {/* Drag handle */}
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
                color: "rgba(255,255,255,0.50)",
                marginBottom: 20,
              }}
            >
              지금 화면을 이미지로 공유해요
            </div>

            {/* Preview card */}
            <div
              style={{
                background: "rgba(255,255,255,0.05)",
                border: "1px solid rgba(255,255,255,0.08)",
                borderRadius: 16,
                padding: "16px",
                marginBottom: 20,
                position: "relative",
                overflow: "hidden",
              }}
            >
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

              {/* Location */}
              <div
                style={{
                  fontSize: 11,
                  color: "rgba(255,255,255,0.40)",
                  marginBottom: 14,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
                  <MapPin size={11} color="rgba(255,255,255,0.40)" />
                  {displayName} · 지금
                </div>
              </div>

              {/* Metric row */}
              <div
                style={{
                  display: "flex",
                  gap: 10,
                  marginBottom: 12,
                }}
              >
                <div style={{ flex: 1, textAlign: "center" }}>
                  <div
                    style={{
                      fontSize: 18,
                      fontWeight: 800,
                      color,
                      letterSpacing: -0.5,
                      lineHeight: 1,
                      marginBottom: 3,
                    }}
                  >
                    {label}
                  </div>
                  <div
                    style={{
                      fontSize: 9,
                      color: "rgba(255,255,255,0.35)",
                      textTransform: "uppercase",
                      letterSpacing: 1.5,
                      marginBottom: 4,
                    }}
                  >
                    PM10
                  </div>
                  <div
                    style={{
                      fontSize: 13,
                      fontWeight: 700,
                      color,
                      opacity: 0.6,
                    }}
                  >
                    {current?.pm10Value ?? "—"}
                    <span style={{ fontSize: 9, marginLeft: 2 }}>μg/m³</span>
                  </div>
                </div>

                <div
                  style={{
                    width: 1,
                    background: "rgba(255,255,255,0.08)",
                    alignSelf: "stretch",
                  }}
                />

                <div style={{ flex: 1, textAlign: "center" }}>
                  <div
                    style={{
                      fontSize: 18,
                      fontWeight: 800,
                      color: pm25Info.color,
                      letterSpacing: -0.5,
                      lineHeight: 1,
                      marginBottom: 3,
                    }}
                  >
                    {pm25Info.label}
                  </div>
                  <div
                    style={{
                      fontSize: 9,
                      color: "rgba(255,255,255,0.35)",
                      textTransform: "uppercase",
                      letterSpacing: 1.5,
                      marginBottom: 4,
                    }}
                  >
                    PM2.5
                  </div>
                  <div
                    style={{
                      fontSize: 13,
                      fontWeight: 700,
                      color: pm25Info.color,
                      opacity: 0.6,
                    }}
                  >
                    {current?.pm25Value ?? "—"}
                    <span style={{ fontSize: 9, marginLeft: 2 }}>μg/m³</span>
                  </div>
                </div>
              </div>

              {/* Action chips */}
              <div
                style={{
                  display: "flex",
                  gap: 5,
                  flexWrap: "wrap",
                  justifyContent: "center",
                  marginBottom: 10,
                }}
              >
                {chips.map((chip) => (
                  <div
                    key={chip}
                    style={{
                      fontSize: 10,
                      fontWeight: 600,
                      color,
                      border: `1px solid ${color}44`,
                      background: `${color}14`,
                      borderRadius: 20,
                      padding: "3px 9px",
                    }}
                  >
                    #{chip}
                  </div>
                ))}
              </div>

              {/* Health message */}
              <div
                style={{
                  fontSize: 11,
                  color: "rgba(255,255,255,0.50)",
                  lineHeight: 1.5,
                  textAlign: "center",
                }}
              >
                {message}
              </div>
            </div>

            {/* Primary: share button */}
            <button
              onClick={handleShare}
              disabled={capturing}
              style={{
                width: "100%",
                padding: "15px 0",
                borderRadius: 14,
                background: capturing
                  ? "rgba(255,255,255,0.08)"
                  : `${color}22`,
                border: `1px solid ${capturing ? "rgba(255,255,255,0.12)" : color + "55"}`,
                fontSize: 15,
                fontWeight: 700,
                color: capturing ? "rgba(255,255,255,0.35)" : color,
                cursor: capturing ? "default" : "pointer",
                marginBottom: 10,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
                transition: "background 0.2s, border-color 0.2s",
              }}
            >
              {capturing ? (
                <>
                  <div
                    style={{
                      width: 14,
                      height: 14,
                      border: `2px solid ${color}33`,
                      borderTop: `2px solid ${color}`,
                      borderRadius: "50%",
                      animation: "spin 0.8s linear infinite",
                    }}
                  />
                  이미지 만드는 중...
                </>
              ) : (
                "공유하기"
              )}
            </button>

            {/* Secondary: cancel text link */}
            <button
              onClick={onClose}
              style={{
                width: "100%",
                padding: "10px 0",
                background: "none",
                border: "none",
                fontSize: 14,
                color: "rgba(255,255,255,0.38)",
                cursor: "pointer",
              }}
            >
              취소
            </button>
          </div>
        </>
      )}
    </>
  );
}
