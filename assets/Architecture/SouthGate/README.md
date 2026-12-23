# 南门校名墙 · 2026 复原工作稿

[Blender 源文件](Blender/SG_NameWall.blend) · [预览](Wall.png) · [FBX 组件](FBX)

![墙体与字样](Wall.png)

以南门现有 UE 预览的尺寸为基准。校名字形使用本机楷体的轮廓，屏幕文字来自 2024 年参考照片，均可替换。此版本仅含校名墙和花池构件，植株、两翼石墙及门卫室另行组装。2026 年的实际显示内容和实测尺寸未确认。

## 使用

- 先运行 git lfs pull。编辑前锁定 Blender/SG_NameWall.blend。Blender 5.3.1 采用米制，金字和屏幕每个字都保留可编辑曲线。Studio 集合只用于渲染。
- FBX 共有五件，NameWall、SchoolName、LEDFrame、LEDMessage、Planter。轴心统一为墙体底部中心，全部放到 UE 南门原点，旋转为零、缩放为一，正面朝 −X。不要单独居中。UE 蓝图预览通过 southgate.py 导入这五件网格，保留花卉及碰撞代理。
- 在独立 UE 5.9 测试工程用 check_import.py 验证五个网格，实测主体宽 1668 cm、高 349 cm，花池位于 −X。脚本与五件 FBX 放同一目录，在启用 PythonScriptPlugin 的测试工程运行 PythonScript 命令。只检查导入和包围盒，不保存地图。程序化 Blender 材质需在 UE 重新绑定，UV 为米制平铺，未制作独立烘焙光照 UV。
- Windows PowerShell 7 下运行 ./Build.ps1 -Blender 'D:\blender.exe' 可重新生成。请按本机实际路径调整。依赖仓库 unreal/tools/Lettering.ps1 和本机中文字体。重建会覆盖同名源文件、FBX 和渲染图，手工精修请另存副本或先提交版本。字体文件不随项目分发。

## 孔子像

校名墙之外单独加载 SM_SG_Sage.fbx。雕像正面朝 −X，轴心位于底座下方地平面。UE 放置点为 (2784, 118, 0) 厘米。石像本体高约 2.53 米，黑色底座及题字由预览地图生成。Sage.png 为 Blender 灰模预览。面部、手势、衣冠及题字为暂定复原，待现场正侧面照片核对。

重建时在本目录使用 blender -b --factory-startup --python-exit-code 1 -P sage.py。脚本覆盖同名 FBX，先锁定该文件。源网格由多个相交的闭合部件构成，供游戏展示使用。
Detail.png 展示第二版头部及手部灰模。眼窝、鼻翼和唇形共用连续面，手部单独体素重建后平滑。造型为参考性复原，未采用实物扫描。
