"""LC wing-05 (building 2). Run in Blender background with -- <output dir> <pass>."""
import bpy,bmesh,sys,json
from pathlib import Path
from math import sin,cos,pi
out,rev=sys.argv[sys.argv.index('--')+1:]
out=Path(out).resolve()
out.mkdir(parents=True,exist_ok=True)
rev=int(rev)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
scene.unit_settings.system='METRIC'
scene.unit_settings.scale_length=1
# UE local XYZ, centimetres, reflected Y for Blender, as for SouthGate.
S=643.8
palette={'Pier':('57564f',0,.78),'Tile':('d4d2c9',0,.68),'Band':('adaea6',0,.76),
 'Iron':('303535',.52,.39),'Frame':('dedfda',.24,.42),'Glass':('446474',.38,.19),
 'Roof':('96918a',0,.86),'Floor':('b8b4a9',0,.71)}
if rev>=2:
    for key,color in [('Pier','3f403b'),('Tile','b1afa8'),('Band','92928d'),('Roof','726960')]:
        palette[key]=(color,*palette[key][1:])
materials={}
for key,(color,m,r) in palette.items():
    mat=bpy.data.materials.new('W2_'+key)
    mat.diffuse_color=(*( (int(color[i:i+2],16)/255)**2.2 for i in (0,2,4)),1)
    mat.metallic=m
    mat.roughness=r
    materials[key]=mat
parts={}
def box(group,mat,x,y,z,d,w,h,bevel=0):
    if w>1200:
        count=10
        for j in range(count):
            box(group,mat,x,y+w*((j+.5)/count-.5),z,d,w/count,h,0)
        return
    vs,fs,ids,weights=parts.setdefault(group,([],[],[],[]))
    n=len(vs)
    for k in (-1,1):
        for i,j in ((-1,-1),(1,-1),(1,1),(-1,1)):
            vs.append(((x+i*d/2)/100,(-y+j*w/2)/100,(z+k*h/2)/100))
    for face in [(0,3,2,1),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)]:
        fs.append(tuple(n+i for i in face))
        ids.append(mat)
    weights.extend([bevel]*8)
def front(*a):box('Gallery',*a)
def rear(*a):box('North',*a)
def roof(*a):box('Roof',*a)
for level in range(4):
    z=level*360
    front('Floor',-721,0,z+15,220,6486,30)
    front('Tile',-818,0,z+7,20,6486,45,1)
    front('Tile',-719,0,z+343,216,6486,28)
    front('Band',-814,0,z+313,31,6486,39)
    for i in range(10):
        y=(i-4.5)*S
        if level and i!=9:
            front('Tile',-821,y,z+73,16,334,111,1)
            front('Band',-822,y,z+131,21,340,6,.6)
            front('Iron',-815,y,z+140,6,S,6)
            front('Iron',-815,y,z+54,5,S,4)
            for j in range(38):
                if abs(j-18.5)>10:front('Iron',-815,y+(j-18.5)*S/38,z+92,3,3,91)
        for sign,put in [(-1,front),(1,rear)]:
            if i in (1,2,6,7) or sign==-1 and i==0:continue
            x=sign*611
            put('Glass',x+sign*4,y,z+210,6,560,184)
            for j in range(9):
                put('Frame',x+sign*14,y+(j-4)*70,z+210,8,5,192,.3)
            for hh in (116,254,304):
                put('Frame',x+sign*14,y,z+hh,10,567,6)
            put('Band',x+sign*13,y,z+110,26,583,8,.6)
            put('Tile',x+sign*10,y,z+327,19,583,39)
            put('Tile',x+sign*10,y,z+56,19,583,102)
for j in range(11):
    y=(j-5)*S
    front('Pier',-816,y,768,54,48,1536,1.2)
    rear('Pier',624,y,768,40,48,1536,1.2)
    for x in (-816,624):
        roof('Pier',x,y,1541,58,54,14,1)
        if j==10:continue
        roof('Iron',x,y+S/2,1550,6,S,6)
        for k in range(34):roof('Iron',x,y+(k+.5)*S/34,1526,3,3,52)
roof('Roof',-100,0,1503,1460,6492,6)
for x in (-816,624):roof('Band',x,0,1494,60,6492,28,1)
for side in (-1,1):
    y=side*3243
    box('Ends','Tile',-100,y+side*13,757,1450,24,1495,1)
    for x in (-489,283):
        box('Ends','Glass',x,y+side*30,730,155,12,1370)
        for k in range(-1,2):box('Ends','Frame',x+k*75,y+side*42,730,6,13,1370)
        for k in range(4):
            box('Ends','Frame',x,y+side*41,110+360*k,165,16,110)
    box('Ends','Tile',-103,y+side*53,759,580,92,1500,1)
    roof('Pier',-99,y+side*15,1530,1482,52,54,1)
