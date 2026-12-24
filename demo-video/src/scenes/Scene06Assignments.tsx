import React from "react";
import { useCurrentFrame, useVideoConfig, spring, interpolate, Audio, staticFile } from "remotion";
import { SceneHeader } from "../components/SceneHeader";
import { BrowserFrame } from "../components/BrowserFrame";
import { TOKENS, sansFont, monoFont } from "../constants";

export const Scene06Assignments: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const entrance = spring({ frame, fps, config: { damping: 15 } });

  const printSlide = spring({
    frame: frame - 60,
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
      <Audio src={staticFile("audio/scene-06-assignments.wav")} />

      <SceneHeader
        section="PRD FR-04 • BR-02 • BR-03"
        title="Penugasan Teknisi & Cetak Job Card Resmi"
        subtitle="Kepala Regu (KR) menetapkan teknisi per pekerjaan, job card resmi dicetak untuk instruksi di bengkel"
        tags={["Peran Kepala Regu", "Print View Job Card", "Semua Bertugas → DITUGASKAN"]}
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
        {/* Left: Assignment Board */}
        <div style={{ flex: 1.2, position: "relative" }}>
          <BrowserFrame
            screenshot="screenshots/assignments_1440.png"
            url="http://localhost:3000/assignments"
            width={980}
            height={820}
            style={{ width: "100%", height: "100%" }}
          />

          <div
            style={{
              position: "absolute",
              bottom: 30,
              left: 24,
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
                1 PEKERJAAN = 1 TEKNISI
              </div>
              <div style={{ fontSize: 12, color: "#CCCCCC" }}>
                Distribusi beban kerja teknisi terpantau secara transparan
              </div>
            </div>
          </div>
        </div>

        {/* Right: Job Card Print View */}
        <div
          style={{
            flex: 0.9,
            position: "relative",
            opacity: printSlide,
            transform: `translateX(${interpolate(printSlide, [0, 1], [40, 0])}px)`,
          }}
        >
          <BrowserFrame
            screenshot="screenshots/job_card_print_1440.png"
            url="http://localhost:3000/work-orders/1/job-card"
            width={720}
            height={820}
            style={{ width: "100%", height: "100%" }}
          />

          <div
            style={{
              position: "absolute",
              top: 70,
              right: 20,
              backgroundColor: TOKENS.surface,
              border: `1.5px solid ${TOKENS.borderStrong}`,
              padding: "10px 18px",
              borderRadius: 14,
              boxShadow: "0 8px 24px rgba(0,0,0,0.08)",
              zIndex: 30,
            }}
          >
            <div style={{ fontSize: 11, fontWeight: 700, color: TOKENS.inkSecondary }}>
              FORMAT CETAK RESMI
            </div>
            <div style={{ fontSize: 14, fontWeight: 800, color: TOKENS.primaryText }}>
              Job Card Siap Cetak & Barcode
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
