import React from "react";
import { Composition } from "remotion";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { slide } from "@remotion/transitions/slide";

import { Scene01Intro } from "./scenes/Scene01Intro";
import { Scene02Problems } from "./scenes/Scene02Problems";
import { Scene03Roles } from "./scenes/Scene03Roles";
import { Scene04Vehicles } from "./scenes/Scene04Vehicles";
import { Scene05WorkOrders } from "./scenes/Scene05WorkOrders";
import { Scene06Assignments } from "./scenes/Scene06Assignments";
import { Scene07Technician } from "./scenes/Scene07Technician";
import { Scene08WaitingRoom } from "./scenes/Scene08WaitingRoom";
import { Scene09Parts } from "./scenes/Scene09Parts";
import { Scene10Opname } from "./scenes/Scene10Opname";
import { Scene11Invoices } from "./scenes/Scene11Invoices";
import { Scene12Complaints } from "./scenes/Scene12Complaints";
import { Scene13RemindersTools } from "./scenes/Scene13RemindersTools";
import { Scene14Kpi } from "./scenes/Scene14Kpi";
import { Scene15OwnerReports } from "./scenes/Scene15OwnerReports";
import { Scene16Outro } from "./scenes/Scene16Outro";

const TRANSITION_DURATION = 20;

// Individual scene durations in frames (derived from audio + relaxed padding)
const SCENE_DURATIONS = {
  s01: 497,
  s02: 555,
  s03: 473,
  s04: 458,
  s05: 464,
  s06: 439,
  s07: 409,
  s08: 406,
  s09: 416,
  s10: 420,
  s11: 402,
  s12: 412,
  s13: 421,
  s14: 435,
  s15: 433,
  s16: 445,
};

// Total sum = 7085, minus (15 transitions * 20 frames) = 6785 frames (~226s / ~3.8 min)
export const TOTAL_DURATION_FRAMES =
  Object.values(SCENE_DURATIONS).reduce((a, b) => a + b, 0) -
  15 * TRANSITION_DURATION;

export const VideoTimeline: React.FC = () => {
  return (
    <TransitionSeries>
      {/* 1. Intro & Ringkasan Eksekutif */}
      <TransitionSeries.Sequence durationInFrames={SCENE_DURATIONS.s01}>
        <Scene01Intro />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition
        presentation={fade()}
        timing={linearTiming({ durationInFrames: TRANSITION_DURATION })}
      />

      {/* 2. Latar Belakang & Masalah */}
      <TransitionSeries.Sequence durationInFrames={SCENE_DURATIONS.s02}>
        <Scene02Problems />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition
        presentation={slide({ direction: "from-right" })}
        timing={linearTiming({ durationInFrames: TRANSITION_DURATION })}
      />

      {/* 3. Peran Pengguna & RBAC */}
      <TransitionSeries.Sequence durationInFrames={SCENE_DURATIONS.s03}>
        <Scene03Roles />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition
        presentation={slide({ direction: "from-right" })}
        timing={linearTiming({ durationInFrames: TRANSITION_DURATION })}
      />

      {/* 4. Kendaraan & Riwayat Nopol */}
      <TransitionSeries.Sequence durationInFrames={SCENE_DURATIONS.s04}>
        <Scene04Vehicles />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition
        presentation={slide({ direction: "from-right" })}
        timing={linearTiming({ durationInFrames: TRANSITION_DURATION })}
      />

      {/* 5. Penerimaan & Work Order */}
      <TransitionSeries.Sequence durationInFrames={SCENE_DURATIONS.s05}>
        <Scene05WorkOrders />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition
        presentation={slide({ direction: "from-right" })}
        timing={linearTiming({ durationInFrames: TRANSITION_DURATION })}
      />

      {/* 6. Penugasan & Job Card */}
      <TransitionSeries.Sequence durationInFrames={SCENE_DURATIONS.s06}>
        <Scene06Assignments />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition
        presentation={slide({ direction: "from-right" })}
        timing={linearTiming({ durationInFrames: TRANSITION_DURATION })}
      />

      {/* 7. Clock On/Off Teknisi */}
      <TransitionSeries.Sequence durationInFrames={SCENE_DURATIONS.s07}>
        <Scene07Technician />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition
        presentation={slide({ direction: "from-right" })}
        timing={linearTiming({ durationInFrames: TRANSITION_DURATION })}
      />

      {/* 8. Layar TV Ruang Tunggu */}
      <TransitionSeries.Sequence durationInFrames={SCENE_DURATIONS.s08}>
        <Scene08WaitingRoom />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition
        presentation={slide({ direction: "from-right" })}
        timing={linearTiming({ durationInFrames: TRANSITION_DURATION })}
      />

      {/* 9. Kontrol Stok Spare Part & Anti-Negatif */}
      <TransitionSeries.Sequence durationInFrames={SCENE_DURATIONS.s09}>
        <Scene09Parts />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition
        presentation={slide({ direction: "from-right" })}
        timing={linearTiming({ durationInFrames: TRANSITION_DURATION })}
      />

      {/* 10. Stock Opname Bulanan */}
      <TransitionSeries.Sequence durationInFrames={SCENE_DURATIONS.s10}>
        <Scene10Opname />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition
        presentation={slide({ direction: "from-right" })}
        timing={linearTiming({ durationInFrames: TRANSITION_DURATION })}
      />

      {/* 11. Review & Invoice Snapshot */}
      <TransitionSeries.Sequence durationInFrames={SCENE_DURATIONS.s11}>
        <Scene11Invoices />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition
        presentation={slide({ direction: "from-right" })}
        timing={linearTiming({ durationInFrames: TRANSITION_DURATION })}
      />

      {/* 12. Klasifikasi Garansi & Komplain */}
      <TransitionSeries.Sequence durationInFrames={SCENE_DURATIONS.s12}>
        <Scene12Complaints />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition
        presentation={slide({ direction: "from-right" })}
        timing={linearTiming({ durationInFrames: TRANSITION_DURATION })}
      />

      {/* 13. Pengingat Servis & Peminjaman Alat */}
      <TransitionSeries.Sequence durationInFrames={SCENE_DURATIONS.s13}>
        <Scene13RemindersTools />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition
        presentation={slide({ direction: "from-right" })}
        timing={linearTiming({ durationInFrames: TRANSITION_DURATION })}
      />

      {/* 14. Kinerja & Bonus Teknisi Objektif */}
      <TransitionSeries.Sequence durationInFrames={SCENE_DURATIONS.s14}>
        <Scene14Kpi />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition
        presentation={slide({ direction: "from-right" })}
        timing={linearTiming({ durationInFrames: TRANSITION_DURATION })}
      />

      {/* 15. Dashboard Pemilik Mobile & Laporan */}
      <TransitionSeries.Sequence durationInFrames={SCENE_DURATIONS.s15}>
        <Scene15OwnerReports />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition
        presentation={fade()}
        timing={linearTiming({ durationInFrames: TRANSITION_DURATION })}
      />

      {/* 16. Kesimpulan & Standar Kualitas */}
      <TransitionSeries.Sequence durationInFrames={SCENE_DURATIONS.s16}>
        <Scene16Outro />
      </TransitionSeries.Sequence>
    </TransitionSeries>
  );
};

export const MyComposition: React.FC = () => {
  return (
    <Composition
      id="BritAutoDemo"
      component={VideoTimeline}
      durationInFrames={TOTAL_DURATION_FRAMES}
      fps={30}
      width={1920}
      height={1080}
    />
  );
};
