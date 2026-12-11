# V2Board Theme Clover Docker 部署指南

## 一、快速开始

执行 `./build.sh` 打包后，`dist/` 与压缩包 `dist/Clover.zip` 内会自动包含完整的 Docker 部署套件（`deploy.sh`、`Dockerfile`、`docker-compose.yml`、`nginx.conf`、`docker-entrypoint.sh`、`.dockerignore` 与本文档）。

### 1. 上传部署包

将打包生成的 `Clover.zip` 上传到服务器（示例路径 `/root/Clover.zip`）。

### 2. 解压部署包

```bash
cd /root

# 如服务器未安装 unzip，可先安装（Debian/Ubuntu）
apt update && apt install -y unzip

# 清理旧目录并解压（如更新部署且保留自定义配置，请参考下方「更新部署」）
rm -rf /root/clover-dist
mkdir -p /root/clover-dist
unzip -o /root/Clover.zip -d /root/clover-dist
cd /root/clover-dist
```

确认当前目录下可直接看到：

- `index.html`
- `config.json`
- `package.json`
- `server/api-server.js`
- `server/clients.json`
- `deploy.sh`
- `Dockerfile`
- `docker-compose.yml`
- `nginx.conf`
- `docker-entrypoint.sh`

### 3. 运行一键部署脚本

```bash
bash deploy.sh
```

脚本会交互引导：
1. 输入宿主机映射端口（直接回车默认 `18080`）；
2. 若检测到 `config.json` 仍为占位后端地址，会提示输入实际的 V2Board / Xboard 后端地址并自动写入；
3. 自动检测并在需要时安装 Docker / Docker Compose，构建镜像、启动 `v2board-clover` 容器并等待 `/api/health` 健康检查通过。

---

## 二、非交互部署（适合自动化脚本）

支持通过参数或环境变量直接完成部署，跳过交互输入：

```bash
# 命令行参数方式
bash deploy.sh \
  --http-port 18080 \
  --api-url 'https://panel.example.com/' \
  --backend-type v2board \
  --non-interactive

# 环境变量方式
HTTP_PORT=18080 DEFAULT_API_URL='https://panel.example.com/' BACKEND_TYPE=v2board NON_INTERACTIVE=1 bash deploy.sh
```

如需直接监听 `80` 端口（确认宿主机 80 端口未被占用）：

```bash
HTTP_PORT=80 bash deploy.sh --non-interactive
```

---

## 三、容器架构与配置热挂载说明

单容器内同时运行 Nginx 与 Node.js 20 代理服务，原生兼容 `x86_64` 与 `arm64` 服务器：

- **Nginx**：监听容器内 `80` 端口，托管前端静态资源、支持 Vue Router History 模式，并拦截敏感配置文件访问（返回 `403`）。
- **Node.js API 服务**：监听容器内 `127.0.0.1:3001`，处理 `/api/*`（配置加密下发、客户端列表、游客套餐缓存与后端代理）。
- **依赖隔离与配置挂载**：容器镜像将 4 个精简运行时依赖预装在父目录 `/opt/clover-app/node_modules`，宿主机部署目录挂载到 `/opt/clover-app/html`。因此**修改宿主机上的 `config.json` 或 `server/clients.json` 后无需重新构建镜像**，只需重启容器即可立即生效：

```bash
docker compose restart
```

容器内 Nginx 路由规则：

```text
/                    -> /index.html（Vue Router History 模式）
/api/*               -> Node.js API 127.0.0.1:3001
/server/*            -> 403 禁止访问
/config*.json        -> 403 禁止访问
/clients*.json       -> 403 禁止访问
/logs/*              -> 403 禁止访问
```

---

## 四、修改配置文件（宿主机直接编辑，无需重建镜像）

由于宿主机部署目录（如 `/root/clover-dist`）已直接挂载到容器内 `/opt/clover-app/html`，修改配置不需要进入容器，也无需重新构建镜像：

### 1. 配置文件路径
- **主配置文件**：`/root/clover-dist/config.json`（支持 `//` 注释）
- **客户端下载配置**：`/root/clover-dist/server/clients.json`（或在部署根目录新建 `clients.json` 覆盖）

