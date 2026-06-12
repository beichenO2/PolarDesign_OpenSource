# PolarDesign: Warm Soft

> Category: Consumer / Lifestyle / Communication
> Light-mode-native, warm, approachable, human-centered.
> Keywords: 温暖, 柔和, 舒适, warm, soft, friendly, light

## 1. Visual Theme & Atmosphere

Warm Soft is for user-facing experiences where approachability matters more than information density. Built on a warm off-white canvas (#faf8f5) with text in warm near-black (#1a1815) — never pure black or pure white. The warmth comes from a consistent yellow-brown undertone across all surfaces, evoking paper and craft.

The typographic voice pairs a clean geometric sans (Inter or DM Sans) with an optional serif voice (Lora or Source Serif) for editorial passages. The combination reads as "considered" rather than "engineered."

The accent is a warm amber-orange (#e07028) — energetic but not aggressive, distinct from AI-default indigo.

**Key Characteristics:**
- Light-mode-native: #faf8f5 background, warm cream surfaces
- Warm near-black text #1a1815 with yellow-brown undertone
- Accent amber-orange #e07028
- Soft shadows with warm tint, no sharp drop-shadows
- Rounded elements (radius 10–12px) but never pill-shaped
- 1.5px monoline icons with warm stroke color

## 2. Color Palette & Roles

### Background Surfaces
- **Canvas** (`#faf8f5`): Page background. Warm off-white.
- **Surface 1** (`#f4f1ec`): Cards, sidebar.
- **Surface 2** (`#edeae4`): Hover states, secondary panels.
- **Surface 3** (`#e6e3dc`): Active states, emphasis.

### Text & Content
- **Primary** (`#1a1815`): Warm near-black. Default text.
- **Secondary** (`#4a4640`): Body text, descriptions.
- **Tertiary** (`#8a8580`): Placeholders, metadata.
- **Quaternary** (`#b0aba5`): Disabled states.

### Accent
- **Primary Accent** (`#e07028`): CTAs, links. Max 2 uses per screen.
- **Accent Hover** (`#c86020`): Darker hover state.
- **Accent Muted** (`rgba(224, 112, 40, 0.10)`): Background tints.

### Semantic
- **Success** (`#2d8a50`): Warm green.
- **Warning** (`#d4890a`): Warm amber.
- **Error** (`#c83030`): Warm red, not clinical.
- **Info** (`#3a7ab8`): Warm blue.

### Border & Divider
- **Border Subtle** (`rgba(26, 24, 21, 0.08)`): Default borders.
- **Border Standard** (`rgba(26, 24, 21, 0.14)`): Input borders.
- **Border Strong** (`rgba(26, 24, 21, 0.22)`): Emphasis borders.

## 3. Typography Rules

### Font Family
- **Primary**: `Inter Variable` or `DM Sans`, fallbacks: system-ui
- **Editorial**: `Lora, Source Serif 4, Georgia, serif`
- **Monospace**: `JetBrains Mono, ui-monospace, monospace`

### Hierarchy

| Role | Size | Weight | Line Height | Letter Spacing |
|------|------|--------|-------------|----------------|
| Display | 48px | 700 | 1.1 | -0.02em |
| H1 | 36px | 600 | 1.2 | -0.015em |
| H2 | 28px | 600 | 1.25 | -0.01em |
| H3 | 22px | 500 | 1.3 | 0 |
| Body | 16px | 400 | 1.6 | 0 |
| Small | 14px | 400 | 1.5 | 0.01em |
| Caption | 12px | 500 | 1.5 | 0.02em |
| ALL CAPS | any | 600 | — | 0.08em |

## 4. Spacing System

Base unit: 4px. Scale: 4, 8, 12, 16, 24, 32, 40, 48, 64, 80.

## 5. Component Patterns

### Buttons
- **Primary**: bg accent, text white, radius 10px, padding 10px 20px
- **Secondary**: bg surface-2, text primary, border subtle, radius 10px
- Subtle box-shadow on primary: `0 1px 3px rgba(26,24,21,0.08)`

### Cards
- bg surface-1, border subtle, radius 12px, padding 20–24px
- Soft shadow: `0 2px 8px rgba(26,24,21,0.06)`
- No colored left-border

### Input Fields
- bg white, border standard, radius 10px, padding 10px 14px
- Focus: border accent, shadow accent-muted

## 6–9. Layout / Motion / Responsive / Accessibility

Same structural rules as polar-tech, adjusted:
- Motion duration: 200ms (slightly slower, more deliberate)
- Sidebar: 260px on desktop
- Shadows used sparingly for depth (unlike polar-tech which uses none)

## 10. Print Constraints (Mandatory for `doc/report` skill)

PDF / 印刷品的硬约束。任何视觉层级**不允许只靠颜色区分**（黑白复印机一过就丢失）。

| 维度 | 必须 | 禁止 |
|------|------|------|
| Hierarchy 区分 | 字号差 ≥ 4px、字重差 ≥ 200、边框/留白差 | 仅靠 accent 颜色 |
| Callout / 强调段 | 实线左边框 ≥ 3px + 加粗 label + 大写 tracked | 仅 background tint |
| 链接 / 引用 | 下划线 + serif italic / footnote 编号 | 仅靠蓝色文本 |
| 表头 | 顶部双线（top + bottom border） + 加粗大写 tracked | 仅 surface 背景色 |
| 状态 / 严重度 | 文本 prefix（`!` / `→` / `✓`） + 加粗 | 仅靠 success/warning 颜色 |
| Code block | 边框 + 等宽字体 + 浅灰背景（可灰阶 ≤ 15% 灰）| 高饱和高亮色 |

灰阶降级测试：所有产物都必须 `filter: grayscale(1) contrast(1.05)` 后仍可读，文本对比度 ≥ 4.5:1。

## 11. Tokens

> 本段供 `design_generate` 自动注入 CSS 变量。新增 token 时同步本表。

- `--bg`: `#faf8f5`
- `--surface`: `#f4f1ec`
- `--surface-2`: `#edeae4`
- `--surface-3`: `#e6e3dc`
- `--fg`: `#1a1815`
- `--fg-2`: `#4a4640`
- `--fg-3`: `#8a8580`
- `--fg-4`: `#b0aba5`
- `--accent`: `#e07028`
- `--accent-hover`: `#c86020`
- `--accent-muted`: `rgba(224, 112, 40, 0.10)`
- `--success`: `#2d8a50`
- `--warning`: `#d4890a`
- `--error`: `#c83030`
- `--info`: `#3a7ab8`
- `--border`: `rgba(26, 24, 21, 0.08)`
- `--border-2`: `rgba(26, 24, 21, 0.14)`
- `--border-3`: `rgba(26, 24, 21, 0.22)`
- `--font-sans`: `Inter Variable, DM Sans, -apple-system, system-ui, "PingFang SC", "Microsoft YaHei", sans-serif`
- `--font-serif`: `Lora, "Source Serif 4", Georgia, "Songti SC", serif`
- `--font-mono`: `JetBrains Mono, ui-monospace, "SF Mono", Menlo, monospace`
