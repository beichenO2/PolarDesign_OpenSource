# PolarDesign: Tech Utility

> Category: Developer Tools / AI Agent Platform
> Dark-mode-native, precision-engineered, high information clarity.
> Keywords: 简洁, 精准, 技术, 暗色, tech, minimal, dark, utility

## 1. Visual Theme & Atmosphere

Tech Utility is the default design language for the Polarisor ecosystem. Built for developer tools and AI agent interfaces where information clarity is paramount. The foundation is a cool dark canvas (#0c0d10) — not pure black, but a deep blue-black that reduces eye strain during extended sessions. Content emerges through carefully calibrated luminance gradations, creating a sense of depth without visual noise.

The typographic voice uses Inter Variable with OpenType features `"cv01", "ss03"` for a geometric, engineered aesthetic. At display sizes, aggressive negative letter-spacing creates compressed authority. A monospace companion (JetBrains Mono or Berkeley Mono) connects the interface to its developer-tool identity.

The accent color is a restrained cyan-blue (#3b82f6) — distinct from the AI-slop indigo range, warm enough to read as intentional, cool enough to feel technical. Used at most twice per screen: one status indicator + one primary action.

**Key Characteristics:**
- Dark-mode-native: #0c0d10 background, #161820 surface, #1e2028 elevated
- Inter Variable with "cv01", "ss03" — geometric alternates
- Negative letter-spacing at display sizes (-0.02em at 48px+)
- Accent cyan-blue #3b82f6 (deliberately not default Tailwind indigo)
- Semi-transparent white borders: rgba(255,255,255,0.06) to rgba(255,255,255,0.10)
- Monoline 1.5px stroke SVG icons, never emoji

## 2. Color Palette & Roles

### Background Surfaces
- **Canvas** (`#0c0d10`): Deepest background. Cool blue-black.
- **Surface 1** (`#161820`): Sidebar, panel backgrounds.
- **Surface 2** (`#1e2028`): Cards, elevated components, dropdowns.
- **Surface 3** (`#262830`): Hover states, active items.

### Text & Content
- **Primary** (`#f0f1f3`): Near-white, slight cool cast. Default text.
- **Secondary** (`#b0b4bc`): Body text, descriptions.
- **Tertiary** (`#6b7080`): Placeholders, metadata, timestamps.
- **Quaternary** (`#464b58`): Disabled states, subtle labels.

### Accent
- **Primary Accent** (`#3b82f6`): CTAs, active states, links. Max 2 uses per screen.
- **Accent Hover** (`#60a5fa`): Hover state for accent elements.
- **Accent Muted** (`rgba(59, 130, 246, 0.12)`): Accent backgrounds, pills.

### Semantic
- **Success** (`#22c55e`): Completion, passing states.
- **Warning** (`#f59e0b`): Caution, pending states.
- **Error** (`#ef4444`): Failures, blocking issues.
- **Info** (`#3b82f6`): Informational (same as accent).

### Border & Divider
- **Border Subtle** (`rgba(255,255,255,0.06)`): Default borders, card edges.
- **Border Standard** (`rgba(255,255,255,0.10)`): Input borders, emphasized edges.
- **Border Strong** (`rgba(255,255,255,0.16)`): Focus rings, important separations.

## 3. Typography Rules

### Font Family
- **Primary**: `Inter Variable`, fallbacks: `SF Pro Display, -apple-system, system-ui, Segoe UI`
- **Monospace**: `JetBrains Mono, Berkeley Mono, ui-monospace, SF Mono, Menlo`
- **OpenType Features**: `"cv01", "ss03"` globally

### Hierarchy

| Role | Size | Weight | Line Height | Letter Spacing |
|------|------|--------|-------------|----------------|
| Display | 48px | 600 | 1.1 | -0.02em |
| H1 | 36px | 600 | 1.15 | -0.015em |
| H2 | 28px | 600 | 1.2 | -0.01em |
| H3 | 22px | 500 | 1.3 | 0 |
| Body | 15px | 400 | 1.6 | 0 |
| Small | 13px | 400 | 1.5 | 0.01em |
| Caption | 11px | 500 | 1.5 | 0.02em |
| ALL CAPS | any | 600 | — | 0.08em |

## 4. Spacing System

Base unit: 4px. Scale: 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96.

| Context | Value |
|---------|-------|
| Inline element gap | 4–8px |
| Component padding | 12–16px |
| Card padding | 16–24px |
| Section gap | 32–48px |
| Page margin | 24–32px (mobile), 48–64px (desktop) |

## 5. Component Patterns

### Buttons
- **Primary**: bg accent, text white, radius 6px, padding 8px 16px
- **Secondary**: bg surface-3, text primary, border subtle, radius 6px
- **Ghost**: bg transparent, text secondary, hover bg surface-2
- No gradient fills. No shadows on buttons.

### Cards
- bg surface-2, border subtle, radius 8px, padding 16–24px
- No colored left-border accent (AI slop tell)
- Hover: border-standard, no shadow animation

### Input Fields
- bg surface-1, border standard, radius 6px, padding 8px 12px
- Focus: border accent, ring accent-muted 2px
- Placeholder: text tertiary

### Tables
- Header: text caption weight 500, ALL CAPS with 0.08em tracking
- Rows: border-subtle bottom, hover bg surface-2
- Zebra striping: avoid (adds visual noise on dark backgrounds)

### Status Indicators
- Dot (6px circle) + label, not badge-pills
- Use semantic colors only for status

## 6. Layout Grid

- **Desktop** (≥1024px): 12-column, 24px gutter, max-width 1200px
- **Tablet** (768–1023px): 8-column, 20px gutter
- **Mobile** (<768px): 4-column, 16px gutter

Sidebar: fixed 240px (collapsible to 56px icon-only).

## 7. Motion & Animation

- **Duration**: 150ms for micro-interactions, 250ms for panel transitions
- **Easing**: `cubic-bezier(0.4, 0, 0.2, 1)` (standard material easing)
- **Principles**: Functional only. No decorative animations. No entrance animations on page load. Hover/focus state transitions only.

## 8. Responsive Behavior

- Mobile-first breakpoints: 640px (sm), 768px (md), 1024px (lg), 1280px (xl)
- Sidebar collapses to bottom tab bar on mobile
- Cards stack single-column below md
- Tables switch to card-list view below sm

## 9. Accessibility

- Contrast: all text ≥ 4.5:1 on backgrounds (WCAG AA)
- Focus indicators: 2px accent ring, visible on all interactive elements
- Motion: respect `prefers-reduced-motion`
- Touch targets: minimum 44×44px on mobile
