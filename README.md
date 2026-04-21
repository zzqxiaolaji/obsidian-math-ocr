# Obsidian Math OCR Plugin

一个用于 Obsidian 的插件，可以通过 OCR 识别截图中的数学公式并转换为 MathJax 格式。

An Obsidian plugin that uses OCR to recognize mathematical formulas from screenshots and converts them to MathJax format.

## 功能特性 (Features)

- 📸 从剪贴板读取截图
- 🔍 使用 OCR 识别数学公式
- ✨ 自动转换为 MathJax 格式
- 🎯 直接插入到编辑器光标位置
- 🔧 支持多种 OCR API（Mathpix、自定义 API）

## 安装 (Installation)

### 方法 1: 手动安装

1. 下载最新的 release 文件
2. 解压到你的 Obsidian vault 的 `.obsidian/plugins/obsidian-math-ocr/` 目录
3. 在 Obsidian 设置中启用插件

### 方法 2: 从源码构建

```bash
# 克隆仓库
git clone https://github.com/yourusername/obsidian-math-ocr.git
cd obsidian-math-ocr

# 安装依赖
npm install

# 构建插件
npm run build

# 或者开发模式（自动重新构建）
npm run dev
```

然后将生成的 `main.js`、`manifest.json` 和 `styles.css` 复制到你的 vault 的 `.obsidian/plugins/obsidian-math-ocr/` 目录。

## 使用方法 (Usage)

### 配置 API

1. 打开 Obsidian 设置
2. 找到 "Math OCR" 插件设置
3. 选择 API 提供商：
   - **Mathpix**: 需要在 [mathpix.com/ocr](https://mathpix.com/ocr) 注册并获取 API 凭证
   - **自定义 API**: 使用你自己的 OCR API 服务

### 识别公式

1. **截取公式截图**
   - macOS: `Cmd+Shift+Ctrl+4` (截图到剪贴板)
   - Windows: `Win+Shift+S` (截图工具)
   - Linux: 使用系统截图工具并复制到剪贴板

2. **处理截图**
   - 在 Obsidian 中打开命令面板 (`Ctrl/Cmd+P`)
   - 搜索并运行 "Process formula from clipboard"
   - 或者点击左侧边栏的相机图标

3. **插入公式**
   - 插件会自动识别公式并转换为 MathJax 格式
   - 公式会插入到当前光标位置

### 示例

截图前的公式：
```
E = mc²
```

插入后的 MathJax：
```
$$E = mc^2$$
```

在 Obsidian 中会渲染为：

$$E = mc^2$$

## API 配置 (API Configuration)

### Mathpix API

Mathpix 提供高质量的数学公式识别服务：

1. 访问 [mathpix.com/ocr](https://mathpix.com/ocr)
2. 注册账号并创建应用
3. 获取 `App ID` 和 `App Key`
4. 在插件设置中填入凭证

**注意**: Mathpix 提供免费额度，超出后需要付费。

### 自定义 API

如果你有自己的 OCR API 服务，可以配置自定义 API：

1. 在插件设置中选择 "Custom API"
2. 填入 API URL 和 API Key
3. 确保你的 API 接受以下格式的请求：

```json
POST /your-endpoint
Headers:
  Authorization: Bearer YOUR_API_KEY
  Content-Type: application/json

Body:
{
  "image": "base64_encoded_image_data"
}
```

响应格式应为：
```json
{
  "latex": "E = mc^2",
  // 或者
  "formula": "E = mc^2",
  // 或者
  "result": "E = mc^2"
}
```

## 开发 (Development)

### 项目结构

```
obsidian-math-ocr/
├── main.ts              # 主插件代码
├── manifest.json        # 插件元数据
├── package.json         # 依赖配置
├── tsconfig.json        # TypeScript 配置
├── esbuild.config.mjs   # 构建配置
└── README.md           # 文档
```

### 构建命令

```bash
# 开发模式（监听文件变化）
npm run dev

# 生产构建
npm run build

# 版本更新
npm version patch/minor/major
```

### 贡献

欢迎提交 Issue 和 Pull Request！

## 常见问题 (FAQ)

**Q: 为什么识别不准确？**

A: 公式识别的准确性取决于：
- 截图质量（建议高分辨率、清晰的图片）
- 公式的复杂度
- OCR API 的能力

**Q: 支持哪些数学符号？**

A: 支持标准的 LaTeX 数学符号，包括：
- 基本运算符：+, -, ×, ÷
- 上下标：x², x₁
- 分数：½, ¾
- 希腊字母：α, β, γ
- 积分、求和等高级符号

**Q: 可以离线使用吗？**

A: 目前需要联网使用 OCR API。如果需要离线功能，可以部署本地 OCR 服务并配置为自定义 API。

## 许可证 (License)

MIT License

## 致谢 (Acknowledgments)

- [Obsidian](https://obsidian.md/) - 强大的知识管理工具
- [Mathpix](https://mathpix.com/) - 优秀的数学公式 OCR 服务
- Obsidian 社区的所有贡献者

## 更新日志 (Changelog)

### v1.0.0 (2026-04-21)

- ✨ 初始版本发布
- 📸 支持从剪贴板读取截图
- 🔍 集成 Mathpix OCR API
- 🎯 支持自定义 OCR API
- ✨ 自动转换为 MathJax 格式
- 🎨 友好的用户界面和设置面板

## 联系方式 (Contact)

- GitHub: [yourusername/obsidian-math-ocr](https://github.com/yourusername/obsidian-math-ocr)
- Issues: [Report a bug](https://github.com/yourusername/obsidian-math-ocr/issues)

---

如果这个插件对你有帮助，欢迎给个 ⭐️！

If this plugin helps you, please give it a ⭐️!