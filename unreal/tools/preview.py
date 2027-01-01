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

# World coordinates keep grout lines aligned across the separate road meshes.
def texture(name,compression,srgb):
    task=u.AssetImportTask()
    task.set_editor_property("filename",str(Path(__file__).with_name(name+".jpg")))
    task.set_editor_property("destination_path","/Game/Stone")
    task.set_editor_property("automated",True)
    task.set_editor_property("save",True)
    tools.import_asset_tasks([task])
    tex=task.get_objects()[0]
    tex.set_editor_property("compression_settings",compression)
    tex.set_editor_property("srgb",srgb)
    library.save_loaded_asset(tex)
    return tex

def shader(mat,code,inputs,output_type,y):
    node=edit.create_material_expression(mat,u.MaterialExpressionCustom,-370,y)
    pins=[]
    for name in inputs:
        p=u.CustomInput()
        p.set_editor_property("input_name",name)
        pins.append(p)
    node.set_editor_property("inputs",pins)
    node.set_editor_property("output_type",output_type)
    node.set_editor_property("code",code)
    for name,src in inputs.items():
        assert edit.connect_material_expressions(src,"",node,name)
    return node

stone=tools.create_asset("M_Paving","/Game/CampusMaterials",u.Material,u.MaterialFactoryNew())
pos=edit.create_material_expression(stone,u.MaterialExpressionWorldPosition,-1250,0)
UV=shader(stone,"return (P.xy-float2(0,165))/float2(300,200);",{"P":pos},u.CustomMaterialOutputType.CMOT_FLOAT2,0)
def sample(name,compression,sampler,srgb,y,mat=stone,uv=UV):
    node=edit.create_material_expression(mat,u.MaterialExpressionTextureSample,-750,y)
    node.set_editor_property("texture",texture(name,compression,srgb))
    node.set_editor_property("sampler_type",sampler)
    assert edit.connect_material_expressions(uv,"",node,"UVs")
    return node

