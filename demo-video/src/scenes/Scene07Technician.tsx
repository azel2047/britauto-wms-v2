import React from "react";
import { useCurrentFrame, useVideoConfig, spring, interpolate, Audio, staticFile } from "remotion";
import { SceneHeader } from "../components/SceneHeader";
import { MobileFrame } from "../components/MobileFrame";
import { TOKENS, sansFont, monoFont } from "../constants";

export const Scene07Technician: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const entrance = spring({ frame, fps, config: { damping: 15 } });

  const secondPhone = spring({
    frame: frame - 40,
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
      <Audio src={staticFile("audio/scene-07-technician.wav")} />

      <SceneHeader
        section="PRD FR-05 • BR-06 • BR-07"
        title="Antarmuka Sentuh Teknisi: Clock On / Off Real-Time"
        subtitle="Dirancang khusus untuk layar HP/tablet bengkel: tombol sentuh besar (≥ 64px), waktu server, jeda tunggu part"
        tags={["Touch Target ≥ 64px", "Waktu Otomatis Server", "Tombol Tunggu Part"]}
      />

      <div
        style={{
          position: "absolute",
          top: 150,
          left: 72,
          right: 72,
          bottom: 40,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 60,
          opacity: entrance,
          transform: `translateY(${interpolate(entrance, [0, 1], [30, 0])}px)`,
        }}
      >
        {/* Left Mobile: Technician Dashboard */}
        <div style={{ position: "relative" }}>
          <MobileFrame
            screenshot="screenshots/dashboard_TK_390.png"
            width={380}
            height={760}
          />
          <div
            style={{
              position: "absolute",
              top: 100,
              left: -160,
              backgroundColor: TOKENS.surface,
              border: `1.5px solid ${TOKENS.borderStrong}`,
              padding: "12px 18px",
              borderRadius: 14,
              boxShadow: "0 8px 24px rgba(0,0,0,0.08)",
              zIndex: 40,
              width: 170,
            }}
          >
            <div style={{ fontSize: 11, fontWeight: 700, color: TOKENS.inkSecondary }}>
              PERAN TEKNISI (TK)
            </div>
            <div style={{ fontSize: 13, fontWeight: 800, color: TOKENS.primaryText }}>
              Hanya Pekerjaan Milik Sendiri
            </div>
          </div>
        </div>

        {/* Right Mobile: Active Job & Clock Control */}
        <div
          style={{
            position: "relative",
            opacity: secondPhone,
            transform: `scale(${interpolate(secondPhone, [0, 1], [0.95, 1])})`,
          }}
        >
          <MobileFrame
            screenshot="screenshots/technician_jobs_390.png"
            width={380}
            height={760}
          />

          <div
            style={{
              position: "absolute",
              bottom: 120,
              right: -180,
              backgroundColor: TOKENS.ink,
              color: "#FFFFFF",
              padding: "14px 20px",
              borderRadius: 16,
              boxShadow: "0 12px 32px rgba(0,0,0,0.25)",
              zIndex: 40,
              width: 200,
            }}
          >
            <div style={{ fontSize: 11, fontWeight: 700, color: TOKENS.accent, fontFamily: monoFont }}>
              LOG WAKTU KERJA
            </div>
            <div style={{ fontSize: 13, fontWeight: 700, marginTop: 4 }}>
              Status "Tunggu Part" tidak dihitung sebagai jam produktif
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
