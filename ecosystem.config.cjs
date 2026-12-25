// PM2 配置文件
// 用于管理 V2Board Theme Clover API 服务器

module.exports = {
  apps: [
    {
      // 应用名称（可通过环境变量 PM2_APP_NAME 覆盖，默认 v2board-clover）
      name: process.env.PM2_APP_NAME || 'v2board-clover',

      // 启动脚本
      script: './server/api-server.js',

      // Node.js 解释器参数
      node_args: '--max-old-space-size=512',

      // 环境变量（可通过 API_PORT=3003 ./start.sh 自定义监听端口）
      env: {
        NODE_ENV: 'production',
        API_PORT: Number(process.env.API_PORT) || 3001
      },

      // 实例数量（单实例避免端口冲突）
      instances: 1,
      exec_mode: 'fork',

      // 自动重启配置
      watch: false,
      autorestart: true,
      max_restarts: 10,
      min_uptime: '10s',
      max_memory_restart: '500M',

      // 日志配置
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
      error_file: './logs/api-error.log',
      out_file: './logs/api-out.log',
      log_file: './logs/api-combined.log',
      merge_logs: true,

      // 进程管理
      kill_timeout: 5000,
      restart_delay: 4000,
      time: true
    }
  ]
};
