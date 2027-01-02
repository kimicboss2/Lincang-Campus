"""Add removable greybox context to a copy of the Blender shell. Never export this collection."""
import bpy,sys
from pathlib import Path
scene=bpy.context.scene
col=bpy.data.collections.new('REF - UE walkable core - DO NOT EXPORT')
scene.collection.children.link(col)
verts=[]
faces=[]
def block(x,y,z,d,w,h):
    n=len(verts)
    for k in (-1,1):
        for i,j in ((-1,-1),(1,-1),(1,1),(-1,1)):
            verts.append(((x+i*d/2)/100,(-y+j*w/2)/100,(z+k*h/2)/100))
    for f in [(0,3,2,1),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)]:
        faces.append(tuple(n+i for i in f))
s=643.8
half=s-4
start=-3243
for c,r in [(-4.5*s,260),(-3*s,half),(2*s,half),(4.5*s,260),(3243,0)]:
    block(0,(start+c-r)/2,750,1222,c-r-start,1500)
    start=c+r
block(0,0,1470,1222,6486,60)
for level in range(4):
    z=30+360*level
    for sy in (-4.5*s,4.5*s):
        block(0,sy-5,z+165,678,10,330)
        block(602,sy,z+158,18,520,316)
        for sign in [-1,1]:block(sign*475.5,sy,z-15,271,520,30)
        block(0,sy+130,z-15,680,260,30)
        if not level:block(0,sy-130,z-15,680,260,30)
        if level<3:
            for j in range(20):block(-323+j*34,sy-130,z+8+18*j,34,250,20)
    for c in (-3*s,2*s):
        block(0,c,z-15,1222,2*half,30)
        block(0,c,z+323,1222,2*half,14)
        for x,width in [(601,2*half-28),(-601,2*(half-280))]:
            block(x,c,z+46,20,width,92)
            block(x,c,z+294,20,width,44)
            for j in range(11):block(x,c+width*(j/10-.5),z+182,12,5,180)
            for t in (93,233,271):block(x,c,z+t,12,width,6)
        for sign in (-1,1):
            block(0,c+sign*(half-7),z+158,1222,14,316)
            block(-601,c+sign*(half-60),z+158,20,120,316)
            block(-601,c+sign*(half-200),z+275,20,160,82)
mesh=bpy.data.meshes.new('UE shell reference')
mesh.from_pydata(verts,[],faces)
mesh.materials.append(bpy.data.materials['W2_Tile'])
obj=bpy.data.objects.new('REF_Wing02_Core',mesh)
col.objects.link(obj)
obj.hide_select=True
for o in scene.objects:
    if o.name.startswith('SM_LC_'):
        assert o.data.uv_layers.active
        o.data.calc_tangents()
        assert all(loop.tangent.length>.99 for loop in o.data.loops)
        o.data.free_tangents()
assert len(scene.objects)==5
bpy.ops.wm.save_as_mainfile(filepath=str(Path(sys.argv[-1]).resolve()))
