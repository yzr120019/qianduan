// 响应式导航菜单
const menuToggle = document.querySelector('.menu-toggle');
const navLinks = document.querySelector('.nav-links');

menuToggle.addEventListener('click', () => {
    navLinks.classList.toggle('active');
    menuToggle.classList.toggle('active');
});

// 导航链接点击事件
const navItems = document.querySelectorAll('.nav-links a');
navItems.forEach(item => {
    item.addEventListener('click', () => {
        navLinks.classList.remove('active');
        menuToggle.classList.remove('active');
    });
});

// 后端API地址
const API_BASE_URL = 'http://localhost:3001/api';

// 管理员登录信息（实际项目中应使用安全的认证方式）
const adminCredentials = {
    username: 'admin',
    password: 'admin123'
};

// 检查管理员登录状态
function checkAdminLogin() {
    return localStorage.getItem('adminLoggedIn') === 'true';
}

// 文件上传表单处理
const uploadForm = document.getElementById('upload-form');
if (uploadForm) {
    uploadForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const fileInput = document.getElementById('file');
        const description = document.getElementById('description').value;
        const uploadResult = document.getElementById('upload-result');
        
        if (!fileInput.files.length) {
            uploadResult.innerHTML = '请选择要上传的文件';
            uploadResult.className = 'upload-result error';
            uploadResult.style.display = 'block';
            return;
        }
        
        // 创建FormData对象
        const formData = new FormData();
        Array.from(fileInput.files).forEach(file => {
            formData.append('files', file);
        });
        formData.append('description', description);
        
        try {
            // 显示加载状态
            uploadResult.innerHTML = '正在上传...';
            uploadResult.className = 'upload-result';
            uploadResult.style.display = 'block';
            
            // 发送到后端API
            const response = await fetch(`${API_BASE_URL}/upload`, {
                method: 'POST',
                body: formData
            });
            
            const result = await response.json();
            if (result.success) {
                uploadResult.innerHTML = `成功上传 ${result.files.length} 个文件`;
                uploadResult.className = 'upload-result';
            } else {
                uploadResult.innerHTML = `上传失败: ${result.error}`;
                uploadResult.className = 'upload-result error';
            }
        } catch (error) {
            uploadResult.innerHTML = `上传失败: ${error.message}`;
            uploadResult.className = 'upload-result error';
        }
        
        // 重置表单
        uploadForm.reset();
        
        // 3秒后隐藏结果
        setTimeout(() => {
            uploadResult.style.display = 'none';
        }, 3000);
    });
}

// 管理员登录表单处理
const loginForm = document.getElementById('login-form');
if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;
        const adminLogin = document.getElementById('admin-login');
        const fileList = document.getElementById('file-list');
        
        // 验证管理员凭证
        if (username === adminCredentials.username && password === adminCredentials.password) {
            localStorage.setItem('adminLoggedIn', 'true');
            adminLogin.style.display = 'none';
            fileList.style.display = 'block';
            displayFiles();
        } else {
            alert('用户名或密码错误');
        }
    });
}

// 显示文件列表
async function displayFiles() {
    const filesContainer = document.getElementById('files-container');
    if (!filesContainer) return;
    
    try {
        // 显示加载状态
        filesContainer.innerHTML = '<p>正在加载文件列表...</p>';
        
        // 从后端API获取文件列表
        const response = await fetch(`${API_BASE_URL}/files`);
        const result = await response.json();
        
        if (result.success) {
            if (result.files.length === 0) {
                filesContainer.innerHTML = '<p>暂无上传的文件</p>';
                return;
            }
            
            filesContainer.innerHTML = '';
            result.files.forEach(file => {
                const fileItem = document.createElement('div');
                fileItem.className = 'file-item';
                
                const fileInfo = document.createElement('div');
                fileInfo.className = 'file-info';
                
                const fileName = document.createElement('div');
                fileName.className = 'file-name';
                fileName.textContent = file.name;
                
                const fileMeta = document.createElement('div');
                fileMeta.className = 'file-meta';
                fileMeta.innerHTML = `
                    大小: ${formatFileSize(file.size)} | 
                    类型: ${file.type || '未知'} | 
                    上传时间: ${formatDate(file.uploadedAt)} | 
                    描述: ${file.description || '无'}
                `;
                
                const fileActions = document.createElement('div');
                fileActions.className = 'file-actions';
                
                // 下载按钮
                const downloadBtn = document.createElement('a');
                downloadBtn.className = 'download-btn';
                downloadBtn.textContent = '下载';
                downloadBtn.href = `${API_BASE_URL}/download/${file.filename}`;
                downloadBtn.target = '_blank';
                downloadBtn.download = file.name;
                
                // 删除按钮
                const deleteBtn = document.createElement('button');
                deleteBtn.className = 'delete-btn';
                deleteBtn.textContent = '删除';
                deleteBtn.addEventListener('click', async () => {
                    if (confirm(`确定要删除文件 ${file.name} 吗？`)) {
                        try {
                            const deleteResponse = await fetch(`${API_BASE_URL}/delete/${file.filename}`, {
                                method: 'DELETE'
                            });
                            const deleteResult = await deleteResponse.json();
                            if (deleteResult.success) {
                                displayFiles(); // 刷新文件列表
                            } else {
                                alert(`删除失败: ${deleteResult.error}`);
                            }
                        } catch (error) {
                            alert(`删除失败: ${error.message}`);
                        }
                    }
                });
                
                fileInfo.appendChild(fileName);
                fileInfo.appendChild(fileMeta);
                fileActions.appendChild(downloadBtn);
                fileActions.appendChild(deleteBtn);
                fileItem.appendChild(fileInfo);
                fileItem.appendChild(fileActions);
                
                filesContainer.appendChild(fileItem);
            });
        } else {
            filesContainer.innerHTML = `<p>获取文件列表失败: ${result.error}</p>`;
        }
    } catch (error) {
        filesContainer.innerHTML = `<p>获取文件列表失败: ${error.message}</p>`;
    }
}

