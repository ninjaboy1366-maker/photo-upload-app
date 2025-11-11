const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const path = require('path');
const uploadRoutes = require('./routes/upload');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// میدلورهای امنیتی
app.use(helmet());
app.use(cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:8080',
    credentials: true
}));

// محدودیت نرخ درخواست
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100
});
app.use(limiter);

// میدلورهای عمومی
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
app.use('/api/upload', uploadRoutes);

// Route سلامت
app.get('/api/health', (req, res) => {
    res.json({ 
        status: 'OK', 
        message: 'سرور فعال است',
        timestamp: new Date().toLocaleString('fa-IR')
    });
});

// Route اصلی
app.get('/', (req, res) => {
    res.json({ 
        message: 'خوش آمدید به سرویس آپلود عکس',
        version: '1.0.0',
        endpoints: {
            upload: 'POST /api/upload',
            health: 'GET /api/health'
        }
    });
});

// هندلینگ خطاهای 404
app.use('*', (req, res) => {
    res.status(404).json({ 
        error: 'مسیر یافت نشد',
        path: req.originalUrl 
    });
});

// هندلینگ خطاهای سرور
app.use((error, req, res, next) => {
    console.error('خطای سرور:', error);
    res.status(500).json({ 
        error: 'خطای داخلی سرور',
        message: error.message
    });
});

// راه‌اندازی سرور
app.listen(PORT, () => {
    console.log(`🚀 سرور در پورت ${PORT} اجرا شد`);
    console.log(`📱 محیط: ${process.env.NODE_ENV || 'development'}`);
    console.log(`🔗 آدرس: http://localhost:${PORT}`);
});