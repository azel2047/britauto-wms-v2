import React from "react";
import { useCurrentFrame, useVideoConfig, spring, interpolate, Audio, staticFile } from "remotion";
import { SceneHeader } from "../components/SceneHeader";
import { BrowserFrame } from "../components/BrowserFrame";
import { TOKENS, sansFont, monoFont } from "../constants";

export const Scene05WorkOrders: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const entrance = spring({ frame, fps, config: { damping: 15 } });

  const listSlide = spring({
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
      <Audio src={staticFile("audio/scene-05-workorders.wav")} />

      <SceneHeader
        section="PRD FR-03 • BR-02 • BR-08"
        title="Penerimaan Servis & Wizard Work Order"
        subtitle="Alur 3 langkah ringkas: Kendaraan → Keluhan & Catatan Fisik → Pekerjaan dengan Tarif Master Otomatis"
        tags={["Nomor WO-YYMMDD-NNN", "Tarif Otomatis BR-08", "Cek Garansi Aktif"]}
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
        {/* Left: Wizard Form Screenshot */}
        <div style={{ flex: 1.1, position: "relative" }}>
          <BrowserFrame
            screenshot="screenshots/wo_new_1440.png"
            url="http://localhost:3000/work-orders/new"
            width={940}
            height={820}
            style={{ width: "100%", height: "100%" }}
          />

          <div
            style={{
              position: "absolute",
              top: 70,
              right: 24,
              backgroundColor: TOKENS.surface,
              border: `1.5px solid ${TOKENS.borderStrong}`,
              padding: "10px 18px",
              borderRadius: 14,
              boxShadow: "0 8px 24px rgba(0,0,0,0.08)",
              zIndex: 30,
            }}
          >
            <div style={{ fontSize: 11, fontWeight: 700, color: TOKENS.inkSecondary }}>
              WIZARD 3 LANGKAH
            </div>
            <div style={{ fontSize: 14, fontWeight: 800, color: TOKENS.primaryText }}>
              Estimasi Jasa & Waktu Standar
            </div>
          </div>
        </div>

        {/* Right: Work Order Board & Lifecycle */}
        <div
          style={{
            flex: 1.1,
            position: "relative",
            opacity: listSlide,
            transform: `translateX(${interpolate(listSlide, [0, 1], [40, 0])}px)`,
          }}
        >
          <BrowserFrame
            screenshot="screenshots/work_orders_1440.png"
            url="http://localhost:3000/work-orders"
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
                STATUS LIFECYCLE
              </div>
              <div style={{ fontSize: 12, color: "#CCCCCC" }}>
                Menunggu Penugasan → Ditugaskan → Dikerjakan → Selesai → Diperiksa → Ditutup
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
