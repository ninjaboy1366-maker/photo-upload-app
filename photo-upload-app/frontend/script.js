const API_BASE_URL = 'http://localhost:3000/api';

const uploadForm = document.getElementById('uploadForm');
const photoInput = document.getElementById('photo');
const preview = document.getElementById('preview');
const messageDiv = document.getElementById('message');
const serverStatus = document.getElementById('serverStatus');
const uploadedFiles = document.getElementById('uploadedFiles');

// بررسی وضعیت سرور
async function checkServerStatus() {
    try {
        const response = await fetch(`${API_BASE_URL}/health`);
        const data = await response.json();
        
        serverStatus.innerHTML = `
            <i class="bi bi-check-circle-fill text-success me-2"></i>
            <span>سرور فعال - ${data.timestamp}</span>
        `;
        
        loadUploadedFiles();
        
    } catch (error) {
        serverStatus.innerHTML = `
            <i class="bi bi-x-circle-fill text-danger me-2"></i>
            <span>سرور غیرفعال</span>
        `;
    }
}

// بارگذاری لیست عکس‌ها
async function loadUploadedFiles() {
    try {
        const response = await fetch(`${API_BASE_URL}/upload/list`);
        const data = await response.json();
        
        if (data.success && data.files.length > 0) {
            const filesHTML = data.files.map(file => `
                <div class="file-item">
                    <div class="row align-items-center">
                        <div class="col-md-2">
                            <img src="http://localhost:3000${file.url}" 
                                 class="uploaded-image" 
                                 alt="${file.filename}">
                        </div>
                        <div class="col-md-6">
                            <strong>${file.filename}</strong><br>
                            <small class="text-muted">سایز: ${file.size} - تاریخ: ${file.uploadDate}</small>
                        </div>
                        <div class="col-md-4 text-start">
                            <a href="http://localhost:3000${file.url}" 
                               target="_blank" 
                               class="btn btn-sm btn-outline-primary">
                               <i class="bi bi-eye"></i> مشاهده
                            </a>
                        </div>
                    </div>
                </div>
            `).join('');
            
            uploadedFiles.innerHTML = `
                <div class="mb-3">
                    <span class="badge bg-success">${data.count} عکس</span>
                </div>
                ${filesHTML}
            `;
        }
    } catch (error) {
        console.error('خطا در بارگذاری لیست فایل‌ها:', error);
    }
}

// پیش‌نمایش عکس
photoInput.addEventListener('change', function(e) {
    const file = e.target.files[0];
    
    if (file) {
        const reader = new FileReader();
        
        reader.onload = function(e) {
            preview.src = e.target.result;
            preview.style.display = 'block';
        }
        
        reader.readAsDataURL(file);
    } else {
        preview.style.display = 'none';
    }
});

// هندلر ارسال فرم
uploadForm.addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const formData = new FormData(this);
    const submitBtn = this.querySelector('button[type="submit"]');
    const originalBtnText = submitBtn.innerHTML;
    
    submitBtn.disabled = true;
    submitBtn.innerHTML = `
        <span class="spinner-border spinner-border-sm me-2"></span>
        در حال آپلود...
    `;
    
    messageDiv.innerHTML = '';
    
    try {
        const response = await fetch(`${API_BASE_URL}/upload`, {
            method: 'POST',
            body: formData
        });
        
        const result = await response.json();
        
        if (result.success) {
            showMessage(`
                <div class="alert alert-success">
                    <h6><i class="bi bi-check-circle-fill"></i> ${result.message}</h6>
                    <strong>فایل:</strong> ${result.file.filename}<br>
                    <strong>سایز:</strong> ${result.file.size}<br>
                    <strong>تاریخ:</strong> ${result.file.uploadDate}
                </div>
            `, 'success');
            
            this.reset();
            preview.style.display = 'none';
            loadUploadedFiles();
            
        } else {
            showMessage(`
                <div class="alert alert-danger">
                    <i class="bi bi-exclamation-triangle-fill"></i>
                    ${result.error || 'خطا در آپلود فایل'}
                </div>
            `, 'danger');
        }
        
    } catch (error) {
        showMessage(`
            <div class="alert alert-danger">
                <i class="bi bi-exclamation-triangle-fill"></i>
                خطا در ارتباط با سرور
            </div>
        `, 'danger');
    } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalBtnText;
    }
});

function showMessage(message, type = 'info') {
    messageDiv.innerHTML = message;
}

// راه‌اندازی اولیه
document.addEventListener('DOMContentLoaded', function() {
    checkServerStatus();
    setInterval(checkServerStatus, 30000);
});