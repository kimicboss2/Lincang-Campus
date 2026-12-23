"""Blender background build. Measurements in cm, south is -X. Interpretive study."""
import bpy,bmesh
from math import sin,cos,pi,exp
from mathutils import Vector
from pathlib import Path
root=Path(__file__).resolve().parent
bpy.ops.wm.read_factory_settings(use_empty=True)
V,F=[],[]
def skin(rows):
    base=len(V)
    n=len(rows[0])
    for row in rows:
        V.extend((x/100,-y/100,z/100) for x,y,z in row)
    for k in range(len(rows)-1):
        p=base+k*n
        for j in range(n):
            i=(j+1)%n
            F.append((p+j,p+i,p+i+n,p+j+n))
    F.extend([tuple(range(base,base+n)),tuple(range(len(V)-n,len(V)))])
def loft(rings,n=32,pleats=0):
    rows=[]
    for x,y,z,a,b,*args in rings:
        row=[]
        for j in range(n):
            t=j*2*pi/n
            f=1+(args[0] if args else 0)*(sin(pleats*t+z*.018)+.36*cos(7*t-z*.03))
            row.append((x+a*f*cos(t),y+b*f*sin(t),z))
        rows.append(row)
    skin(rows)
def stroke(points,n=8):
    rows=[]
    axis=Vector((0,0,1))
    for k,(*p,r) in enumerate(points):
        v=Vector(points[min(k+1,len(points)-1)][:3])-Vector(points[max(k-1,0)][:3])
        v.normalize()
        if abs(axis.dot(v))>.98: axis=Vector((0,1,0))
        u=v.cross(axis).normalized()
        axis=u.cross(v).normalized()
        rows.append([Vector(p)+r*(u*cos(j*2*pi/n)+axis*sin(j*2*pi/n)) for j in range(n)])
    skin(rows)
def oval(x,y,z,a,b,c):
    loft([(x,y,z+sin(i*pi/10)*c,a*cos(i*pi/10),b*cos(i*pi/10)) for i in range(-4,5)],16)
# Flared hem, gathered waist, layered crossover collar
loft([(0,0,126,46,55),(0,0,127,47,56),(0,0,132,47,56),(0,0,134,43,53)],64)
loft([(2,0,z,a,b,f) for z,a,b,f in [(131,43,54,.046),(137,44,54,.094),(149,41,50,.12),(177,36,47,.124),(208,33,40,.095),(228,29,35,.117),(238,28,34,.067),(249,32,37,.035),(276,35,45,.034),(293,32,49,.026),(303,24,38,.02),(309,18,18,0),(311,12,13,0)]],96,14)
loft([(0,0,z,a,b) for z,a,b in [(225,30,37),(227,34,39),(231,33,38),(237,33,38),(239,31,37)]],56)
for s in (-1,1):
    band=[]
    for x,y,z in [(-5,14,306),(-22,21,298),(-33,17,278),(-34,-2,254),(-29,-14,236)]:
        x+=1.8*s
        band.append([(x+slope,s*(y+offset),z-.46*offset) for slope,offset in
                     [(2,-5),(-2,-5),(-3,-4),(-3,3),(-4,4),(-4,5),(2,5)]])
    skin(band)
    # Long hanging outer sleeve and turned cuff
    loft([(x,y*s,z,a,b,f) for x,y,z,a,b,f in [(-15,43,184,4,3,0),(-11,44,189,15,8,.04),(-10,45,204,22,12,.08),(-9,46,239,28,15,.085),(-14,42,261,35,19,.052),(-17,37,275,35,22,.045),(-10,35,294,23,18,.027),(-2,30,302,14,12,0),(-1,28,304,5,5,0)]],56,9)
    loft([(x,y*s,z,a,b,.065) for x,y,z,a,b in [(-22,35,206,5,4),(-30,34,218,12,10),(-41,29,248,15,14),(-48,23,271,16,16),(-51,20,281,12,12),(-50,21,286,5,6)]],48,9)
    for i in range(3):
        stroke([(-49-i,s*(29-i*2),282,1),(-64,s*(23-i*2),275-i*2,2.1),(-60,s*(25-i*2),252-i*4,2.3),(-44,s*32,226-i*3,1.8),(-25,s*36,211-i*2,.5)])
    oval(-55,s*12,278,9,11,7)
# Interlocked hands, separate digits
for i in range(4):
    stroke([(-58,14,283-i*2.5,2),(-65,6,284-i*2.6,1.75),(-66,-3,283-i*2.6,1.55),(-63,-9,281-i*2.5,1.1)])
