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

## 预览服务治理

`design_preview` 只写入 `gallery/.preview`，不会在调用方进程内启动 HTTP listener。长期预览服务统一由 PolarProcess 管理，端口统一由 PolarPort 分配：

```bash
# 查看注册状态（服务默认保持 stopped）
curl http://127.0.0.1:11055/api/services/polardesign-preview

# 需要预览时通过 PolarProcess 启动
curl -X POST http://127.0.0.1:11055/api/services/polardesign-preview/start

# 停止时仍通过 PolarProcess
curl -X POST http://127.0.0.1:11055/api/services/polardesign-preview/stop
```

`Start/start.sh` 是 PolarProcess 的前台 launcher：它先确认 PolarPort 健康，再申领 preferred `7700`，最后 `exec` 独立 preview server。禁止直接运行 `node dist/preview-server.js`、后台化脚本或手动发送进程信号。

## 上游参考

- [open-design](https://github.com/nexu-io/open-design) — 设计系统 / Skill / Craft 规则来源
