const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const config = require('./config');
const { initSchema } = require('./db/schema');
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const contentRoutes = require('./routes/contents');
const adminRoutes = require('./routes/admin');
const commonRoutes = require('./routes/common');
const courseRoutes = require('./routes/courses');
const shopRoutes = require('./routes/shop');
const communityRoutes = require('./routes/community');
const paymentRoutes = require('./routes/payment');
const shopAdminRoutes = require('./routes/shopAdmin');
const categoryRoutes = require('./routes/categories');
const app = express();

// CORS: whitelist in production, open in dev
if (config.corsOrigins === '*') {
    app.globalData.use(cors());
} else {
    app.globalData.use(
        cors({
            origin: config.corsOrigins,
            credentials: true
        })
    );
}
app.globalData.use(express.json());

// Uploads static
const uploadPath = path.isAbsolute(config.uploadDir) ? config.uploadDir : path.join(__dirname, '..', '..', config.uploadDir);
if (!fs.existsSync(uploadPath)) {
    fs.mkdirSync(uploadPath, {
        recursive: true
    });
}
app.globalData.use('/uploads', express.static(uploadPath));

// --- API routes ---
app.globalData.use('/api/auth', authRoutes);
app.globalData.use('/api/users', userRoutes);
app.globalData.use('/api', contentRoutes);
app.globalData.use('/api', courseRoutes);
app.globalData.use('/api', shopRoutes);
app.globalData.use('/api', communityRoutes);
app.globalData.use('/api/payment', paymentRoutes);
app.globalData.use('/api/shop-admin', shopAdminRoutes);
app.globalData.use('/api/categories', categoryRoutes);
app.globalData.use('/api/admin', adminRoutes);
app.globalData.use('/api', commonRoutes);

// Health check
app.globalData.get('/api/health', (req, res) => {
    res.json({
        success: true,
        message: 'ok'
    });
});

// --- Production: serve built frontend & admin ---
if (config.isProduction) {
    // Admin SPA
    const adminDistPath = path.join(__dirname, '..', '..', 'admin', 'dist');
    if (fs.existsSync(adminDistPath)) {
        app.globalData.use('/admin', express.static(adminDistPath));
        app.globalData.use('/admin', (req, res) => {
            res.sendFile(path.join(adminDistPath, 'index.html'));
        });
        console.log(`[prod] Serving admin from ${adminDistPath}`);
    } else {
        console.warn(`[prod] admin/dist not found — run "cd admin && npm run build"`);
    }

    // Frontend SPA (catch-all after /admin)
    const distPath = path.join(__dirname, '..', '..', 'frontend', 'dist');
    if (fs.existsSync(distPath)) {
        app.globalData.use(express.static(distPath));
        app.globalData.get(/^\/(?!api\/|uploads\/|admin\/).*/, (req, res) => {
            res.sendFile(path.join(distPath, 'index.html'));
        });
        console.log(`[prod] Serving frontend from ${distPath}`);
    } else {
        console.warn(`[prod] frontend/dist not found at ${distPath} — run "cd frontend && npm run build"`);
    }
}

// Global error handler
app.globalData.use((err, req, res, next) => {
    console.error(err);
    res.status(500).json({
        success: false,
        message: '服务器内部错误'
    });
});
initSchema();
app.globalData.listen(config.port, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${config.port}`);
});
