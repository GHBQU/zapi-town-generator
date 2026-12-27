# 扎啤小镇生成器

[**打开生成器**](https://ghbqu.github.io/zapi-town-generator/) · [下载离线版 HTML](https://github.com/GHBQU/zapi-town-generator/releases/latest/download/zapi-town.html) · [下载《金币雨》示例 MP4](https://github.com/GHBQU/zapi-town-generator/releases/latest/download/gold-rain.mp4)

如果小镇里每个人一笑，天上就会掉金币，第二天会发生什么？选一个主角，给小镇定条奇怪的规则，再挑一个结局，就能做出一支带中文旁白的 3D 竖屏短片。整个过程在浏览器里完成，无需登录、LLM、API 密钥或后端服务。

[![扎啤小镇生成器界面，邮差阿麦站在麦芽广场的金币雨里](preview/studio.png)](https://ghbqu.github.io/zapi-town-generator/)

## 做一支短片

1. 点 **随机一下**，或从 6 位主角、6 个场景、8 条规则和 5 种结局中手动搭配，共有 1,440 种组合。想保留主角就锁住这一行，点小骰子可以只换一项。
2. 点画面或按空格预览。用左右方向键前后跳一秒，在 **编辑台词** 里逐句修改字幕。改写后的句子可以自己录音，没录音时只显示字幕。恢复原句可找回预设旁白。
3. 在 **视频设置** 里选画质、字幕样式、旁白、音乐和音效。点 **下载视频**，保持页面打开直到导出完成。完成后还能单独保存封面。

### 下载与隐私

- 建议使用支持 WebGL 2 的桌面 Chrome 或 Edge。默认以 9∶16 竖屏导出，可选 540 × 960、720 × 1280 和 1080 × 1920。优先输出 H.264 / AAC 的 MP4，在部分浏览器上会改用 WebM 或实时录制。设备内存不足时可调低画质。
- **我的作品** 保存已收藏和导出的故事配置、录音及封面，数据只留在当前浏览器中。在线版和本地 HTML 的收藏不互通。清除站点数据可能移除收藏，重要成片请下载留存。
- 离线版只需下载一个 HTML 文件并在浏览器中打开。若本地文件无法获得麦克风权限，可改用在线版或下方的本地预览地址。只有主动录音时才需要授权麦克风。

## 从源码运行

使用 Node.js 22 或更新版本和 npm。在仓库根目录执行以下命令。

```sh
npm ci
npm test
npm run build
npm start
```

访问 [本地预览](http://127.0.0.1:4173/)。运行 `npm run dev` 可以在修改源码后自动重新构建，刷新页面查看结果。`dist/index.html` 已内嵌字体、动作、语音、模型绘制逻辑和视频编码器，可单独复制或部署到静态服务器。

### 项目结构

| 目录或文件 | 内容 |
| --- | --- |
| `src/story.js` | 剧情模板、随机规则、10 段分镜及台词时长 |
| `src/actors.js`、`world.js`、`movie.js` | Three.js 角色、场景、动作与镜头 |
| `src/audio.js`、`export.js` | 旁白、合成音乐、音效混合及本地编码 |
| `assets/` | 24 组动作、133 句中文旁白、选项缩略图和字体子集 |
| `engine/bounce/` | 上游 Town Story Engine 的动作模块 |
| `test/` | 全部组合的时序、素材覆盖、锁定与编辑行为测试 |

动作与旁白数据已随仓库提供，日常开发只需 Node.js。修改角色动作后可用 Python 3 运行 `npm run motion` 再构建。需要重新合成预设旁白时，可按 `tools/voice.py` 开头的说明准备本地 MeloTTS 模型与依赖。网页运行时不加载语音模型。

### 发布到 GitHub Pages

运行 `npm run build:pages` 生成 `dist/pages/`。在线版先显示封面和初始选项，再按需加载同一站点的预录旁白、缩略图与编码器。自定义文字和录音始终保留在本机。用静态服务器提供整个目录即可运行，例如执行 `python3 -m http.server 4178 --bind 127.0.0.1 --directory dist/pages` 后打开 [网页预览](http://127.0.0.1:4178/)。完全断网使用请下载上面的单文件版。

本仓库从 `gh-pages` 分支的根目录发布，源码在 `main`。维护者可在提交更改后执行 `npm run deploy`。它会先测试、构建和检查资源，再将 `index.html`、`static/` 和 `.nojekyll` 推送到 `origin` 的发布分支。首次部署请在仓库的 Settings → Pages 中选择该分支和根目录。

## 来源与致谢

动作使用 [Town Story Engine](https://github.com/CocajolaOffical/town-story-engine) 的 Bounce 模块离线生成。角色、场景、故事与网页交互为本项目制作。引擎的 [MIT 许可](engine/LICENSE) 和其他依赖的许可、版本与源码位置见 [第三方说明](THIRD_PARTY.md)。
