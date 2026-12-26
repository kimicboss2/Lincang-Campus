"""Dormitory 504. Local +X runs from the gallery to the enclosed balcony, +Y is right."""
from math import pi,cos,sin,copysign
from pathlib import Path
import json
import unreal as u
from gardens import Geometry,rgb
from southgate import letters

SITE='roof-37'  # C, south of the other two dorms beside Dining Hall 3.
BAYS=8
SPAN=540
RISE=348
STAIR=480

def glazing():
    e=u.MaterialEditingLibrary
    m=u.AssetToolsHelpers.get_asset_tools().create_asset('M_DormPane','/Game/CampusMaterials',u.Material,u.MaterialFactoryNew())
    m.set_editor_property('blend_mode',u.BlendMode.BLEND_TRANSLUCENT)
    m.set_editor_property('two_sided',True)
    tint=e.create_material_expression(m,u.MaterialExpressionConstant3Vector,-280,0)
    tint.set_editor_property('constant',u.LinearColor(.48,.68,.76,1))
    assert e.connect_material_property(tint,'',u.MaterialProperty.MP_BASE_COLOR)
    alpha=e.create_material_expression(m,u.MaterialExpressionConstant,-280,210)
    alpha.set_editor_property('r',.075)
    assert e.connect_material_property(alpha,'',u.MaterialProperty.MP_OPACITY)
    e.recompile_material(m)
    u.EditorAssetLibrary.save_loaded_asset(m)
    return m

def pillow(g,x,y,z,d,w,h,color):
    def curve(t): return copysign(abs(t)**.38,t)
    def point(i,j):
        a,b=i*pi/12,j*pi/10
        return x+d*.5*curve(cos(a)*cos(b)),y+w*.5*curve(sin(a)*cos(b)),z+h*.5*curve(sin(b))
    for j in range(-5,5):
        for i in range(24):
            g.quad(point(i,j),point(i,j+1),point(i+1,j+1),point(i+1,j),rgb(color))

def pipe(g,p,q,r,color):
    axis=next(i for i in range(3) if p[i]!=q[i])
    def rim(v,i):
        xyz=list(v)
        xyz[(axis+1)%3]+=r*cos(i*pi/8)
        xyz[(axis+2)%3]+=r*sin(i*pi/8)
        return tuple(xyz)
    if p[axis]>q[axis]: p,q=q,p
    for i in range(16):
        g.quad(rim(p,i),rim(q,i),rim(q,i+1),rim(p,i+1),rgb(color))

def sleep(g,metal,hit):
    b=g.box
    steel='909da2'
    linen=['547080','828b74','927667','516b69','707c91','947b70','6f8067','53667a']
    for side in (-1,1):
        y=side*209
        for j,x in enumerate((190,480)):
            hit('Bunk',x,y,103,204,98,206)
            for dx in (-99,99):
                for dy in (-46,46):
                    b(x+dx,y+dy,103,4,4,206,steel)
                    b(x+dx,y+dy,3,5,5,6,'364048')
                for z in (70,91,180,202): b(x+dx,y,z,3,92,3,steel)
            for k,z in enumerate((43,156)):
                idx=(4 if side==1 else 0)+2*j+k
                b(x,y,z-3,198,93,6,steel)
                pillow(g,x,y,z+5,195,90,10,'edf0e8')
                pillow(g,x+70,y,z+17,38,66,15,'d1dada')
                pillow(g,x-16,y,z+13,150,91,8,linen[idx])
                pillow(g,x-70,y,z+23,43,84,14,linen[idx])
                for t in range(3): b(x+40+t*3,y,z+17,1,80,.6,'ced9d6')
            aisle=side*162
            for z in (178,191,203): b(x+24,aisle,z,145,3,3,steel)
            for dx in (-48,23,96): b(x+dx,aisle,180,3,3,46,steel)
            for dx in (-92,-52): b(x+dx,aisle,80,3,4,160,steel)
            for z in range(22,155,24):
                pipe(metal,(x-92,aisle,z),(x-52,aisle,z),1.7,steel)
            for dx in (-70,22):
                b(x+dx,y,16,49,74,30,'8b9c99')
                b(x+dx,y,31,51,76,3,'bac8c1')
                b(x+dx,side*171,21,16,1,4,'42525a')
        # Five compartments, one half-width door.
        hit('Wardrobe',335,side*221,100,84,80,200)
        b(335,side*258,100,84,3,200,'856044')
        for x in (294,376): b(x,side*219,100,2,80,200,'ae8058')
        for i in range(6): b(335,side*219,2+i*39,80,80,3,'c79b6b')
        b(314,side*178,100,41,3,198,'ba8b5b')
        for i in range(8): b(297+i*5,side*176.4,100,.45,.3,193,'ad7e51')
        b(329,side*175,100,2,4,16,'53473b')
        for i in (0,1,3):
            for k in range(3):
                pillow(g,355,side*206,7+i*39+k*6,33,43,6,linen[(k+i)%8])

