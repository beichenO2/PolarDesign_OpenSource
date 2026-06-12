# Anti-AI-Slop 规则

区分"有人类审美的设计"与"默认 LLM 输出"的具体可检查规则。
P0 为硬性阻断规则，P1 为应修复，P2 为建议修复。

> 改编自 open-design/craft/anti-ai-slop.md (Apache-2.0)，
> 适配 Polarisor 生态的 lint 场景。

## P0 — 七宗罪（必须修复）

1. **默认 Tailwind indigo 做强调色** — `#6366f1`、`#4f46e5`、`#4338ca`、
   `#3730a3`、`#8b5cf6`、`#7c3aed`、`#a855f7` 中任一个作为 accent。
   必须使用 DESIGN.md 中定义的 `--accent`。Indigo 是最明显的 AI 标记。

2. **Hero 区域的双色"信任"渐变** — purple→blue、blue→cyan、indigo→pink。
   用纯色底 + 精心排版替代。

3. **Emoji 做功能图标** — `✨`、`🚀`、`🎯`、`⚡`、`🔥`、`💡` 出现在
   标题、按钮、列表项中。使用 1.5–1.8px 单线 SVG，`currentColor` 填充。

4. **Display 文字用无衬线体但 DESIGN.md 绑定了衬线体** — h1/h2 必须使用
   `var(--font-display)`，不要硬编码 Inter / Roboto / system-ui。

5. **圆角卡片 + 彩色左边框** — 经典"AI仪表盘磁贴"。要么去圆角，要么去左边框。

6. **虚构指标** — "10× 更快"、"99.9% 可用性"、"3× 效率"。
   要么引用真实数据源，要么使用标注占位符。

7. **填充文案** — lorem ipsum、"功能一/二/三"、"示例文本"。
   空白区域是需要用构图解决的设计问题，而不是用虚构文字填充。

## P1 — 软性标记（应修复）

- **标准"Hero → Features → Pricing → FAQ → CTA"序列无变化**。
  至少引入一个非常规区块（全出血引言墙、内联迷你产品演示等）。
- **外部占位图 CDN**（unsplash.com、placehold.co、picsum.photos）。
  使用内置的 `.ph-img` 占位样式。
- **`:root` 外超过 12 个裸 hex 值**。意味着 token 未被遵守。
- **`var(--accent)` 在渲染体中使用超过 6 次**。每屏限制 2 次可见使用。

## P2 — 打磨标记（建议修复）

- 所有内容区块都应有 `data-pd-id` 属性（支持精确点评）。
- 首屏加载无动画（动画只用于状态转换）。
- 按钮文案不超过 3 个词（中文不超过 6 字）。
- 至少一个交互元素有自定义 `:focus-visible` 样式。
