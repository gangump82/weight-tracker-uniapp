# 减肥记录 - uni-app 版

一款跨平台的健康体重管理应用，一套代码多端运行。

## 功能特性

- 📊 **体重记录** - 记录每日体重，追踪变化趋势
- 📈 **数据统计** - 可视化图表展示体重变化
- ⏰ **打卡系统** - 每日打卡，连续打卡激励
- 🍽️ **营养师** - 个性化食谱推荐
- 🏆 **成就系统** - 解锁成就，记录里程碑
- 👤 **个人中心** - 设置目标，管理数据

## 技术栈

- **框架**: uni-app (Vue 3)
- **构建**: Vite
- **支持平台**: 微信小程序 / H5 / Android / iOS

## 开发

```bash
# 安装依赖
npm install

# 开发模式 - 微信小程序
npm run dev:mp-weixin

# 开发模式 - H5
npm run dev:h5

# 构建 - 微信小程序
npm run build:mp-weixin

# 构建 - H5
npm run build:h5

# 构建 - App
npm run build:app
```

## 目录结构

```
weight-tracker-uniapp/
├── pages/              # 页面
│   ├── index/          # 首页（体重记录）
│   ├── chart/          # 图表统计
│   ├── nutrition/      # 营养师
│   └── profile/        # 个人中心
├── components/         # 公共组件
├── utils/              # 工具函数
├── static/             # 静态资源
├── App.vue             # 应用入口
├── main.js             # 主入口
├── manifest.json       # 应用配置
├── pages.json          # 页面配置
└── uni.scss            # 全局样式变量
```

## 发布

### 微信小程序

1. 下载 [微信开发者工具](https://developers.weixin.qq.com/miniprogram/dev/devtools/download.html)
2. 注册微信小程序账号 (mp.weixin.qq.com)
3. 修改 `manifest.json` 中的 `mp-weixin.appid`
4. 运行 `npm run build:mp-weixin`
5. 用开发者工具打开 `dist/build/mp-weixin` 目录
6. 点击「上传」→ 提交审核

### H5

```bash
npm run build:h5
```

生成的文件在 `dist/build/h5` 目录，部署到任意静态服务器即可。

### App

需要 HBuilderX 或配置原生打包环境。

## License

MIT
