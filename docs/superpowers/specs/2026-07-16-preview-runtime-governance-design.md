# PolarDesign Preview Runtime Governance Design

## 目标

把 PolarDesign 的预览 HTTP 服务从调用方库进程中拆出，使其端口由 PolarPort 分配、进程生命周期由 PolarProcess 管理，同时保持 `design_preview` 写入工件并返回浏览地址的能力。本轮不启动服务、不申领端口，只完成代码、契约、测试和 stopped 状态注册。

## 根因

`tools/preview.ts` 当前在调用方进程内执行 `createServer().listen(7700)`，PID 归调用方所有，PolarProcess 无法独立启停或守护；`addPreview()` 也硬编码返回 `7700`。项目的 `Start/start.sh` 则通过 `nohup`、PID 文件和 `kill` 管理 `dist/index.js`，但 package 没有 start 脚本，库入口也不是预览服务器。审计因而正确报告运行时契约缺失。

## 方案比较

### 保留内嵌服务器

无法让 PolarProcess 拥有唯一 PID，也会让任意消费者意外绑定端口，不采用。

### 把预览视为测试期临时监听器

预览 URL 会被浏览器和后续任务持续访问，需要独立停止和重启，不满足临时命令定义，不采用。

### 独立前台 preview server（采用）

新增可测试的 HTTP server 工厂和独立 main 入口。`Start/start.sh` 只负责检查 PolarPort、申领 preferred `7700`、校验未漂移后 `exec` 前台进程。PolarProcess 注册该 launcher，但保持 stopped。

## 组件边界

- `tools/preview.ts`：只管理工件文件和生成预览 URL，不创建监听器。
- `tools/preview-server.ts`：从 `gallery/.preview` 读取文件，提供索引、工件和 `/health`。
- `Start/start.sh`：PolarPort 申领与前台 `exec`，不包含后台化、PID 文件或 stop/restart 逻辑。
- `polaris.json`：记录服务 ID、preferred 端口、健康端点和 SSoT 状态。
- PolarProcess：唯一生命周期所有者；本轮仅注册 stopped 记录。

## 数据流

1. 业务调用 `addPreview(name, html)`，HTML 写入 `gallery/.preview/<name>.html`。
2. PolarProcess 启动 `bash Start/start.sh`。
3. launcher 向 PolarPort 申领 `polardesign-preview / PolarDesign / 7700`。
4. launcher 验证返回端口为声明的 preferred 后，设置 `PORT` 并 `exec node dist/preview-server.js`。
5. 浏览器访问预览服务，server 从共享目录读取工件。

## 失败边界

- PolarPort 不健康：launcher 直接失败，不使用 `port-claim.sh` 的 legacy fallback。
- PolarPort 返回非 7700：立即释放本次申领并失败，避免 SSoT 健康端点与实际监听漂移。
- 工件不存在：返回 404。
- 非法工件名：拒绝路径穿越。
- 服务未运行：库仍可写工件，但 URL 只有在 PolarProcess 启动服务后可访问。

## 验证

- TDD 覆盖 `/health`、索引、工件读取、404、路径安全和库函数不启动监听器。
- `npm test`、`npm run build`、治理审计全部通过。
- 注册前后确认没有启动 PID、没有 PolarPort active 记录、没有影响其他服务。
