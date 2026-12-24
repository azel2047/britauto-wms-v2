import React from "react";
import { Img, staticFile } from "remotion";
import { TOKENS } from "../constants";

interface MobileFrameProps {
  screenshot: string;
  width?: number;
  height?: number;
  scale?: number;
  translateX?: number;
  translateY?: number;
  style?: React.CSSProperties;
}

export const MobileFrame: React.FC<MobileFrameProps> = ({
  screenshot,
  width = 390,
  height = 780,
  scale = 1,
  translateX = 0,
  translateY = 0,
  style = {},
}) => {
  return (
    <div
      style={{
        width,
        height,
        backgroundColor: "#000000",
        borderRadius: 48,
        padding: "12px 10px",
        boxShadow: "0 30px 80px rgba(0, 0, 0, 0.22), 0 0 0 2px #333333",
        display: "flex",
        flexDirection: "column",
        position: "relative",
        scale,
        translate: `${translateX}px ${translateY}px`,
        ...style,
      }}
    >
      {/* Dynamic Island Notch */}
      <div
        style={{
          position: "absolute",
          top: 18,
          left: "50%",
          transform: "translateX(-50%)",
          width: 100,
          height: 24,
          backgroundColor: "#000000",
          borderRadius: 20,
          zIndex: 30,
        }}
      />

      {/* Screen container */}
      <div
        style={{
          flex: 1,
          borderRadius: 38,
          overflow: "hidden",
          backgroundColor: TOKENS.canvas,
          position: "relative",
        }}
      >
        <Img
          src={staticFile(
            screenshot.startsWith("screenshots/")
              ? screenshot
              : `screenshots/${screenshot}`
          )}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: "top center",
          }}
        />
      </div>

      {/* Home Indicator */}
      <div
        style={{
          position: "absolute",
          bottom: 16,
          left: "50%",
          transform: "translateX(-50%)",
          width: 120,
          height: 4,
          backgroundColor: "#FFFFFF",
          borderRadius: 2,
          opacity: 0.6,
          zIndex: 30,
        }}
      />
    </div>
  );
};
