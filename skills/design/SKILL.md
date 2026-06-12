---
name: design
description: "PolarDesign 设计工具集 — 设计系统解析、工件生成、Anti-AI-Slop 质检、实时预览。当用户需要生成 UI 页面、PPT、PDF 或对现有设计进行质检时激活。"
version: "0.1.0"
---

# PolarDesign 设计工具集

当 Agent 遇到以下场景时应激活此技能：
- 用户要求创建/设计 UI 页面、仪表盘、着陆页
- 用户要求生成 PPT/演示文稿
- 用户要求生成 PDF 文档/报告
- 用户要求检查/改善现有 UI 的设计质量
- 用户提到"设计风格"、"设计系统"、"Anti-AI-Slop"

## 提供的工具

| 工具 | 用途 |
|------|------|
| `design_resolve` | 用户风格描述 → 匹配设计系统 + Demo 链接 |
| `design_critique` | HTML 代码 → Anti-AI-Slop P0/P1/P2 质检报告 |

## 工作流

1. 用户描述需求 → 调用 `design_resolve` 获取匹配的设计系统
2. 向用户展示候选系统和 Demo 链接，让用户选择
3. 读取选中系统的 DESIGN.md（在 `systems/{system}/DESIGN.md`）
4. 读取对应的 Skill SKILL.md（在 `skills/{category}/{skill}/SKILL.md`）
5. 读取 `craft/` 下的规则文件作为约束
6. 按 SKILL.md 的工作流生成 HTML 工件
7. 调用 `design_critique` 质检，P0 违规必须修复
8. 输出最终结果

## 设计系统位置

设计系统 DESIGN.md 文件在 PolarDesign 项目中：
- `systems/polar-tech/DESIGN.md` — 暗色精准型（默认）
- `systems/polar-soft/DESIGN.md` — 柔和温暖型
- `systems/polar-dense/DESIGN.md` — 高密度型

## Craft 规则位置

- `craft/anti-ai-slop.md` — 7 条 P0 硬规则
- `craft/typography.md` — 排版铁律
- `craft/color.md` — 色彩纪律
