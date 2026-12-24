import React from "react";
import { useCurrentFrame, useVideoConfig, spring, interpolate, Audio, staticFile } from "remotion";
import { TOKENS, sansFont, monoFont } from "../constants";

export const Scene16Outro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const entrance = spring({ frame, fps, config: { damping: 15 } });

  const metrics = [
    { label: "Kriteria Penerimaan §15", value: "9 / 9 Lolos (100%)", note: "Lolos uji demo end-to-end" },
    { label: "Unit Test Domain", value: "37 Passed (100%)", note: "Line coverage murni tanpa mock" },
    { label: "Aksesibilitas Kontras", value: "WCAG AA (≥ 4.5:1)", note: "Teks, kartu, dan border tervalidasi" },
    { label: "Responsivitas Layar", value: "1440 • 768 • 390", note: "Desktop, Tablet & Mobile PWA" },
  ];

  return (
    <div
      style={{
        flex: 1,
        width: "100%",
        height: "100%",
        backgroundColor: TOKENS.canvas,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: sansFont,
        position: "relative",
        overflow: "hidden",
      }}
    >
      <Audio src={staticFile("audio/scene-16-outro.wav")} />

      {/* Decorative Brand Accent Rail */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: 6,
          backgroundColor: TOKENS.accent,
        }}
      />

      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          maxWidth: 1200,
          opacity: entrance,
          transform: `scale(${interpolate(entrance, [0, 1], [0.95, 1])}) translateY(${interpolate(entrance, [0, 1], [25, 0])}px)`,
        }}
      >
        {/* Category Pill */}
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 10,
            padding: "8px 24px",
            borderRadius: 9999,
            backgroundColor: TOKENS.surface,
            border: `1.5px solid ${TOKENS.border}`,
            boxShadow: "0 4px 16px rgba(0, 0, 0, 0.04)",
            marginBottom: 24,
          }}
        >
          <div
            style={{
              width: 10,
              height: 10,
              borderRadius: "50%",
              backgroundColor: TOKENS.success,
            }}
          />
          <span
            style={{
              fontSize: 14,
              fontWeight: 700,
              color: TOKENS.ink,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              fontFamily: monoFont,
            }}
          >
            Siap Rilis & Terverifikasi Penuh
          </span>
        </div>

        {/* Big Heading */}
        <h1
          style={{
            fontSize: 64,
            fontWeight: 800,
            color: TOKENS.ink,
            margin: "0 0 16px 0",
            letterSpacing: "-0.04em",
            lineHeight: 1.1,
          }}
        >
          Brit Auto WMS
          <br />
          <span style={{ color: TOKENS.primaryText }}>Siap Mendigitalisasi Bengkel Anda</span>
        </h1>

        <p
          style={{
            fontSize: 22,
            fontWeight: 500,
            color: TOKENS.inkSecondary,
            maxWidth: 820,
            lineHeight: 1.45,
            margin: "0 0 44px 0",
          }}
        >
          Solusi teruji yang menghilangkan kerumitan berkas Excel, mengamankan privasi pelanggan, dan menghadirkan kendali penuh bagi manajemen.
        </p>

        {/* 4 Quality Metrics Cards */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(4, 1fr)",
            gap: 20,
            width: "100%",
          }}
        >
          {metrics.map((m, idx) => {
            const cardSpring = spring({
              frame: frame - 15 - idx * 5,
              fps,
              config: { damping: 14 },
            });

            return (
              <div
                key={idx}
                style={{
                  backgroundColor: TOKENS.surface,
                  borderRadius: 20,
                  border: `1.5px solid ${TOKENS.border}`,
                  padding: "24px 20px",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  textAlign: "center",
                  boxShadow: "0 10px 30px rgba(0, 0, 0, 0.04)",
                  opacity: cardSpring,
                  transform: `translateY(${interpolate(cardSpring, [0, 1], [20, 0])}px)`,
                }}
              >
                <div
                  style={{
                    fontSize: 24,
                    fontWeight: 800,
                    color: TOKENS.primaryText,
                    fontFamily: monoFont,
                    marginBottom: 6,
                  }}
                >
                  {m.value}
                </div>
                <div
                  style={{
                    fontSize: 15,
                    fontWeight: 800,
                    color: TOKENS.ink,
                    marginBottom: 4,
                  }}
                >
                  {m.label}
                </div>
                <div
                  style={{
                    fontSize: 12,
                    fontWeight: 500,
                    color: TOKENS.inkMuted,
                  }}
                >
                  {m.note}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Footer Tech Stack Info */}
      <div
        style={{
          position: "absolute",
          bottom: 36,
          display: "flex",
          gap: 24,
          fontSize: 13,
          fontWeight: 600,
          color: TOKENS.inkMuted,
          fontFamily: monoFont,
        }}
      >
        <span>React 18 + Vite</span>
        <span>•</span>
        <span>Tailwind CSS</span>
        <span>•</span>
        <span>TanStack Query</span>
        <span>•</span>
        <span>Node.js Express + SQLite</span>
      </div>
    </div>
  );
};
