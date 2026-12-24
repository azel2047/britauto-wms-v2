import { loadFont as loadSans } from "@remotion/google-fonts/PlusJakartaSans";
import { loadFont as loadMono } from "@remotion/google-fonts/IBMPlexMono";

export const { fontFamily: sansFont } = loadSans("normal", {
  weights: ["400", "500", "600", "700"],
  subsets: ["latin"],
});

export const { fontFamily: monoFont } = loadMono("normal", {
  weights: ["500", "600"],
  subsets: ["latin"],
});

export const TOKENS = {
  canvas: "#F4F3F1",
  surface: "#FFFFFF",
  surfaceInset: "#F3F2F0",
  ink: "#111111",
  inkSecondary: "#5B5B5B",
  inkMuted: "#6B6B6B",
  accent: "#F25C2A",
  primary: "#CC4317",
  primaryText: "#B23A12",
  accentTint1: "#FDE6DD",
  accentTint2: "#F9B8A3",
  border: "#E7E5E2",
  borderStrong: "#8A8A8A",
  success: "#166534",
  successBg: "#E7F5EC",
  warning: "#854D0E",
  warningBg: "#FBF0D9",
  error: "#B42318",
  errorBg: "#FCE8E6",
};
