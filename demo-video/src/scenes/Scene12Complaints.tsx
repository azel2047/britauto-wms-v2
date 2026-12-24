import React from "react";
import { useCurrentFrame, useVideoConfig, spring, interpolate, Audio, staticFile } from "remotion";
import { SceneHeader } from "../components/SceneHeader";
import { BrowserFrame } from "../components/BrowserFrame";
import { TOKENS, sansFont, monoFont } from "../constants";

export const Scene12Complaints: React.FC = () => {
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
      <Audio src={staticFile("audio/scene-12-complaints.wav")} />

      <SceneHeader
        section="PRD FR-10 • BR-09"
        title="Klasifikasi Garansi Otomatis & Penanganan Komplain"
        subtitle="Komponen sama dalam masa garansi otomatis berstatus GARANSI (Jasa Rp0 & Part Rp0). Sengketa dicegah sejak awal"
        tags={["Klasifikasi Cerdas BR-09", "Buat WO Garansi 1-Klik", "Riwayat Komplain"]}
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
        {/* Left: Complaints List Screen */}
        <div style={{ flex: 1.3, position: "relative" }}>
          <BrowserFrame
            screenshot="screenshots/complaints_1440.png"
            url="http://localhost:3000/complaints"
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
                PENGAWALAN HAK PELANGGAN
              </div>
              <div style={{ fontSize: 12, color: "#CCCCCC" }}>
                Tombol "Buat WO Garansi" langsung menerbitkan WO dengan harga sesuai klasifikasi
              </div>
            </div>
          </div>
        </div>

        {/* Right: Logic Comparison Card */}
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
              Aturan Klasifikasi BR-09
            </div>

            {/* Case 1: GARANSI */}
            <div
              style={{
                padding: "18px",
                borderRadius: 18,
                backgroundColor: "#E7F5EC",
                border: "1.5px solid #BBF7D0",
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
                <span style={{ fontSize: 16, fontWeight: 800, color: TOKENS.success }}>
                  1. KLAIM GARANSI PENUH
                </span>
                <span
                  style={{
                    backgroundColor: TOKENS.success,
                    color: "#FFFFFF",
                    fontSize: 11,
                    fontWeight: 700,
                    padding: "3px 10px",
                    borderRadius: 9999,
                    fontFamily: monoFont,
                  }}
                >
                  Jasa Rp0 • Part Rp0
                </span>
              </div>
              <div style={{ fontSize: 13, color: "#166534", lineHeight: 1.45 }}>
                Komponen yang dikeluhkan sama dengan yang pernah diganti pada WO sebelumnya dan masih dalam masa aktif garansi.
              </div>
            </div>

            {/* Case 2: NON-GARANSI */}
            <div
              style={{
                padding: "18px",
                borderRadius: 18,
                backgroundColor: TOKENS.surfaceInset,
                border: `1.5px solid ${TOKENS.border}`,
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
                <span style={{ fontSize: 16, fontWeight: 800, color: TOKENS.ink }}>
                  2. KLAIM NON-GARANSI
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
                  Jasa Bebas • Part Bayar
                </span>
              </div>
              <div style={{ fontSize: 13, color: TOKENS.inkSecondary, lineHeight: 1.45 }}>
                Komponen berbeda dari pekerjaan sebelumnya: part dibayar oleh pelanggan, namun biaya jasa dibebaskan sebagai kompensasi.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
