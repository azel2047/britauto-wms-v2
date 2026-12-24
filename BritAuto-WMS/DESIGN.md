# DESIGN.md — Brit Auto WMS Design System

Design Read: Web application for workshop operational management (6 user roles: SA, KR, TK, SP, AD, PM), desktop staff, mobile technicians and owners, public waiting room TV. Visual language: warm off-white canvas, large rounded white cards, orange accents, black pill badges, pill-shaped tabs and inputs, icon rail sidebar.
Dial: ENERGY 2 / RHYTHM 2 / MOTION 1.

---

## 1. Design Decisions and Rationales (R-31)

- **Palette (Warm Canvas + White Cards + Orange Accent)**: Provides high readability and approachable warmth for busy garage workshop environments without looking cold or clinical.
- **Typography (Plus Jakarta Sans + IBM Plex Mono)**: Plus Jakarta Sans offers clean geometric legibility at all scale points; IBM Plex Mono ensures tabular stability for registration plates, WO codes, and currency.
- **Border Radius Hierarchy (Cards 24px, Insets 16px, Controls Full Pill, Plates 12px)**: Nested radius formula provides visual polish while differentiating container cards from interactive controls.
- **Icon Rail Sidebar (88px)**: Maximizes horizontal content space for dense data tables and kanban operations on workshop displays.
- **Status Pills with Dots & Icons**: Conveys operational state clearly without relying on color alone, conforming to WCAG AA.
- **No Gradients, Blobs, or Emojis**: Preserves serious professional workshop tool utility and respects strict anti-slop guidelines.

---

## 2. 3-Tier Design Tokens

### Tier 1: Primitive Palette
- Canvas Base: `#F4F3F1`
- Pure White: `#FFFFFF`
- Inset Neutral: `#F3F2F0`
- Ink Deep: `#111111`
- Ink Secondary: `#5B5B5B`
- Ink Muted: `#6B6B6B`
- Accent Orange (Graphic/Fill): `#F25C2A`
- Primary Orange (Action/Text/Link): `#CC4317`
- Primary Dark Text (High-contrast links on light canvas): `#B23A12`
- Accent Tint 1: `#FDE6DD`
- Accent Tint 2: `#F9B8A3`
- Border Subtle: `#E7E5E2`
- Border Strong: `#8A8A8A`
- Status Green (Icon/Text): `#166534`, Bg: `#E7F5EC`
- Status Yellow (Icon/Text): `#854D0E`, Bg: `#FBF0D9`
- Status Red (Icon/Text): `#B42318`, Bg: `#FCE8E6`
- Status Blue (Icon/Text): `#1D4ED8`, Bg: `#EFF6FF`

### Tier 2: Semantic Design Tokens
- `--color-canvas`: `#F4F3F1`
- `--color-surface`: `#FFFFFF`
- `--color-surface-inset`: `#F3F2F0`
- `--color-ink`: `#111111`
- `--color-ink-secondary`: `#5B5B5B`
- `--color-ink-muted`: `#6B6B6B`
- `--color-accent`: `#F25C2A`
- `--color-primary`: `#CC4317`
- `--color-primary-text`: `#B23A12`
- `--color-accent-tint-1`: `#FDE6DD`
- `--color-accent-tint-2`: `#F9B8A3`
- `--color-border`: `#E7E5E2`
- `--color-border-strong`: `#8A8A8A`
- `--color-success`: `#166534`
- `--color-success-bg`: `#E7F5EC`
- `--color-warning`: `#854D0E`
- `--color-warning-bg`: `#FBF0D9`
- `--color-error`: `#B42318`
- `--color-error-bg`: `#FCE8E6`

### Tier 3: Component Tokens
- `--radius-card`: 24px
- `--radius-inset`: 16px
- `--radius-plate`: 12px
- `--radius-icon-tile`: 12px
- `--radius-pill`: 9999px
- `--shadow-overlay`: 0 12px 32px rgba(17, 17, 17, 0.12)
- `--font-sans`: 'Plus Jakarta Sans', system-ui, sans-serif
- `--font-mono`: 'IBM Plex Mono', monospace

---

## 3. WCAG AA Contrast Ratios (Verified)

| Element Pair | Foreground | Background | Ratio | Target | Result |
|---|---|---|---|---|---|
| White text on Primary Button | `#FFFFFF` | `#CC4317` | 4.79:1 | >= 4.5:1 | PASS |
| Primary Dark Text on Canvas | `#B23A12` | `#F4F3F1` | 5.40:1 | >= 4.5:1 | PASS |
| Primary Dark Text on Inset | `#B23A12` | `#F3F2F0` | 5.35:1 | >= 4.5:1 | PASS |
| Ink on Bright Orange Accent | `#111111` | `#F25C2A` | 5.70:1 | >= 4.5:1 | PASS |
| White Icon on Accent (non-text) | `#FFFFFF` | `#F25C2A` | 3.31:1 | >= 3.0:1 | PASS |
| Ink Primary on Canvas | `#111111` | `#F4F3F1` | 17.1:1 | >= 4.5:1 | PASS |
| Ink Secondary on Canvas | `#5B5B5B` | `#F4F3F1` | 6.12:1 | >= 4.5:1 | PASS |
| Ink Muted on Canvas | `#6B6B6B` | `#F4F3F1` | 4.81:1 | >= 4.5:1 | PASS |
| Strong Border on Canvas/White | `#8A8A8A` | `#F4F3F1` | 3.12:1 | >= 3.0:1 | PASS |
| Status Success Text on Bg | `#166534` | `#E7F5EC` | 6.30:1 | >= 4.5:1 | PASS |
| Status Warning Text on Bg | `#854D0E` | `#FBF0D9` | 6.06:1 | >= 4.5:1 | PASS |
| Status Error Text on Bg | `#B42318` | `#FCE8E6` | 5.58:1 | >= 4.5:1 | PASS |
