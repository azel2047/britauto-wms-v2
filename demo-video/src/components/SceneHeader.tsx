import React from "react";
import { TOKENS, sansFont, monoFont } from "../constants";

interface SceneHeaderProps {
  section: string;
  title: string;
  subtitle: string;
  tags?: string[];
}

export const SceneHeader: React.FC<SceneHeaderProps> = ({
  section,
  title,
  subtitle,
  tags = [],
}) => {
  return (
    <div
      style={{
        position: "absolute",
        top: 36,
        left: 72,
        right: 72,
        display: "flex",
        justifyContent: "space-between",
        alignItems: "flex-start",
        zIndex: 50,
        fontFamily: sansFont,
      }}
    >
      <div style={{ maxWidth: 1100 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <span
            style={{
              fontSize: 13,
              fontWeight: 700,
              color: TOKENS.primaryText,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              fontFamily: monoFont,
            }}
          >
            {section}
          </span>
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
              fontWeight: 600,
              color: TOKENS.inkSecondary,
            }}
          >
            Brit Auto WMS
          </span>
        </div>
        <h2
          style={{
            fontSize: 34,
            fontWeight: 800,
            color: TOKENS.ink,
            margin: "4px 0 6px 0",
            letterSpacing: "-0.03em",
            lineHeight: 1.15,
          }}
        >
          {title}
        </h2>
        <p
          style={{
            fontSize: 16,
            fontWeight: 500,
            color: TOKENS.inkSecondary,
            margin: 0,
            letterSpacing: "-0.01em",
            lineHeight: 1.35,
          }}
        >
          {subtitle}
        </p>
      </div>

      {tags.length > 0 && (
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "flex-end" }}>
          {tags.map((tag, idx) => (
            <div
              key={idx}
              style={{
                backgroundColor: idx === 0 ? TOKENS.ink : TOKENS.surface,
                color: idx === 0 ? "#FFFFFF" : TOKENS.ink,
                border: `1.5px solid ${idx === 0 ? TOKENS.ink : TOKENS.border}`,
                padding: "8px 18px",
                borderRadius: 9999,
                fontSize: 13,
                fontWeight: 700,
                fontFamily: monoFont,
                boxShadow: "0 2px 8px rgba(0, 0, 0, 0.04)",
              }}
            >
              {tag}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
