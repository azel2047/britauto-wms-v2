import React from "react";
import { useCurrentFrame, useVideoConfig, spring, interpolate, Audio, staticFile } from "remotion";
import { SceneHeader } from "../components/SceneHeader";
import { BrowserFrame } from "../components/BrowserFrame";
import { TOKENS, sansFont, monoFont } from "../constants";

export const Scene14Kpi: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const entrance = spring({ frame, fps, config: { damping: 15 } });

  const formulaSlide = spring({
    frame: frame - 50,
    fps,
    config: { damping: 14 },
  });

  return (
    <div
      style={{
        flex: 1,
        width: "100%",
        height: "100%",
        backgroundColor: TOKENS.canvas,
        display: "flex",
        flexDirection: "column",
        fontFamily: sansFont,
        position: "relative",
        overflow: "hidden",
      }}
    >
      <Audio src={staticFile("audio/scene-14-kpi.wav")} />

      <SceneHeader
        section="PRD FR-12 • BR-06 • BR-07"
        title="Kinerja & Bonus Teknisi Transparan Tanpa Hitung Manual"
        subtitle="Produktivitas & efisiensi dihitung otomatis dari time log nyata. Bonus aktif jika produktivitas > 40% (ambang diatur Pemilik)"
        tags={["Nol Menit Hitung Manual", "Bonus Produktivitas > 40%", "Efisiensi Standar / Aktual"]}
      />

      <div
        style={{
          position: "absolute",
          top: 150,
          left: 72,
          right: 72,
          bottom: 40,
          display: "flex",
          gap: 32,
          opacity: entrance,
          transform: `translateY(${interpolate(entrance, [0, 1], [30, 0])}px)`,
        }}
      >
        {/* Left: Performance Dashboard Screen */}
        <div style={{ flex: 1.3, position: "relative" }}>
          <BrowserFrame
            screenshot="screenshots/performance_1440.png"
            url="http://localhost:3000/performance"
            width={1060}
            height={820}
            style={{ width: "100%", height: "100%" }}
          />

          <div
            style={{
              position: "absolute",
              bottom: 30,
              left: 30,
              backgroundColor: TOKENS.ink,
              color: "#FFFFFF",
              padding: "12px 20px",
              borderRadius: 16,
              boxShadow: "0 12px 32px rgba(0,0,0,0.25)",
              display: "flex",
              alignItems: "center",
              gap: 12,
              zIndex: 30,
            }}
          >
            <div
              style={{
                width: 10,
                height: 10,
                borderRadius: "50%",
                backgroundColor: TOKENS.accent,
              }}
            />
            <div>
              <div style={{ fontSize: 13, fontWeight: 700, fontFamily: monoFont }}>
                OBYEKTIF & BEBAS SENGKETA
              </div>
              <div style={{ fontSize: 12, color: "#CCCCCC" }}>
                Data waktu riil menutup celah manipulasi klaim jam kerja
              </div>
            </div>
          </div>
        </div>

        {/* Right: Formulas & Rules Card */}
        <div
          style={{
            flex: 0.9,
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            opacity: formulaSlide,
            transform: `translateX(${interpolate(formulaSlide, [0, 1], [40, 0])}px)`,
          }}
        >
          <div
            style={{
              backgroundColor: TOKENS.surface,
              borderRadius: 24,
              border: `1.5px solid ${TOKENS.border}`,
              padding: 28,
              boxShadow: "0 16px 48px rgba(0, 0, 0, 0.05)",
              display: "flex",
              flexDirection: "column",
              gap: 20,
            }}
          >
            <div style={{ fontSize: 20, fontWeight: 800, color: TOKENS.ink }}>
              Rumus Baku Sesuai PRD
            </div>

            {/* Formula 1: Produktivitas & Bonus */}
            <div
              style={{
                padding: "18px",
                borderRadius: 18,
                backgroundColor: TOKENS.surfaceInset,
                border: `1px solid ${TOKENS.border}`,
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: 6,
                }}
              >
                <span style={{ fontSize: 15, fontWeight: 800, color: TOKENS.ink }}>
                  Produktivitas (BR-06)
                </span>
                <span
                  style={{
                    backgroundColor: TOKENS.primaryText,
                    color: "#FFFFFF",
                    fontSize: 11,
                    fontWeight: 700,
                    padding: "3px 10px",
                    borderRadius: 9999,
                    fontFamily: monoFont,
                  }}
                >
                  Dasar Bonus
                </span>
              </div>
              <div style={{ fontSize: 14, fontFamily: monoFont, color: TOKENS.primaryText, fontWeight: 700 }}>
                Jam Produktif ÷ Jam Tersedia (160j) × 100%
              </div>
              <div style={{ fontSize: 12, color: TOKENS.inkSecondary, marginTop: 6 }}>
                Berhak bonus jika Produktivitas {">"} Ambang (Default 40%, dapat diatur Pemilik).
              </div>
            </div>

            {/* Formula 2: Efisiensi */}
            <div
              style={{
                padding: "18px",
                borderRadius: 18,
                backgroundColor: TOKENS.surfaceInset,
                border: `1px solid ${TOKENS.border}`,
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: 6,
                }}
              >
                <span style={{ fontSize: 15, fontWeight: 800, color: TOKENS.ink }}>
                  Efisiensi Waktu (BR-07)
                </span>
                <span
                  style={{
                    backgroundColor: TOKENS.ink,
                    color: "#FFFFFF",
                    fontSize: 11,
                    fontWeight: 700,
                    padding: "3px 10px",
                    borderRadius: 9999,
                    fontFamily: monoFont,
                  }}
                >
                  Standar vs Aktual
                </span>
              </div>
              <div style={{ fontSize: 14, fontFamily: monoFont, color: TOKENS.ink, fontWeight: 700 }}>
                Waktu Standar ÷ Waktu Aktual × 100%
              </div>
              <div style={{ fontSize: 12, color: TOKENS.inkSecondary, marginTop: 6 }}>
                Nilai {">"} 100% menandakan pengerjaan lebih cepat dari estimasi standar.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
