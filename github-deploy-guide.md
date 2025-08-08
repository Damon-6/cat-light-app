# GitHub Pages 部署指南

## 🚀 快速部署步骤

### 第一步：创建GitHub仓库
1. 访问 https://github.com
2. 点击右上角 "+" → "New repository"
3. 仓库名称：`cat-light-app`
4. 设置为 **Public**（重要！）
5. 点击 "Create repository"

### 第二步：上传代码
在项目目录执行以下命令：

```bash
# 初始化Git仓库
git init

# 添加所有文件
git add .

# 提交代码
git commit -m "小猫补光灯项目 - 初始版本"

# 添加远程仓库（替换为您的用户名）
git remote add origin https://github.com/您的用户名/cat-light-app.git

# 推送到GitHub
git branch -M main
git push -u origin main
```

### 第三步：配置GitHub Actions
1. 确保项目中包含 `.github/workflows/deploy.yml` 文件
2. 如果没有，创建该文件并添加以下内容：

```yaml
name: 部署到GitHub Pages

on:
  push:
    branches: [ main ]
  workflow_dispatch:

jobs:
  build-and-deploy:
    runs-on: ubuntu-latest
    steps:
      - name: 检出代码
        uses: actions/checkout@v3

      - name: 部署到GitHub Pages
        uses: JamesIves/github-pages-deploy-action@v4
        with:
          folder: .
          branch: gh-pages
```

### 第四步：启用GitHub Pages
1. 在GitHub仓库页面，点击 "Settings"
2. 滚动到 "Pages" 部分
3. Source 选择：**Deploy from a branch**
4. Branch 选择：**gh-pages** / **/(root)**
5. 点击 "Save" 保存设置

### 第五步：等待部署
- 推送代码后，GitHub Actions会自动运行
- 在 "Actions" 标签页可以查看部署进度
- 部署成功后，访问：`https://您的用户名.github.io/cat-light-app`

## 🎯 预期结果
- ✅ HTTPS安全连接
- ✅ 摄像头功能正常
- ✅ 完全免费托管
- ✅ 自动部署更新

## 📱 访问链接格式
`https://您的GitHub用户名.github.io/cat-light-app`

例如：`https://john123.github.io/cat-light-app`

## ❓ 常见问题解答

### 1. 为什么必须是公开仓库？
GitHub Pages 在免费账户中只能用于公开仓库。如需私有仓库部署，需升级到付费计划。

### 2. 部署后网站显示404错误？
- 检查仓库名称是否正确
- 确认 GitHub Actions 工作流是否成功完成
- 验证 GitHub Pages 设置中的分支配置是否正确
- 部署可能需要几分钟时间生效，请耐心等待

### 3. 摄像头无法使用？
GitHub Pages 使用 HTTPS 协议，确保您的代码中请求摄像头权限时使用了安全上下文：
```javascript
navigator.mediaDevices.getUserMedia({video: true})
```

### 4. 如何更新已部署的网站？
只需修改代码，然后执行：
```bash
git add .
git commit -m "更新说明"
git push
```
GitHub Actions 会自动重新部署您的更新。

## 🔧 故障排除

### 推送代码失败
如果遇到 "Permission denied" 错误：
1. 确认您已登录 GitHub
2. 验证远程仓库 URL 是否正确
3. 尝试使用 HTTPS 或 SSH 方式连接

```bash
# 检查当前远程仓库
git remote -v

# 如需更改远程仓库地址
git remote set-url origin https://github.com/您的用户名/cat-light-app.git
```

如果遇到 "failed to push some refs" 错误：
1. 这通常是因为远程仓库包含本地仓库没有的提交

解决方法：
```bash
# 方法1：先拉取远程更改，然后再推送
git pull --rebase origin main
git push origin main

# 方法2：如果是新仓库且确定要覆盖远程内容
git push -f origin main  # 谨慎使用强制推送！
```

如果是因为 README.md 或 LICENSE 文件导致的冲突：
```bash
# 拉取远程仓库内容并合并
git pull origin main
# 解决冲突后再次提交
git add .
git commit -m "合并远程仓库变更"
git push origin main
```

### GitHub Actions 部署失败
1. 检查 `.github/workflows/deploy.yml` 文件格式是否正确
2. 在 Actions 标签页查看详细错误信息
3. 确保仓库设置中已启用 Actions 权限

### 网站加载但功能异常
1. 打开浏览器开发者工具 (F12) 查看控制台错误
2. 检查网络请求是否有跨域 (CORS) 问题
3. 确认所有资源路径使用相对路径而非绝对路径

## 📚 其他资源
- [GitHub Pages 官方文档](https://docs.github.com/cn/pages)
- [GitHub Actions 工作流语法](https://docs.github.com/cn/actions/reference/workflow-syntax-for-github-actions)
- [常见 Git 命令速查表](https://github.github.com/training-kit/downloads/github-git-cheat-sheet/)
