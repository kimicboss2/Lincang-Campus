"""Build a native editable Blender asset and common-origin UE meshes.
Run via Build.ps1. Local +X north, -Y east, Z up. Dimensions in metres.
"""
from pathlib import Path
import bpy, bmesh, json, math
from mathutils import Vector
from math import pi
root=Path(__file__).resolve().parent
fbx=root/'FBX'
fbx.mkdir(exist_ok=True)
src=root/'Blender'
src.mkdir(exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
scene.unit_settings.system='METRIC'
scene.unit_settings.scale_length=1
groups={}
def group(name):
    c=bpy.data.collections.new(name)
    scene.collection.children.link(c)
    groups[name]=c
    return c

def finish(name,color,metal=0,rough=.5,grain=0,light=0):
    m=bpy.data.materials.new(name)
    m.use_nodes=True
    m.diffuse_color=(*color,1)
    n=m.node_tree.nodes
    link=m.node_tree.links.new
    bs=n.get('Principled BSDF')
    bs.inputs['Base Color'].default_value=(*color,1)
    bs.inputs['Metallic'].default_value=metal
    bs.inputs['Roughness'].default_value=rough
    if light:
        bs.inputs['Emission Color'].default_value=(*color,1)
        bs.inputs['Emission Strength'].default_value=light
    if grain:
        coord=n.new('ShaderNodeTexCoord')
        coord.location=(-940,0)
        noise=n.new('ShaderNodeTexNoise')
        noise.location=(-730,0)
        noise.inputs['Scale'].default_value=grain
        noise.inputs['Detail'].default_value=4
        link(coord.outputs['Object'],noise.inputs['Vector'])
        ramp=n.new('ShaderNodeValToRGB')
        ramp.location=(-430,180)
        for elem,f in zip(ramp.color_ramp.elements,[.58,1.26]):
            elem.color=(*(v*f for v in color),1)
        link(noise.outputs['Fac'],ramp.inputs['Fac'])
        link(ramp.outputs[0],bs.inputs['Base Color'])
        bump=n.new('ShaderNodeBump')
        bump.location=(-300,-220)
        bump.inputs['Distance'].default_value=.0013
        bump.inputs['Strength'].default_value=.32
        link(noise.outputs['Fac'],bump.inputs['Height'])
        link(bump.outputs['Normal'],bs.inputs['Normal'])
    return m

stone=finish('MI_SG_Granite',(.49,.465,.418),rough=.49,grain=115)
slate=finish('MI_SG_Plinth',(.113,.099,.092),rough=.45,grain=95)
seam=finish('MI_SG_Joints',(.079,.074,.068),rough=.8)
brass=finish('MI_SG_Brass',(.91,.53,.135),metal=.83,rough=.31)
black=finish('MI_SG_Frame',(.022,.024,.031),metal=.46,rough=.38)
display=finish('MI_SG_Panel',(.009,.006,.009),rough=.6)
led=finish('MI_SG_LED',(.99,.043,.009),light=4.8)
soil=finish('MI_SG_Soil',(.056,.026,.014),rough=.94,grain=50)

def box(label,x,y,z,d,w,h,mat,bevel=.005):
    # Author in UE axis order. Reflect only the centre for Blender handedness.
    bm=bmesh.new()
    bmesh.ops.create_cube(bm,size=1)
    bmesh.ops.scale(bm,vec=(d,w,h),verts=list(bm.verts))
    me=bpy.data.meshes.new(label)
    bm.to_mesh(me)
    bm.free()
    obj=bpy.data.objects.new(label,me)
    c.objects.link(obj)
    obj.location=(x,-y,z)
    me.materials.append(mat)
    if bevel:
        mod=obj.modifiers.new('Edge radius','BEVEL')
        mod.width=min(bevel,min(d,w,h)*.24)
        mod.segments=3
        mod.harden_normals=True
        obj.modifiers.new('Face normals','WEIGHTED_NORMAL')
    return obj

glyphs=json.loads((root/'generated.local').read_text(encoding='utf-8-sig'))
def inscription(text,x,z,scale,pitch,depth,mat):
    for index,ch in enumerate(text):
        if ch==' ':
            continue
        data=bpy.data.curves.new('Outline_'+ch,'CURVE')
        data.dimensions='2D'
        data.fill_mode='BOTH'
        data.extrude=depth/2
        data.bevel_depth=.0018 if mat==brass else .00045
        data.bevel_resolution=2
        pts=glyphs[ch]
        xs,ys,_=zip(*pts)
        mx,my=(max(xs)+min(xs))/2,(max(ys)+min(ys))/2
        for a,b,k in pts:
            if k==0:
                path=data.splines.new('POLY')
                path.use_cyclic_u=True
            else:
                path.points.add(1)
            path.points[-1].co=((a-mx)*scale/256,(my-b)*scale/256,0,1)
        o=bpy.data.objects.new(f'{index:02d}_'+ch,data)
        c.objects.link(o)
        o.location=(x,-(index-(len(text)-1)*.5)*pitch,z)
        o.rotation_euler=(pi/2,0,-pi/2)
        data.materials.append(mat)

c=group('SM_SG_NameWall')
box('Footing',0,0,.14,2.06,16.64,.28,slate,.012)
box('Plinth',0,0,.432,2.02,16.60,.296,slate,.008)
box('Sill',0,0,.645,2.10,16.68,.13,stone,.012)
box('Core',0,0,2.032,1.62,16.04,2.644,seam)
for sign in [-1,1]:
    for i in range(16):
        for j in range(2):
            box(f'Granite_{sign}_{i:02d}_{j}',sign*.835,i-7.5,1.154+j*.88,.05,.995,.874,stone,.003)
        if sign>0:
            box(f'Back_{i:02d}',.835,i-7.5,2.912,.05,.995,.881,stone,.003)
    box('End return',0,sign*8.123,2.032,1.793,.206,2.644,stone,.009)
box('Drip reveal',0,0,3.375,1.84,16.48,.042,slate)
box('Coping',0,0,3.443,1.94,16.55,.094,stone,.011)
c=group('SM_SG_SchoolName')
inscription('临沧市第一中学',-.906,1.626,1.49,2.12,.09,brass)
c=group('SM_SG_LEDFrame')
box('Recess',-.85,0,2.912,.08,16.034,.878,black)
box('Matrix',-.896,0,2.912,.012,15.926,.79,display,.002)
for s in [-1,1]:
    box('Horizontal trim',-.909,0,2.912+s*.418,.046,16.04,.042,black)
    box('Side trim',-.909,s*7.991,2.912,.046,.052,.793,black)
c=group('SM_SG_LEDMessage')
inscription('爱国  敬业  诚信  友善',-.911,2.912,.76,1.03,.016,led)
c=group('SM_SG_Planter')
box('Base',-1.72,0,.13,1.30,16.72,.26,slate,.009)
box('Soil',-1.72,0,.326,1.109,16.476,.132,soil)
for s in [-1,1]:
    box('End cap',-1.72,s*8.304,.347,1.35,.11,.174,stone)
    for i in range(15):
        box('Kerb',-1.72+s*.611,(i-7)*1.1,.347,.116,1.094,.174,stone)

studio=group('Studio')
def aim(o,pos,target):
    o.location=pos
    o.rotation_euler=(Vector(target)-Vector(pos)).to_track_quat('-Z','Y').to_euler()
camera=bpy.data.objects.new('Street',bpy.data.cameras.new('Street'))
studio.objects.link(camera)
aim(camera,(-23,-5.5,4.55),(0,0,1.67))
camera.data.lens=43
scene.camera=camera
def lamp(name,kind,pos,power,size):
    l=bpy.data.lights.new(name,kind)
    l.energy=power
    if kind=='AREA':
        l.shape='DISK'
        l.size=size
    else:
        l.angle=.05
    obj=bpy.data.objects.new(name,l)
    studio.objects.link(obj)
    aim(obj,pos,(0,0,1.4))
lamp('Sun','SUN',(-6,5,9),2.4,1)
lamp('Softbox','AREA',(-8,3,6),1200,10)
scene.world=bpy.data.worlds.new('Overcast')
scene.world.use_nodes=True
scene.world.node_tree.nodes.get('Background').inputs[0].default_value=(.65,.72,.86,1)
scene.render.engine='CYCLES'
scene.cycles.samples=10
scene.cycles.use_denoising=True
scene.render.resolution_x=1440
scene.render.resolution_y=480
scene.render.resolution_percentage=100
scene.render.filepath='//../Wall.png'
scene.render.film_transparent=False
for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type=='VIEW_3D':
            area.spaces.active.region_3d.view_perspective='CAMERA'
            area.spaces.active.overlay.show_overlays=False
            area.spaces.active.shading.color_type='MATERIAL'
            area.spaces.active.shading.show_cavity=True
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(src/'SG_NameWall.blend'))
# Consolidate evaluated geometry only in the transient export scene.
ctx=bpy.context
for name,collection in groups.items():
    if name=='Studio':
        continue
    bpy.ops.object.select_all(action='DESELECT')
    deps=ctx.evaluated_depsgraph_get()
    copies=[]
    for o in list(collection.objects):
        data=bpy.data.meshes.new_from_object(o.evaluated_get(deps))
        data.transform(o.matrix_world)
        tmp=bpy.data.objects.new('Part',data)
        scene.collection.objects.link(tmp)
        copies.append(tmp)
        tmp.select_set(True)
    ctx.view_layer.objects.active=copies[0]
    if len(copies)>1:
        bpy.ops.object.join()
    obj=ctx.view_layer.objects.active
    obj.name=name
    mesh=obj.data
    bm=bmesh.new()
    bm.from_mesh(mesh)
    bmesh.ops.triangulate(bm,faces=list(bm.faces))
    bm.to_mesh(mesh)
    bm.free()
    mesh.update()
    uv=mesh.uv_layers.active or mesh.uv_layers.new(name='UV0')
    for poly in mesh.polygons:
        axis=max(range(3),key=lambda i:abs(poly.normal[i]))
        for i in poly.loop_indices:
            x,y,z=mesh.vertices[mesh.loops[i].vertex_index].co
            uv.data[i].uv=((-y,z),(x,z),(x,-y))[axis]
    print('EXPORT',name,tuple(round(v,3) for v in obj.dimensions),len(mesh.polygons))
    bpy.ops.export_scene.fbx(filepath=str(fbx/(name+'.fbx')),use_selection=True,
        object_types={'MESH'},axis_forward='-Y',axis_up='Z',apply_unit_scale=True,
        apply_scale_options='FBX_SCALE_UNITS',bake_anim=False,add_leaf_bones=False,
        mesh_smooth_type='FACE',use_tspace=True)
    bpy.data.objects.remove(obj,do_unlink=True)
bpy.ops.render.render(write_still=True)
