"""Generate the playable preview from the very same centimetre data as C++."""
from pathlib import Path
import unreal as u
import re

level = u.get_editor_subsystem(u.LevelEditorSubsystem)
actors = u.get_editor_subsystem(u.EditorActorSubsystem)
path = "/Game/Campus"
if u.EditorAssetLibrary.does_asset_exist(path):
    raise RuntimeError("Use a fresh preview project to avoid overwriting edits")
assert level.new_level(path)
spawn = actors.spawn_actor_from_class
library = u.EditorAssetLibrary
meshes = {k: u.load_asset("/Engine/BasicShapes/" + k) for k in ("Cube","Cylinder","Sphere")}
palette = {}
tools = u.AssetToolsHelpers.get_asset_tools()
edit = u.MaterialEditingLibrary
base = tools.create_asset("M_Campus", "/Game/CampusMaterials", u.Material, u.MaterialFactoryNew())
tint = edit.create_material_expression(base,u.MaterialExpressionVectorParameter,-400,0)
tint.set_editor_property("parameter_name","Color")
assert edit.connect_material_property(tint,"",u.MaterialProperty.MP_BASE_COLOR)
edit.recompile_material(base)
library.save_loaded_asset(base)

stone = tools.create_asset("M_Paving", "/Game/CampusMaterials", u.Material, u.MaterialFactoryNew())
pos = edit.create_material_expression(stone,u.MaterialExpressionWorldPosition,-700,0)
surface = edit.create_material_expression(stone,u.MaterialExpressionCustom,-360,0)
pin = u.CustomInput()
pin.set_editor_property("input_name","P")
surface.set_editor_property("inputs",[pin])
surface.set_editor_property("output_type",u.CustomMaterialOutputType.CMOT_FLOAT3)
surface.set_editor_property("code", """
float2 p=P.xy-float2(0,165);
float2 cell=float2(60,40);
float2 uv=p/cell;
float2 tile=floor(uv);
float2 dist=abs(frac(uv+0.5)-0.5)*cell;
float2 band=abs(frac(uv/10+0.5)-0.5)*cell*10;
float aa=max(0.08,length(fwidth(p)));
float edge=smoothstep(0.0,0.28+aa,min(dist.x,dist.y));
float strip=smoothstep(7-aa,7+aa,min(band.x,band.y));
float seed=frac(52.982*frac(dot(tile,float2(0.06711,0.005837))));
float grit=frac(52.982*frac(dot(floor(p*1.5),float2(0.06711,0.005837))));
float3 c=lerp(float3(.265,.24,.208),float3(.48,.427,.368),strip);
return c*((.86+.18*seed+.18*(grit-.5)*saturate(1-aa))*(.95+.035*sin(p.x*.037+sin(p.y*.04))+.024*cos(p.y*.026+p.x*.019)))*(1-.35*(1-edge)*saturate(.65/aa));
""")
assert edit.connect_material_expressions(pos,"",surface,"P")
assert edit.connect_material_property(surface,"",u.MaterialProperty.MP_BASE_COLOR)
edit.recompile_material(stone)
library.save_loaded_asset(stone)

# Five stars in a 30 by 20 coordinate system. Derive the origin from the mesh.
def make_flag(y,z):
    flag = tools.create_asset("M_Flag", "/Game/CampusMaterials", u.Material, u.MaterialFactoryNew())
    wp = edit.create_material_expression(flag,u.MaterialExpressionWorldPosition,-700,0)
    ink = edit.create_material_expression(flag,u.MaterialExpressionCustom,-360,0)
    ink.set_editor_property("inputs",[pin])
    ink.set_editor_property("output_type",u.CustomMaterialOutputType.CMOT_FLOAT3)
    ink.set_editor_property("code", """
    float2 q=float2((P.y-YMIN)*.1,(ZMAX-P.z)*.1);
    float2 centres[5]={float2(5,5),float2(10,2),float2(12,4),float2(12,7),float2(10,9)};
    float mask=0;
    [unroll] for(int i=0;i<5;i++){
        float2 v=q-centres[i];
        float2 ray=i==0 ? float2(0,-1) : normalize(centres[0]-centres[i]);
        float angle=abs(frac(atan2(v.y*ray.x-v.x*ray.y,dot(v,ray))/1.25663706+.5)-.5)*1.25663706;
        float r=(i==0?3.0:1.0)*.309017/cos(1.25663706-angle);
        mask=max(mask,1-smoothstep(r-.035,r+.035,length(v)));
    }
    return lerp(float3(.73,.022,.005),float3(1,.82,0),mask);
    """.replace("YMIN",str(y-150)).replace("ZMAX",str(z+100)))
    assert edit.connect_material_expressions(wp,"",ink,"P")
    assert edit.connect_material_property(ink,"",u.MaterialProperty.MP_BASE_COLOR)
    edit.recompile_material(flag)
    library.save_loaded_asset(flag)
    return flag

def material(rgb):
    if rgb=="0xd6cabc":
        return stone
    if rgb not in palette:
        name = "MI_" + rgb[2:]
        mat = tools.create_asset(name, "/Game/CampusMaterials", u.MaterialInstanceConstant, u.MaterialInstanceConstantFactoryNew())
        u.MaterialEditingLibrary.set_material_instance_parent(mat, base)
        c = [int(rgb[i:i+2],16)/255 for i in (2,4,6)]
        color = u.LinearColor(*[v/12.92 if v<=0.04045 else ((v+0.055)/1.055)**2.4 for v in c],1)
        u.MaterialEditingLibrary.set_material_instance_vector_parameter_value(mat,"Color",color)
        u.MaterialEditingLibrary.update_material_instance(mat)
        library.save_loaded_asset(mat)
        palette[rgb] = mat
    return palette[rgb]

import sys
sys.path.insert(0,str(Path(__file__).parent))
from gardens import Gardens
gardens=Gardens(spawn)
for line in Path(__file__).with_name("Plaza.inl").read_text().splitlines():
    args = re.fullmatch(r"(Place|StartAt)\((.+)\);",line)
    fields = args[2].split(", ")
    if args[1]=="StartAt":
        spawn(u.PlayerStart, u.Vector(*map(int,fields),105))
        continue
    kind,x,y,z,d,w,h,color,solid = fields
    if gardens.add(color,*map(int,(x,y,z,d,w,h))):
        continue
    a = spawn(u.StaticMeshActor,u.Vector(float(x),float(y),float(z)))
    comp = a.static_mesh_component
    comp.set_static_mesh(meshes[kind])
    comp.set_material(0,make_flag(int(y),int(z)) if color=="0xde2910" else material(color))
    a.set_actor_scale3d(u.Vector(float(d)/100,float(w)/100,float(h)/100))
    a.set_actor_enable_collision(solid=="true")
gardens.finish()
sun = spawn(u.DirectionalLight,u.Vector(0,0,5000),u.Rotator(roll=0,pitch=-34,yaw=59))
sun.light_component.set_mobility(u.ComponentMobility.MOVABLE)
sun.light_component.set_editor_property("atmosphere_sun_light",True)
spawn(u.SkyAtmosphere,u.Vector())
spawn(u.VolumetricCloud,u.Vector())
sky=spawn(u.SkyLight,u.Vector(0,0,350))
sky.light_component.set_mobility(u.ComponentMobility.MOVABLE)
sky.light_component.set_editor_property("real_time_capture",True)
assert level.save_current_level()
u.log("LINCANG_PREVIEW_READY")
