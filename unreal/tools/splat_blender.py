"""Blender 5.3 point editor for the three native UE splat assets.
Object locations separate the assets for editing. Export uses local vertices in metres.
"""
import bpy
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from campus_splats import generators,props,write

fields=props.split()[3:]

def preview(obj):
    # The viewport uses coloured point proxies. UE performs the Gaussian rendering.
    group=bpy.data.node_groups.new(obj.name+' centres','GeometryNodeTree')
    for direction in ('INPUT','OUTPUT'):
        group.interface.new_socket(name='Geometry',in_out=direction,socket_type='NodeSocketGeometry')
    nodes=group.nodes
    link=group.links.new
    entry=nodes.new('NodeGroupInput')
    exit_node=nodes.new('NodeGroupOutput')
    points=nodes.new('GeometryNodeMeshToPoints')
    points.inputs['Radius'].default_value={'SilverDome':.033,'PineCrown':.058,'PitchGrass':.07}[obj.name]
    entry.location=(-450,0)
    points.location=(-200,0)
    exit_node.location=(250,0)
    link(entry.outputs[0],points.inputs['Mesh'])
    link(points.outputs['Points'],exit_node.inputs[0])
    modifier=obj.modifiers.new('Point preview','NODES')
    modifier.node_group=group
    obj.color={'SilverDome':(.73,.77,.81,1),'PineCrown':(.055,.18,.035,1),'PitchGrass':(.19,.33,.07,1)}[obj.name]

def build(dest):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    for name,fn in generators.items():
        rows=list(fn())
        mesh=bpy.data.meshes.new(name)
        mesh.from_pydata([(r[2],r[0],-r[1]) for r in rows],[],[])
        for j,key in enumerate(fields,3):
            attr=mesh.attributes.new(key,'FLOAT','POINT')
            attr.data.foreach_set('value',[r[j] for r in rows])
        obj=bpy.data.objects.new(name,mesh)
        bpy.context.scene.collection.objects.link(obj)
        obj.location.x={'SilverDome':-6,'PineCrown':1,'PitchGrass':10}[name]
        preview(obj)
    for area in bpy.context.screen.areas:
        if area.type=='VIEW_3D':
            view=area.spaces.active
            view.shading.color_type='OBJECT'
            view.region_3d.view_distance=25
            view.region_3d.view_location=(3,0,2)
    bpy.ops.wm.save_as_mainfile(filepath=str(dest))

def export(dest):
    dest.mkdir(exist_ok=True,parents=True)
    for name in generators:
        obj=bpy.data.objects[name]
        mesh=obj.data
        assert len(mesh.vertices)>0 and all(key in mesh.attributes for key in fields)
        def rows():
            for i,v in enumerate(mesh.vertices):
                x,y,z=v.co
                yield (y,-z,x,*(mesh.attributes[key].data[i].value for key in fields))
        print(name,write(dest/(name+'.ply'),rows()))

mode,target=sys.argv[sys.argv.index('--')+1:]
if mode=='build':build(Path(target).resolve())
elif mode=='export':export(Path(target).resolve())
else:raise ValueError('Expected build or export')
