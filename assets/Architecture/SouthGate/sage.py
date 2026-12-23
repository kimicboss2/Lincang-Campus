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
hand_v,hand_f=len(V),len(F)
for s in (-1,1):
    # Wrists taper into cuffs. Left hand wraps diagonally around the right fist.
    stroke([(-50,s*21,275,6.4),(-55,s*14,277,5.7),(-57,s*9,278,6.3)])
oval(-56,-3,278,6.5,8.3,6.6)
loft([(-59,9,271,2,3),(-60,8,273,4,6),(-61,7,278,5,8),
      (-60,8,283,4.5,7),(-58,10,285,2,4)])
for j,(base,end,r) in enumerate([(284,-8,1.68),(281.4,-10,1.8),(278.5,-9,1.65),(275.8,-6,1.39)]):
    y=3+j*.67
    stroke([(-57,16,base-4,r*1.65),(-61,11,base-2,r*1.76),(-64,7,base-.9,r*1.48),
            (-65,y,base,r*1.28),(-65.6,y-1,base,r*1.36),
            (-65.4,(y+end)*.5,base-.7,r),(-65,(y+end)*.5-1,base-1,r*1.09),
            (-64,end+2,base-1.6-j*.36,r*.92),(-62.6,end,base-2.6-j*.45,r*.85),
            (-60.9,end-.4,base-3.7-j*.45,.71)],12)
stroke([(-57,-13,278,4.6),(-60,-9,282,3.5),(-62,-6,286,2.7),
        (-61,-3,286.8,2.26),(-59,1,286,1.99),(-57,3,284,1.23)],12)
stroke([(-56,13,280,4),(-55,7,284,3),(-55,1,285,2.3),(-54,-4,282,1.5)])
# Fuse intersecting fingers, palm and wrist, leaving the gaps at the fingertips.
hand=bpy.data.meshes.new('Hands')
hand.from_pydata(V[hand_v:],[],[tuple(j-hand_v for j in f) for f in F[hand_f:]])
del V[hand_v:],F[hand_f:]
bm=bmesh.new()
bm.from_mesh(hand)
bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
bm.to_mesh(hand)
bm.free()
o=bpy.data.objects.new('Hands',hand)
bpy.context.collection.objects.link(o)
bpy.context.view_layer.objects.active=o
o.select_set(True)
hand.remesh_voxel_size=.0034
bpy.ops.object.voxel_remesh()
smooth=o.modifiers.new('Palm transitions','SMOOTH')
smooth.factor=.89
smooth.iterations=7
bpy.ops.object.modifier_apply(modifier=smooth.name)
V.extend(tuple(v.co) for v in o.data.vertices)
F.extend(tuple(i+hand_v for i in f.vertices) for f in o.data.polygons)
bpy.data.objects.remove(o,do_unlink=True)
# One continuous carved surface. Sample more densely across the eyes and nose.
profile=[(296,-5,12,14),(307,-9,14,14),(313,-15,16,14),(320,-14,18,17),
         (327,-12,19,18),(337,-11,20,18.5),(348,-9,20,18),(356,-7,16,15),(361,-5,5,6)]
rows=[]
angles=[pi-1.32+2.64*i/134 for i in range(135)]+[pi+1.32+(2*pi-2.64)*i/36 for i in range(1,36)]
for z in [296,302,306,309,311,313]+[314+j*.32 for j in range(107)]+[350,353,356,359,361]:
    p,q=next((p,q) for p,q in zip(profile,profile[1:]) if p[0]<=z<=q[0])
    cx,a,b=[l+(h-l)*(z-p[0])/(q[0]-p[0]) for l,h in zip(p[1:],q[1:])]
    row=[]
    for t in angles:
        x=cx+a*cos(t)
        y=b*sin(t)
        u=abs(y)
        def G(m,h,w,d):
            return exp(-((u-m)/w)**2-((z-h)/d)**2)
        if cos(t)<0:
            # Malar planes, nasolabial furrow, temporal hollow and mouth.
            f=3.35*G(10,326,5.7,4.5)+2.1*G(4,320,6,4)-1.2*G(14,334,3,5)
            f-=.94*G(5+(324-z)*.68,320,.73,4.4)
            f+=1.45*G(2,318.7,4.8,1)+1.3*G(1,316.7,5.1,1)
            f-=.88*G(1,317.86-.022*u*u,6,.42)
            # Glabella, dorsum, alae and paired recessed nostrils.
            f+=3.4*G(0,330,2.55,7.8)+4.55*G(0,325.2,2.8,2.36)
            f+=2.6*G(3.26,324.4,1.67,1.43)-1.9*G(2.48,323.54,1.01,.57)
            f+=1.1*G(0,323.3,1,1.1)-.56*G(0,321,.65,1.24)
            # Downcast eyelids and shallow age lines in the same stone.
            e=332.05+.08*(u-7)-.038*(u-7)**2+.09*sin(y*.4)
            f-=1.9*G(7.4,332,5.1,3)
            f+=2.18*G(7.3,336.3+.17*u-.027*(u-7)**2,6,1.89)
            f+=1.75*G(7.2,e,4.4,1.65)+.58*G(7,e+.5,4,.53)-1.32*G(7,e-.14,4.3,.32)
            f-=.62*G(7.2,e+1.47,4.2,.42)+.52*G(7,e-1.94,4,.48)
            f-=.48*G(1.3,338,.5,2.35)
            for j in range(3):
                f-=.27*G(3,340.6+j*1.8+.22*cos(y*.62),8,.37)
            x-=f*min(1,-cos(t)*1.9)
        row.append((x,y,z))
    rows.append(row)
skin(rows)
for s in (-1,1):
    oval(-10,s*17.5,326,3.8,2.4,7.7)
    stroke([(-13,s*18,331,.9),(-12,s*20,334,1.25),(-7,s*20.8,333,1.2),
            (-6,s*20.2,329,1),(-8,s*20.3,322,.85),(-11,s*19,319,.64)])
    stroke([(-12,s*19,322,.5),(-10,s*20,326,1),(-10,s*20,330,.5)])
    for j in range(4):
        stroke([(-34,0,322-j*.74,.9),(-36,s*5,321-j*.78,1.1),(-35,s*10,318-j,1.2),(-33,s*14,312-j*2,.4)])
    for j in range(5):
        stroke([(-18+j*2,s*15,345,1.4),(-20+j*1.4,s*17,334,1.6),(-19+j,s*16.5,323,1.4),(-29,s*13,311-j,.7)])
loft([(-43,1,287,1,1,0),(-40,0,294,5,8,.08),(-33,0,306,8,14,.08),(-26,0,314,10,16,.05),(-24,0,318,9,14,0)],56,12)
for j in range(-8,9):
    stroke([(-31+.07*j*j,j*1.72,317,1.4),(-38+.09*j*j,j*1.62+.42*sin(j),310,1.48),(-42+.066*j*j,j*1.28+.68*sin(j),303,1.26),(-46+.038*j*j,j*.91,296+abs(j)*.6,1),(-44,j*.6,286+abs(j)*1.44+1.36*sin(4*j),.16)])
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
