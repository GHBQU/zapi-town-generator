# 第三方组件与许可

本项目的源代码和构建方法见 https://github.com/GHBQU/zapi-town-generator 。离线 HTML 在「使用帮助 → 开源组件与许可」中提供本说明及以下许可全文。

## 小镇动作

- [Town Story Engine](https://github.com/CocajolaOffical/town-story-engine/tree/709befbdfc002d8065014fffa1e86fe174f5b930) 采用 [MIT 许可](engine/LICENSE)，版权归 2026 Town Story Engine contributors 所有。
- engine/bounce/ 中的 core/anim.py、core/ease.py 及 moves/ 下的 act.py、walk.py、jump.py、fall.py 来自上述版本，保持原样。tools/motion.py 以每秒 30 帧采样并转换坐标，输出 assets/motion.json。浏览器播放或导出时按时间读取轨迹。

## 运行时组件

- [Three.js r180](https://github.com/mrdoob/three.js/tree/r180) 用于 3D 渲染，见 [MIT 许可](licenses/Three-LICENSE.txt)。
- Mediabunny 1.66.8 和 @mediabunny/aac-encoder 1.66.8 分别采用 [MPL 2.0](licenses/Mediabunny-LICENSE.txt) 和 [MPL 2.0](licenses/AAC-LICENSE.txt)。上游源码随 [Mediabunny 源码包](https://registry.npmjs.org/mediabunny/-/mediabunny-1.66.8.tgz) 和 [AAC 编码器源码包](https://registry.npmjs.org/@mediabunny/aac-encoder/-/aac-encoder-1.66.8.tgz) 提供，安装后可在各包的 src/ 中查看。
- 浏览器没有原生 AAC 编码器时，使用上述扩展随附的 FFmpeg WebAssembly 编码器。它使用未经修改的 [FFmpeg 60a2818](https://github.com/FFmpeg/FFmpeg/tree/60a2818f76dcd1fee3155b1791304af104a0fc1b)，采用 [LGPL 2.1 或更高版本](licenses/ffmpeg/COPYING.LGPLv2.1)，另见 [FFmpeg 说明](licenses/ffmpeg/LICENSE.md)。要更换该组件，可按 AAC 编码器源码包内 README.md 的构建步骤使用自定义 FFmpeg 重新构建扩展，替换本机依赖后执行 npm run build 重新打包页面。

## 字体与旁白

- assets/town.woff2 是 [Noto Sans SC](https://fontsource.org/fonts/noto-sans-sc) 的简体中文字体子集，采用 [SIL OFL 1.1](licenses/Noto-LICENSE.txt)。
- assets/voices.json 包含用 [MeloTTS](https://github.com/myshell-ai/MeloTTS) 及 [sherpa-onnx](https://github.com/k2-fsa/sherpa-onnx) 离线合成的中文台词。参见 [MeloTTS 的 MIT 许可](licenses/MeloTTS-LICENSE.txt)。模型、合成程序和语音识别工具未打包到页面中。
