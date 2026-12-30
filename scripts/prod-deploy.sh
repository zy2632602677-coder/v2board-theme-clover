#!/usr/bin/env bash
# =============================================================================
# Planet7 前置机统一运维脚本（Clover 前端发布 + Chatwoot 客服全链路管理）
# =============================================================================
# 用法：
#   p7-ops                                  # 交互式菜单（等价于 --menu）
#   YES=1 p7-ops                            # 非交互发布 Clover 更新（兼容旧用法）
#   p7-ops --deploy-clover                  # 发布 Clover 前端更新并同步 103
#   p7-ops --kf-domain <域名> [--dry-run] [--keep-old-nginx]
#   p7-ops --kf-mode <chatwoot|crisp>       # 一键切换 Chatwoot / Crisp
#   p7-ops --kf-policy [--timeout S] [--retention D] [--disk-high P] [--disk-low P] [--ai true|false]
#   p7-ops --kf-upgrade                     # 升级 Chatwoot 官方镜像
#   p7-ops --kf-status                      # 查看客服全链路健康与资源状态
#   p7-ops --sync                           # 手动同步主前置到备前置 (152 -> 103)
#   p7-ops --rollback                       # 回滚 Clover 前端到上一版本
#   p7-ops --status                         # 查看 Clover 当前与历史版本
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

CLOVER_SERVICE="${CLOVER_SERVICE:-clover-api.service}"
HEALTH_URL="${HEALTH_URL:-http://127.0.0.1:3001/api/health}"
COMM_CONFIG_URL="${COMM_CONFIG_URL:-http://127.0.0.1:3001/api/v1/guest/comm/config}"
HEALTH_RETRIES="${HEALTH_RETRIES:-15}"
HEALTH_INTERVAL="${HEALTH_INTERVAL:-2}"

STANDBY_HOST="${STANDBY_HOST:-103.118.255.121}"
STANDBY_PORT="${STANDBY_PORT:-36902}"
STANDBY_SSH_KEY="${STANDBY_SSH_KEY:-/root/.ssh/id_edge_sync}"

KF_WG_IP="${KF_WG_IP:-10.67.0.1}"
KF_SSH_KEY="${KF_SSH_KEY:-/root/.ssh/id_kf_ops}"
EDGE_SYNC_BIN="${EDGE_SYNC_BIN:-/usr/local/bin/p7-edge-sync.sh}"
ACME_CFG="${ACME_CFG:-/etc/letsencrypt/p7-acme.json}"
ACME_HOOK="${ACME_HOOK:-/usr/local/bin/p7-acme-dns.py}"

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
need python3

ssh_103() {
  ssh -4 -i "$STANDBY_SSH_KEY" -p "$STANDBY_PORT" \
    -o StrictHostKeyChecking=no -o UserKnownHostsFile=/dev/null \
    -o ConnectTimeout=10 -o BatchMode=yes \
    "root@${STANDBY_HOST}" "$@"
}

ssh_kf() {
  ssh -i "$KF_SSH_KEY" \
    -o StrictHostKeyChecking=no -o UserKnownHostsFile=/dev/null \
    -o ConnectTimeout=10 -o BatchMode=yes \
    "root@${KF_WG_IP}" "$@"
}

sync_to_103() {
  if [[ -x "$EDGE_SYNC_BIN" ]]; then
    log "同步主前置 -> 备前置 ($STANDBY_HOST)..."
    bash "$EDGE_SYNC_BIN"
  else
    log "WARN: 未找到 $EDGE_SYNC_BIN，跳过自动同步 103"
  fi
}

restart_clover_service() {
  systemctl restart "$CLOVER_SERVICE"
}

show_help() {
  cat << 'EOF'
Planet7 前置机统一运维脚本 (p7-ops / prod-deploy.sh)

用法:
  p7-ops                                  进入交互式菜单 (TTY 下无参数)
  YES=1 p7-ops                            免交互直接发布 Clover (兼容旧习惯)
  p7-ops --menu                           进入交互式菜单
  p7-ops --deploy-clover                  发布 Clover 前端更新并同步 103
  p7-ops --kf-domain <域名> [选项]        更换客服域名 (如 kf.7p-p.com)
      --dry-run                           仅校验容灾鉴权、CF Zone 与双端 SSH，不做修改
      --keep-old-nginx                    保留旧域名的 Nginx 站点配置
  p7-ops --kf-mode <chatwoot|crisp>       一键切换客服引擎 (支持秒级回滚 Crisp)
  p7-ops --kf-policy [选项]               调整客服压缩/留存/TG超时/AI开关
      --timeout <秒>                      TG 未回复超时提醒秒数 (默认 120)
      --retention <天>                    大附件自动清理天数 (默认 60)
      --disk-high <百分比>                磁盘高水位清理阈值 (默认 80)
      --disk-low <百分比>                 磁盘低水位清理目标 (默认 70)
      --ai <true|false>                   预留 AI Webhook 开关
  p7-ops --kf-upgrade                     拉取并升级 Chatwoot 官方镜像
  p7-ops --kf-status                      查看客服全链路状态 (WG/证书/容器/内存/磁盘)
  p7-ops --sync                           手动同步主前置到备前置 (152 -> 103)
  p7-ops --rollback                       回滚 Clover 前端到上一版本并同步 103
  p7-ops --status                         查看 Clover 当前与历史版本状态
  p7-ops --help                           显示本帮助
EOF
}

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
  echo "Clover 服务状态 ($CLOVER_SERVICE):"
  systemctl status "$CLOVER_SERVICE" --no-pager -n 10 2>/dev/null || true
}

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
  restart_clover_service
  ROLLED_BACK=1
  verify_health || die "回滚后健康检查仍失败，请人工介入！"
  sync_to_103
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
      exec bash "$self_path" --deploy-clover
    fi
  fi
}

