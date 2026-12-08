# 接续记录：三套五卡主题 Demo

- 日期：2026-12-03。
- 工作分支：`checkpoint/2026-12-01-themes-scenes`。
- 接续基线：`e40f5b6a2a49e70207c10f13523216dda8dba6f1`。
- 用户指令：原版粗笔触修正完成后直接制作三套主题卡片 demo，沿用美术风格，不必再等确认。
- 本记录随本轮提交进入仓库；用户本轮要求将源码推送到 `origin` 与 `backup` 两个远端。

## 前置优化已经交付

原版粗笔触最终成片是 [`out/polish-resume-02/recreation-polish-02-final.mp4`](out/polish-resume-02/recreation-polish-02-final.mp4)。详细源码、媒体校验和局限见 [`CHECKPOINT-2026-12-03-polish.md`](CHECKPOINT-2026-12-03-polish.md)。不要用不带 `-final` 的中间输出替代最终成片。

## 本轮范围

每套 5 张代表主题卡片，共 15 张主题演示卡片。保留并打磨每套原有 3 张，新增 2 张；不是三套各 15 张的完整主题片。

| 主题 | 前 5 张卡片 | 新增表现 |
|---|---|---|
| `ui` | Tailwind CSS / shadcn-ui / Lucide / Radix Primitives / Bootstrap | 焦点与菜单、响应式布局重排 |
| `motion` | GSAP / Motion / anime.js / React Spring / Lenis | 弹簧装置、平滑滚动纸带 |
| `design` | Penpot / tldraw / Storybook / Rough.js / p5.js | 手绘形状形成、生成式图形 |

三套使用相同 `shoji` 桌面、相同前五张镜头和时长，以比较主题而不是把场景差异混在里面。粗轮廓和内部粗笔迹、蜡笔颗粒、白色裁切边、纸张弹出和分层动效保持一致。小高光和细小孔洞需要避免被粗笔迹吞没。

主题仍支持 15 位置时间轴；前 5 个位置是主题插画，后 10 个位置沿用原版卡片。9 秒 demo 在第 6 张进镜前结束，不展示这些占位卡片。默认 `original` 主题、原版 15 张内容和场景选择不改。做三套比较演示不等于用户已经选定最终主题。

## 修改归属

- `src/cards/ui.js`：UI 五卡演示。
- `src/cards/motion.js`：Motion 五卡演示。
- `src/cards/design.js`：Design 五卡演示。
- `src/cards/kit.js`：只更新 fallback 序列的注释，不改变共用行为。
- `src/main.js`：增加可选的每卡 `artSpeed`，只同步加快插画重绘和各分层的内容动作，不改变纸张弹出、工具、相机或全片时间轴；未设置时为 1，原版卡片保持原速。用于让新增卡片在短镜头停留内把关键图形展开。
- `out/theme-demo-2026-12-03/`：独立影片、抽帧和可重跑检查脚本；目录受 Git 忽略，不自动进入提交。
- 旧三卡主题模块快照保存为该输出目录中的 `ui.js.before`、`motion.js.before`、`design.js.before`。

## 交付结果

- 三套 9 秒影片已导出到本地 `out/theme-demo-2026-12-03/`，统一为 720 × 900、60 fps、540 帧、H.264 + AAC：

| 文件 | 字节 | SHA-256 |
|---|---:|---|
| `theme-ui.mp4` | 8,660,120 | `4d0a9c2d242684bacd25d91dc6ccd7bf1ccf6444c29ac7ddd3f09880d9f5f271` |
| `theme-motion.mp4` | 8,139,330 | `e7030121fa15c20c3a4dc923e57a65b685602de7249a1601c4981b92f2dd560b` |
| `theme-design.mp4` | 8,350,023 | `387bd0dd03b07063fddd160482b1b06de6c0ae01859159fcb6827809c681f46a` |

