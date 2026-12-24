import React from "react";
import { useCurrentFrame, useVideoConfig, spring, interpolate, Audio, staticFile } from "remotion";
import { SceneHeader } from "../components/SceneHeader";
import { TOKENS, sansFont, monoFont } from "../constants";

export const Scene03Roles: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const entrance = spring({ frame, fps, config: { damping: 15 } });

  const roles = [
    {
      code: "SA",
      name: "Service Advisor",
      device: "Desktop",
      goal: "Terima kendaraan, buat WO, periksa invoice, kelola pengingat & komplain",
      menus: "Beranda, WO, Kendaraan, Invoice, Pengingat",
    },
    {
      code: "KR",
      name: "Kepala Regu",
      device: "Desktop",
      goal: "Tugaskan teknisi per pekerjaan, cetak job card resmi, koreksi jam kerja",
      menus: "Beranda, Tugaskan, Work Order, Alat",
    },
    {
      code: "TK",
      name: "Teknisi",
      device: "HP / Tablet",
      goal: "Lihat job card sendiri, clock on/off sentuh, pinjam alat bengkel",
      menus: "Pekerjaan Saya, Alat Saya",
    },
    {
      code: "SP",
      name: "Bagian Spare Part",
      device: "Desktop",
      goal: "Input pemakaian part ke WO, catat barang masuk/retur, stock opname",
      menus: "Beranda, Pakai Part, Stok, Opname",
    },
    {
      code: "AD",
      name: "Admin Bengkel",
      device: "Desktop",
      goal: "Master data tarif, pengguna sistem, catat pengeluaran, laporan",
      menus: "Beranda, Pengguna, Tarif, Pengeluaran, Laporan",
    },
    {
      code: "PM",
      name: "Pemilik Bengkel",
      device: "Mobile PWA",
      goal: "Pantau omzet real-time, pantau pekerjaan aktif, setujui opname, cek KPI",
      menus: "Ringkasan, Kinerja, Laporan, Stok",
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
      <Audio src={staticFile("audio/scene-03-roles.wav")} />

      <SceneHeader
        section="PRD §4 & §9 • Pengguna & Matriks Hak Akses"
        title="6 Peran dengan Hak Akses Presisi (RBAC)"
        subtitle="Setiap peran memiliki tampilan navigasi khusus (maksimal 5-6 menu) sesuai perangkat kerjanya"
        tags={["JWT 8 Jam", "Lockout 5x Gagal", "Audit Log Lengkap"]}
      />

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
        {roles.map((r, idx) => {
          const cardSpring = spring({
            frame: frame - 10 - idx * 4,
            fps,
            config: { damping: 14 },
          });

          return (
            <div
              key={r.code}
              style={{
                backgroundColor: TOKENS.surface,
                borderRadius: 20,
                border: `1.5px solid ${TOKENS.border}`,
                padding: "24px",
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
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 10,
                    }}
                  >
                    <span
                      style={{
                        backgroundColor: TOKENS.ink,
                        color: "#FFFFFF",
                        fontFamily: monoFont,
                        fontSize: 14,
                        fontWeight: 800,
                        padding: "4px 12px",
                        borderRadius: 9999,
                      }}
                    >
                      {r.code}
                    </span>
                    <span
                      style={{
                        fontSize: 18,
                        fontWeight: 800,
                        color: TOKENS.ink,
                      }}
                    >
                      {r.name}
                    </span>
                  </div>
                  <span
                    style={{
                      fontSize: 12,
                      fontWeight: 700,
                      color: TOKENS.primaryText,
                      backgroundColor: "#FDE6DD",
                      padding: "4px 10px",
                      borderRadius: 9999,
                    }}
                  >
                    {r.device}
                  </span>
                </div>

                <p
                  style={{
                    fontSize: 14,
                    color: TOKENS.inkSecondary,
                    margin: "0 0 14px 0",
                    lineHeight: 1.45,
                  }}
                >
                  {r.goal}
                </p>
              </div>

              <div
                style={{
                  backgroundColor: TOKENS.surfaceInset,
                  padding: "10px 14px",
                  borderRadius: 12,
                  fontSize: 12,
                  color: TOKENS.ink,
                  fontWeight: 600,
                }}
              >
                <span style={{ color: TOKENS.inkMuted }}>Menu: </span>
                {r.menus}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
