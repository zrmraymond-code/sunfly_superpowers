const path = require('path');
const isProduction = process.env.NODE_ENV === 'production';

// .env path: in production, look for .env alongside the running process; in dev, project root
const envPath = isProduction ? path.join(process.cwd(), '.env') : path.join(__dirname, '..', '..', '.env');
require('dotenv').config({
    path: envPath,
    override: false
});
module.exports = {
    port: parseInt(process.env.PORT, 10) || 3000,
    jwtSecret: process.env.JWT_SECRET || 'dev-secret-change-in-production',
    jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
    wechatAppId: process.env.WECHAT_APP_ID,
    wechatAppSecret: process.env.WECHAT_APP_SECRET,
    // Upload: absolute path or fallback to relative from project root
    uploadDir: process.env.UPLOAD_DIR
        ? path.isAbsolute(process.env.UPLOAD_DIR)
            ? process.env.UPLOAD_DIR
            : path.join(__dirname, '..', '..', process.env.UPLOAD_DIR)
        : path.join(__dirname, '..', '..', 'uploads'),
    maxImageSize: parseInt(process.env.MAX_FILE_SIZE_IMAGE, 10) || 10485760,
    maxVideoSize: parseInt(process.env.MAX_FILE_SIZE_VIDEO, 10) || 104857600,
    // CORS allowed origins (comma-separated in env)
    corsOrigins: process.env.CORS_ORIGINS ? process.env.CORS_ORIGINS.split(',').map((s) => s.trim()) : '*',
    isProduction
};
