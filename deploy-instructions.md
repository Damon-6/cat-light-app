# Vercel CLI 部署说明

## 安装Vercel CLI
```bash
npm install -g vercel
```

## 登录Vercel
```bash
vercel login
```

## 部署项目
```bash
vercel --prod
```

## 预期结果
- 获得HTTPS链接：https://your-project.vercel.app
- 摄像头功能正常工作
- 全球CDN加速访问

## 文件结构
```
项目根目录/
├── index.html          # 主页面
├── script.js           # 主要逻辑
├── src/                # 工具文件
├── cloudfunctions/     # 云函数
├── vercel.json         # 部署配置
└── package.json        # 项目信息