def wet(g,metal,hit):
    b=g.box
    s=1  # Construct the even prototype. Reflect the entire mesh for odd rooms.
    # Continuous tiled trough with one common drain and three wall taps.
    hit('Wash',790,s*223,43,300,74,86)
    for x in (648,790,932): b(x,s*226,35,9,62,70,'b7bfbd')
    b(790,s*227,66,300,68,7,'cddbd7')
    for x in (643,937): b(x,s*227,76,6,68,20,'e2e6e1')
    for y in (196,257): b(790,s*y,76,294,6,20,'e2e6e1')
    b(790,s*195,86,300,9,2,'abbab8')
    b(790,s*259,103,300,3,48,'d5dfdb')
    for x in range(640,941,30): b(x,s*257.3,105,.4,.4,43,'adbcb6')
    b(790,s*221,69.7,10,10,.4,'616f71')
    pipe(metal,(790,s*221,1),(790,s*221,65),4,'93a3a1')
    for x in (690,790,890):
        for y1,y2,r in [(257,253,5),(253,226,1.8)]:
            pipe(metal,(x,s*y1,108),(x,s*y2,108),r,'acbabe')
        pipe(metal,(x,s*226,103),(x,s*226,109),2,'cdd8da')
        pipe(metal,(x,s*245,108),(x,s*245,116),2.5,'97a6ae')
        b(x,s*245,116,12,3,2,'839299')
        b(x,s*245,117.1,3,2,.4,'477ea8')
    # Two independent stalls, openings face the taps across the passage.
    def wall(x,y,z,d,w,h,c):
        b(x,-s*y,z,d,w,h,c)
        hit('Bath',x,-s*y,z,d,w,h)
    for x in (640,790,940): wall(x,176,147,8,170,294,'dce4df')
    for x in (715,865):
        for dx in (-63,63):
            wall(x+dx,94,111,16,6,222,'95acaa')
            b(x+dx,-s*90,113,2,2,222,'627778')
        wall(x,94,233,142,6,22,'a1b3b0')
        # Doors open inward along partitions.
        wall(x-52,147,109,4,103,212,'789894')
        b(x-49,-s*186,104,6,3,4,'cdd6d4')
        for j in range(5): b(x-49.8,-s*147,26+j*5,.6,80,2,'557875')
        b(x,-s*178,2,48,75,4,'f4f7ef')
        b(x,-s*178,4,23,56,1,'738988')
        for j in (-1,1):
            b(x+j*18,-s*178,5,10,65,2,'e0eae7')
            for i in range(10): b(x+j*18,-s*(152+i*6),6.2,9,1,.6,'b9cbc8')
        b(x,-s*210,8,34,6,12,'f1f3ef')
        pipe(metal,(x,-s*248,4),(x,-s*248,100),2,'bac3c3')
        pipe(metal,(x,-s*248,4),(x,-s*210,4),2,'bac3c3')
        for y,z,r in [(251,109,3),(251,209,1.5)]:
            pipe(metal,(x+31,-s*y,95),(x+31,-s*y,z),r,'abbabf')
        pipe(metal,(x+31,-s*251,209),(x+31,-s*212,209),1.5,'bbc5ca')
        b(x+31,-s*212,207,16,16,3,'a7b3b6')
        b(x+31,-s*212,205,14,14,1,'536370')
        b(x+31,-s*248,101,13,9,6,'94a5ad')

