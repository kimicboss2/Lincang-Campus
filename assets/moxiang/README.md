# 墨香斋南立面

[网页效果](../../prototype/preview/moxiang.jpg) · [立面 GLB](front.glb) · [Sculta 输入](front.sculta)

根据正面斜拍照片和原型建筑轮廓估算。立面中心格栅宽 32.88 米，共 137 个竖向位置，留出十扇窄窗，包含檐底、窗框和两侧横向格栅。材质和尺寸待现场校准。

front.glb 为二层外饰构件，原点在南侧外墙中心的二层楼面，单位米，glTF 的 +Y 向上，+Z 朝南。入口、自动门、楼体、文字与绿植由网页另行生成。UE5 导入尚未实测。

## 使用和再生成

在 prototype 下运行 npm ci 和 npm run offline，打开 campus-offline.html，选「墨香斋 · 木格栅立面」，或在地址末尾追加 `?walk=moxiang`。H 切换观景模式。

要调整模型，请修改 [生成脚本](../../prototype/scripts/build-library.mjs)，直接修改导出文件会在下次生成时被覆盖。Node 24 和 Sculta 0.4.7 环境中，可在 prototype 目录执行以下命令。

```sh
node scripts/build-library.mjs
node scripts/test-interiors.mjs
npm run offline
```

若使用项目外安装的 npm 版 Sculta，将 sculta-3d/bin/sculta.mjs 的完整路径作为首条命令的最后一个参数。脚本调用严格模式生成 GLB，读回节点变换，逐个检查中心、尺寸及颜色，再按重复几何分组写入 src/moxiang.json。网页使用实例化绘制和简化材质，无需运行 Sculta。
