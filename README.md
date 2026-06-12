# PolarDesign

Polarisor 生态的视觉质量层 — Design-as-a-Service 工具包。

## 核心能力

| Tool | 功能 | 覆盖格式 |
|------|------|----------|
| `design_resolve` | 风格关键词 → 匹配设计系统 + Demo | 全格式 |
| `design_generate` | Skill + DESIGN.md → HTML 工件 | Web / PPT / PDF |
| `design_critique` | Anti-AI-Slop lint 检查 | 全格式 |
| `design_preview` | 本地实时预览 | Web / PPT |

## 项目结构

```
PolarDesign/
├── systems/          # 设计系统库（DESIGN.md + Demo）
│   ├── polar-tech/   # 默认：暗色精准型
│   ├── polar-soft/   # 柔和温暖型
│   └── polar-dense/  # 高信息密度型
├── craft/            # 通用设计规则
│   ├── anti-ai-slop.md
│   ├── typography.md
│   └── color.md
├── skills/           # 页面类型技能
│   ├── web/          # 网页（dashboard/landing/settings）
│   ├── deck/         # PPT（tech-sharing/weekly-report）
│   ├── doc/          # 文档（report/spec）
│   └── media/        # 海报/社交媒体
├── tools/            # Agent Tool 接口
└── gallery/          # Demo Gallery
```

## 快速开始

```bash
# 浏览 Demo Gallery
open gallery/index.html

# 查看 Tech Utility 设计系统
open systems/polar-tech/demo/index.html
```

## 使用方式

Agent 通过 4 个 Tool 调用 PolarDesign：

1. 用户描述风格 → `design_resolve("简洁暗色")` → 返回匹配系统 + Demo
2. 用户选系统 → `design_generate("dashboard", "polar-tech", "...")` → 生成 HTML
3. 自动质检 → `design_critique(html)` → P0/P1/P2 报告
4. 预览确认 → `design_preview("dashboard", html)` → 本地 URL

## 上游参考

- [open-design](https://github.com/nexu-io/open-design) — 设计系统 / Skill / Craft 规则来源
