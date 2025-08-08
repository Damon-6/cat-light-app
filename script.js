// 云开发配置和初始化
let cloudbaseApp = null;
let isCloudbaseReady = false;

// 初始化云开发
async function initCloudbase() {
  try {
    // 使用CDN方式加载云开发SDK
    if (!window.cloudbase) {
      // 动态加载SDK脚本
      const script = document.createElement('script');
      script.src = 'https://unpkg.com/@cloudbase/js-sdk@1.7.1/dist/index.umd.js';
      script.onload = () => {
        console.log('云开发SDK加载成功');
        initCloudbaseApp();
      };
      script.onerror = () => {
        console.error('云开发SDK加载失败');
        isCloudbaseReady = false;
      };
      document.head.appendChild(script);
    } else {
      initCloudbaseApp();
    }
  } catch (error) {
    console.error('云开发初始化失败:', error);
    isCloudbaseReady = false;
  }
}

// 初始化云开发应用
function initCloudbaseApp() {
  try {
    cloudbaseApp = window.cloudbase.init({
      env: 'web-cloudbase-react-template' // 您的环境ID
    });
    
    // 匿名登录
    const auth = cloudbaseApp.auth();
    auth.signInAnonymously().then(() => {
      isCloudbaseReady = true;
      console.log('云开发初始化成功');
    }).catch(error => {
      console.error('云开发登录失败:', error);
      isCloudbaseReady = false;
    });
  } catch (error) {
    console.error('云开发应用初始化失败:', error);
    isCloudbaseReady = false;
  }
}

// 上传照片到云端存储
async function uploadPhotoToCloud(photoData, timestamp, settings) {
  if (!isCloudbaseReady || !cloudbaseApp) {
    throw new Error('云开发未初始化');
  }

  try {
    // 将base64转换为Blob
    const response = await fetch(photoData);
    const blob = await response.blob();
    
    // 生成文件名
    const fileName = `photos/selfie-${timestamp}.png`;
    
    // 上传到云存储
    const storage = cloudbaseApp.storage();
    const uploadResult = await storage.uploadFile({
      cloudPath: fileName,
      fileContent: blob
    });
    
    // 保存照片信息到数据库
    const db = cloudbaseApp.database();
    const photoRecord = {
      fileId: uploadResult.fileID,
      fileName: fileName,
      timestamp: timestamp,
      settings: settings,
      uploadTime: new Date(),
      userId: cloudbaseApp.auth().currentUser?.uid || 'anonymous'
    };
    
    await db.collection('photos').add(photoRecord);
    
    console.log('照片上传成功:', uploadResult.fileID);
    return uploadResult;
  } catch (error) {
    console.error('照片上传失败:', error);
    throw error;
  }
}

// 预设颜色
const presetColors = [
  { name: '明亮白', value: '#FFFFFF' },
  { name: '暖黄', value: '#FFFF99' },
  { name: '亮粉', value: '#FF99CC' },
  { name: '天蓝', value: '#99CCFF' },
  { name: '薄荷绿', value: '#99FFCC' },
  { name: '淡紫', value: '#CC99FF' },
  { name: '珊瑚橙', value: '#FF9966' },
  { name: '柠檬黄', value: '#FFFF66' },
];

// 状态变量
let currentColor = '#FFFF99';
let brightness = 80;
let saturation = 160;
let isFullscreen = false;
let isLightOn = true;
let isCameraOpen = false;
let videoStream = null;
let isPhotoOpen = false;
let uploadedImageData = null;
let capturedPhotos = []; // 存储拍摄的照片

// DOM元素
const lightApp = document.getElementById('lightApp');
const lightOverlay = document.getElementById('lightOverlay');
const header = document.getElementById('header');
const colorSelector = document.getElementById('colorSelector');
const brightnessSlider = document.getElementById('brightnessSlider');
const brightnessValue = document.getElementById('brightnessValue');
const saturationSlider = document.getElementById('saturationSlider');
const saturationValue = document.getElementById('saturationValue');
const fullscreenButton = document.getElementById('fullscreenButton');
const shareButton = document.getElementById('shareButton');
const infoButton = document.getElementById('infoButton');
const headerButton = document.getElementById('headerButton');
const uploadButton = document.getElementById('uploadButton');
const cameraButton = document.getElementById('cameraButton');
const cameraPreview = document.getElementById('cameraPreview');
const videoElement = document.getElementById('videoElement');
const captureBtn = document.getElementById('captureBtn');
const closeCameraBtn = document.getElementById('closeCameraBtn');
const photoPreview = document.getElementById('photoPreview');
const uploadedImage = document.getElementById('uploadedImage');
const closePhotoBtn = document.getElementById('closePhotoBtn');
const downloadPhotoBtn = document.getElementById('downloadPhotoBtn');
const fileInput = document.getElementById('fileInput');
const galleryButton = document.getElementById('galleryButton');
const galleryModal = document.getElementById('galleryModal');
const galleryOverlay = document.getElementById('galleryOverlay');
const galleryClose = document.getElementById('galleryClose');
const galleryGrid = document.getElementById('galleryGrid');

