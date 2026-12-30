"""Lakeshore at the existing inferred outline. Blender export uses centimetres."""
from pathlib import Path
from math import sin,cos,atan2,hypot,degrees,pi
from random import Random
import json
import unreal as u
from gardens import Geometry,rgb
from classroom import surface,round_part

from campus_splats import import_cloud,place

def build(gardens,shore,centre,block):
    asset=import_cloud('BankShrub')
    crown=import_cloud('PineCrown')
    shore_mesh=Geometry()
    water=Geometry()
    bird=Geometry()
    for col,verts,faces in json.loads(Path(__file__).with_name('Swan.json').read_text()):
        for face in faces:
            bird.quad(*(verts[i] for i in face),rgb(col))
    mesh=bird.save('BlenderSwan')
    rng=Random(395)
    trunk=Geometry()
    trunk.branch((0,0,0),(0,0,890),16,3,12)
    for k in range(34):
        z=178+20*k
        span=117*(1-k/44)
        trunk.branch((0,0,z),(span*cos(k*2.4),span*sin(k*2.4),z+24),4,1)
    timber=trunk.save('PineTimber')
    for i,(p,q) in enumerate(zip(shore,shore[1:]+shore[:1])):
        dx,dy=q[0]-p[0],q[1]-p[1]
        length=hypot(dx,dy)
        # Fan with a split boundary for the existing quadrilateral buffer.
        water.quad((*centre,6),(*p,6),((p[0]+q[0])/2,(p[1]+q[1])/2,6),(*q,6),rgb('244833'))
        nx,ny=dy/length,-dx/length
        if nx*(p[0]-centre[0])+ny*(p[1]-centre[1])<0:nx,ny=-nx,-ny
        def bank(t,r):return p[0]+dx*t+nx*r,p[1]+dy*t+ny*r
        count=max(1,int(length/117))
        for j in range(count):
            x,y=bank((j+.5)/count,rng.uniform(-24,21))
            r=rng.uniform(32,78)
            round_part(shore_mesh,(x,y,0),(0,0,1),[(0,r),(r*.36,r*.85),(r*.62,1)],rng.choice(['867c67','a79f88','645f53','b4ac98']),7)
        if i in (9,10,11,12):continue
        n=max(1,int(length/640))
        for j in range(n):
            x,y=bank((j+.5)/n,235)
            gardens.put(gardens.trees[(i+j)%3],(x,y,0),rng.uniform(.81,1.22),i*47+j*71)
            x,y=bank((j+.15)/n,rng.uniform(118,203))
            scale,yaw=rng.uniform(.77,1.31),rng.uniform(0,360)
            gardens.put(timber,(x,y,0),scale,yaw)
            place(gardens,crown,(x,y,0),'Lake/Pines',yaw,scale)
            block('PineTrunk',x,y,145,30*scale,30*scale,290,None)
            x,y=bank((j+.5)/n,117)
            place(gardens,asset,(x,y,1),'Lake/Foliage',degrees(atan2(dy,dx))-90)
    for x,y,yaw in [(19725,-18850,109),(19825,-19014,75)]:
        gardens.put(mesh,(x,y,6),1,yaw)
        for r in [51,73,104]:
            for k in range(40):
                def pt(a,l):return x+l*cos(a*pi/20),y+l*sin(a*pi/20)*.84,7
                shore_mesh.quad(pt(k,r),pt(k+1,r),pt(k+1,r+1.6),pt(k,r+1.6),rgb('76998d'))
    gardens.put(shore_mesh.save('ShoreRocks'),(0,0,0))
    finish=surface('M_LakeRipple',"""
float2 q=P.xy*.01;
float w=sin(q.x*16+sin(q.y*3.2)+.43*sin(q.x*11+q.y*2))*.45+
        sin(q.x*27+q.y*5+sin(q.y*4))*.32+sin(q.x*8-q.y*3)*.23;
float swell=.5+.5*sin(q.y*1.1+sin(q.x*1.4)+sin(q.y*2.23+.7*q.x));
return T.rgb*(.66+w*.24+.38*swell)+float3(.032,.055,.063)*pow(saturate(w),5);
""",roughness=.25)
    gardens.put(water.save('LakeWater'),(0,0,0)).set_material(0,finish)
    u.log('LAKE_SPLATS_READY '+asset.get_path_name())