### 2. 常用配置项说明（`config.json`）
- `DEFAULT_API_URL`：V2Board / Xboard 后端面板地址，格式 `https://panel.example.com/`（末尾带 `/`）
- `BACKEND_TYPE`：后端类型，`v2board` 或 `xboard`
- `LOGO`：`CONTENT` 填站点名称文字或图片路径（如 `/logo/logo.png`），`SIZE` 控制字号或图片高度
- `LANDING_PAGE`：`ENABLED` 是否启用落地页，`THEME` 可选 `malio`、`zhujike`、`cool`、`wukong`
- `LAYOUT.MODE`：桌面端导航布局，`sidebar`（左侧导航栏，默认）或 `top`（顶部导航栏）
- `NOTICE_POPUP`：进入仪表盘后的自动弹窗公告开关（`ENABLED`）与间隔分钟数（`INTERVAL_MINUTES`）
- `FEATURES`：邀请、工单、礼品卡、充值、流量明细等功能开关

### 3. 编辑与生效方式
可通过 **宝塔面板「文件」管理** 直接打开 `/root/clover-dist/config.json` 编辑保存，或通过 SSH 编辑：

```bash
nano /root/clover-dist/config.json
nano /root/clover-dist/server/clients.json
```

保存后：
- 常规前端显示类配置（Logo、导航模式、功能开关、客户端列表等）直接刷新浏览器即可生效；
- 若修改了 `DEFAULT_API_URL` 或 `GUEST_PLANS_API`（存在内存缓存），执行一次重启清空缓存即可：

```bash
cd /root/clover-dist && docker compose restart
```

---

## 五、绑定域名与配置 HTTPS（推荐）

生产环境建议保持容器映射本地或高位端口（如 `18080`），再由宿主机 Nginx / 宝塔面板 / Caddy 反代并签发 SSL 证书：

```nginx
server {
    listen 80;
    listen [::]:80;
    listen 443 ssl http2;
    listen [::]:443 ssl http2;
    server_name your-domain.com;

    # SSL 证书配置由宝塔或 Certbot 自动生成

    location / {
        proxy_pass http://127.0.0.1:18080;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

---

## 六、更新部署（保留已有配置）

若你已在线上修改过 `config.json` 或 `server/clients.json`，更新前建议先备份这两个文件再解压覆盖：

```bash
cd /root/clover-dist
cp config.json /root/clover-config.json.bak
cp server/clients.json /root/clover-clients.json.bak

unzip -o /root/Clover.zip -d /root/clover-dist

# 还原你的线上配置（如新版本新增了配置字段，请按新 config.json 补充）
cp /root/clover-config.json.bak /root/clover-dist/config.json
cp /root/clover-clients.json.bak /root/clover-dist/server/clients.json

HTTP_PORT=18080 bash deploy.sh --non-interactive
```

---

## 七、常用管理命令

以下命令均在部署目录（如 `/root/clover-dist`）下执行：

```bash
# 查看容器状态
docker compose ps

# 实时查看日志
docker compose logs -f

# 修改 config.json / clients.json 后重启生效
docker compose restart

# 停止并移除容器（不会删除宿主机配置文件）
docker compose down

# 检查健康状态
curl http://127.0.0.1:18080/api/health
```

---

## 八、常见问题排查

### 1. 提示「当前目录缺少必要文件」
说明未进入解压后的部署目录，或解压时多嵌套了一层目录。检查：

```bash
pwd
ls -la
```

确认目录内直接包含 `index.html`、`deploy.sh`、`Dockerfile`、`docker-compose.yml` 后再运行 `bash deploy.sh`。

### 2. 端口被占用
更换映射端口重新部署即可：

```bash
bash deploy.sh --http-port 18081 --non-interactive
```

### 3. 健康检查失败
查看最近容器日志排查具体报错：

```bash
docker compose logs --tail=120 v2board-clover
```

常见原因为 `config.json` 存在 JSON 语法错误（如多余逗号、缺少引号）导致 API 启动异常。
