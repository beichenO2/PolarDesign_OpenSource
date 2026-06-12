---
name: tech-sharing
description: |
  技术分享演示文稿。代码高亮 + 架构图 + 要点列表。
  适用于技术方案讲解、架构评审、知识分享等场景。
triggers:
  - "tech sharing"
  - "技术分享"
  - "技术演示"
  - "架构讲解"

od:
  mode: deck
  scenario: engineering
  preview:
    type: html
    entry: index.html
  design_system:
    requires: true
    sections: [color, typography]
  craft:
    requires: [typography, color, anti-ai-slop]
  inputs:
    - name: title
      type: string
      required: true
    - name: slide_count
      type: integer
      default: 10
      min: 5
      max: 20
    - name: has_code
      type: boolean
      default: true
    - name: has_diagram
      type: boolean
      default: true
---

# Tech Sharing Deck Skill

生成技术分享演示文稿（HTML Deck）。

## 工作流

1. **读取 DESIGN.md** — 加载色彩和排版 token
2. **规划大纲** — 根据主题和幻灯片数量生成结构
3. **生成 HTML Deck** — 单文件 HTML，键盘左右翻页
4. **自检** — anti-ai-slop 检查
5. **输出** — index.html（可导出 PDF）

## 幻灯片类型

- **封面**：标题 + 副标题 + 演讲者 + 日期
- **大纲**：编号列表，当前章节高亮
- **要点**：3–5 个要点，图标 + 文字
- **代码**：代码块 + 注释高亮行
- **架构图**：CSS/SVG 绘制的方框图
- **对比**：左右两栏对比
- **结尾**：总结 + Q&A

## 设计约束

- 每张幻灯片最多 40 个中文字（或 80 英文字）正文
- 代码块使用 monospace 字体，深色背景，行号可选
- 架构图使用 CSS Grid/Flexbox 绘制，不用外部图表库
- 键盘导航：←→ 翻页，Esc 全局视图