// 颜色处理函数
function darkenColor(color, factor = 0.7) {
  const hex = color.replace('#', '');
  const r = parseInt(hex.substr(0, 2), 16);
  const g = parseInt(hex.substr(2, 2), 16);
  const b = parseInt(hex.substr(4, 2), 16);
  
  const newR = Math.floor(r * factor);
  const newG = Math.floor(g * factor);
  const newB = Math.floor(b * factor);
  
  return `#${newR.toString(16).padStart(2, '0')}${newG.toString(16).padStart(2, '0')}${newB.toString(16).padStart(2, '0')}`;
}

function createGradientFromColor(color) {
  const darkColor = darkenColor(color, 0.6);
  const mediumColor = darkenColor(color, 0.8);
  return `linear-gradient(135deg, ${darkColor} 0%, ${mediumColor} 50%, ${color} 100%)`;
}

// 初始化颜色选择器
function initColorSelector() {
  console.log('初始化颜色选择器...');
  
  // 检查DOM元素是否存在
  if (!colorSelector) {
    console.error('colorSelector 元素未找到');
    return;
  }
  
  console.log('找到colorSelector元素:', colorSelector);
  colorSelector.innerHTML = '';
  
  presetColors.forEach((preset, index) => {
    console.log(`创建颜色按钮 ${index + 1}:`, preset);
    
    const colorButton = document.createElement('button');
    colorButton.className = 'color-button';
    colorButton.style.backgroundColor = preset.value;
    colorButton.title = preset.name;
    
    // 确保按钮可见
    colorButton.style.display = 'block';
    colorButton.style.width = '36px';
    colorButton.style.height = '36px';
    colorButton.style.borderRadius = '50%';
    colorButton.style.border = '2px solid rgba(255, 255, 255, 0.4)';
    colorButton.style.cursor = 'pointer';
    colorButton.style.transition = 'all 0.3s ease';
    colorButton.style.boxShadow = '0 3px 10px rgba(0, 0, 0, 0.3)';
    colorButton.style.flexShrink = '0';
    colorButton.style.position = 'relative';
    
    if (preset.value === currentColor) {
      colorButton.classList.add('active');
      colorButton.style.borderColor = 'white';
      colorButton.style.borderWidth = '4px';
      colorButton.style.transform = 'scale(1.15)';
      colorButton.style.boxShadow = '0 6px 20px rgba(255, 255, 255, 0.3)';
    }
    
    colorButton.addEventListener('click', () => {
      console.log('颜色按钮被点击:', preset);
      setColor(preset.value);
      document.querySelectorAll('.color-button').forEach(btn => {
        btn.classList.remove('active');
        btn.style.borderColor = 'rgba(255, 255, 255, 0.4)';
        btn.style.borderWidth = '2px';
        btn.style.transform = 'scale(1)';
        btn.style.boxShadow = '0 3px 10px rgba(0, 0, 0, 0.3)';
      });
      colorButton.classList.add('active');
      colorButton.style.borderColor = 'white';
      colorButton.style.borderWidth = '4px';
      colorButton.style.transform = 'scale(1.15)';
      colorButton.style.boxShadow = '0 6px 20px rgba(255, 255, 255, 0.3)';
    });
    
    colorSelector.appendChild(colorButton);
    console.log(`颜色按钮 ${index + 1} 已添加到DOM`);
  });
  
  console.log('颜色选择器初始化完成，共创建了', presetColors.length, '个颜色按钮');
}

// 设置颜色
function setColor(color) {
  currentColor = color;
  updateBackground();
  updateHeaderColor();
  updatePhotoFilter();
  updateCameraFilter(); // 添加摄像头滤镜更新
}

