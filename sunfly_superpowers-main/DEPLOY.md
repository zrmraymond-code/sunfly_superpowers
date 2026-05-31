# 飞钓社区 部署指南

## 腾讯云轻量应用服务器部署

### 1. 环境要求

- Node.js 18+
- npm 9+
- 持久化磁盘（存放数据库和上传文件）

### 2. 配置文件

```bash
cp .env.example .env
```

编辑 `.env` 关键配置：

```env
NODE_ENV=production
PORT=3000
JWT_SECRET=<随机生成的长字符串>
DB_PATH=/data/sunfly.db          # 持久化盘路径
UPLOAD_DIR=/data/uploads         # 持久化盘路径
CORS_ORIGINS=https://your-domain.com
```

### 3. 构建前端

```bash
cd frontend
npm install
npm run build
```

产物在 `frontend/dist/`，Express 自动 serve。

### 4. 初始化数据库

```bash
cd backend
npm install
node src/index.js   # 首次启动自动建表 + 种子数据
```

种子数据包括：默认标签、admin 用户、155 条示例内容、3 门课程、4 件商品、4 个群聊、2 位导钓、2 场活动。

### 5. 使用 PM2 守护进程

```bash
npm install -g pm2
pm2 start backend/src/index.js --name sunfly
pm2 save
pm2 startup
```

### 6. Nginx 反代（可选）

如果前端和后端分开部署，配置 nginx：

```nginx
server {
    listen 80;
    server_name your-domain.com;

    location /api/ {
        proxy_pass http://127.0.0.1:3000;
        proxy_set_header Host $host;
    }

    location /uploads/ {
        proxy_pass http://127.0.0.1:3000;
    }

    location / {
        proxy_pass http://127.0.0.1:3000;
    }
}
```

如果前后端合一（推荐），直接暴露 3000 端口即可，Express 同时 serve API 和前端静态文件。

### 7. 数据库备份

```bash
# SQLite 数据库文件直接备份
cp /data/sunfly.db /backup/sunfly-$(date +%Y%m%d).db
```

定时备份建议用 crontab：
```
0 3 * * * cp /data/sunfly.db /backup/sunfly-$(date +\%Y\%m\%d).db
```

### 8. 目录结构（生产环境）

```
/srv/sunfly/
├── backend/
│   ├── node_modules/
│   └── src/
├── frontend/
│   ├── dist/          # 前端构建产物
│   └── node_modules/
├── .env               # 生产环境配置
├── /data/
│   ├── sunfly.db      # 数据库（持久化盘）
│   └── uploads/       # 上传文件（持久化盘）
└── DEPLOY.md
```
