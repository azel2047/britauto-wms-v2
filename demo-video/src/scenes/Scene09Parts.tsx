import React from "react";
import { useCurrentFrame, useVideoConfig, spring, interpolate, Audio, Img, staticFile } from "remotion";
import { SceneHeader } from "../components/SceneHeader";
import { BrowserFrame } from "../components/BrowserFrame";
import { TOKENS, sansFont, monoFont } from "../constants";

export const Scene09Parts: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const entrance = spring({ frame, fps, config: { damping: 15 } });

  const toastSlide = spring({
    frame: frame - 50,
    fps,
    config: { damping: 12, stiffness: 100 },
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
      <Audio src={staticFile("audio/scene-09-parts.wav")} />

      <SceneHeader
        section="PRD FR-07 • BR-04 • BR-05"
        title="Kontrol Stok Spare Part & Validasi Anti-Negatif"
        subtitle="Stok tidak boleh negatif dengan kunci baris transaksi. Peringatan otomatis muncul saat persediaan ≤ batas minimum"
        tags={["Stok Tidak Pernah Negatif", "Row-Locking DB", "Notifikasi Stok Menipis"]}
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
        {/* Left: Spare Part Inventory Table */}
        <div style={{ flex: 1.4, position: "relative" }}>
          <BrowserFrame
            screenshot="screenshots/parts_1440.png"
            url="http://localhost:3000/parts"
            width={1120}
            height={820}
            style={{ width: "100%", height: "100%" }}
          />

          <div
            style={{
              position: "absolute",
              bottom: 30,
              left: 30,
              backgroundColor: TOKENS.surface,
              border: `1.5px solid ${TOKENS.borderStrong}`,
              padding: "12px 20px",
              borderRadius: 16,
              boxShadow: "0 8px 24px rgba(0,0,0,0.08)",
              zIndex: 30,
            }}
          >
            <div style={{ fontSize: 11, fontWeight: 700, color: TOKENS.inkSecondary }}>
              ATURAN BR-05
            </div>
            <div style={{ fontSize: 13, fontWeight: 800, color: TOKENS.warning }}>
              Oli Mesin 5W-30: Stok 3 ≤ Min 5 → Memicu Notifikasi ke SP & PM
            </div>
          </div>
        </div>

        {/* Right: Error Toast Card Demonstrating BR-04 */}
        <div
          style={{
            flex: 0.8,
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            alignItems: "center",
            opacity: toastSlide,
            transform: `scale(${interpolate(toastSlide, [0, 1], [0.92, 1])}) translateX(${interpolate(toastSlide, [0, 1], [30, 0])}px)`,
          }}
        >
          <div
            style={{
              backgroundColor: TOKENS.surface,
              borderRadius: 24,
              border: `1.5px solid ${TOKENS.border}`,
              padding: 24,
              boxShadow: "0 20px 60px rgba(0, 0, 0, 0.12)",
              display: "flex",
              flexDirection: "column",
              gap: 16,
              width: "100%",
              boxSizing: "border-box",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <span
                style={{
                  fontSize: 12,
                  fontWeight: 800,
                  color: TOKENS.error,
                  backgroundColor: "#FCE8E6",
                  padding: "4px 12px",
                  borderRadius: 9999,
                  fontFamily: monoFont,
                }}
              >
                VALIDASI BR-04
              </span>
              <span style={{ fontSize: 12, fontWeight: 600, color: TOKENS.inkSecondary }}>
                Live UI Feedback
              </span>
            </div>

            <div style={{ fontSize: 18, fontWeight: 800, color: TOKENS.ink }}>
              Penolakan Transaksi Melebihi Stok
            </div>

            <p style={{ fontSize: 13, color: TOKENS.inkSecondary, margin: 0, lineHeight: 1.45 }}>
              Jika staf spare part mencoba memasukkan kuantitas melebihi sisa fisik di gudang, sistem langsung membatalkan mutasi dan memunculkan toast berbahasa Indonesia:
            </p>

            {/* Error Toast Graphic Screenshot */}
            <div
              style={{
                borderRadius: 16,
                overflow: "hidden",
                border: "1px solid #FCA5A5",
                boxShadow: "0 8px 24px rgba(180, 35, 24, 0.15)",
              }}
            >
              <Img
                src={staticFile("screenshots/stock_error_toast.png")}
                style={{
                  width: "100%",
                  height: "auto",
                  display: "block",
                }}
              />
            </div>

            <div
              style={{
                backgroundColor: TOKENS.surfaceInset,
                padding: "10px 14px",
                borderRadius: 12,
                fontSize: 12,
                color: TOKENS.ink,
                fontFamily: monoFont,
              }}
            >
              Pesan: "Stok tidak cukup: tersisa 2"
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
