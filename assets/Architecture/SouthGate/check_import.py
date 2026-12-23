"""UE 5.9 Python commandlet. Place beside the five FBX files in a scratch project."""
from pathlib import Path
import unreal as u
from uuid import uuid4
dest='/Game/Test_'+uuid4().hex[:8]
meshes={}
for file in sorted(Path(__file__).parent.glob('SM_SG_*.fbx')):
    job=u.AssetImportTask()
    job.set_editor_property("filename",str(file))
    job.set_editor_property("automated",True)
    job.set_editor_property("destination_path",dest)
    u.AssetToolsHelpers.get_asset_tools().import_asset_tasks([job])
    mesh,=[o for o in job.get_objects() if isinstance(o,u.StaticMesh)]
    box=mesh.get_bounding_box()
    meshes[file.stem]=box
    u.log("SG_CHECK "+file.stem+" "+str(box.min)+" "+str(box.max))
assert len(meshes)==5
wall=meshes['SM_SG_NameWall']
assert abs(wall.max.y-wall.min.y-1668)<1 and abs(wall.max.z-349)<1
assert meshes["SM_SG_Planter"].max.x<-100
assert meshes["SM_SG_SchoolName"].max.x<-85
u.log("SG_CHECK PASS")
