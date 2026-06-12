---
name: design-pilot
description: "PolarDesign Pilot 能力 — 自主巡航任务：从 open-design 上游同步设计系统更新、从截图/URL 派生新设计系统。沙箱外操作需要人工审批。"
version: "0.1.0"
---

# PolarDesign Pilot

Pilot 自主巡航任务，由 PolarPilot 领取和执行。

## 沙箱内（Safe — 无需审批）

以下操作可以自主执行：

1. **design_derive** — 从 open-design 参考库中派生新的设计系统
   - 读取 `PolarClaw/reference/open-design/design-systems/{name}/DESIGN.md`
   - 适配为 PolarDesign 格式
   - 保存到 `systems/{name}/DESIGN.md`
   - 更新关键词映射

2. **upstream_sync** — 检查 open-design submodule 是否有更新
   - `git -C PolarClaw/reference/open-design fetch`
   - 对比 HEAD 与 origin/main
   - 报告新增/更新的设计系统

3. **quality_audit** — 对 systems/ 中的设计系统做质量审计
   - 检查 DESIGN.md 是否包含全部 9 个章节
   - 检查色彩值是否与 AI 默认色重叠
   - 检查是否有 Demo HTML

## 沙箱外（Needs Approval — 需要审批）

以下操作需要人工审批才能执行：

1. **modify_existing_system** — 修改已有设计系统的 DESIGN.md
   - 可能影响已在使用该系统的项目
   - 必须先列出受影响的下游项目

2. **delete_system** — 删除设计系统
   - 必须走 P13 6 维语义检查
   - 归档到 ClawBin

3. **update_craft_rules** — 修改 craft/ 下的规则文件
   - 影响所有项目的质检标准
   - 需要同时更新 critique tool 的逻辑
