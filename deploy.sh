#!/usr/bin/env bash
set -euo pipefail

APP_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
HTTP_PORT_PROVIDED=0
if [[ -n "${HTTP_PORT:-}" ]]; then
  HTTP_PORT_PROVIDED=1
fi
HTTP_PORT="${HTTP_PORT:-18080}"
API_URL_INPUT="${DEFAULT_API_URL:-}"
BACKEND_TYPE_INPUT="${BACKEND_TYPE:-}"
NON_INTERACTIVE="${NON_INTERACTIVE:-0}"

usage() {
  cat <<'EOF'
用法:
  bash deploy.sh [选项]

选项:
  --http-port <port>        宿主机映射端口，默认 18080
  --api-url <url>           直接写入 config.json 中的 DEFAULT_API_URL（后端面板地址）
  --backend-type <type>     后端类型：v2board 或 xboard
  --non-interactive         非交互模式（跳过全部交互提示）
  -h, --help                显示帮助

示例:
  bash deploy.sh
  HTTP_PORT=18080 bash deploy.sh --non-interactive
  bash deploy.sh --http-port 8080 --api-url 'https://panel.example.com/' --backend-type v2board
EOF
}

while [[ $# -gt 0 ]]; do
  case "$1" in
    --http-port)
      HTTP_PORT="${2:-}"
      HTTP_PORT_PROVIDED=1
      shift 2
      ;;
    --api-url)
      API_URL_INPUT="${2:-}"
      shift 2
      ;;
    --backend-type)
      BACKEND_TYPE_INPUT="${2:-}"
      shift 2
      ;;
    --non-interactive)
      NON_INTERACTIVE=1
      shift
      ;;
    -h|--help)
      usage
      exit 0
      ;;
    *)
      echo "未知参数: $1" >&2
      usage >&2
      exit 1
      ;;
  esac
done

if [[ "$HTTP_PORT_PROVIDED" -eq 0 && "$NON_INTERACTIVE" != "1" ]]; then
  read -r -p "请输入访问端口（直接回车默认 18080）: " INPUT_HTTP_PORT
  if [[ -n "$INPUT_HTTP_PORT" ]]; then
    HTTP_PORT="$INPUT_HTTP_PORT"
  fi
fi

if [[ ! "$HTTP_PORT" =~ ^[0-9]+$ ]] || [[ "$HTTP_PORT" -lt 1 || "$HTTP_PORT" -gt 65535 ]]; then
  echo "HTTP 端口必须是 1-65535 之间的数字: $HTTP_PORT" >&2
  exit 1
fi

required_files=(
  "$APP_DIR/index.html"
  "$APP_DIR/package.json"
  "$APP_DIR/Dockerfile"
  "$APP_DIR/docker-compose.yml"
  "$APP_DIR/docker-entrypoint.sh"
  "$APP_DIR/nginx.conf"
  "$APP_DIR/server/api-server.js"
)

for file in "${required_files[@]}"; do
  if [[ ! -f "$file" ]]; then
    echo "当前目录缺少必要文件: $file" >&2
    echo "请确认你上传并解压的是完整的 Clover 部署包。" >&2
    exit 1
  fi
done

# 规范化并写入 config.json 中的后端地址与类型（不破坏 JSONC 注释）
update_config_value() {
  local config_file="$1"
  local key="$2"
  local value="$3"
  local escaped
  escaped="$(printf '%s' "$value" | sed -e 's/[\/&]/\\&/g')"
  if sed --version >/dev/null 2>&1; then
    sed -i -E "s|(\"${key}\"[[:space:]]*:[[:space:]]*\")[^\"]*(\")|\1${escaped}\2|" "$config_file"
  else
    sed -i '' -E "s|(\"${key}\"[[:space:]]*:[[:space:]]*\")[^\"]*(\")|\1${escaped}\2|" "$config_file"
  fi
}

