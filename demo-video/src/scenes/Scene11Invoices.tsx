import React from "react";
import { useCurrentFrame, useVideoConfig, spring, interpolate, Audio, staticFile } from "remotion";
import { SceneHeader } from "../components/SceneHeader";
import { BrowserFrame } from "../components/BrowserFrame";
import { TOKENS, sansFont, monoFont } from "../constants";

export const Scene11Invoices: React.FC = () => {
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
      <Audio src={staticFile("audio/scene-11-invoices.wav")} />

      <SceneHeader
        section="PRD FR-09 • BR-12"
        title="Review WO, Invoice Snapshot & Bukti Pembayaran"
        subtitle="WO ditutup setelah diperiksa SA → invoice resmi terbit dengan harga ter-snapshot (tidak dapat diubah) → cetak invoice"
        tags={["Snapshot Harga Permanen", "Nomor INV-YYYYMMDD-NNN", "Cetak Invoice Resmi"]}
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
        {/* Left: Invoice List & Payment Tracking */}
        <div style={{ flex: 1.2, position: "relative" }}>
          <BrowserFrame
            screenshot="screenshots/invoices_1440.png"
            url="http://localhost:3000/invoices"
            width={1020}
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
                IMMUTABLE SNAPSHOT
              </div>
              <div style={{ fontSize: 12, color: "#CCCCCC" }}>
                Harga item dan jasa terkunci saat invoice terbit, kebal perubahan master data
              </div>
            </div>
          </div>
        </div>

        {/* Right: Invoice Print View */}
        <div
          style={{
            flex: 0.9,
            position: "relative",
            opacity: printSlide,
            transform: `translateX(${interpolate(printSlide, [0, 1], [40, 0])}px)`,
          }}
        >
          <BrowserFrame
            screenshot="screenshots/invoice_print_1440.png"
            url="http://localhost:3000/invoices/1/print"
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
              Invoice & Catatan Garansi
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
