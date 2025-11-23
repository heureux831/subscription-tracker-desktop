# 订阅服务记录器 📊

<div align="center">

![订阅服务记录器 Logo](https://img.shields.io/badge/订阅-记录器-blue?style=for-the-badge)
![Tauri](https://img.shields.io/badge/Tauri-2.0+-orange?style=for-the-badge&logo=tauri)
![React](https://img.shields.io/badge/React-18+-blue?style=for-the-badge&logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5+-blue?style=for-the-badge&logo=typescript)
![License](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)

**一个现代化的跨平台订阅服务管理工具，帮助您轻松管理所有订阅开支**

[![GitHub release](https://img.shields.io/github/v/release/yourusername/subscription-tracker-desktop?style=flat-square)](https://github.com/yourusername/subscription-tracker-desktop/releases)
[![GitHub stars](https://img.shields.io/github/stars/yourusername/subscription-tracker-desktop?style=flat-square)](https://github.com/yourusername/subscription-tracker-desktop)
[![GitHub forks](https://img.shields.io/github/forks/yourusername/subscription-tracker-desktop?style=flat-square)](https://github.com/yourusername/subscription-tracker-desktop)

[下载最新版本](#下载) • [使用指南](#使用指南) • [功能特性](#功能特性) • [常见问题](#常见问题)

</div>

## ✨ 功能特性

### 🎯 核心功能
- **订阅管理**：添加、编辑、删除订阅服务
- **智能统计**：实时计算月度/年度总支出
- **分类管理**：自定义订阅分类，按类别统计分析
- **可视化图表**：直观的费用分布饼图和进度条
- **搜索过滤**：快速查找特定订阅
- **本地存储**：数据安全存储在本地，无需联网

### 🎨 用户体验
- **现代化界面**：采用流行的毛玻璃效果和渐变设计
- **响应式布局**：适配不同屏幕尺寸
- **紧凑视图**：一次性查看更多订阅信息
- **流畅动画**：精心设计的交互动效
- **快捷操作**：支持键盘快捷键

### 🛡️ 安全与隐私
- **本地优先**：所有数据存储在本地，不上传云端
- **开源透明**：代码完全开源，可自行审查
- **跨平台支持**：Windows、macOS、Linux全平台支持

## 🚀 快速开始

### 系统要求

- **Windows**: Windows 10 或更高版本
- **macOS**: macOS 10.15 或更高版本
- **Linux**: 支持主流发行版（Ubuntu、Fedora、Arch等）

### 下载安装

#### 📦 从 GitHub Releases 下载（推荐）

1. 访问 [Releases 页面](https://github.com/yourusername/subscription-tracker-desktop/releases)
2. 根据您的操作系统下载对应版本：
   - **Windows**: `subscription-tracker-x.x.x-x64-setup.exe`
   - **macOS**: `subscription-tracker-x.x.x-x64.dmg`
   - **Linux**: `subscription-tracker-x.x.x-x64.deb` (Ubuntu/Debian) 或 `.rpm` (Fedora)

#### 🐧 Linux 包管理器安装

```bash
# Ubuntu/Debian
wget https://github.com/yourusername/subscription-tracker-desktop/releases/latest/download/subscription-tracker-x.x.x-x64.deb
sudo dpkg -i subscription-tracker-x.x.x-x64.deb

# Fedora
wget https://github.com/yourusername/subscription-tracker-desktop/releases/latest/download/subscription-tracker-x.x.x-x64.rpm
sudo rpm -i subscription-tracker-x.x.x-x64.rpm
```

### 首次使用

1. **启动应用**：安装完成后启动"订阅服务记录器"
2. **添加订阅**：点击右上角"添加订阅"按钮
3. **填写信息**：输入订阅名称、价格、分类等信息
4. **保存记录**：点击"保存"完成添加
5. **查看统计**：在右侧查看费用分布和分类统计

## 📖 使用指南

### 基本操作

#### 添加订阅服务

1. 点击主界面右上角的 **"添加订阅"** 按钮
2. 填写订阅信息：
   - **服务名称***：订阅服务的名称
   - **价格***：订阅费用
   - **计费周期***：月付、年付或周付
   - **分类***：自定义分类标签
   - **开始日期***：订阅开始日期
   - **结束日期**：可选，订阅的结束日期
   - **描述**：可选，添加备注信息
3. 点击 **"保存"** 完成添加

#### 编辑订阅

- 在订阅列表中点击任意订阅条目即可编辑
- 修改完成后点击"保存"

#### 删除订阅

1. 鼠标悬停在要删除的订阅条目上
2. 点击右侧出现的 **删除按钮** 🗑️
3. 确认删除操作

#### 搜索订阅

- 在搜索框中输入关键词可快速查找订阅
- 支持按名称、分类、描述搜索
- 点击"清除筛选"按钮恢复完整列表

### 高级功能

#### 分类过滤

- 在右侧分类统计中点击任意分类
- 主列表将自动过滤显示该分类下的订阅
- 再次点击"清除筛选"恢复所有订阅

#### 统计分析

**顶部统计卡片**：
- 实时显示当前月度和年度总支出
- 显示订阅总数

**费用分布图表**：
- 饼图显示各分类的费用占比
- 鼠标悬停查看详细金额

**分类统计列表**：
- 显示每个分类的订阅数量和月费用
- 进度条直观显示费用相对比例
- 点击分类可快速过滤

### 数据管理

#### 数据存储位置

- **Windows**: `%APPDATA%/subscription-tracker/subscriptions.json`
- **macOS**: `~/Library/Application Support/subscription-tracker/subscriptions.json`
- **Linux**: `~/.local/share/subscription-tracker/subscriptions.json`

#### 备份数据

1. 找到上述数据存储位置的 `subscriptions.json` 文件
2. 复制该文件到安全位置作为备份
3. 恢复时将备份文件复制回原位置即可


## 🛠️ 开发信息

### 技术栈
- **前端**: React 18 + TypeScript + Tailwind CSS
- **后端**: Rust + Tauri 2.0
- **构建**: Vite
- **UI**: shadcn/ui
- **图表**: Chart.js

### 开发环境
```bash
# 克隆仓库
git clone https://github.com/heureux831/subscription-tracker-desktop.git
cd subscription-tracker-desktop

# 安装依赖
npm install

# 开发模式
npm run tauri:dev

# 构建应用
npm run tauri build
```

### 贡献指南
1. Fork 本仓库
2. 创建功能分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 创建 Pull Request

## 📄 许可证

本项目采用 MIT 许可证 - 查看 [LICENSE](LICENSE) 文件了解详情。

## 🙏 致谢

- [Tauri](https://tauri.app/) - 跨平台应用开发框架
- [React](https://reactjs.org/) - 用户界面库
- [Tailwind CSS](https://tailwindcss.com/) - CSS 框架
- [shadcn/ui](https://ui.shadcn.com/) - UI 组件库
- [Chart.js](https://www.chartjs.org/) - 图表库

