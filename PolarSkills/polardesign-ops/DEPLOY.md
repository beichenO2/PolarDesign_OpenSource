# PolarDesign — 部署指南

> 设计系统注册与解析 + 设计工件生成 + Anti-AI-Slop 质量检查

## 环境要求

- 技术栈：Node.js, TypeScript
- 安装：`npm ci`

## 安装步骤

```bash
cd ~/Polarisor/PolarDesign
npm ci
```

## 启动方式

```bash
cd ~/Polarisor/PolarDesign
npm run dev (如有)
```

## 端口分配

| 端口 | 用途 |
|---|---|
| N/A | 主服务 |

## 回滚方式

```bash
cd ~/Polarisor/PolarDesign
git log --oneline -5
git checkout <previous-commit>
npm ci
npm run dev (如有)
```