ensure_shared_configs() {
  if [[ ! -f "$SHARED_DIR/config.json" && -f "$CURRENT_LINK/config.json" ]]; then
    cp "$CURRENT_LINK/config.json" "$SHARED_DIR/config.json"
    log "已从当前运行版本备份 config.json 到 $SHARED_DIR/"
  fi
  [[ -f "$SHARED_DIR/config.json" ]] || die "缺少 $SHARED_DIR/config.json（线上后端配置）"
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

deploy_clover() {
  ensure_repo_and_self_update
  ensure_shared_configs

  local sha ver_info
  sha="$(git -C "$REPO_DIR" rev-parse --short HEAD)"
  ver_info="$(cat "$REPO_DIR/version.json" 2>/dev/null || echo '{}')"
  log "准备发布 Clover 产物: branch=$DIST_BRANCH, commit=$sha"
  log "version.json: $ver_info"

  if [[ "${YES:-0}" != "1" ]]; then
    read -r -p "确认发布到前置机 (/var/www/clover/current)? 输入 YES 继续: " ans
    [[ "$ans" == "YES" ]] || { log "已取消发布"; return 0; }
  fi

  if [[ -L "$CURRENT_LINK" ]]; then
    PREV_TARGET="$(readlink -f "$CURRENT_LINK")"
  fi

  NEW_RELEASE="$RELEASES_DIR/${RUN_ID}_${sha}"
  mkdir -p "$NEW_RELEASE"
  log "==== 1. 复制构建产物到 $NEW_RELEASE ===="
  tar -C "$REPO_DIR" --exclude='.git' --exclude='scripts' -cf - . | tar -C "$NEW_RELEASE" -xf -

  # 保留线上已有 CHATWOOT 配置块，并强制注入内部回源网关与后端类型
  python3 - "$SHARED_DIR/config.json" "$NEW_RELEASE/config.json" << 'PY'
import re, sys

shared_path, new_path = sys.argv[1:3]
with open(shared_path, encoding="utf-8") as f:
    shared_raw = f.read()
with open(new_path, encoding="utf-8") as f:
    new_raw = f.read()

new_raw = re.sub(r'"DEFAULT_API_URL":\s*"[^"]*"', '"DEFAULT_API_URL": "http://127.0.0.1:18080/"', new_raw)
new_raw = re.sub(r'"BACKEND_TYPE":\s*"[^"]*"', '"BACKEND_TYPE": "xboard"', new_raw)

m = re.search(r'"CHATWOOT"\s*:\s*\{[^}]*\}', shared_raw)
if m:
    cw_block = m.group(0)
    if re.search(r'"CHATWOOT"\s*:\s*\{[^}]*\}', new_raw):
        new_raw = re.sub(r'"CHATWOOT"\s*:\s*\{[^}]*\}', cw_block, new_raw, count=1)
    elif '"CRISP": {' in new_raw:
        new_raw = new_raw.replace('"CRISP": {', cw_block + ',\n\n  "CRISP": {', 1)
    mt = re.search(r'"WEBSITE_TOKEN"\s*:\s*"([^"]*)"', cw_block)
    if mt and mt.group(1).strip():
        new_raw = re.sub(
            r'("CRISP"\s*:\s*\{[^}]*"WEBSITE_ID"\s*:\s*)"[^"]*"',
            r'\1""',
            new_raw,
            count=1,
        )

with open(new_path, "w", encoding="utf-8") as f:
    f.write(new_raw)
PY
  cp "$NEW_RELEASE/config.json" "$SHARED_DIR/config.json"

  # 保留历史补齐的自定义国旗图标（如 ph.svg / my.svg）
  if [[ -n "$PREV_TARGET" && -d "$PREV_TARGET/flags" && -d "$NEW_RELEASE/flags" ]]; then
    cp -n "$PREV_TARGET/flags/"*.svg "$NEW_RELEASE/flags/" 2>/dev/null || true
  fi

  # 同步最新品牌图标到 Nginx 持久目录 shared/seo/，避免前端更新图标后被旧 seo 目录覆盖
  if [[ -d "$SHARED_DIR/seo" ]]; then
    for _seo_icon in favicon.ico icon-48.png icon-192.png apple-touch-icon.png og-cover.png; do
      if [[ -f "$NEW_RELEASE/$_seo_icon" ]]; then
        cp -f "$NEW_RELEASE/$_seo_icon" "$SHARED_DIR/seo/$_seo_icon"
      fi
    done
  fi

  log "==== 2. 安装精简运行时依赖 (omit=dev) ===="
  cd "$NEW_RELEASE"
  if [[ -n "$PREV_TARGET" && -d "$PREV_TARGET/node_modules" && -f "$PREV_TARGET/package.json" ]] \
    && [[ "$(sha256sum "$PREV_TARGET/package.json" | awk '{print $1}')" == "$(sha256sum "$NEW_RELEASE/package.json" | awk '{print $1}')" ]]; then
    log "package.json 未变化，直接复用上一版本 node_modules"
    cp -a "$PREV_TARGET/node_modules" "$NEW_RELEASE/node_modules"
  else
    npm install --omit=dev --no-audit --no-fund --silent
  fi

  local run_user
  run_user="$(id -u www-data >/dev/null 2>&1 && echo www-data || echo clover)"
  chown -R "${run_user}:${run_user}" "$NEW_RELEASE" "$SHARED_DIR"

  if [[ -n "$PREV_TARGET" && "$PREV_TARGET" != "$NEW_RELEASE" ]]; then
    printf '%s\n' "$PREV_TARGET" > "$PREV_FILE"
  fi

  log "==== 3. 原子切换软链并重启 $CLOVER_SERVICE ===="
  ln -sfn "$NEW_RELEASE" "$CURRENT_LINK"
  SWITCHED=1
  restart_clover_service

  log "==== 4. 执行全链路健康检查 ===="
  if ! verify_health; then
    log "健康检查失败，自动回滚到上一版本！"
    rollback "health_check_failed"
    exit 1
  fi

  nginx -t >/dev/null 2>&1 || die "nginx -t 校验失败"
  sync_to_103
  prune_old_releases
  log "==== 发布成功！当前版本: $NEW_RELEASE ===="
}

# ---------- Chatwoot 运维函数 ----------

get_current_kf_domain() {
  python3 - "$SHARED_DIR/config.json" << 'PY'
import json, re, sys
raw = open(sys.argv[1], encoding="utf-8").read()
m = re.search(r'"CHATWOOT"\s*:\s*\{([^}]*)\}', raw)
if m:
    m2 = re.search(r'"BASE_URL"\s*:\s*"https?://([^"/]+)', m.group(1))
    if m2:
        print(m2.group(1).strip().lower())
        sys.exit(0)
print("kf.qhxq.bid")
PY
}

call_failover_kf_domain() {
  local new_dom="$1" old_dom="$2" dry_run="$3"
  python3 - "$ACME_CFG" "$new_dom" "$old_dom" "$dry_run" << 'PY'
import hashlib, hmac, json, sys, time, urllib.error, urllib.request

cfg_path, new_dom, old_dom, dry_s = sys.argv[1:5]
with open(cfg_path, encoding="utf-8") as f:
    cfg = json.load(f)
url = cfg["url"].rsplit("/", 1)[0] + "/kf-domain"
payload = {
    "new_domain": new_dom,
    "old_domain": old_dom,
    "dry_run": (dry_s == "1"),
}
body = json.dumps(payload, separators=(",", ":"), sort_keys=True).encode("utf-8")
ts = str(int(time.time()))
sig = hmac.new(cfg["secret"].encode("utf-8"), ts.encode("utf-8") + b"." + body, hashlib.sha256).hexdigest()
req = urllib.request.Request(url, data=body, method="POST")
req.add_header("Content-Type", "application/json")
req.add_header("X-Failover-Timestamp", ts)
req.add_header("X-Failover-Signature", sig)
try:
    with urllib.request.urlopen(req, timeout=25) as resp:
        data = json.loads(resp.read().decode("utf-8"))
        print(json.dumps(data, ensure_ascii=False))
        sys.exit(0 if data.get("ok") else 1)
except urllib.error.HTTPError as e:
    print(e.read().decode("utf-8", errors="replace"), file=sys.stderr)
    sys.exit(1)
PY
}

write_kf_nginx_site() {
  local dom="$1"
  cat > "/etc/nginx/conf.d/chatwoot-origin-upstream.conf" << 'UP152'
upstream chatwoot_origin {
    server 103.118.255.121:28444 max_fails=2 fail_timeout=10s;
    server 89.106.85.216:28444 backup;
    keepalive 16;
    keepalive_timeout 45s;
}
UP152
  cat > "/etc/nginx/sites-available/${dom}" << EOF
server {
    listen 80;
    listen [::]:80;
    server_name ${dom};

    location /.well-known/acme-challenge/ {
        root /var/www/html;
    }

    location / {
        return 301 https://\$host\$request_uri;
    }
}

server {
    listen 443 ssl http2;
    listen [::]:443 ssl http2;
    server_name ${dom};

    ssl_certificate     /etc/letsencrypt/live/${dom}/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/${dom}/privkey.pem;
    ssl_session_cache shared:SSL:10m;
    ssl_session_timeout 10m;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_prefer_server_ciphers off;

    if (\$p7_bad_bot) {
        return 444;
    }

    add_header X-Robots-Tag "noindex, nofollow" always;
    client_max_body_size 32m;

    location ^~ /super_admin {
        return 404;
    }

    location ^~ /installation {
        return 404;
    }

    location ~ /\.(git|env|svn) {
        return 404;
    }

    location ~* ^/(vite/assets|packs|brand-assets|assets|audio)/ {
        proxy_pass https://chatwoot_origin;
        proxy_http_version 1.1;
        proxy_set_header Connection "";
        proxy_set_header Host \$host;
        proxy_set_header X-Forwarded-Proto https;
        proxy_ssl_trusted_certificate /etc/nginx/ssl/kf-mtls/ca.crt;
        proxy_ssl_certificate /etc/nginx/ssl/kf-mtls/edge-client.crt;
        proxy_ssl_certificate_key /etc/nginx/ssl/kf-mtls/edge-client.key;
        proxy_ssl_verify on;
        proxy_ssl_name kf-origin.internal;
        proxy_ssl_server_name on;
        proxy_ssl_session_reuse on;
        proxy_cache xboard_static;
        proxy_ignore_headers Set-Cookie;
        proxy_cache_valid 200 30d;
        proxy_cache_use_stale error timeout updating http_500 http_502 http_503 http_504;
        proxy_buffering on;
        proxy_buffers 16 32k;
        proxy_buffer_size 16k;
        add_header X-P7-KF-Cache \$upstream_cache_status always;
        add_header X-Robots-Tag "noindex, nofollow" always;
        expires 30d;
    }

    location ^~ /auth {
        limit_req zone=auth_limit burst=15 nodelay;
        proxy_pass https://chatwoot_origin;
        proxy_http_version 1.1;
        proxy_set_header Connection "";
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto https;
        proxy_ssl_trusted_certificate /etc/nginx/ssl/kf-mtls/ca.crt;
        proxy_ssl_certificate /etc/nginx/ssl/kf-mtls/edge-client.crt;
        proxy_ssl_certificate_key /etc/nginx/ssl/kf-mtls/edge-client.key;
        proxy_ssl_verify on;
        proxy_ssl_name kf-origin.internal;
        proxy_ssl_server_name on;
        proxy_ssl_session_reuse on;
        proxy_buffering on;
        proxy_read_timeout 60s;
    }

    location = /cable {
        proxy_pass https://chatwoot_origin;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection \$connection_upgrade;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto https;
        proxy_ssl_trusted_certificate /etc/nginx/ssl/kf-mtls/ca.crt;
        proxy_ssl_certificate /etc/nginx/ssl/kf-mtls/edge-client.crt;
        proxy_ssl_certificate_key /etc/nginx/ssl/kf-mtls/edge-client.key;
        proxy_ssl_verify on;
        proxy_ssl_name kf-origin.internal;
        proxy_ssl_server_name on;
        proxy_ssl_session_reuse on;
        proxy_buffering off;
        proxy_read_timeout 3600s;
        proxy_send_timeout 3600s;
    }

    location / {
        proxy_pass https://chatwoot_origin;
        proxy_http_version 1.1;
        proxy_set_header Connection "";
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto https;
        proxy_ssl_trusted_certificate /etc/nginx/ssl/kf-mtls/ca.crt;
        proxy_ssl_certificate /etc/nginx/ssl/kf-mtls/edge-client.crt;
        proxy_ssl_certificate_key /etc/nginx/ssl/kf-mtls/edge-client.key;
        proxy_ssl_verify on;
        proxy_ssl_name kf-origin.internal;
        proxy_ssl_server_name on;
        proxy_ssl_session_reuse on;
        proxy_buffering on;
        proxy_buffers 16 32k;
        proxy_buffer_size 16k;
        proxy_read_timeout 120s;
        proxy_send_timeout 120s;
    }

    access_log /var/log/nginx/${dom}-access.log;
    error_log  /var/log/nginx/${dom}-error.log;
}
EOF
  ln -sf "/etc/nginx/sites-available/${dom}" "/etc/nginx/sites-enabled/${dom}"
}

kf_switch_domain() {
  local new_dom="" dry_run=0 keep_old=0
  while [[ $# -gt 0 ]]; do
    case "$1" in
      --dry-run) dry_run=1; shift ;;
      --keep-old-nginx) keep_old=1; shift ;;
      -*) die "未知参数: $1" ;;
      *) new_dom="$1"; shift ;;
    esac
  done
  if [[ -z "$new_dom" ]]; then
    read -r -p "请输入新的客服子域名 (例如 kf.7p-p.com): " new_dom
  fi
  new_dom="$(printf '%s' "$new_dom" | tr '[:upper:]' '[:lower:]' | sed 's/^[[:space:]]*//;s/[[:space:]]*$//;s/\.$//')"
  [[ "$new_dom" =~ ^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$ ]] || die "域名格式非法: $new_dom"

  ensure_shared_configs
  local old_dom
  old_dom="$(get_current_kf_domain)"
  log "准备切换客服域名: ${old_dom} -> ${new_dom} (dry_run=${dry_run})"

  log "1/6 校验并调用容灾机 Cloudflare DNS & 自动切换列表..."
  call_failover_kf_domain "$new_dom" "$old_dom" "$dry_run" || die "容灾机 /kf-domain 调用失败"

  if [[ "$dry_run" -eq 1 ]]; then
    log "2/6 Dry-Run 验证备前置 103 SSH 连通性..."
    ssh_103 "echo 103_SSH_OK"
    log "3/6 Dry-Run 验证客服源站 ${KF_WG_IP} SSH 连通性..."
    ssh_kf "echo KF_SSH_OK"
    log "==== Dry-Run 全部校验通过，未做任何实际变更 ===="
    return 0
  fi

  if [[ "${YES:-0}" != "1" ]]; then
    read -r -p "确认将客服域名从 ${old_dom} 切换为 ${new_dom}? 输入 YES 继续: " ans
    [[ "$ans" == "YES" ]] || { log "已取消"; return 0; }
  fi

  log "2/6 在本机 (152) 签发证书并配置 Nginx..."
  if [[ ! -f "/etc/letsencrypt/live/${new_dom}/fullchain.pem" ]]; then
    certbot certonly --manual --preferred-challenges dns \
      --manual-auth-hook "${ACME_HOOK} --present" \
      --manual-cleanup-hook "${ACME_HOOK} --cleanup" \
      -d "$new_dom" --cert-name "$new_dom" \
      --non-interactive --agree-tos --register-unsafely-without-email
  fi
  write_kf_nginx_site "$new_dom"
  nginx -t
  systemctl reload nginx

  sleep 5
  log "3/6 在备前置 (103) 签发证书并配置 Nginx..."
  ssh_103 "bash -s" -- "$new_dom" "$KF_WG_IP" "$ACME_HOOK" << 'E103'
