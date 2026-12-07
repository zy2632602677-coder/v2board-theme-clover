#!/bin/bash
# 在访达中双击本文件：拉取最新代码，并启动本地测试（http://localhost:5173/）
# 本地配置 config.local.json 不会被 git 覆盖。

set -uo pipefail

ROOT="$(cd "$(dirname "$0")" && pwd)"
cd "$ROOT"

NODE_VERSION="v22.23.5"
NODE_HOME="${HOME}/.local/node-v22"

on_exit() {
  local code=$?
  if [[ "$code" -ne 0 && "$code" -ne 130 ]]; then
    echo
    echo "启动未完成（退出码 ${code}）。看完上面的提示后，按回车关闭窗口。"
    read -r _ || true
  fi
}
trap on_exit EXIT

echo "项目目录: ${ROOT}"
echo

ensure_node() {
  if command -v node >/dev/null 2>&1 && command -v npm >/dev/null 2>&1; then
    echo "Node.js $(node -v)"
    return 0
  fi

  if [[ -x "${NODE_HOME}/bin/node" && -x "${NODE_HOME}/bin/npm" ]]; then
    export PATH="${NODE_HOME}/bin:${PATH}"
    echo "使用已下载的 Node.js $(node -v)"
    return 0
  fi

  local arch pkg url tmp
  arch="$(uname -m)"
  case "$arch" in
    arm64) pkg="darwin-arm64" ;;
    x86_64) pkg="darwin-x64" ;;
    *)
      echo "当前架构 ${arch} 无法自动安装 Node.js。"
      return 1
      ;;
  esac

  url="https://nodejs.org/dist/${NODE_VERSION}/node-${NODE_VERSION}-${pkg}.tar.gz"
  echo "本机没有 Node.js，正在下载 ${NODE_VERSION} …"
  tmp="$(mktemp -d)"
  curl -fL --retry 3 --retry-delay 2 --max-time 180 -o "${tmp}/node.tar.gz" "$url"
  mkdir -p "$NODE_HOME"
  tar -xzf "${tmp}/node.tar.gz" -C "$NODE_HOME" --strip-components=1
  rm -rf "$tmp"
  export PATH="${NODE_HOME}/bin:${PATH}"
  echo "Node.js 已安装到 ${NODE_HOME} ($(node -v))"
}

pull_latest() {
  if ! git rev-parse --is-inside-work-tree >/dev/null 2>&1; then
    echo "当前目录不是 git 仓库，跳过拉取。"
    return 0
  fi

  echo "正在拉取最新代码…"
  if git pull --ff-only; then
    echo "代码已是最新。"
    return 0
  fi

  echo
  echo "拉取失败。常见原因是 GitHub 暂时连不上，或本地有未提交的修改。"
  echo "本地测试配置 config.local.json 不会被这次拉取改掉。"
  echo
  read -r -p "仍用当前代码启动测试？输入 y 继续，其他键退出: " answer
  if [[ "$answer" != "y" && "$answer" != "Y" ]]; then
    return 1
  fi
}

free_port() {
  local port="$1"
  local pids
  pids="$(lsof -tiTCP:"${port}" -sTCP:LISTEN 2>/dev/null || true)"
  if [[ -n "$pids" ]]; then
    echo "关闭占用端口 ${port} 的旧进程"
    # shellcheck disable=SC2086
    kill $pids 2>/dev/null || true
    sleep 1
  fi
}

ensure_node
pull_latest

if [[ ! -d node_modules || package-lock.json -nt node_modules ]]; then
  echo "正在安装依赖…"
  npm ci --no-audit --no-fund
else
  echo "依赖已就绪。"
fi

free_port 5173
free_port 3001

echo
echo "测试地址: http://localhost:5173/"
echo "后端沿用本地配置 config.local.json（当前为 qhxq.win）。"
echo "停止测试: 在这个窗口按 Control+C。"
echo

(sleep 2 && open "http://localhost:5173/") >/dev/null 2>&1 &
npm run dev