// 更新背景
function updateBackground() {
  lightApp.style.backgroundColor = currentColor;
  lightApp.style.filter = `brightness(${brightness}%) saturate(${saturation}%)`;
}

// 更新头部颜色
function updateHeaderColor() {
  const gradient = createGradientFromColor(currentColor);
  header.style.background = gradient;
}

// 更新照片滤镜效果
function updatePhotoFilter() {
  if (uploadedImage && isPhotoOpen) {
    // 将当前背景色转换为滤镜效果
    const colorFilter = getColorFilter(currentColor);
    uploadedImage.style.filter = `brightness(${brightness}%) saturate(${saturation}%) ${colorFilter}`;
  }
}

// 更新摄像头滤镜效果
function updateCameraFilter() {
  if (videoElement && isCameraOpen) {
    const colorFilter = getColorFilter(currentColor);
    videoElement.style.filter = `brightness(${brightness}%) saturate(${saturation}%) ${colorFilter}`;
  }
}

// 根据颜色生成滤镜效果 - 完全去掉滤镜效果
function getColorFilter(color) {
  // 返回空字符串，不应用任何颜色滤镜
  return '';
}

// 切换开关灯
function toggleLight() {
  isLightOn = !isLightOn;
  
  if (isLightOn) {
    headerButton.innerHTML = '💡 关灯';
    lightOverlay.classList.remove('dark');
  } else {
    headerButton.innerHTML = '💡 开灯';
    lightOverlay.classList.add('dark');
  }
}

// 上传照片
function uploadPhoto() {
  fileInput.click();
}

// 处理文件上传
function handleFileUpload(event) {
  const file = event.target.files[0];
  if (!file) return;

  if (!file.type.startsWith('image/')) {
    alert('请选择图片文件');
    return;
  }

  const reader = new FileReader();
  reader.onload = function(e) {
    uploadedImageData = e.target.result;
    uploadedImage.src = uploadedImageData;
    
    if (isCameraOpen) {
      stopCamera();
    }
    
    photoPreview.style.display = 'block';
    isPhotoOpen = true;
    updatePhotoFilter();
    uploadButton.title = '更换照片';
  };
  
  reader.readAsDataURL(file);
}

// 关闭照片预览
function closePhoto() {
  photoPreview.style.display = 'none';
  isPhotoOpen = false;
  uploadedImageData = null;
  uploadButton.title = '上传照片';
}

// 下载调整后的照片
function downloadAdjustedPhoto() {
  if (!uploadedImageData) return;

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  const img = new Image();
  
  img.onload = function() {
    canvas.width = img.width;
    canvas.height = img.height;
    
    // 应用当前的滤镜效果到canvas
    const colorFilter = getColorFilter(currentColor);
    ctx.filter = `brightness(${brightness}%) saturate(${saturation}%) ${colorFilter}`;
    ctx.drawImage(img, 0, 0);
    
    const link = document.createElement('a');
    link.download = `adjusted-photo-${new Date().getTime()}.png`;
    link.href = canvas.toDataURL();
    link.click();
  };
  
  img.src = uploadedImageData;
}

// 检查浏览器兼容性和环境
function checkCameraSupport() {
  const info = {
    protocol: location.protocol,
    hostname: location.hostname,
    userAgent: navigator.userAgent,
    mediaDevices: !!navigator.mediaDevices,
    getUserMedia: !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia),
    isSecure: location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1'
  };
  
  console.log('摄像头支持检查:', info);
  return info;
}