set -euo pipefail
DOM="$1"
WG_IP="$2"
HOOK="$3"
if [ ! -f "/etc/letsencrypt/live/${DOM}/fullchain.pem" ]; then
  certbot certonly --manual --preferred-challenges dns \
    --manual-auth-hook "${HOOK} --present" \
    --manual-cleanup-hook "${HOOK} --cleanup" \
    -d "$DOM" --cert-name "$DOM" \
    --non-interactive --agree-tos --register-unsafely-without-email
fi
cat > "/etc/nginx/conf.d/chatwoot-origin-upstream.conf" << 'UP103'
upstream chatwoot_origin {
    server 89.106.85.216:28444 max_fails=2 fail_timeout=10s;
    server 10.67.0.1:28444 backup;
    keepalive 16;
    keepalive_timeout 45s;
}

# Internal HK relay for Edge 152 (mTLS + IP allowlist)
server {
    listen 0.0.0.0:28444 ssl http2;
    server_name _;

    allow 152.175.242.119;
    deny all;

    ssl_certificate     /etc/nginx/ssl/kf-mtls/server.crt;
    ssl_certificate_key /etc/nginx/ssl/kf-mtls/server.key;
    ssl_client_certificate /etc/nginx/ssl/kf-mtls/ca.crt;
    ssl_verify_client   on;
    ssl_protocols       TLSv1.2 TLSv1.3;
    ssl_session_cache   shared:KF_RELAY_SSL:10m;
    ssl_session_timeout 10m;

    client_max_body_size 32m;

    location ~* ^/(vite/assets|packs|brand-assets|assets|audio)/ {
        proxy_pass https://chatwoot_origin;
        proxy_http_version 1.1;
        proxy_set_header Connection "";
        proxy_set_header Host $http_host;
        proxy_set_header X-Forwarded-Proto https;
        proxy_ssl_trusted_certificate /etc/nginx/ssl/kf-mtls/ca.crt;
        proxy_ssl_certificate /etc/nginx/ssl/kf-mtls/edge-client.crt;
        proxy_ssl_certificate_key /etc/nginx/ssl/kf-mtls/edge-client.key;
        proxy_ssl_verify on;
        proxy_ssl_name kf-origin.internal;
        proxy_ssl_server_name on;
        proxy_ssl_session_reuse on;
        proxy_cache xboard_static;
        proxy_ignore_headers Set-Cookie;
        proxy_cache_valid 200 30d;
        proxy_cache_use_stale error timeout updating http_500 http_502 http_503 http_504;
        proxy_buffering on;
        proxy_buffers 16 32k;
        proxy_buffer_size 16k;
        add_header X-P7-KF-Relay-Cache $upstream_cache_status always;
    }

    location = /cable {
        proxy_pass https://chatwoot_origin;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection $connection_upgrade;
        proxy_set_header Host $http_host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto https;
        proxy_ssl_trusted_certificate /etc/nginx/ssl/kf-mtls/ca.crt;
        proxy_ssl_certificate /etc/nginx/ssl/kf-mtls/edge-client.crt;
        proxy_ssl_certificate_key /etc/nginx/ssl/kf-mtls/edge-client.key;
        proxy_ssl_verify on;
        proxy_ssl_name kf-origin.internal;
        proxy_ssl_server_name on;
        proxy_ssl_session_reuse on;
        proxy_buffering off;
        proxy_read_timeout 3600s;
        proxy_send_timeout 3600s;
    }

    location / {
        proxy_pass https://chatwoot_origin;
        proxy_http_version 1.1;
        proxy_set_header Connection "";
        proxy_set_header Host $http_host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto https;
        proxy_ssl_trusted_certificate /etc/nginx/ssl/kf-mtls/ca.crt;
        proxy_ssl_certificate /etc/nginx/ssl/kf-mtls/edge-client.crt;
        proxy_ssl_certificate_key /etc/nginx/ssl/kf-mtls/edge-client.key;
        proxy_ssl_verify on;
        proxy_ssl_name kf-origin.internal;
        proxy_ssl_server_name on;
        proxy_ssl_session_reuse on;
        proxy_buffering on;
        proxy_buffers 16 32k;
        proxy_buffer_size 16k;
        proxy_read_timeout 120s;
        proxy_send_timeout 120s;
    }
}
UP103
cat > "/etc/nginx/sites-available/${DOM}" << EOF
server {
    listen 80;
    listen [::]:80;
    server_name ${DOM};
    location /.well-known/acme-challenge/ { root /var/www/html; }
    location / { return 301 https://\$host\$request_uri; }
}
server {
    listen 443 ssl http2;
    listen [::]:443 ssl http2;
    server_name ${DOM};
    ssl_certificate     /etc/letsencrypt/live/${DOM}/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/${DOM}/privkey.pem;
    ssl_session_cache shared:SSL:10m;
    ssl_session_timeout 10m;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_prefer_server_ciphers off;
    if (\$p7_bad_bot) { return 444; }
    add_header X-Robots-Tag "noindex, nofollow" always;
    client_max_body_size 32m;
    location ^~ /super_admin { return 404; }
    location ^~ /installation { return 404; }
    location ~ /\.(git|env|svn) { return 404; }
    location ~* ^/(vite/assets|packs|brand-assets|assets|audio)/ {
        proxy_pass https://chatwoot_origin;
        proxy_http_version 1.1;
        proxy_set_header Connection "";
        proxy_set_header Host \$host;
        proxy_set_header X-Forwarded-Proto https;
        proxy_ssl_trusted_certificate /etc/nginx/ssl/kf-mtls/ca.crt;
        proxy_ssl_certificate /etc/nginx/ssl/kf-mtls/edge-client.crt;
        proxy_ssl_certificate_key /etc/nginx/ssl/kf-mtls/edge-client.key;
        proxy_ssl_verify on;
        proxy_ssl_name kf-origin.internal;
        proxy_ssl_server_name on;
        proxy_ssl_session_reuse on;
        proxy_cache xboard_static;
        proxy_ignore_headers Set-Cookie;
        proxy_cache_valid 200 30d;
        proxy_cache_use_stale error timeout updating http_500 http_502 http_503 http_504;
        proxy_buffering on;
        proxy_buffers 16 32k;
        proxy_buffer_size 16k;
        add_header X-P7-KF-Cache \$upstream_cache_status always;
        add_header X-Robots-Tag "noindex, nofollow" always;
        expires 30d;
    }
    location ^~ /auth {
        limit_req zone=auth_limit burst=15 nodelay;
        proxy_pass https://chatwoot_origin;
        proxy_http_version 1.1;
        proxy_set_header Connection "";
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto https;
        proxy_ssl_trusted_certificate /etc/nginx/ssl/kf-mtls/ca.crt;
        proxy_ssl_certificate /etc/nginx/ssl/kf-mtls/edge-client.crt;
        proxy_ssl_certificate_key /etc/nginx/ssl/kf-mtls/edge-client.key;
        proxy_ssl_verify on;
        proxy_ssl_name kf-origin.internal;
        proxy_ssl_server_name on;
        proxy_ssl_session_reuse on;
        proxy_buffering on;
        proxy_read_timeout 60s;
    }
    location = /cable {
        proxy_pass https://chatwoot_origin;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection \$connection_upgrade;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto https;
        proxy_ssl_trusted_certificate /etc/nginx/ssl/kf-mtls/ca.crt;
        proxy_ssl_certificate /etc/nginx/ssl/kf-mtls/edge-client.crt;
        proxy_ssl_certificate_key /etc/nginx/ssl/kf-mtls/edge-client.key;
        proxy_ssl_verify on;
        proxy_ssl_name kf-origin.internal;
        proxy_ssl_server_name on;
        proxy_ssl_session_reuse on;
        proxy_buffering off;
        proxy_read_timeout 3600s;
        proxy_send_timeout 3600s;
    }
    location / {
        proxy_pass https://chatwoot_origin;
        proxy_http_version 1.1;
        proxy_set_header Connection "";
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto https;
        proxy_ssl_trusted_certificate /etc/nginx/ssl/kf-mtls/ca.crt;
        proxy_ssl_certificate /etc/nginx/ssl/kf-mtls/edge-client.crt;
        proxy_ssl_certificate_key /etc/nginx/ssl/kf-mtls/edge-client.key;
        proxy_ssl_verify on;
        proxy_ssl_name kf-origin.internal;
        proxy_ssl_server_name on;
        proxy_ssl_session_reuse on;
        proxy_buffering on;
        proxy_buffers 16 32k;
        proxy_buffer_size 16k;
        proxy_read_timeout 120s;
        proxy_send_timeout 120s;
    }
    access_log /var/log/nginx/${DOM}-access.log;
    error_log  /var/log/nginx/${DOM}-error.log;
}
EOF
ln -sf "/etc/nginx/sites-available/${DOM}" "/etc/nginx/sites-enabled/${DOM}"
nginx -t
systemctl reload nginx
E103

  log "4/6 更新客服源站 (${KF_WG_IP}) FRONTEND_URL 并重建容器..."
  ssh_kf "bash -s" -- "$new_dom" << 'EKF'
set -euo pipefail
DOM="$1"
cd /opt/chatwoot
cp -a .env ".env.bak.$(date +%Y%m%d%H%M%S)"
if grep -q '^FRONTEND_URL=' .env; then
  sed -i "s|^FRONTEND_URL=.*|FRONTEND_URL=https://${DOM}|" .env
else
  printf 'FRONTEND_URL=https://%s\n' "$DOM" >> .env
fi
docker compose up -d --force-recreate rails sidekiq helper
for i in $(seq 1 30); do
  if curl -fsS http://127.0.0.1:18080/health >/dev/null 2>&1; then
    break
  fi
  sleep 2
done
EKF

  log "5/6 更新 Clover 前端 config.json 并同步 103..."
  python3 - "$SHARED_DIR/config.json" "$new_dom" << 'PY'
import re, sys
p, dom = sys.argv[1:3]
raw = open(p, encoding="utf-8").read()
def repl(m):
    return re.sub(r'"BASE_URL"\s*:\s*"[^"]*"', f'"BASE_URL": "https://{dom}"', m.group(0))
raw = re.sub(r'"CHATWOOT"\s*:\s*\{[^}]*\}', repl, raw, count=1)
open(p, "w", encoding="utf-8").write(raw)
PY
  if [[ -e "$CURRENT_LINK/config.json" && ! -L "$CURRENT_LINK/config.json" ]]; then
    cp "$SHARED_DIR/config.json" "$CURRENT_LINK/config.json"
  fi
  restart_clover_service
  verify_health || die "Clover 健康检查失败"
  sync_to_103

  log "6/6 双前置验收测试 (${new_dom})..."
  local c152 s152 c103 s103
  c152="$(curl -s -o /dev/null -w '%{http_code}' --max-time 8 --resolve "${new_dom}:443:127.0.0.1" "https://${new_dom}/packs/js/sdk.js")"
  s152="$(curl -s -o /dev/null -w '%{http_code}' --max-time 8 --resolve "${new_dom}:443:127.0.0.1" "https://${new_dom}/super_admin")"
  c103="$(ssh_103 "curl -s -o /dev/null -w '%{http_code}' --max-time 8 --resolve '${new_dom}:443:127.0.0.1' 'https://${new_dom}/packs/js/sdk.js'")"
  s103="$(ssh_103 "curl -s -o /dev/null -w '%{http_code}' --max-time 8 --resolve '${new_dom}:443:127.0.0.1' 'https://${new_dom}/super_admin'")"
  log "验收结果: 152(sdk=${c152}, super_admin=${s152}) | 103(sdk=${c103}, super_admin=${s103})"
  [[ "$c152" == "200" && "$s152" == "404" && "$c103" == "200" && "$s103" == "404" ]] || die "新域名反代验收未全绿，请检查！"

  if [[ "$keep_old" -eq 0 && -n "$old_dom" && "$old_dom" != "$new_dom" ]]; then
    rm -f "/etc/nginx/sites-enabled/${old_dom}"
    nginx -t && systemctl reload nginx
    ssh_103 "rm -f '/etc/nginx/sites-enabled/${old_dom}' && nginx -t && systemctl reload nginx"
    log "已下线旧域名 Nginx 站点: ${old_dom}"
  fi

  echo ""
  echo "=================================================================="
  echo "客服域名已成功切换为: https://${new_dom}"
  echo "请记得手动完成最后两步："
  echo "  1) 在 XBoard 后台 ChatwootIdentity 插件配置中将 base_url 改为 https://${new_dom} 并重载 Octane"
  echo "  2) 在 iPhone Chatwoot App 中退出后使用 https://${new_dom} 重新登录"
  echo "=================================================================="
}