def prototype(length):
    g,metal,pane=Geometry(),Geometry(),Geometry()
    boxes=[]
    def hit(*args):
        boxes.append(args)
    b=g.box
    for side in (-1,1):
        b(length/2,side*265,158,length,10,316,'edeae1')
        hit('Wall',length/2,side*265,158,length,10,316)
        b(305,side*259,52,610,2,104,'d2ded5')
        b(length/2,side*258,6,length,3,12,'677475')
        b(5,side*163,158,10,194,316,'e6e7de')
        hit('Entrance',5,side*163,158,10,194,316)
        b(5,side*64,115,15,5,230,'39585d')
        b(612,side*176,158,9,168,316,'dbe1dc')
        hit('Divider',612,side*176,158,9,168,316)
    b(5,0,273,10,134,86,'e5e5dd')
    b(5,0,230,15,134,6,'39585d')
    b(-2,0,261,5,72,27,'255662')
    # Inward opening keeps the full gallery width available.
    b(74,64,113,125,4,226,'4b696d')
    hit('OpenDoor',74,64,113,125,4,226)
    b(124,59,100,15,7,3,'bfc2bd')
    b(length/2,0,318,length,540,6,'f3f2ec')
    hit('Ceiling',length/2,0,318,length,540,6)
    b(length/2,0,.2,length,520,.4,'8e9794')
    for i in range((int(length)+39)//40):
        for j in range(13):
            tile=min(40,length-i*40)
            b(i*40+tile/2,-240+j*40,.55,tile-.4,39.6,.4,
              ('c3cec9' if i>=15 else ['d6d1c4','d3cec2','d8d3c9'][(i*3+j*j+i*j)%3]))
    b(length-5,0,49,10,520,98,'d6ded8')
    hit('Balcony',length-5,0,157,10,520,314)
    b(length-5,0,302,10,520,26,'e3e4df')
    for i in range(7): b(length-7,(i-3)*86,194,8,4,194,'53686f')
    for z in (98,238,289): b(length-7,0,z,9,520,5,'53686f')
    pane.box(length-5,0,194,.6,516,191,'bcd3d7')
    for a in (989,1077):
        pipe(metal,(a,-258,263),(a,258,263),1.7,'abb9b8')
    sleep(g,metal,hit)
    wet(g,metal,hit)
    for a in (145,450,795):
        b(a,0,311,24,130,6,'939f9d')
        for j in (-1,1): b(a+j*6,0,306,5,122,5,'fffef1')
    return (g,metal,pane),boxes

def build(gardens,spawn,block,x,y,d,w):
    west=y-w/2
    ox=x-d/2+170
    length=d-170
    extra=w-STAIR-BAYS*SPAN
    assert extra>=0 and length>=1100
    meshes,boxes=prototype(length)
    materials=(None,gardens.glass,glazing())
    variants={}
    for sign,suffix in [(1,'Even'),(-1,'Odd')]:
        variants[sign]=[]
        for geom,kind in zip(meshes,('Room','Hardware','Pane')):
            if sign<0:
                # Reflect about the centre aisle and restore triangle winding.
                geom.points=[u.Vector(v.x,-v.y,v.z) for v in geom.points]
                geom.faces=[u.IntVector(t.x,t.z,t.y) for t in geom.faces]
            variants[sign].append(geom.save('Dorm'+kind+suffix))

    def solid(name,a,b,c,l,r,h,color):
        block('DormC_'+name,ox+a,west+b,c,l,r,h,color)

    rooms={}
    for level in range(5):
        z=20+level*RISE
        solid('Slab',length/2,STAIR+(w-STAIR)/2,z-10,length,w-STAIR,20,'b9b7ab')
        solid('Gallery',-85,w/2,z-10,170,w,20,'bdbcb5')
        if extra:
            solid('End',length/2,w-extra/2,z+164,length,extra,328,'d8cab6')
        if level:
            solid('Rail',-163,w/2,z+57,14,w,114,'d8ddd9')
            solid('Cap',-163,w/2,z+115,16,w,4,'757e7d')
            for end in [6,w-6]:
                solid('EndRail',-85,end,z+57,170,12,114,'d8ddd9')
        else:
            for col in range(BAYS+1):
                solid('Post',-152,STAIR+col*SPAN,z+164,24,24,328,'d8ddd9')
        # West stair bay. The two flights share a rear landing.
        solid('West',length/2,8,z+154,length,16,348,'d8cab6')
        solid('Back',(length+480)/2,248,z+154,length-480,464,348,'d8cab6')
        if level<4:
            solid('Landing',390,248,z+164,180,464,20,'bbb9ae')
            for k in range(10):
                for side,step in [(132,k+1),(364,20-k)]:
                    solid('Step',15+30*k,side,z+step*RISE/20-10,30,220,20,'b8b5a9')
            solid('Spine',150,248,z+164,300,12,348,'c5c5bd')
        else:
            solid('Top',150,132,z-10,300,232,20,'bdbcb5')
            solid('Guard',150,248,z+55,300,12,110,'acb8b7')
            solid('Guard',294,132,z+55,12,232,110,'acb8b7')
        for bay in range(BAYS):
            key=str(100*(level+1)+bay+1)
            sign=1 if bay%2 else -1
            oy=west+STAIR+(bay+.5)*SPAN
            origin=(ox,oy,z)
            rooms[key]=origin
            folder='DormC/F%d/%s'%(level+1,key)
            for mesh,mat in zip(variants[sign],materials):
                comp=gardens.put(mesh,origin)
                comp.get_owner().set_folder_path(folder)
                if mat: comp.set_material(0,mat)
            plaque=Geometry()
            letters(plaque,key,-6,0,261,17,17,'fff5df',1,'eeeeee')
            label=gardens.put(plaque.save('DormNumber'+key),origin).get_owner()
            label.set_folder_path(folder)
            label.set_actor_label('DormC_'+key)
            for name,a,b,c,l,r,h in boxes:
                block('DormC_'+key+'_'+name,ox+a,oy+sign*b,z+c,l,r,h,None)
            for a in (145,450,795):
                actor=spawn(u.PointLight,u.Vector(ox+a,oy,z+266))
                actor.set_folder_path(folder)
                light=actor.light_component
                light.set_mobility(u.ComponentMobility.MOVABLE)
                light.set_intensity(23)
                light.set_cast_shadows(True)
                for prop,v in [('source_radius',26),('attenuation_radius',470),('max_draw_distance',1400),('max_distance_fade_range',300)]:
                    light.set_editor_property(prop,v)
    assert len(rooms)==40
    for stem,record in [('dorm504',rooms['504']),('dorms',rooms)]:
        Path(__file__).with_name(stem+'.json').write_text(json.dumps(record),encoding='ascii')
    u.log('DORM_C_READY 40')
