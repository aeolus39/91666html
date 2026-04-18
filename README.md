# Netlify 共享投票站点

这是一个可直接部署到 Netlify 的投票项目：

- 前端：静态 HTML
- 后端：Netlify Functions
- 存储：Netlify Blobs

## 目录结构

- `public/index.html` 页面
- `public/images/` 三张图片
- `netlify/functions/vote.js` 投票接口
- `netlify.toml` Netlify 配置
- `package.json` 依赖声明

## 推荐部署方式

推荐使用 GitHub 仓库导入到 Netlify。

### 1. 本地解压
把这个项目 zip 解压到一个文件夹。

### 2. 上传到 GitHub
新建一个仓库，把这些文件全部上传。

### 3. 导入 Netlify
在 Netlify 里选择：

- Add new project
- Import an existing project
- 选择你的 GitHub 仓库

### 4. 构建设置
如果 Netlify 没自动识别，可确认：

- Publish directory: `public`
- Functions directory: `netlify/functions`
- Build command: 留空即可

因为仓库根目录里已经有 `netlify.toml`，通常会自动读取。

### 5. 部署
点击 Deploy site。

部署完成后，访问站点首页即可。

## 本地调试（可选）

如果你本地装了 Netlify CLI：

```bash
npm install
npx netlify dev
```

然后打开本地地址测试。

## 说明

- 票数是全站共享的，不是单个浏览器本地保存。
- 票数保存在 Netlify Blobs 中。
- 重新部署后票数仍会保留。