CONFIG_FILE="$APP_DIR/config.json"
if [[ -f "$CONFIG_FILE" ]]; then
  CURRENT_API_URL="$(grep -E '"DEFAULT_API_URL"[[:space:]]*:' "$CONFIG_FILE" | head -n 1 | sed -E 's/.*"DEFAULT_API_URL"[[:space:]]*:[[:space:]]*"([^"]*)".*/\1/' || true)"

  if [[ -z "$API_URL_INPUT" && "$NON_INTERACTIVE" != "1" ]]; then
    if [[ "$CURRENT_API_URL" == *"your-v2board-backend.com"* || -z "$CURRENT_API_URL" ]]; then
      echo "当前 config.json 尚未配置后端 API 地址（当前值: ${CURRENT_API_URL:-空}）。"
      read -r -p "请输入 V2Board/Xboard 后端地址（如 https://api.example.com/，直接回车稍后手动修改）: " INPUT_API_URL
      if [[ -n "$INPUT_API_URL" ]]; then
        API_URL_INPUT="$INPUT_API_URL"
      fi
    fi
  fi

  if [[ -n "$API_URL_INPUT" ]]; then
    # 确保末尾带斜杠
    if [[ "$API_URL_INPUT" != */ ]]; then
      API_URL_INPUT="${API_URL_INPUT}/"
    fi
    update_config_value "$CONFIG_FILE" "DEFAULT_API_URL" "$API_URL_INPUT"
    echo "已更新 config.json -> DEFAULT_API_URL: $API_URL_INPUT"
  fi

  if [[ -n "$BACKEND_TYPE_INPUT" ]]; then
    if [[ "$BACKEND_TYPE_INPUT" != "v2board" && "$BACKEND_TYPE_INPUT" != "xboard" ]]; then
      echo "BACKEND_TYPE 仅支持 v2board 或 xboard，收到: $BACKEND_TYPE_INPUT" >&2
      exit 1
    fi
    update_config_value "$CONFIG_FILE" "BACKEND_TYPE" "$BACKEND_TYPE_INPUT"
    echo "已更新 config.json -> BACKEND_TYPE: $BACKEND_TYPE_INPUT"
  fi
fi

compose_cmd() {
  if docker compose version >/dev/null 2>&1; then
    COMPOSE_REMOVE_ORPHANS=false docker compose -f "$APP_DIR/docker-compose.yml" "$@"
  elif command -v docker-compose >/dev/null 2>&1; then
    COMPOSE_REMOVE_ORPHANS=false docker-compose -f "$APP_DIR/docker-compose.yml" "$@"
  else
    return 127
  fi
}

write_dockerignore() {
  cat > "$APP_DIR/.dockerignore" <<'EOF'
.DS_Store
Clover.zip
*.zip
*.md
logs/
node_modules/
config.local.json
clients.local.json
.git/
EOF
}

install_docker_if_missing() {
  if command -v docker >/dev/null 2>&1; then
    echo "Docker 已安装: $(docker --version)"
  else
    echo "未检测到 Docker，开始尝试自动安装..."
    if command -v apt-get >/dev/null 2>&1; then
      apt-get update
      apt-get install -y ca-certificates curl gnupg
      curl -fsSL https://get.docker.com | sh
    elif command -v dnf >/dev/null 2>&1; then
      dnf install -y curl
      curl -fsSL https://get.docker.com | sh
    elif command -v yum >/dev/null 2>&1; then
      yum install -y curl
      curl -fsSL https://get.docker.com | sh
    else
      echo "未识别当前包管理器，请手动安装 Docker 后重试。" >&2
      exit 1
    fi
  fi

  if ! compose_cmd version >/dev/null 2>&1; then
    echo "未检测到 Docker Compose，开始尝试安装 compose 插件..."
    if command -v apt-get >/dev/null 2>&1; then
      apt-get update
      apt-get install -y docker-compose-plugin docker-compose || true
    fi
  fi

  if ! compose_cmd version >/dev/null 2>&1; then
    echo "Docker Compose 不可用，请手动安装后重试。" >&2
    exit 1
  fi
}

install_docker_if_missing

cd "$APP_DIR"
write_dockerignore
mkdir -p "$APP_DIR/logs"

echo "正在构建并启动 v2board-clover 容器（端口: ${HTTP_PORT}）..."
HTTP_PORT="$HTTP_PORT" compose_cmd up -d --build --no-deps v2board-clover

echo "等待服务健康检查通过..."
for _ in $(seq 1 30); do
  if curl -fsS "http://127.0.0.1:${HTTP_PORT}/api/health" >/tmp/clover-health.json 2>/dev/null; then
    echo "健康检查通过: $(cat /tmp/clover-health.json)"
    echo ""
    echo "========================================"
    echo "V2Board Theme Clover Docker 部署完成"
    echo "========================================"
    echo "  访问地址:   http://服务器IP:${HTTP_PORT}/"
    echo "  健康检查:   http://127.0.0.1:${HTTP_PORT}/api/health"
    echo "  主配置文件: ${APP_DIR}/config.json"
    echo "  客户端配置: ${APP_DIR}/server/clients.json"
    echo ""
    echo "提示: 修改 config.json 或 clients.json 后执行 docker compose restart 即可生效。"
    echo "      如需绑定域名和 HTTPS，请用宿主机 Nginx/Caddy 反代到 127.0.0.1:${HTTP_PORT}。"
    exit 0
  fi
  sleep 1
done

echo "健康检查超时，输出容器状态与最近日志:" >&2
compose_cmd ps v2board-clover >&2 || true
compose_cmd logs --tail=120 v2board-clover >&2 || true
exit 1
