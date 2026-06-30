# cursor-skills

个人 **Cursor Agent Skills** 合集（monorepo）。一个仓库管理多种 Skill，通过安装脚本链到 `~/.cursor/skills/`。

技术栈默认：**uni-app · Vue 3 · TypeScript · 微信小程序**（各 Skill 在子目录 `README.md` 中单独说明）。

## Skill 索引

| Skill | 目录 | 说明 |
|-------|------|------|
| mp-qr-poster | [mp-qr-poster/](mp-qr-poster/) | 小程序二维码海报（Canvas 2D + uqrcodejs，对齐 PC html2canvas） |

> 新增 Skill：在仓库根下新建目录，包含 `SKILL.md` 即可，再运行安装脚本。

## 安装（推荐）

克隆本仓库到任意位置，运行安装脚本，将**每个子 Skill** 软链到 Cursor 个人 skills 目录：

```bash
git clone https://github.com/YOUR_USERNAME/cursor-skills.git ~/cursor-skills
cd ~/cursor-skills
./install.sh
```

Windows PowerShell：

```powershell
git clone https://github.com/YOUR_USERNAME/cursor-skills.git $env:USERPROFILE\cursor-skills
cd $env:USERPROFILE\cursor-skills
.\install.ps1
```

安装结果示例：

```
~/.cursor/skills/mp-qr-poster/  →  ~/cursor-skills/mp-qr-poster/
```

更新所有 Skill：

```bash
cd ~/cursor-skills && git pull
# 软链无需重装；若改了目录名请重新运行 install.sh
```

### 自定义 skills 目录

```bash
CURSOR_SKILLS_DIR=/path/to/skills ./install.sh
```

## 在对话中使用

- 手动：`@mp-qr-poster` 或 `@~/cursor-skills/mp-qr-poster/SKILL.md`
- 自动：描述与 Skill `description` 匹配时 Agent 可能自动加载

## 项目级安装（团队）

```bash
git submodule add https://github.com/YOUR_USERNAME/cursor-skills.git .cursor/skills-lib
./.cursor/skills-lib/install.sh   # 或指定 CURSOR_SKILLS_DIR=.cursor/skills
```

也可只复制单个 Skill 到业务仓库：

```bash
cp -r mp-qr-poster your-project/.cursor/skills/mp-qr-poster
```

## 仓库结构

```
cursor-skills/
├── README.md           # 本文件
├── LICENSE
├── install.sh          # macOS / Linux / Git Bash
├── install.ps1         # Windows
└── {skill-name}/
    ├── SKILL.md        # 必需 — Agent 入口
    ├── README.md       # 人类可读说明
    ├── reference.md    # 可选
    ├── examples.md
    └── templates/
```

## 新增 Skill  checklist

1. 创建 `your-skill/SKILL.md`（含 YAML frontmatter：`name`、`description`）
2. 目录名与 `name` 一致，小写连字符
3. 运行 `./install.sh`
4. 在本表「Skill 索引」增加一行

## 发布到 GitHub

```bash
git remote add origin https://github.com/YOUR_USERNAME/cursor-skills.git
git push -u origin main
```

建议仓库名：**`cursor-skills`**（与本地目录一致）。

## License

MIT — 见 [LICENSE](LICENSE)
