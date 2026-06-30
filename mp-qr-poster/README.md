# mp-qr-poster

在 **uni-app 微信小程序**（Vue 3 + TypeScript）中生成「背景图 + 文案 + 二维码」海报，与 PC `html2canvas` / `vue-qr` 分离实现。

## 触发场景

- 新增班级码 / 学生卡 / 邀请海报等
- 从 PC 海报迁移到小程序并对齐版式
- 排查：无 logo、模糊、布局错位、相册保存失败

## 文档

| 文件 | 内容 |
|------|------|
| [SKILL.md](SKILL.md) | Agent 主指令 |
| [reference.md](reference.md) | 双 Canvas、坐标换算、API |
| [examples.md](examples.md) | 新项目目录脚手架 |
| [templates/](templates/) | 可复制 TS 模板 |

## 业务项目接入

1. `npm i uqrcodejs`
2. `manifest.json` → `scope.writePhotosAlbum`
3. 复制 `templates/` 到 `src/utils/`（见 [examples.md](examples.md)）
4. 准备背景 PNG + QR 中心 logo **PNG**
5. 有 PC 版时，将 CSS 像素换算进 `*PosterLayout.ts`

## 核心架构

```
Sheet 弹层 → posterCanvas (2D) → posterQr (旧 canvas) → posterLayout (常量)
```

**两个 canvas**：QR 用旧 API；logo 在海报 2D 层叠 PNG，不用 SVG。

## 安装

本 Skill 由仓库根目录 [install.sh](../install.sh) 统一安装到 `~/.cursor/skills/mp-qr-poster`。
