# PolarDesign — 故障排查

> 设计系统注册与解析 + 设计工件生成 + Anti-AI-Slop 质量检查

## 健康检查

```bash
# 进程存活
pgrep -f "PolarDesign" || echo "NOT RUNNING"
```

## 关键端口

| 端口 | 说明 |
|---|---|
| N/A | PolarDesign 主服务 |

## 常见故障

### 1. 设计 Token 解析失败

**修复**：`检查设计系统 JSON 格式`

### 2. 工件生成报错

**修复**：`确认模板文件存在`

## 依赖服务

- PolarUI (消费设计 Token)

## 紧急恢复

```bash
cd ~/Polarisor/PolarDesign
npm run dev (如有)
```
