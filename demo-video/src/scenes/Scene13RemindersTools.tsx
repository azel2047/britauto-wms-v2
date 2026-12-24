import React from "react";
import { useCurrentFrame, useVideoConfig, spring, interpolate, Audio, staticFile } from "remotion";
import { SceneHeader } from "../components/SceneHeader";
import { BrowserFrame } from "../components/BrowserFrame";
import { TOKENS, sansFont, monoFont } from "../constants";

export const Scene13RemindersTools: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const entrance = spring({ frame, fps, config: { damping: 15 } });

  const toolsSlide = spring({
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
      <Audio src={staticFile("audio/scene-13-reminders-tools.wav")} />

      <SceneHeader
        section="PRD FR-11 • FR-16 • BR-10"
        title="Pengingat Servis Terjadwal & Peminjaman Alat"
        subtitle="Reminder otomatis jatuh tempo (bulan/km) tiap pukul 07:00 & pencatatan peminjaman alat mencegah aset hilang"
        tags={["Auto Scheduler 07:00", "Interval Bulan / KM", "Log Alat Belum Kembali"]}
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
        {/* Left: Service Reminders Screen */}
        <div style={{ flex: 1.1, position: "relative" }}>
          <BrowserFrame
            screenshot="screenshots/reminders_1440.png"
            url="http://localhost:3000/reminders"
            width={940}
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
              TINDAK LANJUT SA
            </div>
            <div style={{ fontSize: 14, fontWeight: 800, color: TOKENS.primaryText }}>
              Status: Dihubungi / Dilewati
            </div>
          </div>
        </div>

        {/* Right: Tools Lending Screen */}
        <div
          style={{
            flex: 1.1,
            position: "relative",
            opacity: toolsSlide,
            transform: `translateX(${interpolate(toolsSlide, [0, 1], [40, 0])}px)`,
          }}
        >
          <BrowserFrame
            screenshot="screenshots/tools_1440.png"
            url="http://localhost:3000/tools"
            width={940}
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
                MANAJEMEN ALAT KHUSUS
              </div>
              <div style={{ fontSize: 12, color: "#CCCCCC" }}>
                Pelacakan peminjam aktif mencegah alat mahal bengkel hilang
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
