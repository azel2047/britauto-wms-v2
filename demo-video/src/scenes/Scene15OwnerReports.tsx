import React from "react";
import { useCurrentFrame, useVideoConfig, spring, interpolate, Audio, staticFile } from "remotion";
import { SceneHeader } from "../components/SceneHeader";
import { BrowserFrame } from "../components/BrowserFrame";
import { MobileFrame } from "../components/MobileFrame";
import { TOKENS, sansFont, monoFont } from "../constants";

export const Scene15OwnerReports: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const entrance = spring({ frame, fps, config: { damping: 15 } });

  const phoneEntrance = spring({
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
      <Audio src={staticFile("audio/scene-15-owner-reports.wav")} />

      <SceneHeader
        section="PRD FR-13 • FR-14 • FR-17"
        title="Dashboard Mobile Pemilik & Laporan Keuangan"
        subtitle="Pemilik memantau omzet, pekerjaan aktif & alert stok langsung dari smartphone tanpa buka laptop (PWA 390px)"
        tags={["PWA Mobile 390px", "Bottom Nav 4 Item", "Ekspor Laporan CSV"]}
      />

      <div
        style={{
          position: "absolute",
          top: 150,
          left: 72,
          right: 72,
          bottom: 40,
          display: "flex",
          gap: 48,
          alignItems: "center",
          opacity: entrance,
          transform: `translateY(${interpolate(entrance, [0, 1], [30, 0])}px)`,
        }}
      >
        {/* Left: Reports Browser View */}
        <div style={{ flex: 1.4, position: "relative" }}>
          <BrowserFrame
            screenshot="screenshots/reports_1440.png"
            url="http://localhost:3000/reports"
            width={1100}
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
                REKAP OMZET & LABA KOTOR
              </div>
              <div style={{ fontSize: 12, color: "#CCCCCC" }}>
                Total invoice - pengeluaran operasional & belanja part
              </div>
            </div>
          </div>
        </div>

        {/* Right: Owner Mobile iPhone Frame */}
        <div
          style={{
            flex: 0.8,
            display: "flex",
            justifyContent: "center",
            position: "relative",
            opacity: phoneEntrance,
            transform: `scale(${interpolate(phoneEntrance, [0, 1], [0.92, 1])})`,
          }}
        >
          <MobileFrame
            screenshot="screenshots/owner_mobile_390.png"
            width={380}
            height={760}
          />

          <div
            style={{
              position: "absolute",
              top: 80,
              right: -30,
              backgroundColor: TOKENS.surface,
              border: `1.5px solid ${TOKENS.borderStrong}`,
              padding: "12px 18px",
              borderRadius: 14,
              boxShadow: "0 8px 24px rgba(0,0,0,0.08)",
              zIndex: 40,
              width: 180,
            }}
          >
            <div style={{ fontSize: 11, fontWeight: 700, color: TOKENS.inkSecondary }}>
              PERAN PEMILIK (PM)
            </div>
            <div style={{ fontSize: 13, fontWeight: 800, color: TOKENS.primaryText }}>
              Satu Kolom 390px Bebas Scroll Horizontal
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
