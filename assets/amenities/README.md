# 校园路灯与长椅

[Sculta](https://github.com/wrong-nebula/sculta) 0.4.7 参数化生成的水密模型，包含倒角基座、灯柱装饰环、四柱灯罩和木条长椅。尺寸为示意，不是实测。

- `lamp.sculta` / `bench.sculta`：源脚本，单位为米，校园坐标中 Y 为高度、Z 指南。
- `lamp.glb` / `bench.glb`：Sculta 导出的可编辑模型。
- `*.png`：Sculta 工作室预览。
- 网页运行时读取 `prototype/src/amenities.json`，按几何分组用 `InstancedMesh` 摆放；重新生成后运行 `npm run build`。

## 重新生成

在 `prototype` 目录执行（Sculta 0.4.7 的 `sculta.mjs` 路径作为参数）：

```sh
node scripts/build-amenities.mjs "<sculta-3d>/bin/sculta.mjs"
node scripts/test-entries.mjs
npm run build
```

`prototype/scripts/build-amenities.mjs` 会重新调用 Sculta 导出 GLB，再把几何、法线和实例颜色写入 `src/amenities.json`。灯具的发光面板仍由网页按夜间开关控制，不包含在 Sculta 模型中。
