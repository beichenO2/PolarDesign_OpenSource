---
name: dashboard
description: |
  数据驱动的管理仪表盘。侧边栏导航 + KPI 卡片 + 图表 + 数据表格。
  适用于 Agent 监控、项目概览、运营数据等场景。
triggers:
  - "dashboard"
  - "仪表盘"
  - "控制台"
  - "监控面板"

od:
  mode: prototype
  scenario: engineering
  preview:
    type: html
    entry: index.html
  design_system:
    requires: true
    sections: [color, typography, spacing, component]
  craft:
    requires: [typography, color, anti-ai-slop]
  inputs:
    - name: title
      type: string
      required: true
    - name: kpi_count
      type: integer
      default: 4
      min: 2
      max: 8
    - name: has_chart
      type: boolean
      default: true
    - name: has_table
      type: boolean
      default: true
    - name: sidebar_style
      type: enum
      values: [full, icon-only, none]
      default: full
---

# Dashboard Skill

生成管理仪表盘页面。遵循以下流程：

## 工作流

1. **读取 DESIGN.md** — 加载当前设计系统的 token（色彩、字体、间距、组件模式）
2. **规划布局** — 根据输入参数确定：
   - 侧边栏类型（完整/图标/无）
   - KPI 卡片数量和布局（2列/4列）
   - 图表区域（如启用）
   - 数据表格（如启用）
3. **生成 HTML** — 单文件 HTML，CSS 变量来自 DESIGN.md token
4. **自检** — 对照 anti-ai-slop 规则逐条检查
5. **输出** — 生成 index.html

## 布局规范

```
┌──────┬────────────────────────────────────┐
│      │  Header: 页面标题 + 用户头像       │
│ Side │──────────────────────────────────── │
│ bar  │  KPI Cards (2×2 或 4×1)            │
│      │──────────────────────────────────── │
│      │  Chart Area                         │
│      │──────────────────────────────────── │
│      │  Data Table                         │
└──────┴────────────────────────────────────┘
```

## 设计约束

- 侧边栏固定宽度，主内容区域自适应
- KPI 卡片：数值 + 标签 + 变化趋势箭头，不使用圆角+彩色左边框
- 图表区域：使用 CSS/SVG 绘制，不依赖外部库
- 数据表格：固定表头，ALL CAPS 表头使用 0.08em tracking
- 整体最多 2 次 --accent 使用
- 全部图标使用 1.5px 单线 SVG
