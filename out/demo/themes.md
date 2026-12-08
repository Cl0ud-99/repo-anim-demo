# 卡片主题 demo（3 套）

每套 15 张卡，顺序就是视频里的出场顺序。三套的 15 张都已经按原片的画风和动效画好（贴纸分层、弹出、各自的小动作、前面一条会动的条带），每张卡的图层距离按内容分档（见 `src/cards/depth.js`）。

切换方法（不用改代码）：

- `?theme=ui` / `?theme=motion` / `?theme=design` 整套替换
- `?swap=4:gsap,7:tldraw` 只换单个位置（从 0 数）
- `?cards=tailwind,motion,penpot` 按顺序指定前几个位置
- `?room=night` 换场景，可以和主题叠加：`?theme=ui&room=cafe`

出整片：`$env:QS='&theme=ui'; node render.mjs out/video_ui.mp4 1440 1800`

---

## A. ui：前端组件与样式（Front-end UI & styling）

| # | 标题 | 副标题 | 仓库 | 状态 |
|---|---|---|---|---|
| 1 | Tailwind CSS | style anything with / utility classes | tailwindlabs/tailwindcss | 已画：编辑器里逐个打出 class，按钮随之变色、变圆、加阴影，光标点击 |
| 2 | shadcn/ui | copy-paste components / that you own | shadcn-ui/ui | 已画：剪贴板小人跳动 + "Copied!"，复选框依次打勾，开关来回拨，前条打出 `npx shadcn add button` |
| 3 | Lucide | open icons drawn / in one clean stroke | lucide-icons/lucide | 已画：太阳图标一笔一笔画出来，心跳、星星摆、铃铛响、闪电跳，前条尺寸滑杆 |
| 4 | Radix Primitives | unstyled, accessible / UI building blocks | radix-ui/primitives | 已画 |
| 5 | Bootstrap | the classic kit for / responsive sites | twbs/bootstrap | 已画 |
| 6 | Material UI | React components in / Material Design | mui/material-ui | 已画 |
| 7 | Chakra UI | accessible React / components, themeable | chakra-ui/chakra-ui | 已画 |
| 8 | Ant Design | an enterprise-grade / React UI library | ant-design/ant-design | 已画 |
| 9 | daisyUI | ready-made component / classes for Tailwind | saadeghi/daisyui | 已画 |
| 10 | Headless UI | fully unstyled, / accessible widgets | tailwindlabs/headlessui | 已画 |
| 11 | Mantine | 100+ React components / and handy hooks | mantinedev/mantine | 已画 |
| 12 | Heroicons | hand-crafted SVG / icons, MIT licensed | tailwindlabs/heroicons | 已画 |
| 13 | Open Props | ready CSS variables / for design tokens | argyleink/open-props | 已画 |
| 14 | Panda CSS | type-safe styles / with zero runtime | chakra-ui/panda | 已画 |
| 15 | UnoCSS | an instant, on-demand / atomic CSS engine | unocss/unocss | 已画 |

## B. motion：网页动效与交互（Web motion & interaction）

| # | 标题 | 副标题 | 仓库 | 状态 |
|---|---|---|---|---|
| 1 | GSAP | timelines that animate / anything on the web | greensock/GSAP | 已画：小球沿虚线路径缓动往返，缓动曲线上的点同步走，前条时间轴播放头 |
| 2 | Motion | springs and gestures / for React and JS | motiondivision/motion | 已画：指针把弹簧上的方块往下拉再松手回弹，资料卡滑出后弹回，按钮呼吸，前条弹簧曲线 |
| 3 | anime.js | one light API for / JS animation | juliangarnier/anime | 已画：a-n-i-m-e 五个字母依次弹跳，点阵从中心扩散一圈波纹，前条方块逐个转 90° |
| 4 | React Spring | spring-physics / animation for React | pmndrs/react-spring | 已画 |
| 5 | Lenis | smooth scrolling / that still feels native | darkroomengineering/lenis | 已画 |
| 6 | AutoAnimate | one line of code adds / motion to your lists | formkit/auto-animate | 已画 |
| 7 | Rive | interactive animation / with state machines | rive-app/rive-wasm | 已画 |
| 8 | Theatre.js | a motion design / editor for the web | theatre-js/theatre | 已画 |
| 9 | Popmotion | small functions for / tweens and physics | Popmotion/popmotion | 已画 |
| 10 | Swiper | touch sliders that / swipe smoothly | nolimits4web/swiper | 已画 |
| 11 | Vanta.js | animated 3D / website backgrounds | tengbao/vanta | 已画 |
| 12 | tsParticles | confetti, particles / and fireworks | tsparticles/tsparticles | 已画 |
| 13 | Typed.js | text that types / itself out | mattboldt/typed.js | 已画 |
| 14 | Barba.js | smooth transitions / between pages | barbajs/barba | 已画 |
| 15 | mo.js | bursts and shapes / for motion graphics | mojs/mojs | 已画 |

## C. design：设计与画布工具（Design & canvas tools）

| # | 标题 | 副标题 | 仓库 | 状态 |
|---|---|---|---|---|
| 1 | Penpot | open-source design / for the whole team | penpot/penpot | 已画：钢笔工具画出贝塞尔形状（锚点和手柄可见），闭合后填色并被选中，两位协作者光标游走，前条工具栏 |
| 2 | tldraw | an infinite canvas / whiteboard SDK | tldraw/tldraw | 已画：从 idea 画箭头到 launch（光标跟着笔尖），手绘红星，椭圆被选中，便利贴摇摆，前条工具栏 |
| 3 | Storybook | build UI pieces / in isolation | storybookjs/storybook | 已画：侧栏依次切换 Secondary/Large/Small/Primary，画布上的按钮跟着变，书本小人跳动，前条测试计数到 12/12 |
| 4 | Rough.js | graphics that look / drawn by hand | rough-stuff/rough | 已画 |
| 5 | p5.js | creative coding / for everyone | processing/p5.js | 已画 |
| 6 | D3 | bring data to life / with SVG and canvas | d3/d3 | 已画 |
| 7 | Paper.js | vector graphics / scripting | paperjs/paper.js | 已画 |
| 8 | Konva | 2D canvas shapes / you can drag around | konvajs/konva | 已画 |
| 9 | Fabric.js | an object model / for HTML canvas | fabricjs/fabric.js | 已画 |
| 10 | PixiJS | fast 2D graphics / with WebGL | pixijs/pixijs | 已画 |
| 11 | Mermaid | diagrams written / as plain text | mermaid-js/mermaid | 已画 |
| 12 | GrapesJS | drag-and-drop / web page builder | GrapesJS/grapesjs | 已画 |
| 13 | Onlook | a visual editor / for React apps | onlook-dev/onlook | 已画 |
| 14 | chroma.js | colour scales and / conversions | gka/chroma.js | 已画 |
| 15 | SVGO | shrinks SVG files / without losing looks | svg/svgo | 已画 |

插画都是自己画的示意图（编辑器、按钮、图标、弹簧、画布等），没有照搬各项目的官方 logo。
