# 快速启动指南

## 📋 系统要求

- macOS 10.15 或更高版本
- Rust 1.70+
- Node.js 18+

## 🚀 安装步骤

### 1. 安装 Rust（如果未安装）

```bash
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
source ~/.cargo/env
```

### 2. 确认安装

```bash
rustc --version
cargo --version
```

### 3. 安装前端依赖

```bash
npm install
```

### 4. 运行应用

#### 开发模式
```bash
npm run tauri dev
```
这将启动开发服务器和应用窗口。

#### 生产构建
```bash
npm run tauri build
```
构建完成后，安装包位于 `src-tauri/target/release/bundle/` 目录。

## 📁 项目结构

```
subscription-tracker-desktop/
├── src/
│   └── main.js              # 前端 JavaScript 逻辑
├── src-tauri/
│   ├── src/
│   │   ├── main.rs          # Rust 入口文件
│   │   ├── models.rs        # 数据模型定义
│   │   └── subscription_manager.rs  # 订阅管理后端逻辑
│   ├── Cargo.toml           # Rust 依赖配置
│   ├── tauri.conf.json      # Tauri 应用配置
│   └── build.rs             # 构建脚本
├── index.html               # 主页面
├── package.json             # 前端依赖
├── vite.config.js           # Vite 配置
└── QUICK_START.md           # 本文件
```

## 🎨 功能特性

### ✅ 已实现

- ➕ 添加订阅
- ✏️ 编辑订阅
- 🗑️ 删除订阅
- 🔍 搜索订阅
- 📊 费用统计（月度/年度）
- 🥧 分类饼图
- 🏷️ 分类管理
- 💾 数据持久化（JSON 文件）
- 🎨 现代化 UI 设计
- 📱 响应式布局

### 🔧 技术栈

- **后端**: Rust + Tauri 2.x
- **前端**: HTML5 + CSS3 + 原生 JavaScript
- **图表**: Chart.js
- **构建**: Vite + tauri-vite-plugin
- **数据存储**: 本地 JSON 文件

## 📝 使用说明

### 添加订阅

1. 点击"+ 添加订阅"按钮
2. 填写表单：
   - 服务名称（如：Netflix）
   - 价格（数字）
   - 计费周期（月付/年付/周付）
   - 分类（如：视频）
   - 开始日期
   - 结束日期（可选）
   - 描述（可选）
3. 点击"保存"

### 编辑订阅

- 点击列表中的任意订阅项
- 在弹出窗口中修改信息
- 点击"保存"

### 搜索订阅

- 在搜索框中输入关键词
- 支持搜索名称、分类和描述

### 查看统计

- **顶部统计卡片**：显示月总费用、年总费用和订阅数量
- **右侧饼图**：按分类显示费用分布
- **分类列表**：显示每个分类的详细信息

## 💡 数据位置

订阅数据存储在：
- **macOS**: `~/Library/Application Support/subscription-tracker/subscriptions.json`

## ⚠️ 注意事项

- 确保 Rust 和 Node.js 版本满足要求
- 首次运行需要下载和编译依赖，可能需要几分钟
- 数据文件会自动创建，无需手动创建
- 删除操作不可撤销，请谨慎操作

## 🆘 常见问题

### Q: 编译失败怎么办？
A: 确保系统已安装最新版本的 Rust 和 Node.js，然后删除 `node_modules` 文件夹并重新运行 `npm install`

### Q: 无法打开应用？
A: 检查系统是否允许运行未签名应用，可在系统偏好设置 > 安全性与隐私 中调整

### Q: 数据丢失了？
A: 检查数据文件位置，确认文件是否存在。如果文件损坏，可以尝试从备份恢复

## 🎯 下一步计划

- [ ] 数据导入/导出功能
- [ ] 自定义主题
- [ ] 更多图表类型
- [ ] 订阅到期提醒
- [ ] 多货币支持
- [ ] 数据同步（云端）

## 📞 支持

如有问题，请提交 Issue 或联系开发者。
