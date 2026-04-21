# Obsidian 数学公式 OCR 插件

一个强大的 Obsidian 插件，可以通过 OCR 技术识别截图中的数学公式，并自动转换为 MathJax 格式插入到笔记中。

## ✨ 主要功能

- 📸 **截图识别**: 从系统剪贴板读取截图
- 🔍 **智能 OCR**: 使用先进的 OCR 技术识别数学公式
- ✨ **自动转换**: 将识别结果转换为标准的 MathJax/LaTeX 格式
- 🎯 **快速插入**: 直接插入到编辑器光标位置
- 🔧 **灵活配置**: 支持 Mathpix API 和自定义 OCR API
- 🌍 **跨平台**: 支持 Windows、macOS 和 Linux

## 📦 安装方法

### 方法一：手动安装（推荐）

1. 从 [Releases](https://github.com/yourusername/obsidian-math-ocr/releases) 页面下载最新版本
2. 解压下载的文件
3. 将解压后的文件夹复制到你的 Obsidian vault 的 `.obsidian/plugins/` 目录下
4. 重启 Obsidian
5. 在设置 → 第三方插件中启用 "Math OCR" 插件

### 方法二：从源码构建

```bash
# 1. 克隆仓库
git clone https://github.com/yourusername/obsidian-math-ocr.git
cd obsidian-math-ocr

# 2. 安装依赖
npm install

# 3. 构建插件
npm run build

# 4. 复制文件到 Obsidian 插件目录
# 将 main.js、manifest.json 和 styles.css 复制到
# YOUR_VAULT/.obsidian/plugins/obsidian-math-ocr/
```

## 🚀 快速开始

### 第一步：配置 API

#### 使用 Mathpix API（推荐）

1. 访问 [Mathpix OCR](https://mathpix.com/ocr) 注册账号
2. 创建一个新的应用
3. 获取你的 `App ID` 和 `App Key`
4. 在 Obsidian 中打开设置 → Math OCR
5. 选择 "Mathpix" 作为 API 提供商
6. 填入你的 App ID 和 App Key

**Mathpix 免费额度**:
- 每月 1000 次免费请求
- 超出后按使用量付费

#### 使用自定义 API

如果你有自己的 OCR 服务：

1. 在插件设置中选择 "Custom API"
2. 填入你的 API URL
3. 填入你的 API Key

### 第二步：使用插件

#### 方式一：使用命令面板

1. 截取包含数学公式的截图（确保复制到剪贴板）
   - **macOS**: `Cmd + Shift + Ctrl + 4`
   - **Windows**: `Win + Shift + S`
   - **Linux**: 使用系统截图工具
   
2. 在 Obsidian 中打开命令面板（`Ctrl/Cmd + P`）

3. 搜索并执行 "Process formula from clipboard"

4. 等待识别完成，公式会自动插入到光标位置

#### 方式二：使用侧边栏图标

1. 点击左侧边栏的相机图标
2. 按照提示截取公式并复制到剪贴板
3. 再次运行 "Process formula from clipboard" 命令

## 📝 使用示例

### 示例 1：简单公式

**原始公式**:
```
E = mc²
```

**插入结果**:
```latex
$$E = mc^2$$
```

**渲染效果**: $E = mc^2$

### 示例 2：复杂公式

**原始公式**:
```
∫₀^∞ e^(-x²) dx = √π/2
```

**插入结果**:
```latex
$$\int_0^\infty e^{-x^2} dx = \frac{\sqrt{\pi}}{2}$$
```

**渲染效果**: $\int_0^\infty e^{-x^2} dx = \frac{\sqrt{\pi}}{2}$

### 示例 3：矩阵

**原始公式**:
```
[1 2]
[3 4]
```

**插入结果**:
```latex
$$\begin{bmatrix} 1 & 2 \\ 3 & 4 \end{bmatrix}$$
```

## ⚙️ 高级配置

### 自定义 API 接口规范

如果你想使用自己的 OCR 服务，API 需要满足以下规范：

**请求格式**:
```http
POST /your-endpoint
Content-Type: application/json
Authorization: Bearer YOUR_API_KEY

{
  "image": "base64_encoded_image_data"
}
```

**响应格式**:
```json
{
  "latex": "E = mc^2"
}
```

或者：
```json
{
  "formula": "E = mc^2"
}
```

或者：
```json
{
  "result": "E = mc^2"
}
```

### 支持的数学符号

插件支持所有标准的 LaTeX 数学符号，包括但不限于：

- **基本运算**: `+`, `-`, `×`, `÷`, `=`, `≠`, `≈`
- **上下标**: `x²`, `x₁`, `x^n`, `x_i`
- **分数**: `½`, `¾`, `\frac{a}{b}`
- **根号**: `√`, `∛`, `\sqrt{x}`, `\sqrt[n]{x}`
- **希腊字母**: `α`, `β`, `γ`, `δ`, `π`, `σ`, `ω`
- **求和积分**: `∑`, `∏`, `∫`, `∮`
- **极限**: `lim`, `\lim_{x \to \infty}`
- **矩阵**: `\begin{matrix}`, `\begin{bmatrix}`
- **括号**: `()`, `[]`, `{}`, `\langle \rangle`
- **箭头**: `→`, `←`, `↔`, `⇒`, `⇐`, `⇔`
- **集合**: `∈`, `∉`, `⊂`, `⊃`, `∪`, `∩`
- **逻辑**: `∀`, `∃`, `∧`, `∨`, `¬`

## 🔧 开发指南

### 项目结构

```
obsidian-math-ocr/
├── main.ts              # 主插件代码
├── manifest.json        # 插件元数据
├── package.json         # 项目依赖
├── tsconfig.json        # TypeScript 配置
├── esbuild.config.mjs   # 构建配置
├── version-bump.mjs     # 版本管理脚本
├── versions.json        # 版本历史
├── styles.css           # 样式文件
├── .gitignore          # Git 忽略文件
├── README.md           # 英文文档
└── README.zh-CN.md     # 中文文档
```

### 开发环境设置

```bash
# 安装依赖
npm install

# 开发模式（自动重新编译）
npm run dev

# 生产构建
npm run build

# 更新版本
npm version patch  # 1.0.0 -> 1.0.1
npm version minor  # 1.0.0 -> 1.1.0
npm version major  # 1.0.0 -> 2.0.0
```

### 调试技巧

1. 在 Obsidian 中启用开发者工具：`Ctrl/Cmd + Shift + I`
2. 查看控制台输出以调试问题
3. 使用 `console.log()` 输出调试信息
4. 检查网络请求以验证 API 调用

### 贡献代码

欢迎提交 Pull Request！请遵循以下步骤：

1. Fork 本仓库
2. 创建你的特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交你的更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 开启一个 Pull Request

## ❓ 常见问题

### Q1: 为什么识别不准确？

**A**: 识别准确性受以下因素影响：

- **图片质量**: 使用高分辨率、清晰的截图
- **公式复杂度**: 复杂公式可能需要多次尝试
- **手写 vs 打印**: 打印体公式识别率更高
- **背景干扰**: 确保背景简洁，对比度高

**改善建议**:
- 使用白色背景的截图
- 确保公式清晰可见
- 避免截取过多无关内容
- 尝试调整截图大小

### Q2: 支持手写公式吗？

**A**: 支持，但识别准确率取决于：
- 书写规范程度
- 字迹清晰度
- OCR API 的能力

建议使用打印体公式以获得最佳效果。

### Q3: 可以离线使用吗？

**A**: 目前需要联网使用 OCR API。如果需要离线功能：

1. 部署本地 OCR 服务（如使用 Tesseract）
2. 配置为自定义 API
3. 指向本地服务地址

### Q4: Mathpix API 费用如何？

**A**: Mathpix 定价：
- 免费额度：每月 1000 次请求
- 付费计划：超出后按使用量计费
- 详情查看：[Mathpix Pricing](https://mathpix.com/pricing)

### Q5: 如何处理识别错误？

**A**: 如果识别结果不正确：

1. 手动编辑插入的 LaTeX 代码
2. 尝试重新截图并识别
3. 调整截图质量和范围
4. 考虑使用不同的 OCR API

### Q6: 支持哪些图片格式？

**A**: 插件从剪贴板读取图片，支持：
- PNG
- JPEG
- BMP
- 其他系统剪贴板支持的格式

### Q7: 如何报告 Bug？

**A**: 请在 [GitHub Issues](https://github.com/yourusername/obsidian-math-ocr/issues) 提交问题，包含：
- 问题描述
- 复现步骤
- 截图（如适用）
- 系统信息
- 插件版本

## 🛠️ 故障排除

### 问题：无法读取剪贴板

**解决方案**:
1. 确保浏览器/Obsidian 有剪贴板访问权限
2. 尝试重启 Obsidian
3. 检查系统剪贴板是否正常工作

### 问题：API 请求失败

**解决方案**:
1. 检查网络连接
2. 验证 API 凭证是否正确
3. 查看控制台错误信息
4. 确认 API 额度未用尽

### 问题：公式格式错误

**解决方案**:
1. 检查 LaTeX 语法
2. 手动调整公式代码
3. 参考 [LaTeX 数学符号](https://www.overleaf.com/learn/latex/List_of_Greek_letters_and_math_symbols)

## 📄 许可证

本项目采用 MIT 许可证 - 详见 [LICENSE](LICENSE) 文件

## 🙏 致谢

- [Obsidian](https://obsidian.md/) - 优秀的知识管理工具
- [Mathpix](https://mathpix.com/) - 强大的数学公式 OCR 服务
- Obsidian 插件开发社区
- 所有贡献者和用户

## 📮 联系方式

- **GitHub**: [yourusername/obsidian-math-ocr](https://github.com/yourusername/obsidian-math-ocr)
- **Issues**: [报告问题](https://github.com/yourusername/obsidian-math-ocr/issues)
- **Discussions**: [讨论区](https://github.com/yourusername/obsidian-math-ocr/discussions)

## 🗺️ 路线图

### v1.1.0 (计划中)
- [ ] 支持批量处理多个公式
- [ ] 添加公式历史记录
- [ ] 支持更多 OCR 服务提供商
- [ ] 优化识别速度

### v1.2.0 (计划中)
- [ ] 支持公式编辑预览
- [ ] 添加快捷键配置
- [ ] 支持自定义公式模板
- [ ] 添加离线 OCR 支持

### 未来计划
- [ ] 支持化学方程式识别
- [ ] 支持表格识别
- [ ] 添加 AI 辅助修正功能
- [ ] 多语言界面支持

## 📊 更新日志

### v1.0.0 (2026-04-21)

**新功能**:
- ✨ 初始版本发布
- 📸 支持从剪贴板读取截图
- 🔍 集成 Mathpix OCR API
- 🎯 支持自定义 OCR API
- ✨ 自动转换为 MathJax 格式
- 🎨 友好的用户界面和设置面板
- 📝 完整的中英文文档

**技术栈**:
- TypeScript
- Obsidian API
- esbuild
- Mathpix API

---

如果这个插件对你有帮助，请给个 ⭐️ 支持一下！

有任何问题或建议，欢迎在 [Issues](https://github.com/yourusername/obsidian-math-ocr/issues) 中反馈。