- 每套均有带音轨版本和 `*-video-only.mp4`。
- 严格解码、FFprobe 元信息与文件校验通过：`theme-*-export-check.json`、`check-clips.py`、`delivery-check.json`（`status: passed`，三套源码哈希一致，引用的抽帧齐全）。
- 实际成片抽帧已生成并查看：`stills/` 共 15 张、`theme-*-sheet.jpg` 三张、`three-theme-comparison.jpg`；15 张卡片的内容在成片抽帧中可见。
- 同源 MP4 blob 的原生浏览器播放检查通过：从 6.4 秒 seek 后播放到约 7.16 秒，解码 186 帧、0 丢帧、无媒体错误。
- `artSpeed` 只作用于六张新增卡片的插画重绘和各分层内容动作。复核了 147,798 个默认页面采样，与 HEAD 行为一致；slot 4 在 7.1667 秒前完成，slot 5 在 8.8667 秒前完成，均早于离镜时间。纸张弹出、工具、相机和全片时间轴未改变。
- Bootstrap 卡片的文字遮挡和断点 chip 状态已修复，并完成局部回归（组合 7,812 项、断点 2,613 项通过）。
- 结构／注册检查：每套 5 张主题插画 + 10 张原版占位，549 个有限变换采样，计划文案与注册一致；36 个源码文件语法检查通过。
- 尚未做听音审片；三套仍是 5 卡比较 demo，不是最终主题片；没有选定主题或环境。

## Git 与远端

- 本轮源码改动和两份接续记录提交到 `checkpoint/2026-12-01-themes-scenes`；用户要求推送到 `origin`（主账号）与 `backup`（YSJ-cli）两个仓库，`main` 同步到同一提交。
- `out/` 下的影片、抽帧和检查脚本仍受 Git 忽略，只保留在本地；旧成片、旧 demo 和 `*.js.before` 未覆盖或删除。
- 未跟踪的 `push_checkpoint.py` 未被读取或执行，也未纳入提交。

## 线上演示

- 公开演示站：`https://cl0ud-99.github.io/repo-anim-demo/`（GitHub Pages；公开仓库 `cl0ud-99/repo-anim-demo`）。
- 页面包含三套 9 秒成片、互动版入口和主题互动链接；互动版与本地使用同一份 `src/`，Three.js 和字体已随站点 vendored。
- 两个源码仓库是私有的，当前 GitHub 套餐不支持私有仓库 Pages，因此演示站单独放在公开仓库。该仓库只包含静态站点（含运行所需的 `src/` 与 vendored 依赖）、三套成片和海报，不包含源码仓库历史、检查点记录或 `push_checkpoint.py`。
- 为支持子路径部署，`index.html` 的 import map 和 `src/fonts.js` 改为相对路径；本地预览与页面行为不变。

## 验证约束

- 使用真实预览检查每套的第 4、5 张以及整体五卡画面，不能只用语法检查替代视觉验收。
- 检查实际卡片注册、15 个位置、前 5 张与计划文案一致，以及运动在 0–2.6 秒和后续时刻都是有限数。
- 内容绘图更新在 2.6 秒冻结：应该有明确的停留状态；需要继续运动的部分使用分层 transform。
- 最终影片需严格音视频解码、FFprobe 元信息确认并从成片抽帧，而不是把临时预览截图当成导出成片证据。
- 没有真正的 npm 自动化测试套件；原 `npm test` 是故意失败的占位脚本，不应宣称其通过。
- 配乐为原项目合成配乐。音轨存在与解码通过不等于完成听音审片。
- 卡片是原创概念示意，不是运行这些第三方软件、性能测试或正式可访问性审计。

## 下次接续

先确认本记录的最终状态及输出目录中的实际校验 JSON，不要把仍待执行的脚本当作已通过。源码保留在 `checkpoint/2026-12-01-themes-scenes` 分支；后续不要自动提交或推送。未跟踪的 `push_checkpoint.py` 未被读取或执行。本轮不需要再次问用户是否继续制作这三套 demo。