kf_set_mode() {
  local mode="${1:-}"
  if [[ -z "$mode" ]]; then
    read -r -p "请选择客服引擎 (chatwoot / crisp): " mode
  fi
  mode="$(printf '%s' "$mode" | tr '[:upper:]' '[:lower:]')"
  [[ "$mode" == "chatwoot" || "$mode" == "crisp" ]] || die "模式只能是 chatwoot 或 crisp"

  ensure_shared_configs
  python3 - "$SHARED_DIR/config.json" "$mode" << 'PY'
import json, re, sys

p, mode = sys.argv[1:3]
raw = open(p, encoding="utf-8").read()
m = re.search(r'"CHATWOOT"\s*:\s*\{([^}]*)\}', raw)
if not m:
    raise RuntimeError("config.json 中未找到 CHATWOOT 配置块")
block = m.group(0)
tok_m = re.search(r'"WEBSITE_TOKEN"\s*:\s*"([^"]*)"', block)
bak_m = re.search(r'"WEBSITE_TOKEN_BACKUP"\s*:\s*"([^"]*)"', block)
cur_tok = tok_m.group(1) if tok_m else ""
bak_tok = bak_m.group(1) if bak_m else ""

if mode == "crisp":
    if cur_tok:
        if bak_m:
            block = re.sub(r'"WEBSITE_TOKEN_BACKUP"\s*:\s*"[^"]*"', f'"WEBSITE_TOKEN_BACKUP": "{cur_tok}"', block)
        else:
            block = re.sub(r'("WEBSITE_TOKEN"\s*:\s*"[^"]*")', f'\\1,\n    "WEBSITE_TOKEN_BACKUP": "{cur_tok}"', block)
    block = re.sub(r'"WEBSITE_TOKEN"\s*:\s*"[^"]*"', '"WEBSITE_TOKEN": ""', block)
else:
    target_tok = cur_tok or bak_tok
    if not target_tok:
        raise RuntimeError("找不到可用的 WEBSITE_TOKEN（也没有 WEBSITE_TOKEN_BACKUP）")
    block = re.sub(r'"WEBSITE_TOKEN"\s*:\s*"[^"]*"', f'"WEBSITE_TOKEN": "{target_tok}"', block)

raw = raw[:m.start()] + block + raw[m.end():]
open(p, "w", encoding="utf-8").write(raw)
print(f"MODE_SWITCHED={mode}")
PY
  if [[ -e "$CURRENT_LINK/config.json" && ! -L "$CURRENT_LINK/config.json" ]]; then
    cp "$SHARED_DIR/config.json" "$CURRENT_LINK/config.json"
  fi
  restart_clover_service
  verify_health || die "Clover 健康检查失败"
  sync_to_103
  log "客服引擎已切换为: ${mode}"
}

