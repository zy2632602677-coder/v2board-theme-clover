#!/usr/bin/env bash
# =============================================================================
# Clover 前置机一键拉取、发布、验证与回滚脚本（参考 Xboard prod-deploy.sh）
# =============================================================================
# 用法：
#   bash /var/www/clover/prod-deploy.sh              # 拉取 dist-prod 并发布（交互确认）
#   YES=1 bash /var/www/clover/prod-deploy.sh        # 免交互直接发布
#   bash /var/www/clover/prod-deploy.sh --rollback   # 一键回滚到上一版本
#   bash /var/www/clover/prod-deploy.sh --status     # 查看当前版本与历史版本
# =============================================================================

set -Eeuo pipefail

log()  { printf '[%s] %s\n' "$(date '+%F %T')" "$*"; }
die()  { log "ERROR: $*"; exit 1; }
need() { command -v "$1" >/dev/null 2>&1 || die "缺少命令: $1"; }

# ---------- 固定配置（可用环境变量覆盖） ----------
BASE_DIR="${BASE_DIR:-/var/www/clover}"
REPO_URL="${REPO_URL:-https://github.com/zy2632602677-coder/v2board-theme-clover.git}"
DIST_BRANCH="${DIST_BRANCH:-dist-prod}"
REPO_DIR="${REPO_DIR:-$BASE_DIR/repo}"
RELEASES_DIR="${RELEASES_DIR:-$BASE_DIR/releases}"
SHARED_DIR="${SHARED_DIR:-$BASE_DIR/shared}"
CURRENT_LINK="${CURRENT_LINK:-$BASE_DIR/current}"
BACKUP_ROOT="${BACKUP_ROOT:-$BASE_DIR/.deploy-backups}"
PREV_FILE="$BACKUP_ROOT/prev_release"
KEEP_RELEASES="${KEEP_RELEASES:-3}"

PM2_USER="${PM2_USER:-clover}"
PM2_APP="${PM2_APP:-v2board-clover}"
HEALTH_URL="${HEALTH_URL:-http://127.0.0.1:3001/api/health}"
COMM_CONFIG_URL="${COMM_CONFIG_URL:-http://127.0.0.1:3001/api/v1/guest/comm/config}"
HEALTH_RETRIES="${HEALTH_RETRIES:-15}"
HEALTH_INTERVAL="${HEALTH_INTERVAL:-2}"

RUN_ID="$(date +%Y%m%d%H%M%S)"
NEW_RELEASE=""
PREV_TARGET=""
SWITCHED=0
ROLLED_BACK=0

need git
need node
need npm
need curl
need tar
need sha256sum

show_status() {
  local cur="无" prev="无" ver="未知"
  [[ -L "$CURRENT_LINK" ]] && cur="$(readlink -f "$CURRENT_LINK")"
  [[ -f "$PREV_FILE" ]] && prev="$(cat "$PREV_FILE")"
  if [[ -f "$CURRENT_LINK/version.json" ]]; then
    ver="$(tr -d '\n' < "$CURRENT_LINK/version.json")"
  fi
  echo "当前版本路径: $cur"
  echo "上一版本路径: $prev"
  echo "当前 version.json: $ver"
  echo "历史版本列表:"
  ls -lt "$RELEASES_DIR" 2>/dev/null || true
  echo "PM2 状态:"
  su - "$PM2_USER" -c "pm2 status" 2>/dev/null || true
}

rollback() {
  local reason="${1:-manual}"
  if [[ "$ROLLED_BACK" -eq 1 ]]; then return 0; fi
  local target="${PREV_TARGET:-}"
  if [[ -z "$target" && -f "$PREV_FILE" ]]; then
    target="$(cat "$PREV_FILE")"
  fi
  [[ -n "$target" && -d "$target" ]] || die "找不到可回滚的上一版本目录（${target:-空}）"

  log "==== 触发回滚 ($reason) -> $target ===="
  ln -sfn "$target" "$CURRENT_LINK"
  su - "$PM2_USER" -c "cd '$CURRENT_LINK' && pm2 startOrReload ecosystem.config.cjs --update-env && pm2 save" >/dev/null
  ROLLED_BACK=1
  verify_health || die "回滚后健康检查仍失败，请人工介入！"
  log "回滚成功！当前已恢复至: $target"
}