stroke([(-59,-13,277,3),(-65,-8,284,2.7),(-64,1,286,2),(-61,5,284,1.3)])
# Head inclined towards the entrance
head=len(V)
loft([(-5,0,296,12,14),(-9,0,307,14,14),(-16,0,310,14,13),(-16,0,315,16,15),(-14,0,320,18,17),(-14,0,323,18,17),(-13,0,326,19,18),(-12,0,329,20,18),(-12,0,331,20,18),(-11,0,333,20,18),(-10,0,336,20,18),(-10,0,341,22,18),(-9,0,350,20,18),(-7,0,357,15,14),(-5,0,361,5,6)],72)
for i in range(head,len(V)):
    x,y,z=V[i]
    if x>-.14: continue
    def relief(a,b,w,h):
        return exp(-((abs(y)*100-a)/w)**2-((z*100-b)/h)**2)
    V[i]=(x-.033*relief(10,326,6,5)-.017*relief(6,320,6,4)
          +.012*relief(7,332,5,2)-.018*relief(7,336,6,3),y,z)
loft([(-32,0,321,2,3),(-34,0,323,4.6,4.1),(-35,0,326,4.4,3.8),(-32,0,332,3,2.2),(-30,0,339,1.9,2.6)],24)
for s in (-1,1):
    oval(-9,s*17.5,326,4.4,3.1,8.4)
    oval(-32,s*3,324,3.7,2.4,2.2)
    oval(-29,s*7.4,332,2.4,4.7,1.6)
    for j in [-1,1]:
        stroke([(-31.5,s*3,332,.5),(-32,s*6,332+j*.9,.76),(-30.7,s*9,332+j*.85,.71),(-27,s*13,333,.38)])
    stroke([(-31,s*2,336,1.35),(-32,s*6,337,1.6),(-29,s*11,337.8,1.3),(-24,s*15,336,.35)])
    for j in range(4):
        stroke([(-34,0,322-j*.75,.9),(-36,s*5,321-j*.7,1.1),(-35,s*10,318-j,1.2),(-33,s*14,312-j*2,.4)])
    for j in range(5):
        stroke([(-18+j*2,s*15,345,1.4),(-20+j*1.4,s*17,334,1.6),(-19+j,s*16.5,323,1.4),(-29,s*13,311-j,.7)])
for j in range(3):
    stroke([(-24,-12,341+j*2,.2),(-32,0,341+j*2,.54),(-24,12,341+j*2,.2)])
oval(-32,0,317,3,6,1.4)
loft([(-43,1,287,1,1,0),(-40,0,294,5,8,.08),(-33,0,306,8,14,.08),(-26,0,314,10,16,.05),(-24,0,318,9,14,0)],56,12)
for j in range(-8,9):
    stroke([(-31+.07*j*j,j*1.72,317,1.4),(-38+.09*j*j,j*1.62,310,1.48),(-42+.066*j*j,j*1.28,303,1.26),(-46+.038*j*j,j*.91,296+abs(j)*.6,1),(-44,j*.6,286+abs(j)*1.44,.16)])
loft([(-6,0,343,21,19),(-6,0,349,23,20),(-5,0,355,21,19),(-3,0,362,15,14),(-2,0,364,9,10)],48)
for z,a,b in [(348,23,20),(351,23,20),(364,10,10)]:
    loft([(-6,0,z-1,a,b),(-6,0,z,a+1,b+1),(-6,0,z+1,a,b)],48)
oval(-3,0,370,12,10,9)
for i in range(-5,6):
    stroke([(-12,i*1.35,364,.65),(-17,i*1.55,371-abs(i)*.5,.82),
            (-7,i*1.7,380-abs(i)*.76,.8),(6,i*1.42,377-abs(i)*.5,.8),(8,i*1.4,365,.42)])
stroke([(-2,-17,369,1),(-2,0,369,1.2),(-2,19,369,1.9)])
me=bpy.data.meshes.new('Marble')
me.from_pydata(V,[],F)
bm=bmesh.new()
bm.from_mesh(me)
bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
assert all(e.is_manifold for e in bm.edges)
bm.to_mesh(me)
bm.free()
obj=bpy.data.objects.new('SM_SG_Sage',me)
bpy.context.collection.objects.link(obj)
obj.select_set(True)
bpy.context.view_layer.objects.active=obj
for poly in me.polygons: poly.use_smooth=True
me.materials.append(bpy.data.materials.new('MI_SG_Marble'))
mod=obj.modifiers.new('Carved edges','SUBSURF')
mod.levels=mod.render_levels=1
bpy.ops.export_scene.fbx(filepath=str(root/'FBX'/'SM_SG_Sage.fbx'),use_selection=True,axis_forward='-Y',axis_up='Z',apply_unit_scale=True,apply_scale_options='FBX_SCALE_UNITS',bake_anim=False,mesh_smooth_type='FACE')
