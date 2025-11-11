const multer = require('multer');
const path = require('path');
const fs = require('fs');

// اطمینان از وجود پوشه آپلود
const uploadDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

// پیکربندی ذخیره‌سازی
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const userDir = path.join(uploadDir, 'users');
        if (!fs.existsSync(userDir)) {
            fs.mkdirSync(userDir, { recursive: true });
        }
        cb(null, userDir);
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        const originalName = path.parse(file.originalname).name.replace(/[^a-zA-Z0-9]/g, '-');
        const extension = path.extname(file.originalname);
        const filename = `photo-${uniqueSuffix}-${originalName}${extension}`;
        cb(null, filename);
    }
});

// اعتبارسنجی فایل
const fileFilter = (req, file, cb) => {
    const allowedMimes = [
        'image/jpeg',
        'image/jpg', 
        'image/png',
        'image/gif',
        'image/webp'
    ];

    if (allowedMimes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error('فرمت فایل مجاز نیست. فقط فایل‌های JPEG, PNG, GIF و WebP قابل قبول هستند.'), false);
    }
};

// پیکربندی multer
const upload = multer({
    storage: storage,
    limits: {
        fileSize: parseInt(process.env.UPLOAD_MAX_SIZE) || 10 * 1024 * 1024,
        files: 5
    },
    fileFilter: fileFilter
});

module.exports = upload;