// 开启摄像头 - 增强版本
async function startCamera() {
  try {
    // 检查浏览器支持
    const support = checkCameraSupport();
    
    // 显示详细的环境信息
    if (!support.isSecure) {
      const message = `摄像头需要安全环境(HTTPS)才能工作\n\n当前环境信息：\n协议: ${support.protocol}\n域名: ${support.hostname}\n\n解决方案：\n1. 使用 https:// 访问网站\n2. 或在本地环境测试\n3. 或使用支持HTTPS的浏览器设置`;
      alert(message);
      console.warn('非安全环境，摄像头可能无法工作');
    }

    if (!support.mediaDevices) {
      throw new Error('浏览器不支持 MediaDevices API');
    }

    if (!support.getUserMedia) {
      throw new Error('浏览器不支持 getUserMedia API');
    }

    // 显示加载状态
    cameraButton.innerHTML = '⏳';
    cameraButton.title = '正在启动摄像头...';

    console.log('尝试获取摄像头权限...');

    // 尝试多种配置
    const constraints = [
      // 标准配置
      { 
        video: { 
          facingMode: 'user',
          width: { ideal: 1280 },
          height: { ideal: 720 }
        } 
      },
      // 简化配置
      { 
        video: { 
          facingMode: 'user',
          width: { ideal: 640 },
          height: { ideal: 480 }
        } 
      },
      // 最基本配置
      { video: true }
    ];

    let stream = null;
    let lastError = null;

    for (let i = 0; i < constraints.length; i++) {
      try {
        console.log(`尝试配置 ${i + 1}:`, constraints[i]);
        stream = await navigator.mediaDevices.getUserMedia(constraints[i]);
        console.log('摄像头启动成功，配置:', constraints[i]);
        break;
      } catch (error) {
        console.warn(`配置 ${i + 1} 失败:`, error);
        lastError = error;
        if (i === constraints.length - 1) {
          throw error;
        }
      }
    }

    if (!stream) {
      throw lastError || new Error('无法获取摄像头流');
    }

    videoStream = stream;
    videoElement.srcObject = videoStream;
    
    if (isPhotoOpen) {
      closePhoto();
    }
    
    videoElement.onloadedmetadata = () => {
      console.log('视频元数据加载完成');
      cameraPreview.style.display = 'block';
      isCameraOpen = true;
      cameraButton.innerHTML = `
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"></path>
          <circle cx="12" cy="13" r="4"></circle>
        </svg>
      `;
      cameraButton.title = '关闭拍摄';
      updateCameraFilter();
    };

    videoElement.onerror = (error) => {
      console.error('视频元素错误:', error);
      alert('视频播放出错，请刷新页面重试');
    };
    
  } catch (error) {
    console.error('摄像头启动失败:', error);
    
    let errorMessage = '摄像头启动失败';
    let solutions = [];
    
    if (error.name === 'NotAllowedError') {
      errorMessage = '摄像头权限被拒绝';
      solutions = [
        '1. 点击地址栏左侧的摄像头图标',
        '2. 选择"始终允许"',
        '3. 刷新页面重试',
        '4. 或在浏览器设置中允许此网站使用摄像头'
      ];
    } else if (error.name === 'NotFoundError') {
      errorMessage = '未找到摄像头设备';
      solutions = [
        '1. 确保设备有摄像头',
        '2. 检查摄像头是否被其他应用占用',
        '3. 重启浏览器后重试'
      ];
    } else if (error.name === 'NotReadableError') {
      errorMessage = '摄像头被其他应用占用';
      solutions = [
        '1. 关闭其他使用摄像头的应用',
        '2. 重启浏览器',
        '3. 重启设备'
      ];
    } else if (error.name === 'NotSupportedError' || error.name === 'TypeError') {
      errorMessage = '浏览器不支持摄像头功能';
      solutions = [
        '1. 使用 Chrome、Firefox 或 Edge 浏览器',
        '2. 确保浏览器版本是最新的',
        '3. 使用 HTTPS 协议访问网站'
      ];
    }
    
    const fullMessage = `${errorMessage}\n\n解决方案：\n${solutions.join('\n')}\n\n技术信息：\n错误类型: ${error.name}\n错误信息: ${error.message}`;
    
    // 恢复按钮状态
    cameraButton.innerHTML = `
      <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"></path>
        <circle cx="12" cy="13" r="4"></circle>
      </svg>
    `;
    cameraButton.title = '开启拍摄';
    
    alert(fullMessage);
  }
}

// 关闭摄像头
function stopCamera() {
  if (videoStream) {
    videoStream.getTracks().forEach(track => track.stop());
    videoStream = null;
  }
  cameraPreview.style.display = 'none';
  isCameraOpen = false;
  cameraButton.title = '开启拍摄';
}

// 切换摄像头
function toggleCamera() {
  if (isCameraOpen) {
    stopCamera();
  } else {
    startCamera();
  }
}