on_interrupt() {
  if [[ "$SWITCHED" -eq 1 && "$ROLLED_BACK" -eq 0 ]]; then
    log "收到中断信号，尝试自动回滚..."
    rollback "interrupted" || true
  fi
  exit 130
}
trap on_interrupt INT TERM

verify_health() {
  local i code body
  for ((i=1; i<=HEALTH_RETRIES; i++)); do
    body="$(curl -fsS --max-time 4 "$HEALTH_URL" 2>/dev/null || true)"
    if grep -q '"success":true' <<<"$body"; then
      code="$(curl -s -o /dev/null -w '%{http_code}' --max-time 5 "$COMM_CONFIG_URL" || true)"
      if [[ "$code" == "200" ]]; then
        if [[ -f "$CURRENT_LINK/index.html" && -d "$CURRENT_LINK/assets" ]]; then
          log "健康检查通过 (health=OK, comm/config=200, static=OK)"
          return 0
        fi
      fi
    fi
    sleep "$HEALTH_INTERVAL"
  done
  return 1
}

ensure_repo_and_self_update() {
  mkdir -p "$BASE_DIR" "$RELEASES_DIR" "$SHARED_DIR/logs" "$BACKUP_ROOT"

  if [[ ! -d "$REPO_DIR/.git" ]]; then
    log "首次初始化产物仓库 ($DIST_BRANCH)..."
    git clone --depth 1 --branch "$DIST_BRANCH" "$REPO_URL" "$REPO_DIR"
  else
    log "==== 从 GitHub 拉取最新产物 ($DIST_BRANCH) ===="
    git -C "$REPO_DIR" fetch --depth 1 origin "$DIST_BRANCH"
    git -C "$REPO_DIR" reset --hard "origin/$DIST_BRANCH"
  fi

  # 若远端脚本有更新，自动同步到 /var/www/clover/prod-deploy.sh 并重新 exec
  if [[ "${CLOVER_DEPLOY_SELF_UPDATED:-0}" != "1" && -f "$REPO_DIR/scripts/prod-deploy.sh" ]]; then
    local self_path="$BASE_DIR/prod-deploy.sh"
    local remote_script="$REPO_DIR/scripts/prod-deploy.sh"
    local h_local="" h_remote=""
    [[ -f "$self_path" ]] && h_local="$(sha256sum "$self_path" | awk '{print $1}')"
    h_remote="$(sha256sum "$remote_script" | awk '{print $1}')"
    if [[ "$h_local" != "$h_remote" ]]; then
      log "检测到远端 prod-deploy.sh 有更新，自动同步并重启脚本..."
      cp "$remote_script" "$self_path"
      chmod +x "$self_path"
      export CLOVER_DEPLOY_SELF_UPDATED=1
      exec bash "$self_path" "$@"
    fi
  fi
}

ensure_shared_configs() {
  # 首次运行若 shared/ 下缺少线上配置，则从当前 current/ 抢救复制
  if [[ ! -f "$SHARED_DIR/config.json" && -f "$CURRENT_LINK/config.json" ]]; then
    cp "$CURRENT_LINK/config.json" "$SHARED_DIR/config.json"
    log "已从当前运行版本备份 config.json 到 $SHARED_DIR/"
  fi
  if [[ ! -f "$SHARED_DIR/ecosystem.config.cjs" && -f "$CURRENT_LINK/ecosystem.config.cjs" ]]; then
    cp "$CURRENT_LINK/ecosystem.config.cjs" "$SHARED_DIR/ecosystem.config.cjs"
    log "已从当前运行版本备份 ecosystem.config.cjs 到 $SHARED_DIR/"
  fi
  [[ -f "$SHARED_DIR/config.json" ]] || die "缺少 $SHARED_DIR/config.json（线上后端配置）"
  [[ -f "$SHARED_DIR/ecosystem.config.cjs" ]] || die "缺少 $SHARED_DIR/ecosystem.config.cjs"
}

