"""Blender background build. Run from unreal/ with blender -b -t 4 -P tools/shore_blender.py.
Coordinates in centimetres. The bushes are designed splats, not a photogrammetric survey.
"""
import bpy, math, json, random, struct, sys
from pathlib import Path
from math import sin, cos, pi, log
out=Path(__file__).resolve().parent
scene=bpy.context.scene
def export():
    meshes=[]
    for obj in scene.objects:
        if obj.type!='MESH' or 'tint' not in obj:continue
        verts=[[round(c,3) for c in obj.matrix_world@v.co] for v in obj.data.vertices]
        faces=[list(reversed(f.vertices[:])) for f in obj.data.polygons]
        assert all(len(f)==4 for f in faces)
        meshes.append([obj['tint'],verts,faces])
    assert meshes, 'No mesh objects with the tint property'
    (out/'Swan.json').write_text(json.dumps(meshes,separators=(',',':')),encoding='utf8')

if '--' in sys.argv and sys.argv[-1]=='--export-edited':
    bpy.context.view_layer.update()
    export()
    print('SWAN_EXPORTED')
    raise SystemExit(0)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
scene.unit_settings.scale_length=.01
def loft(name, color, rows, sides=16):
    verts=[]; faces=[]
    for j,(x,y,z,rx,ry) in enumerate(rows):
        for i in range(sides):
            a=i*2*pi/sides
            verts.append((x+rx*cos(a),y+ry*sin(a),z))
            if j:
                u=j*sides+i; v=j*sides+(i+1)%sides
                faces.append((u-sides,v-sides,v,u))
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata(verts,[],faces)
    mesh.update()
    obj=bpy.data.objects.new(name,mesh)
    scene.collection.objects.link(obj)
    mat=bpy.data.materials.new(name)
    mat.diffuse_color=tuple((int(color[i:i+2],16)/255)**2.2 for i in (0,2,4))+(1,)
    mesh.materials.append(mat)
    obj['tint']=color
    for poly in mesh.polygons:poly.use_smooth=True
loft('Body','191d26',[(0,0,-9,.1,.1),(0,0,0,36,19),(-3,0,10,41,22),(-2,0,19,33,17),(0,0,24,21,12),(2,0,26,.1,.1)])
loft('Neck','151820',[(24,0,9,11,10),(29,0,18,9,8),(33,0,26,6,6),(34,0,35,4.6,4.8),(31,0,44,4.4,4.7),(28,0,52,4.3,4.4),(28,0,60,4.4,4.5),(31,0,66,5,5),(36,0,69,6,5),(38,0,72,4,4)])
loft('Head','171922',[(38,0,63,.1,.1),(39,0,65,7,5),(38,0,70,9,6),(37,0,75,6,5),(37,0,77,.1,.1)])
loft('Bill','ca3632',[(55,0,60,.2,.2),(54,0,62,4,2.6),(49,0,65,6,3.3),(45,0,69,4,3),(44,0,71,.1,.1)])
loft('Bill stripe','ebe4cc',[(54,0,61.8,4.2,2.7),(52.5,0,63,5.1,3.1)])
for s in [-1,1]:
    for j in range(5):
        x=-23+j*8;y=s*(12+j*.8)
        loft('Wing','272b34' if j%2 else '21242e',[(x,y,7,10,4),(x,y,15,16,6),(x-7,y,22,12,4),(x-18,y,29-j,.1,.1)],10)
    loft('Eye','b87545',[(42,5*s,69,.2,.2),(42,5*s,70,1.2,1.25),(42,5*s,71,.2,.2)],8)
bpy.context.view_layer.update()
export()
# Layered lakeside foliage in local space. UE's PLY importer assumes RDF metres.
rng=random.Random(993)
points=[]; data=bytearray()
for j in range(38):
    x,y,z=rng.uniform(-.42,.42),rng.uniform(-2.3,2.3),rng.uniform(.18,.68)
    for i in range(95):
        a=rng.random()*2*pi;r=.34*rng.random()**.45
        dx=x+cos(a)*r;dy=y+sin(a)*r;dz=max(.04,z+.21-r*r*1.6+rng.uniform(-.17,.1))
        points.append((dx*100,dy*100,dz*100))
        v=rng.uniform(.45,1)*(.67+dz*.4)
        dc=[(c*v-.5)/.28209479 for c in (.36,.54,.135)]
        data.extend(struct.pack('<14f',dy,-dz,dx,1.55,log(.054),log(.032),log(.048),1,0,0,0,*dc))
names='x y z opacity scale_0 scale_1 scale_2 rot_0 rot_1 rot_2 rot_3 f_dc_0 f_dc_1 f_dc_2'
header='ply\nformat binary_little_endian 1.0\nelement vertex %d\n'%len(points)+''.join('property float '+k+'\n' for k in names.split())+'end_header\n'
(out/'BankShrub.ply').write_bytes(header.encode()+data)
cloud=bpy.data.meshes.new('Bank splat centres')
cloud.from_pydata(points,[],[])
bush=bpy.data.objects.new('Bank splat centres',cloud)
scene.collection.objects.link(bush)
bush.hide_set(True)
if '--' in sys.argv:bpy.ops.wm.save_as_mainfile(filepath=sys.argv[-1])
print('SHORE_READY',len(points))