// 管理员退出登录
const logoutBtn = document.getElementById('logout-btn');
if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
        localStorage.removeItem('adminLoggedIn');
        document.getElementById('admin-login').style.display = 'block';
        document.getElementById('file-list').style.display = 'none';
    });
}

// 格式化文件大小
function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

// 格式化日期
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleString('zh-CN');
}

// 滚动动画
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, observerOptions);

// 观察需要动画的元素
const animateElements = document.querySelectorAll('.feature, .card');
animateElements.forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(20px)';
    el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
    observer.observe(el);
});

// 平滑滚动
const smoothScrollLinks = document.querySelectorAll('a[href^="#"]');
smoothScrollLinks.forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        
        const targetId = link.getAttribute('href');
        const targetElement = document.querySelector(targetId);
        
        if (targetElement) {
            const headerOffset = 70;
            const elementPosition = targetElement.getBoundingClientRect().top;
            const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
            
            window.scrollTo({
                top: offsetPosition,
                behavior: 'smooth'
            });
        }
    });
});

// 导航栏滚动效果
window.addEventListener('scroll', () => {
    const header = document.querySelector('header');
    if (window.scrollY > 100) {
        header.style.background = 'rgba(51, 51, 51, 0.95)';
        header.style.backdropFilter = 'blur(10px)';
    } else {
        header.style.background = '#333';
        header.style.backdropFilter = 'none';
    }
});

// 移动设备菜单动画
menuToggle.addEventListener('click', () => {
    const bars = document.querySelectorAll('.bar');
    bars.forEach((bar, index) => {
        if (index === 0) {
            bar.style.transform = navLinks.classList.contains('active') ? 'rotate(45deg) translate(5px, 5px)' : 'rotate(0) translate(0, 0)';
        } else if (index === 1) {
            bar.style.opacity = navLinks.classList.contains('active') ? '0' : '1';
        } else if (index === 2) {
            bar.style.transform = navLinks.classList.contains('active') ? 'rotate(-45deg) translate(7px, -6px)' : 'rotate(0) translate(0, 0)';
        }
    });
});

// 加载完成后执行
window.addEventListener('load', () => {
    // 隐藏加载动画
    document.body.style.opacity = '1';
    
    // 检测设备类型
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    if (isMobile) {
        document.body.classList.add('mobile');
    }
    
    // 检查管理员登录状态
    if (checkAdminLogin() && document.getElementById('admin')) {
        document.getElementById('admin-login').style.display = 'none';
        document.getElementById('file-list').style.display = 'block';
        displayFiles();
    }
    
    // 检测网络状态
    window.addEventListener('online', () => {
        console.log('网络已连接');
    });
    
    window.addEventListener('offline', () => {
        console.log('网络已断开');
    });
});

// 图片懒加载
const lazyImages = document.querySelectorAll('img');
if ('IntersectionObserver' in window) {
    const imageObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                img.src = img.src;
                imageObserver.unobserve(img);
            }
        });
    });
    
    lazyImages.forEach(img => {
        imageObserver.observe(img);
    });
}

// 错误处理
window.addEventListener('error', (e) => {
    console.error('错误:', e.error);
});

// 键盘导航支持
document.addEventListener('keydown', (e) => {
    if (e.key === 'Tab') {
        document.body.classList.add('keyboard-navigation');
    }
});

document.addEventListener('mousedown', () => {
    document.body.classList.remove('keyboard-navigation');
});

// 无障碍功能增强
document.querySelectorAll('a, button').forEach(element => {
    element.setAttribute('tabindex', '0');
    element.setAttribute('role', 'button');
});

// 响应式字体大小
function resizeFont() {
    const vh = window.innerHeight * 0.01;
    document.documentElement.style.setProperty('--vh', `${vh}px`);
}

window.addEventListener('resize', resizeFont);
resizeFont();

// 页面可见性API
document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
        console.log('页面不可见');
    } else {
        console.log('页面可见');
    }
});