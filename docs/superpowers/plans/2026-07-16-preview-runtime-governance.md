# PolarDesign Preview Runtime Governance Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Move PolarDesign preview HTTP serving into a PolarProcess-owned foreground service whose preferred port is claimed through PolarPort.

**Architecture:** Keep artifact creation in the library and move listening into a standalone server module. Use a foreground launcher as the only production entrypoint, then register it in PolarProcess without starting it.

**Tech Stack:** TypeScript, Node.js HTTP, Vitest, Bash, PolarPort, PolarProcess, polaris.json.

---

### Task 1: Record design and active SSoT

**Files:**
- Create: `docs/superpowers/specs/2026-07-16-preview-runtime-governance-design.md`
- Modify: `polaris.json`

- [x] Write the approved design and alternatives.
- [x] Set R4 preview service to `in-progress` and define `service_management`.
- [x] Run `jq empty polaris.json`; expect exit 0.

### Task 2: Build the standalone preview server with TDD

**Files:**
- Create: `tests/preview-server.test.ts`
- Create: `tools/preview-server.ts`
- Modify: `tools/preview.ts`
- Modify: `tools/index.ts`

- [x] Write tests for health, index, artifact, 404, traversal rejection and no embedded listener.
- [x] Run `npm test -- tests/preview-server.test.ts`; verify RED because the server factory is missing.
- [x] Implement the filesystem-backed server and make library preview functions write-only.
- [x] Run the preview tests; verify GREEN.

### Task 3: Replace the launcher and document the contract

**Files:**
- Modify: `Start/start.sh`
- Modify: `README.md`
- Modify: `capabilities.json`

- [x] Replace PID/nohup/kill logic with PolarPort health check, `claim_port`, preferred-port guard and foreground `exec`.
- [x] Document PolarProcess/PolarPort ownership and stopped-by-default behavior.
- [x] Update capability description to remove the embedded-server claim.
- [x] Run `bash -n Start/start.sh` and scan for forbidden lifecycle commands.

### Task 4: Verify and register without starting

**Files:**
- Modify: `polaris.json`

- [x] Run `npm test`, `npm run build`, JSON checks and the project governance audit.
- [x] Register `polardesign-preview` through `POST /api/services/register` with `auto_start:false`; do not call start.
- [x] Verify PolarProcess reports stopped, PolarPort has no active allocation, and no listener exists on 7700.
- [x] Set R4 preview service to `done` with dated evidence and commit only this task's files.