// 拍照功能 - 保存到云端和本地存储
async function capturePhoto() {
  if (!videoStream) return;

  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d');
  
  canvas.width = videoElement.videoWidth;
  canvas.height = videoElement.videoHeight;
  
  // 应用当前的滤镜效果
  const colorFilter = getColorFilter(currentColor);
  context.filter = `brightness(${brightness}%) saturate(${saturation}%) ${colorFilter}`;
  
  // 镜像翻转并绘制
  context.scale(-1, 1);
  context.drawImage(videoElement, -canvas.width, 0, canvas.width, canvas.height);
  
  const photoData = canvas.toDataURL();
  const timestamp = new Date().getTime();
  
  // 保存到本地存储
  const photoInfo = {
    id: timestamp,
    data: photoData,
    timestamp: timestamp,
    settings: {
      color: currentColor,
      brightness: brightness,
      saturation: saturation
    }
  };
  
  capturedPhotos.unshift(photoInfo); // 添加到数组开头
  savePhotosToStorage();
  
  // 上传到云端存储
  try {
    await uploadPhotoToCloud(photoData, timestamp, photoInfo.settings);
    console.log('照片已上传到云端');
  } catch (error) {
    console.error('照片上传失败:', error);
  }
  
  // 下载照片
  const link = document.createElement('a');
  link.download = `selfie-${timestamp}.png`;
  link.href = photoData;
  link.click();
  
  // 拍照闪光效果
  cameraPreview.style.filter = 'brightness(1.5)';
  setTimeout(() => {
    cameraPreview.style.filter = 'none';
    updateCameraFilter(); // 恢复滤镜效果
  }, 200);
}

// 保存照片到本地存储
function savePhotosToStorage() {
  try {
    // 只保留最近50张照片，避免存储空间过大
    const photosToSave = capturedPhotos.slice(0, 50);
    localStorage.setItem('catLightPhotos', JSON.stringify(photosToSave));
  } catch (error) {
    console.error('保存照片失败:', error);
  }
}

// 从本地存储加载照片
function loadPhotosFromStorage() {
  try {
    const savedPhotos = localStorage.getItem('catLightPhotos');
    if (savedPhotos) {
      capturedPhotos = JSON.parse(savedPhotos);
    }
  } catch (error) {
    console.error('加载照片失败:', error);
    capturedPhotos = [];
  }
}

// 显示相册
function showGallery() {
  galleryModal.style.display = 'flex';
  renderGallery();
}

// 隐藏相册
function hideGallery() {
  galleryModal.style.display = 'none';
}

// 渲染相册内容
function renderGallery() {
  if (capturedPhotos.length === 0) {
    galleryGrid.innerHTML = `
      <div class="gallery-empty">
        <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round" stroke-linejoin="round">
          <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
          <circle cx="8.5" cy="8.5" r="1.5"></circle>
          <polyline points="21,15 16,10 5,21"></polyline>
        </svg>
        <p>还没有拍摄照片</p>
        <p>点击摄像头按钮开始拍照吧！</p>
      </div>
    `;
    return;
  }

  galleryGrid.innerHTML = capturedPhotos.map(photo => {
    const date = new Date(photo.timestamp);
    const dateStr = date.toLocaleDateString('zh-CN', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
    
    return `
      <div class="gallery-item" onclick="downloadGalleryPhoto('${photo.data}', ${photo.timestamp})">
        <img src="${photo.data}" alt="拍摄照片">
        <div class="gallery-item-info">
          <div>${dateStr}</div>
        </div>
      </div>
    `;
  }).join('');
}

// 下载相册中的照片
function downloadGalleryPhoto(photoData, timestamp) {
  const link = document.createElement('a');
  link.download = `selfie-${timestamp}.png`;
  link.href = photoData;
  link.click();
}

// 切换全屏模式
function toggleFullscreen() {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen().catch(err => {
      console.error(`Error attempting to enable full-screen mode: ${err.message}`);
    });
  } else {
    if (document.exitFullscreen) {
      document.exitFullscreen();
    }
  }
}

// 分享设置
function shareSettings() {
  const url = new URL(window.location.href);
  url.searchParams.set('color', encodeURIComponent(currentColor));
  url.searchParams.set('brightness', brightness);
  url.searchParams.set('saturation', saturation);
  url.searchParams.set('lightOn', isLightOn);
  
  if (navigator.share) {
    navigator.share({
      title: '小猫补光灯',
      text: '我的补光灯设置',
      url: url.toString()
    }).catch(console.error);
  } else {
    navigator.clipboard.writeText(url.toString()).then(() => {
      alert('链接已复制到剪贴板');
    }).catch(console.error);
  }
}

