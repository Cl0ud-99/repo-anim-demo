# Pop-up desk · 三套主题

纸桌弹出动画的三套主题片，每套 15 张原创插画卡，放在同一个页面里看。

**在线观看**（两个仓库内容相同，各自独立部署）：

- <https://ysj-cli.github.io/repo-anim/>
- <https://cl0ud-99.github.io/repo-anim-demo/>

![主题页](screenshots/page.jpg)

- 顶部三个按钮切换 UI / Motion / Design，视频直接在页面里换，不跳转
- 点右侧的卡片名，跳到那张卡出场的位置
- 网址后面加 `#ui`、`#motion` 或 `#design` 可以直接打开某一套
- `play.html` 是浏览器里实时渲染的版本，可以加 `?theme=ui|motion|design`

## 三套主题

| 主题 | 内容 | 视频 |
|---|---|---|
| UI 界面系统 | Tailwind CSS、Material UI、Lucide …… Bootstrap | [ui-15.mp4](demo/ui-15.mp4) |
| Motion 动效语言 | GSAP、Motion、anime.js …… mo.js | [motion-15.mp4](demo/motion-15.mp4) |
| Design 设计工具 | Penpot、tldraw、Storybook …… SVGO | [design-15.mp4](demo/design-15.mp4) |

**UI**

![UI 主题](screenshots/ui.jpg)

**Motion**

![Motion 主题](screenshots/motion.jpg)

**Design**

![Design 主题](screenshots/design.jpg)

**结尾的 parade 镜头**：15 张卡排成一列

![parade 镜头](screenshots/parade.jpg)

## 目录

- `index.html`：主题页（三段成片）
- `play.html` + `src/`：Three.js + Canvas 2D 的动画源码，卡片在 `src/cards/`
- `demo/`：三段 15 卡成片和封面
- `vendor/`：页面用到的 three.js 和字体（从 `node_modules` 复制，静态托管不需要 npm）
- `render.mjs`、`renderpar.mjs`：导出视频；本地运行和导出见 [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md)

## 说明

- 每段 35 秒，720 × 900，60 fps，H.264 + AAC（合成配乐）。
- 插画都是原创示意图，不运行这些项目本身，也不使用它们的 logo。
- 两个仓库内容完全一样，各自部署：[YSJ-cli/repo-anim](https://github.com/YSJ-cli/repo-anim) 和 [Cl0ud-99/repo-anim-demo](https://github.com/Cl0ud-99/repo-anim-demo)。
- 代码以 [MIT 许可证](LICENSE) 开源；`vendor/` 里的 three.js 和字体沿用各自目录里的许可证。
