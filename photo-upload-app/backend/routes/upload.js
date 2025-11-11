const express = require('express');
const router = express.Router();
const upload = require('../middleware/upload');
const path = require('path');
const fs = require('fs');

// Route آپلود عکس
router.post('/', upload.single('photo'), (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                error: 'هیچ فایلی انتخاب نشده است'
            });
        }

        // اطلاعات فایل آپلود شده
        const fileInfo = {
            filename: req.file.filename,
            originalName: req.file.originalname,
            size: req.file.size,
            mimetype: req.file.mimetype,
            path: req.file.path,
            uploadDate: new Date().toLocaleString('fa-IR')
        };

        // اطلاعات کاربر
        const userInfo = {
            name: req.body.name || 'ناشناس',
            email: req.body.email || 'ندارد',
            ip: req.ip || req.connection.remoteAddress
        };

        // پاسخ موفق
        res.json({
            success: true,
            message: 'عکس با موفقیت آپلود شد!',
            file: {
                id: Date.now(),
                filename: fileInfo.filename,
                url: `/uploads/users/${fileInfo.filename}`,
                size: (fileInfo.size / 1024 / 1024).toFixed(2) + ' MB',
                uploadDate: fileInfo.uploadDate
            },
            user: userInfo
        });

    } catch (error) {
        console.error('خطا در آپلود:', error);
        res.status(500).json({
            success: false,
            error: 'خطا در پردازش فایل',
            message: error.message
        });
    }
});

// Route دریافت لیست عکس‌ها
router.get('/list', (req, res) => {
    try {
        const uploadsDir = path.join(__dirname, '../uploads/users');
        
        if (!fs.existsSync(uploadsDir)) {
            return res.json({
                success: true,
                files: [],
                count: 0,
                message: 'هنوز هیچ فایلی آپلود نشده است'
            });
        }

        const files = fs.readdirSync(uploadsDir)
            .filter(file => {
                const filePath = path.join(uploadsDir, file);
                return fs.statSync(filePath).isFile();
            })
            .map(file => {
                const filePath = path.join(uploadsDir, file);
                const stats = fs.statSync(filePath);
                return {
                    filename: file,
                    url: `/uploads/users/${file}`,
                    size: (stats.size / 1024 / 1024).toFixed(2) + ' MB',
                    uploadDate: new Date(stats.birthtime).toLocaleString('fa-IR')
                };
            });

        res.json({
            success: true,
            files: files,
            count: files.length,
            totalSize: files.reduce((total, file) => total + parseFloat(file.size), 0).toFixed(2) + ' MB'
        });

    } catch (error) {
        console.error('خطا در دریافت لیست فایل‌ها:', error);
        res.status(500).json({
            success: false,
            error: 'خطا در دریافت لیست فایل‌ها'
        });
    }
});

module.exports = router;