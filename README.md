# mp-qr-poster · Cursor Agent Skill

个人可复用的 **Cursor Skill**：在 **uni-app 微信小程序**（Vue 3 + TypeScript + Sass）中实现二维码海报生成，并与 PC 端 `html2canvas` / `vue-qr` 方案区分。

适用于任意业务项目（班级码、邀请卡、会员卡等），**不绑定**特定仓库。

## 技术栈

- uni-app 3.x（`mp-weixin`）
- Vue 3 Composition API + TypeScript
- Canvas 2D + 旧版 canvas（双 canvas）
- [uqrcodejs](https://www.npmjs.com/package/uqrcodejs)

## 安装到 Cursor

Skill 目录名必须为 `mp-qr-poster`，放在 Cursor 个人 skills 路径下。

### 方式一：Git clone（推荐）

```bash
# macOS / Linux
git clone https://github.com/YOUR_USERNAME/cursor-skill-mp-qr-poster.git ~/.cursor/skills/mp-qr-poster

# Windows（Git Bash）
git clone https://github.com/YOUR_USERNAME/cursor-skill-mp-qr-poster.git "$USERPROFILE/.cursor/skills/mp-qr-poster"
```

更新：

```bash
cd ~/.cursor/skills/mp-qr-poster && git pull
```

### 方式二：手动复制

将本仓库**根目录**（含 `SKILL.md`）复制到：

| 系统 | 路径 |
|------|------|
| macOS / Linux | `~/.cursor/skills/mp-qr-poster/` |
| Windows | `%USERPROFILE%\.cursor\skills\mp-qr-poster\` |

### 方式三：项目级（仅当前仓库）

```bash
mkdir -p your-project/.cursor/skills
cp -r mp-qr-poster your-project/.cursor/skills/
```

团队可 submodule：

```bash
git submodule add https://github.com/YOUR_USERNAME/cursor-skill-mp-qr-poster.git .cursor/skills/mp-qr-poster
```

## 在对话中使用

1. **自动**：描述「小程序二维码海报」「uni-app canvas 海报」「对齐 PC 海报」等，Agent 可能自动加载
2. **手动**：`@mp-qr-poster` 或 `@~/.cursor/skills/mp-qr-poster/SKILL.md`
3. **新业务**：说明 feature 名称 + 是否有 PC 参考稿，让 Agent 按 Skill 四层结构脚手架

## 仓库结构

```
├── SKILL.md                 # Agent 主指令（必需）
├── reference.md             # API 与坐标换算细节
├── examples.md              # 新项目目录脚手架
├── templates/
│   ├── poster-helpers.ts      # Canvas 绘制、保存、权限
│   ├── poster-qr.example.ts   # uqrcodejs 最小 QR 管线
│   └── poster-layout.example.ts
└── README.md
```

## 业务项目接入步骤

1. `npm i uqrcodejs`
2. `manifest.json` 声明 `scope.writePhotosAlbum`
3. 复制 `templates/` 到业务项目：
   - `poster-helpers.ts` → `src/utils/poster/helpers.ts`
   - `poster-qr.example.ts` → `src/utils/{feature}Qr.ts`（替换 `{feature}`）
   - `poster-layout.example.ts` → `src/utils/{feature}PosterLayout.ts`
4. 按 `examples.md` 创建 `*PosterCanvas` / `Download*Sheet`
5. 准备 Figma 背景 PNG + QR 中心 logo PNG
6. 若有 PC 版，把 CSS 像素换算进 Layout 常量

## 发布到你自己的 GitHub

```bash
cd cursor-skill-mp-qr-poster
git init
git add .
git commit -m "feat: initial mp-qr-poster cursor skill"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/cursor-skill-mp-qr-poster.git
git push -u origin main
```

将 README 中的 `YOUR_USERNAME` 换成你的 GitHub 用户名。

## 与 PC Web 的关系

| PC | 小程序 |
|----|--------|
| DOM + CSS | 背景图 + Canvas 坐标 |
| vue-qr | uqrcodejs |
| html2canvas | Canvas 2D 导出 |

Skill 指导 Agent **换算坐标**、**双 canvas 架构**、**PNG logo 叠层**，而不是照搬 DOM。

## License

MIT — 见 [LICENSE](LICENSE)