kf_update_policy() {
  local timeout_s="" retention_d="" high_w="" low_w="" ai_e=""
  while [[ $# -gt 0 ]]; do
    case "$1" in
      --timeout) timeout_s="$2"; shift 2 ;;
      --retention) retention_d="$2"; shift 2 ;;
      --disk-high) high_w="$2"; shift 2 ;;
      --disk-low) low_w="$2"; shift 2 ;;
      --ai) ai_e="$2"; shift 2 ;;
      *) die "未知参数: $1" ;;
    esac
  done

  local cur_env
  cur_env="$(ssh_kf "grep -E '^(TIMEOUT_SECONDS|RETENTION_DAYS|DISK_HIGH_WATER|DISK_LOW_WATER|AI_ENABLED)=' /opt/chatwoot/.env")"
  local cur_t cur_r cur_h cur_l cur_a
  cur_t="$(awk -F= '/^TIMEOUT_SECONDS=/{print $2}' <<<"$cur_env")"
  cur_r="$(awk -F= '/^RETENTION_DAYS=/{print $2}' <<<"$cur_env")"
  cur_h="$(awk -F= '/^DISK_HIGH_WATER=/{print $2}' <<<"$cur_env")"
  cur_l="$(awk -F= '/^DISK_LOW_WATER=/{print $2}' <<<"$cur_env")"
  cur_a="$(awk -F= '/^AI_ENABLED=/{print $2}' <<<"$cur_env")"

  if [[ -t 0 && -z "$timeout_s" && -z "$retention_d" && -z "$high_w" && -z "$low_w" && -z "$ai_e" ]]; then
    read -r -p "TG 未回复超时提醒秒数 [当前 ${cur_t}]: " timeout_s
    read -r -p "大附件自动清理保留天数 [当前 ${cur_r}]: " retention_d
    read -r -p "磁盘高水位触发清理百分比 [当前 ${cur_h}]: " high_w
    read -r -p "磁盘低水位停止清理百分比 [当前 ${cur_l}]: " low_w
    read -r -p "后期 AI 客服开关 true/false [当前 ${cur_a}]: " ai_e
  fi

  timeout_s="${timeout_s:-$cur_t}"
  retention_d="${retention_d:-$cur_r}"
  high_w="${high_w:-$cur_h}"
  low_w="${low_w:-$cur_l}"
  ai_e="${ai_e:-$cur_a}"

  [[ "$timeout_s" =~ ^[0-9]+$ ]] || die "TIMEOUT_SECONDS 必须为整数"
  [[ "$retention_d" =~ ^[0-9]+$ ]] || die "RETENTION_DAYS 必须为整数"
  [[ "$high_w" =~ ^[0-9]+$ ]] || die "DISK_HIGH_WATER 必须为整数"
  [[ "$low_w" =~ ^[0-9]+$ ]] || die "DISK_LOW_WATER 必须为整数"
  [[ "$ai_e" == "true" || "$ai_e" == "false" ]] || die "AI_ENABLED 必须为 true 或 false"

  log "应用新策略: TIMEOUT=${timeout_s}s RETENTION=${retention_d}d DISK=${high_w}%->${low_w}% AI=${ai_e}"
  ssh_kf "bash -s" -- "$timeout_s" "$retention_d" "$high_w" "$low_w" "$ai_e" << 'EPOL'
