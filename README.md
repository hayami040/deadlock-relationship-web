# 被诅咒的纽约：Deadlock 人物关系地图

An interactive relationship map of *Deadlock* characters, drawn as a cut-paper Manhattan. In Chinese; every quote keeps the original English line. Unofficial, non-commercial fan art.

网页：<https://hayami040.github.io/deadlock-relationship-web/>

![全图](docs/images/home.webp)

44 位英雄和 42 个幕后人物按街区站在一张图画地图上，470 条关系用 14 种线画出来：麻绳、锁链、血线，各有各的材质。

- 平时地图上不画关系线。指着一个人（手机上点一下），和他有关的线和人才亮起来，每个人都有自己的动静。鼠王会放出一群有名字的老鼠。
- 点开一个人，看生平、为什么来参加仪式、和谁是什么关系、说过什么。
- 点开一个人以后，再点他的一条线，看两个人的来往，和他们之间的全部对话。
- 想看整张网，打开左边的“关系”，也可以只挑几种关系看。
- 17 条剧情线，一步一步讲清楚谁欠了谁、谁杀了谁。

![鼠王](docs/images/hero.webp)

![剧情线](docs/images/story.webp)

## 打开

[直接打开网页](https://hayami040.github.io/deadlock-relationship-web/)，第一次要下载约 12 MB。

想离线看：点上面绿色的 Code 按钮，选 Download ZIP，解压后双击 `site/index.html`。不用装东西。

听原声要联网：录音在线读自 [deadlock.wiki](https://deadlock.wiki/)，打开档案或故事时会先连上它，点了播放键才下载。其余内容下载以后都离线。

只在 Chrome 内核里测过，Safari 和 Firefox 没测。

## 内容从哪来

只用官方资料：游戏里的英文语音字幕、中英文背景故事、四本视觉小说、官方更新页，以及 deadlock.wiki 对这些内容的收录。玩家自制的内容没有用。大和有几句日语，官方字幕没写内容，意思取自 wiki 编辑者的听写，引用处标了“据听写”。资料截到 2026 年 12 月 26 日。

- 语音没有官方中文，译文是自己翻的，没有逐句校对全部 7,171 句，以旁边的英文原句为准。
- 官方只有暗示、没有明说的关系，画成断续线，标“推断”。
- 名牌上的小道具、势力徽记和街区装饰，有一部分是自己发挥的，不能当设定引用。

发现哪里错了，在 Issues 里写明哪个人或哪条关系、正确的是什么、在哪句台词或哪段背景里。

## 改代码

要先装 [Node](https://nodejs.org/) 22.12 以上。

```sh
npm install
npm run build    # 把 src/ 打包成 site/app.js 和 site/app.css
node tools/make_thumbs.mjs   # 改了名牌上的图以后跑：重做缩略图 site/data/thumbs.js，打开页面时先用它
npm test         # 用真的鼠标把故事里的播放键点一遍；要装 Chrome，路径写的是 Mac 上的
```

| 文件夹 | 里面是什么 |
|---|---|
| `src/app/` | 页面：地图、面板、档案、故事 |
| `src/plates/` | 每个人的名牌和动效，一人一个文件 |
| `src/turf/`、`src/orgs/`、`src/bg/` | 街区装饰、势力徽记、底图 |
| `src/threads/` | 14 种关系线的画法 |
| `research/` | 整理过的调研：人物、关系、剧情线、译文，每条都带出处编号 |
| `tools/` | 打包、烤底图、检查用的脚本，用法写在各文件开头 |
| `site/` | 成品 |

`npm test` 只查声音，其他检查也在 `tools/`：`test_pages.mjs`、`test_hover.mjs`、`test_ties.mjs`、`test_keys.mjs`、`test_robust.mjs`、`test_web.mjs`、`test_thumbs.mjs`（缩略图和原图换得对不对）。`site/plate-lab.html`（单看名牌）和 `site/bg-render.html`（烤底图）是工具页，先 `npm run build` 才打得开。

**改了 `research/` 里的内容，自己跑不出新页面。** 合并数据的 `tools/build_data.py` 要逐句对照游戏原文，做素材的脚本（`art_*`、`make_*`、`tools/render/`）要读原始素材，这两样归 Valve，没有放进仓库，这些脚本只供参考。要改内容，直接在 Issues 里说，或者只改 `research/` 发 PR，合并以后由我重新生成。

`main` 分支一更新，GitHub 会自动把 `site/` 发布到网页上。它不重新打包，推送前先 `npm run build`。

## 授权

代码是 [MIT](LICENSE)；画的东西、译文和调研文字是 CC BY-NC-SA 4.0，不能商用；Deadlock 的角色、画面、台词和英文字体归 Valve。细目见 [LICENSE-CONTENT.md](LICENSE-CONTENT.md)。

这不是官方网站，和 Valve 没有关系。权利人认为哪里不合适，请在 Issues 里留言，会尽快处理。
