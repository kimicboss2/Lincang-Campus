# 临沧市一中 · 高中部校园漫游

目标是让校友能从正大门走进记忆里的校园。团队先在 Windows 上做一段写实的第一人称漫游，再扩展到室内和校园作息。

[项目计划书](PLAN.md) · [任务认领](https://github.com/kimicboss2/Lincang-Campus/issues) · [协作指南](CONTRIBUTING.md)

![网页原型的校园俯瞰](prototype/preview/orbit.png)

## 当前交付

- [Three.js 原型](prototype/) 来自工作区的 8fc263e 归档。含地图、漫游、部分室内、楼梯、孔子像与[预览图](prototype/preview/)。原型文档保留历史记录，新需求以计划书为准。最近一轮网页细化与性能记录见 [prototype/PROGRESS.md](prototype/PROGRESS.md) 顶部：叶簇植被、人工湖、统一夜景、性能浮层与省电画质。
- 本次用 Node.js 24.19.0 验证了构建、布局校验和四组脚本。整条路线的性能待复测。构建提示主脚本压缩前超过 500 kB。
- [UE5 工程和路线图](unreal/) 提供 UE 5.9 全校俯瞰、南门步行和一间可进入的教室。先运行 git lfs pull，再按工程说明启动。第一批可认领 [工程初始化](https://github.com/kimicboss2/Lincang-Campus/issues/1)、[布局校准](https://github.com/kimicboss2/Lincang-Campus/issues/2) 和 [写实样段](https://github.com/kimicboss2/Lincang-Campus/issues/3)。

[UE 教室前墙](unreal/ClassFront.png) · [教室后墙](unreal/ClassRear.png) · [孔子像近景](assets/Architecture/SouthGate/Detail.png)

## 体验网页版

在仓库根目录用 Node.js 24 运行以下命令，打开终端显示的本机地址。

```sh
cd prototype
npm ci
npm run dev
```

选择「地面漫游」，用 WASD 移动，拖动转向，Esc 退出。也可在 prototype 下运行 `npm run offline` 生成 campus-offline.html。打包目录、离线产物和原始 ZIP 不进入版本库。