prune_old_releases() {
  local keep="$KEEP_RELEASES"
  local cur="" prev="" count=0
  [[ -L "$CURRENT_LINK" ]] && cur="$(readlink -f "$CURRENT_LINK")"
  [[ -f "$PREV_FILE" ]] && prev="$(cat "$PREV_FILE")"

  while IFS= read -r dir; do
    [[ -d "$dir" ]] || continue
    count=$((count + 1))
    if [[ "$count" -le "$keep" ]]; then continue; fi
    if [[ "$dir" == "$cur" || "$dir" == "$prev" ]]; then continue; fi
    rm -rf "$dir"
    log "已清理旧版本: $(basename "$dir")"
  done < <(ls -1dt "$RELEASES_DIR"/*/ 2>/dev/null | sed 's:/$::')
}

# ---------- 参数路由 ----------
case "${1:-}" in
  --status)
    show_status
    exit 0
    ;;
  --rollback)
    rollback "manual"
    exit 0
    ;;
esac

ensure_repo_and_self_update "$@"
ensure_shared_configs

SHA="$(git -C "$REPO_DIR" rev-parse --short HEAD)"
VER_INFO="$(cat "$REPO_DIR/version.json" 2>/dev/null || echo '{}')"
log "准备发布 Clover 产物: branch=$DIST_BRANCH, commit=$SHA"
log "version.json: $VER_INFO"

if [[ "${YES:-0}" != "1" ]]; then
  read -r -p "确认发布到前置机 (/var/www/clover/current)? 输入 YES 继续: " ans
  [[ "$ans" == "YES" ]] || { log "已取消发布"; exit 0; }
fi

if [[ -L "$CURRENT_LINK" ]]; then
  PREV_TARGET="$(readlink -f "$CURRENT_LINK")"
fi

NEW_RELEASE="$RELEASES_DIR/${RUN_ID}_${SHA}"
mkdir -p "$NEW_RELEASE"
log "==== 1. 复制构建产物到 $NEW_RELEASE ===="
tar -C "$REPO_DIR" --exclude='.git' --exclude='scripts' -cf - . | tar -C "$NEW_RELEASE" -xf -

# 保留新版本自身的 config.json（使本地改的标题/弹窗/联系方式随版本生效），仅强制注入线上内部回源网关与后端类型
sed -i 's|"DEFAULT_API_URL": *"[^"]*"|"DEFAULT_API_URL": "http://127.0.0.1:18080/"|' "$NEW_RELEASE/config.json"
sed -i 's|"BACKEND_TYPE": *"[^"]*"|"BACKEND_TYPE": "xboard"|' "$NEW_RELEASE/config.json"
cp "$NEW_RELEASE/config.json" "$SHARED_DIR/config.json"
cp "$SHARED_DIR/ecosystem.config.cjs" "$NEW_RELEASE/ecosystem.config.cjs"

log "==== 2. 安装精简运行时依赖 (omit=dev) ===="
cd "$NEW_RELEASE"
if [[ -n "$PREV_TARGET" && -d "$PREV_TARGET/node_modules" && -f "$PREV_TARGET/package.json" ]] \
  && [[ "$(sha256sum "$PREV_TARGET/package.json" | awk '{print $1}')" == "$(sha256sum "$NEW_RELEASE/package.json" | awk '{print $1}')" ]]; then
  log "package.json 未变化，直接复用上一版本 node_modules（秒级加速）"
  cp -a "$PREV_TARGET/node_modules" "$NEW_RELEASE/node_modules"
else
  npm install --omit=dev --no-audit --no-fund --silent
fi

chown -R "$PM2_USER:$PM2_USER" "$NEW_RELEASE" "$SHARED_DIR"

if [[ -n "$PREV_TARGET" && "$PREV_TARGET" != "$NEW_RELEASE" ]]; then
  printf '%s\n' "$PREV_TARGET" > "$PREV_FILE"
fi

log "==== 3. 原子切换软链并重载 PM2 ===="
ln -sfn "$NEW_RELEASE" "$CURRENT_LINK"
SWITCHED=1
su - "$PM2_USER" -c "cd '$CURRENT_LINK' && pm2 startOrReload ecosystem.config.cjs --update-env && pm2 save" >/dev/null

log "==== 4. 执行全链路健康检查 ===="
if ! verify_health; then
  log "健康检查失败，自动回滚到上一版本！"
  rollback "health_check_failed"
  exit 1
fi

# 检查 Nginx 配置是否正常（不修改任何老站点）
nginx -t >/dev/null 2>&1 || die "nginx -t 校验失败"

prune_old_releases
log "==== 发布成功！当前版本: $NEW_RELEASE ===="
