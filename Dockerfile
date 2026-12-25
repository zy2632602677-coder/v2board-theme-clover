FROM node:20-alpine

WORKDIR /opt/clover-app

# 安装 Nginx、证书、时区与健康检查工具
RUN apk add --no-cache nginx ca-certificates tzdata curl \
  && mkdir -p /run/nginx /opt/clover-app/html

# 将运行依赖安装到父级目录 /opt/clover-app/node_modules
# Node.js ESM 会沿目录向上解析，宿主机挂载 ./ -> /opt/clover-app/html 不会覆盖依赖
COPY package.json /opt/clover-app/package.json
RUN npm install --omit=dev --no-audit --no-fund \
  && npm cache clean --force

# 复制站点静态产物与脚本
COPY . /opt/clover-app/html
COPY nginx.conf /etc/nginx/http.d/default.conf
COPY docker-entrypoint.sh /docker-entrypoint.sh

RUN chmod +x /docker-entrypoint.sh \
  && mkdir -p /opt/clover-app/html/logs

EXPOSE 80

ENTRYPOINT ["/docker-entrypoint.sh"]
