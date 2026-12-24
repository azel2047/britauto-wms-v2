import React from "react";
import { useCurrentFrame, useVideoConfig, spring, interpolate, Audio, staticFile } from "remotion";
import { SceneHeader } from "../components/SceneHeader";
import { BrowserFrame } from "../components/BrowserFrame";
import { TOKENS, sansFont, monoFont } from "../constants";

export const Scene08WaitingRoom: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const entrance = spring({ frame, fps, config: { damping: 15 } });

  const pulse = Math.sin((frame / 30) * Math.PI) * 0.2 + 0.8;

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
      <Audio src={staticFile("audio/scene-08-waitingroom.wav")} />

      <SceneHeader
        section="PRD FR-06 • Layar TV Publik"
        title="Layar Ruang Tunggu Real-Time & Privasi Pelanggan"
        subtitle="Layar TV publik tanpa login: plat nomor tersamar (B 12** JAG), status ramah pelanggan, update via SSE"
        tags={["Server-Sent Events (SSE)", "Plat Tersamar Privasi", "Nol Data Pribadi di API"]}
      />

      <div
        style={{
          position: "absolute",
          top: 150,
          left: 72,
          right: 72,
          bottom: 40,
          display: "flex",
          justifyContent: "center",
          opacity: entrance,
          transform: `translateY(${interpolate(entrance, [0, 1], [30, 0])}px)`,
        }}
      >
        <div style={{ width: 1400, height: "100%", position: "relative" }}>
          {/* TV Frame Mockup */}
          <div
            style={{
              width: "100%",
              height: "100%",
              backgroundColor: "#111111",
              borderRadius: 28,
              padding: 16,
              boxShadow: "0 28px 80px rgba(0, 0, 0, 0.24)",
              position: "relative",
              boxSizing: "border-box",
            }}
          >
            {/* Live Indicator Pill */}
            <div
              style={{
                position: "absolute",
                top: 32,
                right: 36,
                zIndex: 40,
                backgroundColor: "rgba(0, 0, 0, 0.75)",
                backdropFilter: "blur(8px)",
                padding: "8px 18px",
                borderRadius: 9999,
                display: "flex",
                alignItems: "center",
                gap: 10,
                border: "1px solid rgba(255,255,255,0.15)",
              }}
            >
              <div
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: "50%",
                  backgroundColor: "#22C55E",
                  opacity: pulse,
                }}
              />
              <span
                style={{
                  color: "#FFFFFF",
                  fontSize: 12,
                  fontWeight: 700,
                  fontFamily: monoFont,
                  letterSpacing: "0.05em",
                }}
              >
                LIVE SSE CONNECTION
              </span>
            </div>

            <BrowserFrame
              screenshot="screenshots/waiting_room_1440.png"
              url="http://localhost:3000/waiting-room"
              width={1368}
              height={760}
              style={{ width: "100%", height: "100%" }}
            />
          </div>

          {/* Privacy Callout */}
          <div
            style={{
              position: "absolute",
              bottom: 40,
              left: 40,
              backgroundColor: TOKENS.surface,
              border: `1.5px solid ${TOKENS.borderStrong}`,
              padding: "14px 22px",
              borderRadius: 18,
              boxShadow: "0 12px 32px rgba(0,0,0,0.15)",
              zIndex: 40,
              maxWidth: 380,
            }}
          >
            <div style={{ fontSize: 11, fontWeight: 700, color: TOKENS.primaryText }}>
              KEPATUHAN UU PDP
            </div>
            <div style={{ fontSize: 13, fontWeight: 700, color: TOKENS.ink, marginTop: 4 }}>
              Nama, telepon, dan alamat customer tidak pernah disertakan dalam payload respons API publik.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
