#!/bin/sh
set -eu

APP_DIR="/opt/clover-app/html"
API_SCRIPT="$APP_DIR/server/api-server.js"

if [ ! -f "$API_SCRIPT" ]; then
  echo "缺少服务端入口文件: $API_SCRIPT" >&2
  exit 1
fi

if [ ! -f "$APP_DIR/config.json" ] && [ ! -f "$APP_DIR/config.local.json" ] && [ ! -f "$APP_DIR/server/config.json" ]; then
  echo "警告: 未检测到 config.json，将使用内置默认配置启动" >&2
fi

mkdir -p "$APP_DIR/logs" /run/nginx

(
  cd "$APP_DIR"
  NODE_ENV="${NODE_ENV:-production}" API_PORT="${API_PORT:-3001}" exec node "$API_SCRIPT"
) &
API_PID="$!"

trap 'kill "$API_PID" 2>/dev/null || true' INT TERM EXIT

# 等待 Node.js API 服务启动就绪
READY=0
for _ in 1 2 3 4 5 6 7 8 9 10; do
  if ! kill -0 "$API_PID" 2>/dev/null; then
    echo "Node.js API 服务异常退出，请查看容器日志" >&2
    exit 1
  fi
  if curl -fsS "http://127.0.0.1:${API_PORT:-3001}/api/health" >/dev/null 2>&1; then
    READY=1
    break
  fi
  sleep 1
done

if [ "$READY" -ne 1 ]; then
  echo "警告: API 服务在 10 秒内未返回健康检查响应，继续启动 Nginx" >&2
fi

exec nginx -g "daemon off;"