tc=u.TextureCompressionSettings
st=u.MaterialSamplerType
diff=sample("Diffuse",tc.TC_DEFAULT,st.SAMPLERTYPE_COLOR,True,0)
normal=sample("nor_dx",tc.TC_NORMALMAP,st.SAMPLERTYPE_NORMAL,False,350)
rough=sample("Rough",tc.TC_MASKS,st.SAMPLERTYPE_MASKS,False,700)
surface=shader(stone,"""
float2 uv=(P.xy-float2(0,165))/float2(60,40);
float2 band=abs(frac(uv/10+.5)-.5)*float2(600,400);
float aa=clamp(length(fwidth(P.xy)),.12,50.);
float strip=smoothstep(6-aa,6+aa,min(band.x,band.y));
float seed=frac(52.982*frac(dot(floor(uv),float2(.06711,.005837))));
float3 tint=lerp(float3(.165,.15,.135),float3(.444,.397,.345),strip);
float value=dot(Albedo.rgb,float3(.3,.6,.1));
float stoneGrain=clamp(pow(max(.0001,value)*18,.66),.40,1.55);
return tint*stoneGrain*(.91+.14*seed);
""",{"P":pos,"Albedo":diff},u.CustomMaterialOutputType.CMOT_FLOAT3,0)
assert edit.connect_material_property(surface,"",u.MaterialProperty.MP_BASE_COLOR)
assert edit.connect_material_property(normal,"RGB",u.MaterialProperty.MP_NORMAL)
assert edit.connect_material_property(rough,"R",u.MaterialProperty.MP_ROUGHNESS)
edit.recompile_material(stone)
library.save_loaded_asset(stone)
road=tools.create_asset("M_Street","/Game/CampusMaterials",u.Material,u.MaterialFactoryNew())
road_pos=edit.create_material_expression(road,u.MaterialExpressionWorldPosition,-1250,0)
road_uv=shader(road,"return P.xy/float2(680,520);",{"P":road_pos},u.CustomMaterialOutputType.CMOT_FLOAT2,0)
asphalt=sample("RoadDiffuse",tc.TC_DEFAULT,st.SAMPLERTYPE_COLOR,True,0,road,road_uv)
road_n=sample("Roadnor_dx",tc.TC_NORMALMAP,st.SAMPLERTYPE_NORMAL,False,350,road,road_uv)
road_r=sample("RoadRough",tc.TC_MASKS,st.SAMPLERTYPE_MASKS,False,700,road,road_uv)
road_color=shader(road,"""
float lane=abs(frac((P.x+2760.)/430.)-.5);
float wear=1.-.18*exp(-pow(abs(lane-.215)*14.,2.));
float joint=abs(frac((P.y+100.)/580.+.5)-.5)*580.;
float aa=clamp(fwidth(P.y),.1,4.);
float seamFade=lerp(.63,1.,smoothstep(0.,aa+.55,joint));
return float3(.83,.95,1.1)*lerp(.075,Albedo.rgb,.8)*wear*seamFade;
""",{"P":road_pos,"Albedo":asphalt},u.CustomMaterialOutputType.CMOT_FLOAT3,0)
assert edit.connect_material_property(road_color,"",u.MaterialProperty.MP_BASE_COLOR)
assert edit.connect_material_property(road_n,"RGB",u.MaterialProperty.MP_NORMAL)
assert edit.connect_material_property(road_r,"R",u.MaterialProperty.MP_ROUGHNESS)
edit.recompile_material(road)
library.save_loaded_asset(road)
pin=u.CustomInput()
pin.set_editor_property("input_name","P")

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
    if rgb=="0x787b80":
        return road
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
import southgate
import campus
import classroom
import labs
gardens=Gardens(spawn)
for line in Path(__file__).with_name("Plaza.inl").read_text().splitlines():
    args = re.fullmatch(r"(Place|StartAt)\((.+)\);",line)
    fields = args[2].split(", ")
    if args[1]=="StartAt":
        spawn(u.PlayerStart, u.Vector(*map(int,fields),105))
        continue
    kind,x,y,z,d,w,h,color,solid = fields
    if color=="0x72936e":
        x,y,d,w=15000,-6500,40400,57500
    is_w2 = color=='0xd6d4c8' and (int(x),int(y))==(8601,6815)
    if is_w2 and Path(__file__).with_name('Wing02.json').exists():
        assert (int(d),int(w),int(h))==(1222,6486,1500), 'Recalibrate wing-05 shell'
        import wing02
        wing02.install(spawn,(int(x),int(y),0))
    elif gardens.add(color,*map(int,(x,y,z,d,w,h))):
        continue
    if color=="0xd6d4c8" and int(h)==1500:
        import wings
        index={(4958,6791):1,(8601,6815):2,(12290,6768):3,
               (4958,-5499):4,(8531,-5922):5,(12173,-5922):6}[int(x),int(y)]
        wings.build(gardens,spawn,meshes["Cube"],material,*map(int,(x,y,d,w)),index)
        if index==1:classroom.build(gardens,spawn,meshes["Cube"],material)
        if index==5:labs.build(gardens,spawn,meshes["Cube"],material)
        continue
    a = spawn(u.StaticMeshActor,u.Vector(float(x),float(y),float(z)))
    comp = a.static_mesh_component
    comp.set_static_mesh(meshes[kind])
    comp.set_material(0,make_flag(int(y),int(z)) if color=="0xde2910" else material(color))
    a.set_actor_scale3d(u.Vector(float(d)/100,float(w)/100,float(h)/100))
    if color in southgate.PROXIES:
        a.set_actor_hidden_in_game(True)
        comp.set_cast_shadow(False)
    a.set_actor_enable_collision(solid=="true")
gardens.finish()
southgate.build(gardens)
campus.build(gardens,spawn,meshes["Cube"],material)
sun = spawn(u.DirectionalLight,u.Vector(0,0,5000),u.Rotator(roll=0,pitch=-38,yaw=73))
sun.light_component.set_mobility(u.ComponentMobility.MOVABLE)
sun.light_component.set_editor_property("atmosphere_sun_light",True)
spawn(u.SkyAtmosphere,u.Vector())
spawn(u.VolumetricCloud,u.Vector())
sky=spawn(u.SkyLight,u.Vector(0,0,350))
sky.light_component.set_mobility(u.ComponentMobility.MOVABLE)
sky.light_component.set_editor_property("real_time_capture",True)
if Path(__file__).with_name("overview.txt").exists():
    base_plane = spawn(u.StaticMeshActor,u.Vector(15000,-6800,-400))
    base_plane.static_mesh_component.set_static_mesh(meshes["Cube"])
    base_plane.static_mesh_component.set_material(0,material("0x293948"))
    base_plane.set_actor_scale3d(u.Vector(1300,1500,1))
    base_plane.set_actor_enable_collision(False)
    camera = spawn(u.CameraActor,u.Vector(-680,-6800,37600),u.Rotator(pitch=-68))
    camera.camera_component.set_editor_property("post_process_blend_weight",1.0)
    settings=u.PostProcessSettings()
    settings.set_editor_property("override_auto_exposure_bias",True)
    settings.set_editor_property("auto_exposure_bias",-0.45)
    camera.camera_component.set_editor_property("post_process_settings",settings)
    camera.set_editor_property("auto_activate_for_player",u.AutoReceiveInput.PLAYER0)
assert level.save_current_level()
u.log("LINCANG_PREVIEW_READY")
