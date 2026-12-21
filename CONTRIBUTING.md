# 协作指南

1. 在 [Issues](https://github.com/kimicboss2/Lincang-Campus/issues) 认领一个任务，写明负责范围、预计交付和涉及的地图或资产。多人拆分时先列子任务，避免同时编辑同一文件。
2. 从最新 main 创建分支，例如 `git switch -c codex/2-campus-scale`。每次 PR 聚焦一个任务，未完成时先开草稿。
3. UE5 开发前运行 `git lfs install` 和 `git lfs pull`。仓库已为 uasset、umap、fbx、wav 配置 LFS。地图和蓝图先用 `git lfs lock 路径` 锁定，合并后用 `git lfs unlock 路径` 释放。锁不可用时在 Issue 约定唯一编辑者。
4. 网页改动在 prototype 下运行以下命令。UE5 改动附引擎版本、地图、复测步骤和同机位截图。性能改动附前后数据。
5. 请另一名成员复测。PR 正文填写 `Closes #编号`，通过后合入 main。部分完成只写 `Refs #编号`，保留剩余工作。

```sh
npm ci
npm run build
node scripts/test-entries.mjs
node scripts/test-interiors.mjs
node scripts/test-stable.mjs
node scripts/test-walk.mjs
```

原始照片、录音和密钥留在本地。素材入库前核实授权，移除可识别学生的信息。保留原型的来源与许可文件。使用 Kimi、DeepSeek 等工具时只提供当前任务必需的脱敏片段，优先用于小范围审阅，提交者负责实测。
