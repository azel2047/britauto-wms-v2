import React from "react";
import { useCurrentFrame, useVideoConfig, spring, interpolate, Audio, staticFile } from "remotion";
import { TOKENS, sansFont, monoFont } from "../constants";

export const Scene01Intro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const entrance = spring({
    frame,
    fps,
    config: { damping: 15, stiffness: 90 },
  });

  const cardsEntrance = spring({
    frame: frame - 20,
    fps,
    config: { damping: 14, stiffness: 80 },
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
        alignItems: "center",
        justifyContent: "center",
        fontFamily: sansFont,
        position: "relative",
        overflow: "hidden",
      }}
    >
      <Audio src={staticFile("audio/scene-01-intro.wav")} />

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

      {/* Hero Content */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          maxWidth: 1100,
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
            padding: "8px 22px",
            borderRadius: 9999,
            backgroundColor: TOKENS.surface,
            border: `1.5px solid ${TOKENS.border}`,
            boxShadow: "0 4px 16px rgba(0, 0, 0, 0.04)",
            marginBottom: 28,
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
            Product Requirements Document (PRD) v2.0
          </span>
        </div>

        {/* Title */}
        <h1
          style={{
            fontSize: 70,
            fontWeight: 800,
            color: TOKENS.ink,
            margin: "0 0 16px 0",
            letterSpacing: "-0.04em",
            lineHeight: 1.08,
          }}
        >
          Brit Auto Workshop
          <br />
          <span style={{ color: TOKENS.primaryText }}>Management System</span> (WMS)
        </h1>

        {/* Subtitle */}
        <p
          style={{
            fontSize: 24,
            fontWeight: 500,
            color: TOKENS.inkSecondary,
            maxWidth: 820,
            lineHeight: 1.45,
            margin: "0 0 44px 0",
          }}
        >
          Sistem manajemen operasional terintegrasi untuk bengkel spesialis mobil Inggris premium: Jaguar, Land Rover, Bentley, dan Rolls-Royce.
        </p>

        {/* British Car Badges */}
        <div
          style={{
            display: "flex",
            gap: 16,
            opacity: cardsEntrance,
            transform: `translateY(${interpolate(cardsEntrance, [0, 1], [20, 0])}px)`,
          }}
        >
          {["Jaguar", "Land Rover", "Bentley", "Rolls-Royce"].map((brand) => (
            <div
              key={brand}
              style={{
                backgroundColor: TOKENS.surface,
                border: `1.5px solid ${TOKENS.border}`,
                padding: "14px 28px",
                borderRadius: 9999,
                fontSize: 16,
                fontWeight: 700,
                color: TOKENS.ink,
                boxShadow: "0 6px 20px rgba(0, 0, 0, 0.04)",
              }}
            >
              {brand}
            </div>
          ))}
        </div>
      </div>

      {/* Footer Info Pill */}
      <div
        style={{
          position: "absolute",
          bottom: 48,
          display: "flex",
          gap: 28,
          fontSize: 14,
          fontWeight: 600,
          color: TOKENS.inkMuted,
          fontFamily: monoFont,
          opacity: cardsEntrance,
        }}
      >
        <span>Kelompok 7 "Gingseng"</span>
        <span>•</span>
        <span>Mitra: Bengkel Brit Auto</span>
        <span>•</span>
        <span>STT Terpadu Nurul Fikri</span>
      </div>
    </div>
  );
};
