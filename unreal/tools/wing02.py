"""Import the four Blender parts with the shared wing-05 local pivot."""
import unreal as u
from pathlib import Path
import json
from southgate import finish_material

def install(spawn,origin):
    folder=Path(__file__).parent
    info=json.loads((folder/'Wing02.json').read_text())
    dest='/Game/Wing02/V'+str(info['revision'])
    mats={}
    for part in info['triangles']:
        name='SM_LC_W05_'+part
        task=u.AssetImportTask()
        for k,v in dict(filename=str(folder/(name+'.fbx')),automated=True,save=True,destination_path=dest).items():
            task.set_editor_property(k,v)
        u.AssetToolsHelpers.get_asset_tools().import_asset_tasks([task])
        mesh,=[o for o in task.get_objects() if isinstance(o,u.StaticMesh)]
        bounds=mesh.get_bounding_box()
        u.log('W2_BOUNDS '+name+' '+str(bounds.min)+' '+str(bounds.max))
        if part=='Gallery':assert -860<bounds.min.x<-840 and abs(bounds.max.y-3243)<3
        actor=spawn(u.StaticMeshActor,u.Vector(*origin))
        actor.set_actor_label(name)
        actor.set_folder_path('Teaching02/Blender')
        comp=actor.static_mesh_component
        comp.set_static_mesh(mesh)
        actor.set_actor_enable_collision(False)
        for i,slot in enumerate(comp.get_material_slot_names()):
            key=str(slot).removeprefix('W2_')
            if key not in mats:
                color,m,r=info['palette'][key]
                rgb=[(int(color[n:n+2],16)/255)**2.2 for n in (0,2,4)]
                mats[key]=finish_material('M_W2_'+str(info['revision'])+'_'+key,m,r,False,rgb)
            comp.set_material(i,mats[key])
    u.log('W2_INSTALLED '+str(info['revision'])+' '+str(list(mats)))
    # Keep stair and corridor blockers from wings.py. Only add the projecting end walls.
    for side in (-1,1):
        for x,width,depth in [(-100,1450,28),(-103,580,101)]:
            actor=spawn(u.StaticMeshActor,u.Vector(origin[0]+x,origin[1]+side*(3243+depth/2),750))
            actor.set_actor_label('Wing02_EndCollision')
            actor.static_mesh_component.set_static_mesh(u.load_asset('/Engine/BasicShapes/Cube'))
            actor.set_actor_scale3d(u.Vector(width/100,depth/100,15))
            actor.set_actor_hidden_in_game(True)
            actor.static_mesh_component.set_cast_shadow(False)
            actor.set_actor_enable_collision(True)
