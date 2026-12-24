import React from "react";
import { Img, staticFile } from "remotion";
import { TOKENS, monoFont } from "../constants";

interface BrowserFrameProps {
  screenshot: string;
  url?: string;
  scale?: number;
  translateY?: number;
  translateX?: number;
  width?: number;
  height?: number;
  style?: React.CSSProperties;
}

export const BrowserFrame: React.FC<BrowserFrameProps> = ({
  screenshot,
  url = "http://localhost:3000",
  scale = 1,
  translateY = 0,
  translateX = 0,
  width = 1560,
  height = 900,
  style = {},
}) => {
  return (
    <div
      style={{
        width,
        height,
        backgroundColor: TOKENS.surface,
        borderRadius: 24,
        border: `1.5px solid ${TOKENS.border}`,
        boxShadow: "0 24px 64px rgba(17, 17, 17, 0.08)",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        scale,
        translate: `${translateX}px ${translateY}px`,
        ...style,
      }}
    >
      {/* Browser Bar */}
      <div
        style={{
          height: 48,
          backgroundColor: TOKENS.surfaceInset,
          borderBottom: `1px solid ${TOKENS.border}`,
          display: "flex",
          alignItems: "center",
          padding: "0 20px",
          gap: 16,
        }}
      >
        {/* Window dots */}
        <div style={{ display: "flex", gap: 8 }}>
          <div
            style={{
              width: 12,
              height: 12,
              borderRadius: "50%",
              backgroundColor: "#FF5F56",
            }}
          />
          <div
            style={{
              width: 12,
              height: 12,
              borderRadius: "50%",
              backgroundColor: "#FFBD2E",
            }}
          />
          <div
            style={{
              width: 12,
              height: 12,
              borderRadius: "50%",
              backgroundColor: "#27C93F",
            }}
          />
        </div>

        {/* URL Pill */}
        <div
          style={{
            flex: 1,
            maxWidth: 480,
            height: 30,
            borderRadius: 9999,
            backgroundColor: TOKENS.surface,
            border: `1px solid ${TOKENS.border}`,
            display: "flex",
            alignItems: "center",
            padding: "0 14px",
            gap: 8,
            fontSize: 12,
            fontFamily: monoFont,
            color: TOKENS.inkSecondary,
          }}
        >
          <div
            style={{
              width: 8,
              height: 8,
              borderRadius: "50%",
              backgroundColor: TOKENS.success,
            }}
          />
          <span>{url}</span>
        </div>
      </div>

      {/* Viewport content */}
      <div
        style={{
          flex: 1,
          overflow: "hidden",
          position: "relative",
          backgroundColor: TOKENS.canvas,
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
            objectPosition: "top left",
          }}
        />
      </div>
    </div>
  );
};
