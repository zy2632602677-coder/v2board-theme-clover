#!/bin/bash
set -e

# V2Board Theme Clover 常规启动脚本（PM2 守护 Node.js API 服务）
# 支持环境变量：
#   API_PORT=3001            自定义监听端口（默认 3001）
#   PM2_APP_NAME=v2board-clover  自定义 PM2 进程名（默认 v2board-clover）

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

export NODE_ENV="${NODE_ENV:-production}"
export API_PORT="${API_PORT:-3001}"
export PM2_APP_NAME="${PM2_APP_NAME:-v2board-clover}"

echo "🚀 启动 V2Board Theme Clover API 服务（进程: ${PM2_APP_NAME}，端口: ${API_PORT}）..."

# 自动安装 Node.js 函数
install_nodejs() {
    echo "📦 正在自动安装 Node.js..."
    if [[ "$OSTYPE" == "linux-gnu"* ]]; then
        if command -v apt-get &> /dev/null; then
            echo "🔍 检测到 Ubuntu/Debian 系统，使用 apt-get 安装..."
            sudo apt-get update
            sudo apt-get install -y curl
            curl -fsSL https://deb.nodesource.com/setup_lts.x | sudo -E bash -
            sudo apt-get install -y nodejs
        elif command -v yum &> /dev/null; then
            echo "🔍 检测到 CentOS/RHEL 系统，使用 yum 安装..."
            sudo yum install -y curl
            curl -fsSL https://rpm.nodesource.com/setup_lts.x | sudo bash -
            sudo yum install -y nodejs
        elif command -v dnf &> /dev/null; then
            echo "🔍 检测到 Fedora 系统，使用 dnf 安装..."
            sudo dnf install -y curl
            curl -fsSL https://rpm.nodesource.com/setup_lts.x | sudo bash -
            sudo dnf install -y nodejs
        else
            echo "❌ 不支持的 Linux 发行版，请手动安装 Node.js 18+"
            exit 1
        fi
    elif [[ "$OSTYPE" == "darwin"* ]]; then
        if command -v brew &> /dev/null; then
            brew install node
        else
            echo "❌ 未找到 Homebrew，请先手动安装 Node.js 18+"
            exit 1
        fi
    else
        echo "❌ 不支持的操作系统: $OSTYPE"
        exit 1
    fi
}

# 检查 Node.js 与 npm
if ! command -v node &> /dev/null; then
    echo "⚠️  未找到 Node.js，正在自动安装..."
    install_nodejs
else
    echo "✅ Node.js 已安装: $(node --version)"
fi

if ! command -v npm &> /dev/null; then
    echo "❌ 错误: npm 未正确安装，请检查 Node.js 环境"
    exit 1
fi

# 安装精简生产依赖
if [ ! -d "node_modules" ]; then
    echo "📦 安装生产依赖..."
    npm install --omit=dev --no-audit --no-fund
fi

# 检查主配置与客户端配置
if [ ! -f "config.local.json" ] && [ ! -f "server/config.json" ] && [ ! -f "config.json" ]; then
    echo "⚠️  警告: 未找到 config.json（或 server/config.json），将使用默认配置"
fi

if [ ! -f "clients.local.json" ] && [ ! -f "clients.json" ] && [ ! -f "server/clients.json" ]; then
    echo "⚠️  警告: 未找到 clients.json（或 server/clients.json），将使用默认配置"
fi

# 检查 PM2
if ! command -v pm2 &> /dev/null; then
    echo "⚠️  未找到 PM2，正在自动安装..."
    npm install -g pm2 || sudo npm install -g pm2
fi
echo "✅ PM2 已安装: $(pm2 --version)"

mkdir -p logs

# 清理同名旧进程，避免端口或环境变量残留
echo "🔍 检查并清理旧进程 (${PM2_APP_NAME})..."
pm2 delete "$PM2_APP_NAME" 2>/dev/null && echo "✅ 已清理旧进程" || echo "ℹ️  无旧进程需要清理"

echo "📡 使用 PM2 启动 API 服务器 (127.0.0.1:${API_PORT})..."
pm2 start ecosystem.config.cjs --update-env

# 轮询健康检查（最多 15 秒）
HEALTH_OK=0
for _ in $(seq 1 15); do
    if curl -fsS "http://127.0.0.1:${API_PORT}/api/health" >/tmp/clover-pm2-health.json 2>/dev/null; then
        HEALTH_OK=1
        break
    fi
    sleep 1
done

if [ "$HEALTH_OK" -eq 1 ]; then
    echo "✅ API 服务器启动并健康检查通过: $(cat /tmp/clover-pm2-health.json)"
    echo ""
    echo "🔗 本地健康检查: http://127.0.0.1:${API_PORT}/api/health"
    echo "📊 常用管理命令:"
    echo "   查看状态: pm2 status"
    echo "   查看日志: pm2 logs ${PM2_APP_NAME}"
    echo "   重启服务: pm2 restart ${PM2_APP_NAME}"
    echo "   停止服务: pm2 stop ${PM2_APP_NAME}"
    echo ""
    pm2 status "$PM2_APP_NAME"
else
    echo "❌ API 服务器健康检查未通过，请查看错误日志:"
    pm2 logs "$PM2_APP_NAME" --lines 40 --nostream || true
    exit 1
fi
