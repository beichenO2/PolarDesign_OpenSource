---
name: report
description: |
  专业报告文档。封面 + 目录 + 章节 + 图表 + 结论。
  适用于项目报告、调研报告、分析报告等场景。
triggers:
  - "report"
  - "报告"
  - "文档"
  - "分析报告"

od:
  mode: template
  scenario: operation
  preview:
    type: html
    entry: index.html
  design_system:
    requires: true
    sections: [color, typography, spacing]
  craft:
    requires: [typography, color, anti-ai-slop]
  inputs:
    - name: title
      type: string
      required: true
    - name: author
      type: string
      default: "Polarisor"
    - name: has_toc
      type: boolean
      default: true
    - name: has_charts
      type: boolean
      default: false
---

# Report Document Skill

生成专业排版的报告文档（HTML，可导出 PDF）。

## 工作流

1. **读取 DESIGN.md** — 加载排版和色彩 token
2. **规划结构** — 封面 → 目录 → 章节 → 结论
3. **生成 HTML** — A4 比例排版，print-ready CSS
4. **自检** — 排版规则和 anti-ai-slop 检查
5. **输出** — index.html（浏览器 Ctrl+P 即 PDF）

## 页面结构

- **封面**：标题（Display 字号）+ 副标题 + 作者 + 日期 + 组织
- **目录**：自动生成，带页码点线引导
- **章节**：H2 + H3 层级，段落 + 列表 + 引用
- **图表区**：CSS 绘制的简单图表，带标题和来源标注
- **结论**：要点总结 + 建议

## 设计约束

- 正文 15–16px，行高 1.7（为打印优化）
- 页面宽度 max-width 720px，水平居中
- 标题使用 DESIGN.md 的 display 字体
- 引用块使用左边框（2px accent），不使用圆角卡片
- 图表颜色使用 DESIGN.md 语义色，不超过 4 种
- 打印样式：隐藏导航，分页符在章节之间
