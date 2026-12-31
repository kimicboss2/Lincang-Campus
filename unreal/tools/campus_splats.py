"""Procedural 3D Gaussian assets. Local XYZ in metres, PLY stored right/down/forward.
No image training or camera calibration is implied by these models.
"""
from math import sin,cos,pi,log,sqrt
from pathlib import Path
from random import Random
from struct import Struct

record=Struct('<14f')
props='x y z opacity scale_0 scale_1 scale_2 rot_0 rot_1 rot_2 rot_3 f_dc_0 f_dc_1 f_dc_2'

def splat(p,r,col,opacity,normal=(0,0,1)):
    # Rotate the PLY -Y axis onto the surface normal; a small vertical
    # standard deviation becomes the normal thickness on the dome.
    x,y,z=p
    nx,ny,nz=normal
    k=sqrt(2*(1+nz))
    q=(k/2,-nx/k,0,ny/k)
    return (y,-z,x,log(opacity/(1-opacity)),log(r[1]),log(r[2]),log(r[0]),*q,
            *((max(0,min(1,c))-.5)/.28209479 for c in col))

def roof():
    # Twelve meridional panels and a rolled metal rim.
    rng=Random(607365)
    radius=3.25
    for j in range(94):
        phi=(j+.5)*pi/188
        z=sin(phi)
        n=max(6,round(376*cos(phi)))
        for i in range(n):
            a=2*pi*(i+.5*(j%2))/n
            x,y=cos(phi)*cos(a),cos(phi)*sin(a)
            diff=max(0,-.62*x-.31*y+.72*z)
            seam=abs(sin(6*a))*cos(phi)<.055 and j<89
            rim=j in (0,1,2)
            value=.65+.24*diff+.055*z+rng.uniform(-.013,.013)
            if seam:value-=.13
            if rim:value*=.67
            rr=radius+(.018 if seam else 0)
            yield splat((rr*x,rr*y,rr*z),(.048,.048,.012),
                        (value*.97,value*.99,value),.95,(x,y,z))

def crown():
    # Irregular branch tiers. Seeded, so the same sites survive a map rebuild.
    rng=Random(206)
    for j in range(103):
        a=j*2.39996
        fraction=j/103
        h=1.65+7.65*fraction
        length=(1-.92*fraction)**.63*rng.uniform(1.22,2.61)
        slope=rng.uniform(.04,.48)
        shade=rng.uniform(.66,1.04)
        for i in range(125):
            f=rng.uniform(.18,1)
            angle=a+rng.gauss(0,.19)
            x=length*f*cos(angle)
            y=length*f*sin(angle)
            z=h+length*f*slope+rng.gauss(0,.17)
            light=shade*(.47+.48*f+.22*fraction-.08*x+rng.uniform(-.16,.16))
            tint=rng.choice([(.115,.235,.062),(.164,.27,.075),(.093,.19,.073),(.25,.324,.081)])
            size=rng.uniform(.033,.115)
            yield splat((x,y,z),(size,size*.91,size*1.2),[light*v for v in tint],.84)

def turf():
    # One field tile covers 1/10 of the length and 1/7 of the width.
    rng=Random(1027)
    for j in range(88):
        for i in range(82):
            x=((i+rng.random())/82-.5)*9.77
            y=((j+rng.random())/88-.5)*9.98
            v=.92+.032*sin(2.1*x+.7*y)+.023*cos(4*y-x)+rng.uniform(-.21,.21)
            yield splat((x,y,rng.uniform(.008,.022)),(.071,.066,.009),
                        (.285*v,.422*v,.141*v),.51)

def write(path,rows):
    data=bytearray()
    for row in rows:
        data.extend(record.pack(*row))
    count=len(data)//record.size
    header='ply\nformat binary_little_endian 1.0\nelement vertex %d\n'%count
    header+=''.join('property float '+p+'\n' for p in props.split())+'end_header\n'
    path.write_bytes(header.encode('ascii')+data)
    return count

generators={'SilverDome':roof,'PineCrown':crown,'PitchGrass':turf}

def import_cloud(name):
    import unreal as u
    if u.EditorAssetLibrary.does_asset_exist('/Game/Detail/'+name):
        return u.load_asset('/Game/Detail/'+name)
    path=Path(__file__).with_name(name+'.ply')
    if name in generators and not path.exists():
        count=write(path,generators[name]())
        u.log('GAUSSIAN_SOURCE %s %d'%(name,count))
    task=u.AssetImportTask()
    for key,value in [('automated',True),('save',True),('filename',str(path)),
                      ('destination_path','/Game/Detail'),('factory',u.GaussianSplatFactory())]:
        task.set_editor_property(key,value)
    u.AssetToolsHelpers.get_asset_tools().import_asset_tasks([task])
    asset,=[v for v in task.get_objects() if isinstance(v,u.GaussianSplat)]
    return asset

def place(gardens,asset,xyz,folder,yaw=0,scale=1):
    import unreal as u
    actor=gardens.spawn(u.GaussianSplatActor,u.Vector(*xyz),u.Rotator(yaw=yaw))
    actor.get_component_by_class(u.GaussianSplatComponent).set_editor_property('asset',asset)
    actor.set_actor_scale3d(u.Vector(scale,scale,scale))
    actor.set_folder_path(folder)
    actor.set_actor_enable_collision(False)

if __name__=='__main__':
    import sys
    dest=Path(sys.argv[1])
    dest.mkdir(parents=True,exist_ok=True)
    for name,fn in generators.items():
        print(name,write(dest/(name+'.ply'),fn()))