set -euo pipefail
cd /opt/chatwoot
cp -a .env ".env.bak.$(date +%Y%m%d%H%M%S)"
sed -i "s|^TIMEOUT_SECONDS=.*|TIMEOUT_SECONDS=$1|" .env
sed -i "s|^RETENTION_DAYS=.*|RETENTION_DAYS=$2|" .env
sed -i "s|^DISK_HIGH_WATER=.*|DISK_HIGH_WATER=$3|" .env
sed -i "s|^DISK_LOW_WATER=.*|DISK_LOW_WATER=$4|" .env
sed -i "s|^AI_ENABLED=.*|AI_ENABLED=$5|" .env
docker compose up -d --force-recreate --no-deps helper
sleep 2
curl -fsS http://127.0.0.1:18080/health
echo ""
EPOL
  log "策略更新成功！"
}

kf_upgrade() {
  if [[ "${YES:-0}" != "1" ]]; then
    read -r -p "确认拉取并升级 Chatwoot 官方镜像 (期间聊天服务会短暂重启 1~2 分钟)? 输入 YES 继续: " ans
    [[ "$ans" == "YES" ]] || { log "已取消"; return 0; }
  fi
  ssh_kf '
set -euo pipefail
cd /opt/chatwoot
docker compose pull rails sidekiq
docker compose run --rm -T rails bundle exec rails db:chatwoot_prepare
docker compose up -d
docker image prune -f >/dev/null 2>&1 || true
for i in $(seq 1 40); do
  if curl -fsS http://127.0.0.1:18080/health >/dev/null 2>&1 && curl -s -o /dev/null -w "%{http_code}" http://127.0.0.1:13000/ | grep -qE "^(200|302)$"; then
    echo "CHATWOOT_UPGRADE_HEALTHY"
    break
  fi
  sleep 3
done
df -h /
free -h
'
}

