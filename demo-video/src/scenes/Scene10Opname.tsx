import React from "react";
import { useCurrentFrame, useVideoConfig, spring, interpolate, Audio, staticFile } from "remotion";
import { SceneHeader } from "../components/SceneHeader";
import { BrowserFrame } from "../components/BrowserFrame";
import { TOKENS, sansFont, monoFont } from "../constants";

export const Scene10Opname: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const entrance = spring({ frame, fps, config: { damping: 15 } });

  const rightCardSlide = spring({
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
      <Audio src={staticFile("audio/scene-10-opname.wav")} />

      <SceneHeader
        section="PRD FR-08 • BR-11"
        title="Stock Opname Bulanan & Persetujuan Berjenjang"
        subtitle="Staf input stok fisik berkala → sistem hitung selisih → wajib alasan → approval Admin atau Pemilik"
        tags={["Rekonsiliasi Bulanan", "Approval AD / PM", "Audit Penyesuaian"]}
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
        {/* Left: Stock Opname Page */}
        <div style={{ flex: 1.3, position: "relative" }}>
          <BrowserFrame
            screenshot="screenshots/opnames_1440.png"
            url="http://localhost:3000/opnames"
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
                REKONSILIASI FISIK
              </div>
              <div style={{ fontSize: 12, color: "#CCCCCC" }}>
                Hanya item berselisih yang membutuhkan tindakan persetujuan
              </div>
            </div>
          </div>
        </div>

        {/* Right: Workflow Steps Card */}
        <div
          style={{
            flex: 0.9,
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            opacity: rightCardSlide,
            transform: `translateX(${interpolate(rightCardSlide, [0, 1], [40, 0])}px)`,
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
              Alur 3 Tahap Opname Aman
            </div>

            {[
              {
                step: "1. Draf & Hitung Fisik",
                desc: "Staf SP menginput jumlah aktual fisik setiap suku cadang di gudang.",
                tag: "Input SP",
              },
              {
                step: "2. Kalkulasi Selisih & Alasan",
                desc: "Sistem otomatis mendeteksi selisih. Alasan wajib diisi untuk tiap perbedaan.",
                tag: "Kalkulasi",
              },
              {
                step: "3. Persetujuan Manajemen",
                desc: "Admin atau Pemilik menyetujui. Stok sistem langsung diperbarui dan masuk audit log.",
                tag: "Approval AD/PM",
              },
            ].map((s, idx) => (
              <div
                key={idx}
                style={{
                  padding: "16px",
                  borderRadius: 16,
                  backgroundColor: TOKENS.surfaceInset,
                  border: `1px solid ${TOKENS.border}`,
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: 4,
                  }}
                >
                  <span style={{ fontSize: 15, fontWeight: 800, color: TOKENS.ink }}>
                    {s.step}
                  </span>
                  <span
                    style={{
                      fontSize: 11,
                      fontWeight: 700,
                      color: TOKENS.primaryText,
                      fontFamily: monoFont,
                    }}
                  >
                    {s.tag}
                  </span>
                </div>
                <div style={{ fontSize: 13, color: TOKENS.inkSecondary, lineHeight: 1.4 }}>
                  {s.desc}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
