# 安装说明

## Obsidian 插件需要的文件

Obsidian 插件目录中需要以下文件：

1. **main.js** - 编译后的插件代码（从 main.ts 构建而来）
2. **manifest.json** - 插件元数据
3. **styles.css** - 样式文件（可选）

## 安装步骤

### 第一步：构建插件

在项目目录中运行：

```bash
# 安装依赖
npm install

# 构建插件（生成 main.js）
npm run build
```

构建完成后，会在项目根目录生成 `main.js` 文件。

### 第二步：复制文件到 Obsidian

1. 找到你的 Obsidian vault 目录
2. 进入 `.obsidian/plugins/` 目录
3. 创建插件文件夹：`obsidian-math-ocr`
4. 复制以下文件到该文件夹：
   - `main.js` （构建生成的）
   - `manifest.json`
   - `styles.css`

完整路径示例：
```
你的vault目录/
└── .obsidian/
    └── plugins/
        └── obsidian-math-ocr/
            ├── main.js
            ├── manifest.json
            └── styles.css
```

### 第三步：启用插件

1. 打开 Obsidian
2. 进入 设置 → 第三方插件
3. 关闭"安全模式"（如果还没关闭）
4. 在已安装插件列表中找到 "Math OCR"
5. 启用插件

## 开发模式

如果你想在开发时自动更新插件：

```bash
# 运行开发模式（自动监听文件变化并重新构建）
npm run dev
```

然后在 Obsidian 中使用 `Ctrl/Cmd + R` 重新加载插件。

## 文件说明

### 源代码文件（不需要复制到 plugins）
- `main.ts` - TypeScript 源代码
- `package.json` - 项目依赖
- `tsconfig.json` - TypeScript 配置
- `esbuild.config.mjs` - 构建配置
- 其他配置文件

### 需要复制到 plugins 的文件
- `main.js` - **必需**（构建后生成）
- `manifest.json` - **必需**
- `styles.css` - 可选（如果有样式）

## 快速安装脚本

你可以创建一个脚本来自动复制文件：

### macOS/Linux:
```bash
#!/bin/bash
# 设置你的 vault 路径
VAULT_PATH="$HOME/Documents/ObsidianVault"
PLUGIN_PATH="$VAULT_PATH/.obsidian/plugins/obsidian-math-ocr"

# 构建插件
npm run build

# 创建插件目录
mkdir -p "$PLUGIN_PATH"

# 复制文件
cp main.js "$PLUGIN_PATH/"
cp manifest.json "$PLUGIN_PATH/"
cp styles.css "$PLUGIN_PATH/"

echo "插件已安装到: $PLUGIN_PATH"
```

### Windows (PowerShell):
```powershell
# 设置你的 vault 路径
$VAULT_PATH = "$env:USERPROFILE\Documents\ObsidianVault"
$PLUGIN_PATH = "$VAULT_PATH\.obsidian\plugins\obsidian-math-ocr"

# 构建插件
npm run build

# 创建插件目录
New-Item -ItemType Directory -Force -Path $PLUGIN_PATH

# 复制文件
Copy-Item main.js $PLUGIN_PATH\
Copy-Item manifest.json $PLUGIN_PATH\
Copy-Item styles.css $PLUGIN_PATH\

Write-Host "插件已安装到: $PLUGIN_PATH"
```

## 故障排除

### 问题：找不到 main.js
**解决方案**：运行 `npm run build` 构建项目

### 问题：插件不显示
**解决方案**：
1. 确认文件复制到正确位置
2. 检查 manifest.json 格式是否正确
3. 重启 Obsidian
4. 检查是否关闭了安全模式

### 问题：插件报错
**解决方案**：
1. 打开开发者工具（Ctrl/Cmd + Shift + I）
2. 查看控制台错误信息
3. 确认所有依赖已正确安装

## 更新插件

当你修改代码后：

1. 运行 `npm run build` 重新构建
2. 复制新的 `main.js` 到 plugins 目录
3. 在 Obsidian 中重新加载插件（Ctrl/Cmd + R）

或者使用开发模式：
```bash
npm run dev
```
这样会自动监听文件变化并重新构建。