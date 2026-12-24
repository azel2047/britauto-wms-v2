import React from "react";
import { useCurrentFrame, useVideoConfig, spring, interpolate, Audio, staticFile } from "remotion";
import { SceneHeader } from "../components/SceneHeader";
import { BrowserFrame } from "../components/BrowserFrame";
import { TOKENS, sansFont, monoFont } from "../constants";

export const Scene04Vehicles: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const entrance = spring({ frame, fps, config: { damping: 15 } });

  const detailSlide = spring({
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
      <Audio src={staticFile("audio/scene-04-vehicles.wav")} />

      <SceneHeader
        section="PRD FR-02 • BR-01"
        title="1 Kendaraan = 1 Data & Riwayat Multi-Plat"
        subtitle="Pencarian cepat ≤ 3 detik: cari plat lama (B 128 XL) tetap menemukan kendaraan yang kini berplat B 21"
        tags={["Pencarian ≤ 3s", "Multi-Plate Ledger", "Odometer Tracking"]}
      />

      {/* Main UI Demo */}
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
        {/* Left: Main Vehicle List Browser */}
        <div style={{ flex: 1.4, position: "relative" }}>
          <BrowserFrame
            screenshot="screenshots/vehicles_1440.png"
            url="http://localhost:3000/vehicles?q=B+128"
            width={1060}
            height={820}
            style={{ width: "100%", height: "100%" }}
          />

          {/* Callout Overlay */}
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
                SEARCH MATCH: "B 128 XL"
              </div>
              <div style={{ fontSize: 12, color: "#AAAAAA" }}>
                Ditemukan: Range Rover Vogue (Plat Aktif: B 21)
              </div>
            </div>
          </div>
        </div>

        {/* Right: Vehicle Detail with Plate History */}
        <div
          style={{
            flex: 0.9,
            position: "relative",
            opacity: detailSlide,
            transform: `translateX(${interpolate(detailSlide, [0, 1], [40, 0])}px)`,
          }}
        >
          <BrowserFrame
            screenshot="screenshots/vehicle_detail_1440.png"
            url="http://localhost:3000/vehicles/1"
            width={680}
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
              padding: "10px 16px",
              borderRadius: 14,
              boxShadow: "0 8px 24px rgba(0,0,0,0.08)",
              zIndex: 30,
            }}
          >
            <div style={{ fontSize: 11, fontWeight: 700, color: TOKENS.inkSecondary }}>
              ATURAN BR-01
            </div>
            <div style={{ fontSize: 14, fontWeight: 800, color: TOKENS.primaryText }}>
              Riwayat Plat Tercatat Permanen
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
