# 《千山獨行》网站 · Beyond a Thousand Mountains

本仓库是文刃诗集《千山獨行》网站的**唯一一份源码**。仓库名 `leonliu1726.github.io` 即网址，不能改名。

| | |
|---|---|
| 正式网址 | **https://leonliu1726.github.io/beyondathousandmountains/** |
| 托管 | GitHub Pages（`main` 分支根目录），推送后约一分钟上线 |
| 维护铁律 | `beyondathousandmountains/MAINTENANCE.md`（改之前先读） |

## 目录

- `beyondathousandmountains/`：《千山獨行》网站本体
  - 卷首 `index.html`、作者 `poet.html`、作品 `book.html`、畫卷 `scroll.html`、詩評 `reviews.html`、鑑賞 `poems/`（17 首）、行者 `wayfarer.html`、結卷 `colophon.html`
  - `网站图片/畫卷/`：98 幅诗意图折页的网页图（`NN-2` 画页、`NN-3` 诗页、`NN-4` 英文页、`NN-t` 缩略图），源文件在桌面「文学\千山独行 发布\01_诗意图折页_定稿」
  - `网站图片/作者/qizhi-seal*.webp`：全站题头所用「其志」印，与画卷所钤为同一方
- `index.html`（根目录）：「诗文天地」入口页，三张卡片：掌心诗社 / 千山独行 / 月君行
- `yuejunxing/`：《月君行》刘东原声朗诵诗画视频页（2026-10-16 上线，https://leonliu1726.github.io/yuejunxing/ ）。视频是从 205MB 原片压到 88MB 的 1080p 版（GitHub 单文件上限 100MB），原片在 Leon 本地
- `thepalmpoetryclub/`：掌心旧网址的跳转页，一律跳到 https://palmpoetry.org/ ，不得改回完整网站
- `english/`：「英语道场」个人英语练习小 app（2026-12-24 上线，原名喂招道场，https://leonliu1726.github.io/english/ ）。2026-12-26 改为「硅谷高频 100 句」：听示范 → 跟读 → 读对才进下一句，内容在 `english/data.js`（顺序即编号，不要调换），流程在 `english/app.js`；旧的第六版（我的课、记词卡、坦克英语）在 `english/prev/`，仍可打开；页面不进搜索引擎
- `training-log.txt`：Leon 第一次亲手提交（2026-07-23），留作纪念

## 只此一份

2026-10-08 以前，`palm-poetry-sites` 仓库里还有一份《千山獨行》副本（`上线包_千山独行/`），本站有 100 多张图和音视频是从那份副本的网址借用的。当天已把被引用的 106 个文件收回本仓库、改为站内路径，副本随即撤除。**以后只改这里，不再同步到任何别处。**

## 发布

GitHub Desktop → Commit → Push。不需要构建。

---

## Leon 的六个仓库（2026-10-16 盘点；poem-tools 当日归档）

| 仓库 | 可见性 | 管什么 | 发布到 |
|---|---|---|---|
| `leonliu1726.github.io` | 公开 | 入口页「诗文天地」+《千山獨行》网站（唯一一份）+《月君行》视频页 + 掌心旧网址跳转 | GitHub Pages：https://leonliu1726.github.io/ |
| `palm-poetry-sites` | 公开 | 掌心诗社官网 | Cloudflare Pages：https://palmpoetry.org/ |
| `WangShi` | 公开 | 范建华（老建）回忆录《往事》网站；页面带 noindex，搜索引擎不收录 | GitHub Pages：https://leonliu1726.github.io/WangShi/ （大小写须对） |
| `vtrust-website` | 私有 | V-Trust Corporation 官网 | Cloudflare Pages：https://vtrustcorporation.com/ |
| `poem-tools` | 私有 · **已归档（只读）** | 7 月的千山独行翻译配画旧工具（已停用）；分支 `xhs-schedule` 供旅行期小红书云端排帖读取，到 11/06 用完 | 不发布 |
| `homer` | 私有 | 荷马 Homer 文刃风格写作助手 | Google Cloud Run |

新的诗作、朗诵、影像页一律放进本仓库的子文件夹（像 `yuejunxing/`），再在首页加一张卡片，不再另开仓库。
