import React from "react";
import { useCurrentFrame, useVideoConfig, spring, interpolate, Audio, staticFile } from "remotion";
import { SceneHeader } from "../components/SceneHeader";
import { TOKENS, sansFont, monoFont } from "../constants";

export const Scene02Problems: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const entrance = spring({ frame, fps, config: { damping: 15 } });

  const problems = [
    {
      num: "01",
      problem: "±460 Invoice Excel Berserakan",
      impact: "Riwayat hilang bila ganti plat",
      solution: "1 Kendaraan = 1 Data + Multi-Plat (FR-02)",
    },
    {
      num: "02",
      problem: "Alat Bengkel Sering Hilang",
      impact: "Biaya ganti alat terus membengkak",
      solution: "Log Peminjaman & Pengembalian (FR-16)",
    },
    {
      num: "03",
      problem: "Sengketa Garansi & Komplain",
      impact: "Part pernah diganti tidak tercatat",
      solution: "Klasifikasi Garansi Otomatis (FR-10)",
    },
    {
      num: "04",
      problem: "Data Rentan Bocor (UU PDP)",
      impact: "Tidak ada audit & kontrol akses",
      solution: "RBAC 6 Peran & Audit Log (FR-01, FR-19)",
    },
    {
      num: "05",
      problem: "Stok & Bonus Dihitung Manual",
      impact: "Stok negatif & bonus tidak objektif",
      solution: "Ledger Stok & KPI Produktivitas (FR-07, 12)",
    },
    {
      num: "06",
      problem: "Pemilik Terjebak Administrasi",
      impact: "Waktu terserap urusan operasional",
      solution: "Mobile Dashboard Pemilik (FR-17)",
    },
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
        fontFamily: sansFont,
        position: "relative",
        overflow: "hidden",
        padding: "130px 72px 60px 72px",
        boxSizing: "border-box",
      }}
    >
      <Audio src={staticFile("audio/scene-02-problems.wav")} />

      <SceneHeader
        section="PRD §2 • Latar Belakang & Masalah"
        title="Transformasi dari Excel ke Sistem Terstruktur"
        subtitle="Mengatasi 6 masalah krusial operasional harian bengkel spesialis mobil Inggris"
        tags={["Excel Baseline: 460 Files", "UU PDP Compliant", "Target Cari ≤ 3 Detik"]}
      />

      {/* Grid of 6 Problem Cards */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(3, 1fr)",
          gap: 20,
          flex: 1,
          opacity: entrance,
          transform: `translateY(${interpolate(entrance, [0, 1], [30, 0])}px)`,
        }}
      >
        {problems.map((p, idx) => {
          const cardSpring = spring({
            frame: frame - 10 - idx * 4,
            fps,
            config: { damping: 14 },
          });

          return (
            <div
              key={p.num}
              style={{
                backgroundColor: TOKENS.surface,
                borderRadius: 20,
                border: `1.5px solid ${TOKENS.border}`,
                padding: "22px 24px",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                boxShadow: "0 8px 24px rgba(0, 0, 0, 0.03)",
                opacity: cardSpring,
                transform: `scale(${interpolate(cardSpring, [0, 1], [0.94, 1])})`,
              }}
            >
              <div>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: 12,
                  }}
                >
                  <span
                    style={{
                      fontFamily: monoFont,
                      fontSize: 14,
                      fontWeight: 800,
                      color: TOKENS.primaryText,
                    }}
                  >
                    MASALAH {p.num}
                  </span>
                  <span
                    style={{
                      backgroundColor: "#FCE8E6",
                      color: TOKENS.error,
                      fontSize: 12,
                      fontWeight: 700,
                      padding: "4px 10px",
                      borderRadius: 9999,
                    }}
                  >
                    Sebelum WMS
                  </span>
                </div>
                <h3
                  style={{
                    fontSize: 20,
                    fontWeight: 800,
                    color: TOKENS.ink,
                    margin: "0 0 6px 0",
                    letterSpacing: "-0.02em",
                  }}
                >
                  {p.problem}
                </h3>
                <p
                  style={{
                    fontSize: 14,
                    color: TOKENS.inkSecondary,
                    margin: 0,
                    lineHeight: 1.4,
                  }}
                >
                  Dampak: {p.impact}
                </p>
              </div>

              <div
                style={{
                  marginTop: 16,
                  paddingTop: 12,
                  borderTop: `1px solid ${TOKENS.border}`,
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                }}
              >
                <div
                  style={{
                    width: 6,
                    height: 6,
                    borderRadius: "50%",
                    backgroundColor: TOKENS.accent,
                  }}
                />
                <span
                  style={{
                    fontSize: 13,
                    fontWeight: 700,
                    color: TOKENS.ink,
                  }}
                >
                  Solusi: {p.solution}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
