# PolarDesign: Dense Utility

> Category: Data-Heavy / Analytics / Operations
> Maximum information density without sacrificing readability.
> Keywords: 密集, 信息量大, 功能齐全, dense, data, compact, information-rich

## 1. Visual Theme & Atmosphere

Dense Utility is for interfaces that must display maximum information — dashboards, analytics, monitoring, trading-style UIs. Built on the same dark canvas as polar-tech but with tighter spacing, smaller type, and a multi-column layout that assumes wide screens.

The key differentiator is the compact type scale (13px body instead of 15px) and the aggressive use of tabular data, sparklines, and inline status indicators. Every pixel earns its place.

The accent is a teal-cyan (#0ea5e9) — high visibility on dark backgrounds, distinct from status colors.

**Key Characteristics:**
- Dark-mode-native: same base as polar-tech
- Compact type scale: 13px body, 11px small
- Tighter spacing: 3px base unit instead of 4px
- Multi-column by default (3-4 columns on desktop)
- Tabular figures enabled: `"tnum"` OpenType feature
- Sparklines and inline data visualizations

## 2. Color Palette & Roles

### Background Surfaces
- **Canvas** (`#0a0b0e`): Deepest. Slightly darker than polar-tech.
- **Surface 1** (`#12141a`): Panels.
- **Surface 2** (`#1a1c24`): Cards, widgets.
- **Surface 3** (`#22242e`): Hover, active.

### Text & Content
- **Primary** (`#e8eaed`): Default text.
- **Secondary** (`#9ca0aa`): Descriptions.
- **Tertiary** (`#5c6070`): Metadata.
- **Numeric** (`#e8eaed`): Same as primary, with `font-variant-numeric: tabular-nums`.

### Accent
- **Primary** (`#0ea5e9`): Key actions, selected states.
- **Hover** (`#38bdf8`): Hover.
- **Muted** (`rgba(14, 165, 233, 0.12)`): Background.

### Chart Colors (ordered, max 6)
1. `#0ea5e9` (teal-cyan)
2. `#8b5cf6` (violet)
3. `#f59e0b` (amber)
4. `#22c55e` (green)
5. `#ef4444` (red)
6. `#ec4899` (pink)

### Semantic
Same as polar-tech.

### Border
- **Subtle** (`rgba(255,255,255,0.05)`): Default.
- **Standard** (`rgba(255,255,255,0.08)`): Emphasized.
- **Grid** (`rgba(255,255,255,0.03)`): Table grid lines (barely visible).

## 3. Typography Rules

### Font Family
- **Primary**: `Inter Variable`, `"cv01", "ss03", "tnum"` enabled
- **Monospace**: `JetBrains Mono`, for data/code
- **Tabular numbers always on** for any numeric display

### Hierarchy (compact)

| Role | Size | Weight | Line Height | Letter Spacing |
|------|------|--------|-------------|----------------|
| Display | 36px | 600 | 1.1 | -0.02em |
| H1 | 28px | 600 | 1.15 | -0.015em |
| H2 | 22px | 600 | 1.2 | -0.01em |
| H3 | 18px | 500 | 1.25 | 0 |
| Body | 13px | 400 | 1.5 | 0.01em |
| Small | 11px | 400 | 1.45 | 0.015em |
| Caption | 10px | 500 | 1.4 | 0.02em |
| ALL CAPS | any | 600 | — | 0.08em |

## 4. Spacing System

Base unit: 3px. Scale: 3, 6, 9, 12, 16, 20, 24, 32, 40, 48.
Tighter than polar-tech to maximize content density.

## 5. Component Patterns

### Data Cards / Widgets
- bg surface-2, border subtle, radius 6px, padding 12px
- Header: H3 + subtitle in tertiary, no excess whitespace
- Content: immediately below header, no decorative spacing

### Tables (primary UI pattern)
- Compact rows: 32px height
- Fixed header, scrollable body
- Column alignment: left for text, right for numbers
- Header: ALL CAPS caption, weight 500

### Mini Charts
- Sparklines: 40px height, accent color stroke
- Bar charts: max 80px height in widgets
- No axis labels inside widgets (hover tooltip only)

### Status
- Dot indicator: 5px circle + 11px label
- Inline with data, never standalone cards

## 6. Layout Grid

- **Desktop** (≥1280px): 12-column, 16px gutter, no max-width (fill viewport)
- **Tablet** (1024–1279px): 8-column, 12px gutter
- Sidebar: 200px (compact), always visible on ≥1024px
- Mobile: not a primary target; degrade to stacked cards

## 7–9. Motion / Responsive / Accessibility

- Motion: 100ms transitions (fastest response feel)
- Accessibility: minimum 3:1 contrast for all UI text ≥11px
- Dense mode is opt-in; always offer a "comfortable" toggle that falls back to polar-tech spacing