if rev>=2:
    # Recessed window surrounds on closed bays. Keep the real classrooms open.
    for i in range(10):
        y=(i-4.5)*S
        for level in range(4):
            z=level*360
            for sign,put in [(-1,front),(1,rear)]:
                if i in (1,2,6,7) or sign==-1 and i==0:continue
                for k in (-1,1):
                    put('Tile',sign*624,y+285*k,z+209,26,14,193,.6)
                put('Tile',sign*628,y,z+310,34,583,9,.6)
                put('Iron',sign*626,y,z+298,12,558,3)
            if level and i!=9:
                front('Iron',-813,y,z+143,8,S-45,4)
                for k in [-1,1]:
                    front('Band',-832,y+117*k,z+82,7,22,13,.7)
                    front('Pier',-836,y+117*k,z+82,2,15,6)
            # Every second rear pier carries a surface conduit.
        if i%2==0:
            rear('Band',648,y-289,753,11,11,1490)
            for j in range(7):rear('Pier',649,y-289,100+j*210,15,15,6)
    for k in range(11):
        y=(k-5)*S
        front('Band',-816,y,48,57,51,94,1)
        for z in [360,720,1080,1440]:front('Pier',-816,y,z,57,51,14,1)
    for level in range(4):
        z=level*360
        for i in range(10):
            y=(i-4.5)*S
            for s in (-1,1):front('Frame',-720,y+85*s,z+324,23,119,7)
        for k in range(65):front('Band',-723,100*(k-32),z+30.15,179,1,.3)
        front('Band',-638,0,z+30.15,1,6480,.3)
    # Rooftop perimeter, expansion strips and equipment screened from the court.
    for x in (-799,605):
        roof('Band',x,0,1519,22,6476,30)
        roof('Tile',x,0,1536,28,6476,5)
    for k in range(-4,5):roof('Band',-95,k*S,1506.7,1378,4,1.4)
    for side in (-1,1):
        y=side*3243
        for x in (-605,398):
            box('Ends','Pier',x,y+side*39,762,44,57,1520,1)
        for j in range(1,5):
            box('Ends','Band',-103,y+side*100,360*j,580,4,5)
        box('Ends','Tile',-103,y+side*68,1530,616,155,66,1)
        box('Ends','Pier',-103,y+side*72,1565,628,161,12,1)
        for j in range(4):
            for x in (-490,283):
                box('Ends','Frame',x,y+side*43,326+360*j,151,14,6)
                box('Ends','Band',x,y+side*47,164+360*j,165,26,6)

if rev>=3:
    # End wall relief and service strips. Equipment is a removable approximation.
    palette['Duct']=('876359',.24,.58)
    m=bpy.data.materials.new('W2_Duct')
    m.diffuse_color=(.25,.12,.10,1)
    materials['Duct']=m
    for side in (-1,1):
        y=side*3243
        for x in (-379,173):
            box('Ends','Frame',x,y+side*104,742,16,16,1478,1)
        for k in range(12):
            box('Ends','Band',-103,y+side*101,65+120*k,538,5,1.6)
        # Short parapet returns and a shadow reveal.
        roof('Tile',-103,y-side*55,1582,590,80,140,1)
        roof('Band',-103,y-side*56,1656,607,95,10,.8)
        roof('Iron',-103,y+side*141,1526,585,20,10)
        for x in (-806,615):
            roof('Pier',x,y-side*102,1575,60,68,184,1)
    for x in (-677,466):
        roof('Duct',x,0,1520,9,6170,9)
        for k in range(-10,11):roof('Band',x,300*k,1510,29,23,12)
    for k in range(-3,4):
        if k in (-1,2):continue
        y=k*S+115
        for t in (-1,1):roof('Band',376,y+t*42,1519,111,18,26)
        roof('Frame',376,y,1577,83,117,91,1)
        roof('Pier',419,y,1577,5,94,67)
        for j in range(9):roof('Band',423,y,1547+7*j,7,96,2)
        roof('Band',376,y,1626,89,122,7,1)
    for k in (0,3,5,8,9):
        y=(k-4.5)*S+206
        for level in (2,3):
            z=level*360
            for t in (-1,1):
                rear('Iron',646,y+t*33,z+269,68,6,6)
            rear('Frame',653,y,z+302,44,94,60,1)
            rear('Pier',676,y,z+302,4,76,45)
            for j in range(9):rear('Band',679,y,z+282+j*5,4,79,1.8)
    for i in range(11):
        y=(i-5)*S
        front('Pier',-845,y,804,9,24,1380,1)
        front('Band',-848,y,1494,12,43,13,1)
    for k in (-4,-2,2,4):
        y=k*S+37
        front('Band',-807,y,745,11,11,1480)
        for j in range(8):front('Iron',-807,y,115+180*j,13,13,5)
    for j in range(4):
        z=360*j
        # Exterior sills and lintel line on occupied bays.
        for cy in (-3*S,2*S):
            rear('Band',623,cy,z+118,25,1245,7,1)
            rear('Tile',623,cy,z+307,25,1245,9,1)
            for s in (-1,1):
                cydoor=cy+s*(S-204)
                front('Pier',-617,cydoor,z+272,18,173,9,.5)
        for sy in (-4.5*S,):front('Band',-618,sy,z+285,15,530,11,.8)