// 显示关于信息
function showInfo() {
  alert('小猫补光灯\n\n一个简单的面部补光工具，帮助您在暗光环境下获得更好的拍摄效果。\n\n使用方法：\n1. 点击颜色块切换背景颜色\n2. 调整亮度和饱和度滑块\n3. 点击右上角开关灯按钮控制明暗\n4. 点击上传按钮上传照片进行光线调整\n5. 点击摄像头按钮开启自拍功能\n6. 点击全屏按钮进入全屏模式\n\n提示：建议在全屏模式下使用以获得最佳补光效果！');
}

// 事件监听
function initEventListeners() {
  brightnessSlider.addEventListener('input', (e) => {
    brightness = e.target.value;
    brightnessValue.textContent = `${brightness}%`;
    updateBackground();
    updatePhotoFilter();
    updateCameraFilter(); // 添加摄像头滤镜更新
  });
  
  saturationSlider.addEventListener('input', (e) => {
    saturation = e.target.value;
    saturationValue.textContent = `${saturation}%`;
    updateBackground();
    updatePhotoFilter();
    updateCameraFilter(); // 添加摄像头滤镜更新
  });
  
  fullscreenButton.addEventListener('click', toggleFullscreen);
  shareButton.addEventListener('click', shareSettings);
  infoButton.addEventListener('click', showInfo);
  headerButton.addEventListener('click', toggleLight);
  uploadButton.addEventListener('click', uploadPhoto);
  cameraButton.addEventListener('click', toggleCamera);
  captureBtn.addEventListener('click', capturePhoto);
  closeCameraBtn.addEventListener('click', stopCamera);
  closePhotoBtn.addEventListener('click', closePhoto);
  downloadPhotoBtn.addEventListener('click', downloadAdjustedPhoto);
  fileInput.addEventListener('change', handleFileUpload);
  galleryButton.addEventListener('click', showGallery);
  galleryClose.addEventListener('click', hideGallery);
  galleryOverlay.addEventListener('click', hideGallery);

  // 监听全屏状态变化
  document.addEventListener('fullscreenchange', () => {
    isFullscreen = !!document.fullscreenElement;
    
    if (isFullscreen) {
      fullscreenButton.innerHTML = `
        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M8 3v3a2 2 0 0 1-2 2H3m18 0h-3a2 2 0 0 1-2-2V3m0 18v-3a2 2 0 0 1 2-2h3M3 16h3a2 2 0 0 1 2 2v3"></path>
        </svg>
      `;
    } else {
      fullscreenButton.innerHTML = `
        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"></path>
        </svg>
      `;
    }
  });

  // 页面卸载时关闭摄像头
  window.addEventListener('beforeunload', () => {
    if (videoStream) {
      stopCamera();
    }
  });
}

// 从URL参数加载设置
function loadSettingsFromUrl() {
  const urlParams = new URLSearchParams(window.location.search);
  
  if (urlParams.has('color')) {
    const colorFromUrl = decodeURIComponent(urlParams.get('color'));
    setColor(colorFromUrl);
    
    document.querySelectorAll('.color-button').forEach(btn => {
      btn.classList.remove('active');
      if (btn.style.backgroundColor === colorFromUrl) {
        btn.classList.add('active');
      }
    });
  }
  
  if (urlParams.has('brightness')) {
    brightness = parseInt(urlParams.get('brightness'));
    brightnessSlider.value = brightness;
    brightnessValue.textContent = `${brightness}%`;
  }
  
  if (urlParams.has('saturation')) {
    saturation = parseInt(urlParams.get('saturation'));
    saturationSlider.value = saturation;
    saturationValue.textContent = `${saturation}%`;
  }

  if (urlParams.has('lightOn')) {
    const lightOnFromUrl = urlParams.get('lightOn') === 'true';
    if (lightOnFromUrl !== isLightOn) {
      toggleLight();
    }
  }
  
  updateBackground();
  updateHeaderColor();
}

// 初始化应用
async function initApp() {
  loadPhotosFromStorage(); // 加载本地存储的照片
  initColorSelector();
  initEventListeners();
  updateBackground();
  updateHeaderColor();
  loadSettingsFromUrl();
  
  // 初始化云开发
  await initCloudbase();
}

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', initApp);