kf_status() {
  ensure_shared_configs
  local dom mode
  dom="$(get_current_kf_domain)"
  mode="$(python3 - "$SHARED_DIR/config.json" << 'PY'
import re, sys
raw = open(sys.argv[1], encoding="utf-8").read()
m = re.search(r'"CHATWOOT"\s*:\s*\{([^}]*)\}', raw)
tok = re.search(r'"WEBSITE_TOKEN"\s*:\s*"([^"]*)"', m.group(1)).group(1) if m and re.search(r'"WEBSITE_TOKEN"\s*:\s*"([^"]*)"', m.group(1)) else ""
print("Chatwoot" if tok else "Crisp (回滚模式)")
PY
)"
  echo "=== 1. Clover 客服配置 ==="
  echo "当前启用引擎: ${mode}"
  echo "客服域名: https://${dom}"

  echo "=== 2. WireGuard 隧道 (152 <-> ${KF_WG_IP}) ==="
  wg show wg-kf 2>/dev/null || true
  ping -c 2 -W 2 "$KF_WG_IP" | tail -n 2 || true

  echo "=== 3. 双前置证书与反代检查 ==="
  local exp152 sdk152 adm152 exp103 sdk103 adm103
  exp152="$(openssl x509 -enddate -noout -in "/etc/letsencrypt/live/${dom}/cert.pem" 2>/dev/null || echo 'missing')"
  sdk152="$(curl -s -o /dev/null -w '%{http_code}' --max-time 6 --resolve "${dom}:443:127.0.0.1" "https://${dom}/packs/js/sdk.js" || true)"
  adm152="$(curl -s -o /dev/null -w '%{http_code}' --max-time 6 --resolve "${dom}:443:127.0.0.1" "https://${dom}/super_admin" || true)"
  echo "152: ${exp152} | sdk.js=${sdk152} | super_admin=${adm152}"

  ssh_103 "bash -s" -- "$dom" << 'E103S'