summary={}
for group,(vs,fs,ids,weights) in parts.items():
    name='SM_LC_W05_'+group
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata(vs,[],fs)
    slots=list(dict.fromkeys(ids))
    for key in slots:mesh.materials.append(materials[key])
    for p,key in zip(mesh.polygons,ids):p.material_index=slots.index(key)
    bm=bmesh.new()
    bm.from_mesh(mesh)
    bm.verts.index_update()
    buckets={}
    for e in bm.edges:
        width=weights[e.verts[0].index]
        if width:buckets.setdefault(width,[]).append(e)
    for width,edges in buckets.items():
        bmesh.ops.bevel(bm,geom=edges,offset=width/100,segments=2,affect='EDGES',clamp_overlap=True)
    bmesh.ops.triangulate(bm,faces=list(bm.faces))
    bm.to_mesh(mesh)
    bm.free()
    mesh.update()
    assert not mesh.validate()
    uv=mesh.uv_layers.new(name='UV0')
    for p in mesh.polygons:
        axis=max(range(3),key=lambda i:abs(p.normal[i]))
        # Local tile offsets preserve precision for long faces and thin strips.
        scale=1 if p.area<.012 else .25
        base=mesh.vertices[mesh.loops[p.loop_start].vertex_index].co
        for i in p.loop_indices:
            x,y,z=mesh.vertices[mesh.loops[i].vertex_index].co-base
            uv.data[i].uv=((-y*scale,z*scale),(x*scale,z*scale),(x*scale,-y*scale))[axis]
    obj=bpy.data.objects.new(name,mesh)
    scene.collection.objects.link(obj)
    obj['source']='wing-05 | B02-009, B02-011 | inferred'
    bpy.ops.object.select_all(action='DESELECT')
    obj.select_set(True)
    bpy.context.view_layer.objects.active=obj
    mesh.calc_tangents()
    bad=[p.index for p in mesh.polygons if any(mesh.loops[i].tangent.length<.99 for i in p.loop_indices)]
    assert not bad,(name,len(bad),bad[:3])
    mesh.free_tangents()
    summary[group]=sum(len(p.vertices)-2 for p in mesh.polygons)
    bpy.ops.export_scene.fbx(filepath=str(out/(name+'.fbx')),use_selection=True,
        object_types={'MESH'},axis_forward='-Y',axis_up='Z',apply_unit_scale=True,
        apply_scale_options='FBX_SCALE_UNITS',bake_anim=False,add_leaf_bones=False,
        mesh_smooth_type='FACE',use_tspace=True)
from mathutils import Vector
bpy.ops.object.select_all(action='DESELECT')
for area in bpy.context.screen.areas:
    if area.type=='VIEW_3D':
        area.spaces.active.shading.color_type='MATERIAL'
        area.spaces.active.region_3d.view_distance=62
        area.spaces.active.region_3d.view_rotation=Vector((55,-28,-19)).to_track_quat('-Z','Y')
        area.spaces.active.region_3d.view_location=(0,0,7)
bpy.ops.wm.save_as_mainfile(filepath=str(out/'Wing02.blend'))
(out/'Wing02.json').write_text(json.dumps(dict(palette=palette,triangles=summary,revision=rev),indent=2))
print('W2_READY',summary)
