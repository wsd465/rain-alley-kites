# 文件来源与使用授权

## 文件来源

本题根据“浏览器原生 Canvas/WebGL、中等难度平台跳跃”的委托范围设计。小猫在江南屋檐借风追筝的关卡、数值、程序绘图和音效由本项目在 AI 编程助手辅助下制作。没有导入第三方游戏、角色、贴图、音乐、录音、字体文件或引擎包。

| 文件 | 来源及修改位置 |
|---|---|
| index.html、README.md | 本项目编写的本地入口与运行指南 |
| starter/index.html、starter/starter.js | 独立起始页面，含基础移动、重力和低台判定 |
| starter/art.js、reference/art.js | 同一份可编辑绘图源文件。background 绘山水与镇景，platform 绘瓦檐，cat、kite、wind、weather 分别绘制角色、风筝、气流与天气 |
| reference/index.html、reference/play.js | 页面布局、键盘与触控输入、固定步长时钟。声音由 Web Audio 正弦振荡器与音量包络实时生成，音高表在 sound 函数内 |
| reference/game.js、reference/view.js | 自编场景数据、物理与状态逻辑、界面合成。stages 可编辑屋檐、风区和收集点 |
| tests/index.html、tests/replay.js、tests/browser-check.cjs | 自编测试界面、输入序列、断言及可选浏览器检查脚本 |
| docs/requirements.md、docs/acceptance.md、docs/verification.md、docs/iterations.md | 本题的开发要求、评分方法、实测与改版记录 |
| evidence/00-title.png 至 07-tests.png、R1.png 至 R7.png | 参考成品、起始工程、测试页的本地截图与回放画面 |
| evidence/chrome-play.json、chrome-tests.json、msedge-play.json、msedge-tests.json | 本地浏览器导出的测试与操作记录，仅含测试环境、游戏状态和结果 |
| evidence/preview.mp4 | 本项目绘制的 R4 轨迹经本地 FFmpeg 编码，无外部视频、音频或字体文件 |
| SOURCES.md、SHA256SUMS.txt | 本说明及交付文件的 SHA-256 校验清单 |
| starter/README.md、.gitignore、.gitattributes | 起始工程说明、忽略规则与文件字节保留设置 |
| tests/verify.cjs、evidence/commands.txt | 本项目编写的本地校验程序及浏览器运行命令和原始输出 |

## 授权范围

交付方就本包中其享有并可许可的权利，授予委托方及其为本项目指定的数据处理和评测合作方非独占、全球范围、永久、免另付许可费的使用许可。允许为 AI 模型训练、微调、评测、基准测试和相关数据集制作而复制、存储、运行、标注、拆分、改写、加工、合并、制作衍生版本，并在上述范围内向受托处理方提供所需副本。此许可覆盖本题可授权的源码、程序绘制素材、合成音效、题面、验收材料、截图和录像。

系统字体由各自设备和浏览器调用，仅指定字体族与回退顺序。Chrome、Edge、Node.js、Playwright、FFmpeg 仅作为本地运行或制作工具，未随包分发，其本身的权利不在本许可范围内。项目运行无需生产数据、账号、凭证或外部服务。