D="$1"
EXP=$(openssl x509 -enddate -noout -in "/etc/letsencrypt/live/${D}/cert.pem" 2>/dev/null || echo 'missing')
SDK=$(curl -s -o /dev/null -w '%{http_code}' --max-time 6 --resolve "${D}:443:127.0.0.1" "https://${D}/packs/js/sdk.js" || true)
ADM=$(curl -s -o /dev/null -w '%{http_code}' --max-time 6 --resolve "${D}:443:127.0.0.1" "https://${D}/super_admin" || true)
echo "103: ${EXP} | sdk.js=${SDK} | super_admin=${ADM}"
E103S

  echo "=== 4. 客服源站 (${KF_WG_IP}) 容器、健康与资源 ==="
  ssh_kf '
cd /opt/chatwoot
docker compose ps
echo "--- HELPER HEALTH ---"
curl -s http://127.0.0.1:18080/health || true
echo ""
echo "--- ENV POLICY ---"
grep -E "^(FRONTEND_URL|TIMEOUT_SECONDS|RETENTION_DAYS|DISK_HIGH_WATER|DISK_LOW_WATER|AI_ENABLED|ENABLE_ACCOUNT_SIGNUP|SMTP_HOST|SMTP_PORT|SMTP_FROM_ADDRESS|MAIL_PORTAL_URL)=" .env
echo "--- DISK & RAM ---"
df -h /
free -h
'
}

interactive_menu() {
  while true; do
    echo ""
    echo "================ Planet7 前置机统一运维菜单 ================"
    echo "  1) 发布 Clover 前端更新（拉取 dist-prod + 重载 + 同步 103）"
    echo "  2) 更换客服域名（CF/容灾 + 双前置证书反代 + 源站 + 前端）"
    echo "  3) 切换客服引擎（Chatwoot <-> Crisp 一键切换）"
    echo "  4) 调整客服压缩 / 留存 / TG超时 / AI开关策略"
    echo "  5) 升级 Chatwoot 官方镜像"
    echo "  6) 查看客服全链路状态（隧道/证书/容器/内存/25G磁盘）"
    echo "  7) 手动同步主前置到备前置（152 -> 103）"
    echo "  8) 回滚 Clover 前端到上一版本"
    echo "  9) 查看 Clover 当前与历史版本状态"
    echo "  0) 退出"
    echo "============================================================"
    read -r -p "请输入选项 [0-9]: " choice
    case "$choice" in
      1) deploy_clover ;;
      2) kf_switch_domain ;;
      3) kf_set_mode ;;
      4) kf_update_policy ;;
      5) kf_upgrade ;;
      6) kf_status ;;
      7) sync_to_103 ;;
      8) rollback "manual" ;;
      9) show_status ;;
      0) exit 0 ;;
      *) echo "无效选项: $choice" ;;
    esac
  done
}

# ---------- 参数路由 ----------
if [[ $# -eq 0 ]]; then
  if [[ "${YES:-0}" == "1" || ! -t 0 ]]; then
    deploy_clover
  else
    interactive_menu
  fi
  exit 0
fi

case "${1:-}" in
  --menu)           interactive_menu ;;
  --deploy-clover)  deploy_clover ;;
  --kf-domain)      shift; kf_switch_domain "$@" ;;
  --kf-mode)        shift; kf_set_mode "${1:-}" ;;
  --kf-policy)      shift; kf_update_policy "$@" ;;
  --kf-upgrade)     kf_upgrade ;;
  --kf-status)      kf_status ;;
  --sync)           sync_to_103 ;;
  --rollback)       rollback "manual" ;;
  --status)         show_status ;;
  --help|-h)        show_help ;;
  *)                die "未知参数: $1 (运行 p7-ops --help 查看用法)" ;;
esac
