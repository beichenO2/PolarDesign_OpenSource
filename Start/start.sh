#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
PROJECT_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"
PID_FILE="$SCRIPT_DIR/.pid"
LOG_FILE="$SCRIPT_DIR/start.log"
APP_NAME="PolarDesign"

cd "$PROJECT_DIR"

# ── Helpers ──────────────────────────────────────────────────────────

is_alive() {
    local pid="$1"
    [ -n "$pid" ] && kill -0 "$pid" 2>/dev/null
}

cleanup_stale_pid() {
    if [ -f "$PID_FILE" ]; then
        local old_pid
        old_pid=$(cat "$PID_FILE" 2>/dev/null || true)
        if [ -n "$old_pid" ] && ! is_alive "$old_pid"; then
            rm -f "$PID_FILE"
        fi
    fi
}

do_start() {
    cleanup_stale_pid

    # Idempotent: if a valid PID file exists, already running
    if [ -f "$PID_FILE" ]; then
        local existing_pid
        existing_pid=$(cat "$PID_FILE" 2>/dev/null || true)
        if is_alive "$existing_pid"; then
            echo "$APP_NAME is already running (pid=$existing_pid)"
            exit 0
        fi
        rm -f "$PID_FILE"
    fi

    echo "🔧 Installing dependencies..."
    npm ci --prefer-offline 2>&1 || npm install 2>&1

    echo "📦 Building..."
    npm run build 2>&1

    # Determine how to start the app
    # package.json may or may not have a "start" script
    local has_start
    has_start=$(node -e "
        try {
            const p = JSON.parse(require('fs').readFileSync('package.json','utf8'));
            console.log(p.scripts && p.scripts.start ? 'yes' : 'no');
        } catch { console.log('no'); }
    " 2>/dev/null || echo "no")

    if [ "$has_start" = "yes" ]; then
        nohup npm start >> "$LOG_FILE" 2>&1 &
    else
        # Fallback: run the compiled entry point directly
        nohup node dist/index.js >> "$LOG_FILE" 2>&1 &
    fi

    local daemon_pid=$!
    echo "$daemon_pid" > "$PID_FILE"

    # Wait for readiness (poll up to 15s)
    echo "⏳ Waiting for $APP_NAME to be ready..."
    local waited=0
    while [ $waited -lt 15 ]; do
        if is_alive "$daemon_pid"; then
            echo "✅ $APP_NAME started (pid=$daemon_pid)"
            exit 0
        fi
        sleep 1
        waited=$((waited + 1))
    done

    echo "❌ $APP_NAME exited during startup (check $LOG_FILE)" >&2
    rm -f "$PID_FILE"
    exit 1
}

do_stop() {
    cleanup_stale_pid

    if [ ! -f "$PID_FILE" ]; then
        echo "$APP_NAME is not running (no PID file)"
        exit 0
    fi

    local pid
    pid=$(cat "$PID_FILE" 2>/dev/null || true)

    if [ -z "$pid" ] || ! is_alive "$pid"; then
        echo "$APP_NAME is not running (stale PID file)"
        rm -f "$PID_FILE"
        exit 0
    fi

    echo "🛑 Stopping $APP_NAME (pid=$pid)..."
    kill "$pid" 2>/dev/null || true

    # Grace period: up to 10s for SIGTERM to take effect
    local waited=0
    while [ $waited -lt 10 ]; do
        if ! is_alive "$pid"; then
            echo "✅ $APP_NAME stopped gracefully"
            rm -f "$PID_FILE"
            exit 0
        fi
        sleep 1
        waited=$((waited + 1))
    done

    # SIGKILL fallback
    echo "⚠️ SIGTERM timed out, sending SIGKILL..."
    kill -9 "$pid" 2>/dev/null || true
    sleep 1
    rm -f "$PID_FILE"
    echo "✅ $APP_NAME force-stopped"
}

do_restart() {
    echo "🔄 Restarting $APP_NAME..."
    do_stop
    do_start
}

do_status() {
    cleanup_stale_pid

    if [ -f "$PID_FILE" ]; then
        local pid
        pid=$(cat "$PID_FILE" 2>/dev/null || true)
        if [ -n "$pid" ] && is_alive "$pid"; then
            echo "✅ $APP_NAME is running (pid=$pid)"
            exit 0
        else
            echo "❌ $APP_NAME is not running (stale PID file at $PID_FILE)"
            exit 1
        fi
    else
        echo "❌ $APP_NAME is not running"
        exit 1
    fi
}

# ── Command dispatch ─────────────────────────────────────────────────

case "${1:-start}" in
    start)
        do_start
        ;;
    stop)
        do_stop
        ;;
    restart)
        do_restart
        ;;
    status)
        do_status
        ;;
    *)
        echo "Usage: $0 {start|stop|restart|status}" >&2
        exit 1
        ;;
esac
