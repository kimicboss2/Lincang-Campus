"""Walkable four-level wings in the existing Plaza.inl footprints. UE centimetres."""
import unreal as u
from gardens import Geometry
from classroom import rod
from southgate import letters

def lamp(spawn,xyz,power=26,radius=630):
    light=spawn(u.PointLight,u.Vector(*xyz)).light_component
    light.set_mobility(u.ComponentMobility.MOVABLE)
    light.set_cast_shadows(False)
    light.set_intensity(power)
    light.set_editor_property('source_radius',28)
    light.set_editor_property('attenuation_radius',radius)

def furniture(lab):
    g=Geometry()
    b=g.box
    steel='46585d'
    if lab:
        for i in range(4):
            y=-294+196*i
            for s in (-1,1):
                x=s*239
                b(x,y,85,286,90,8,'92b6c0')
                b(x,y,80,288,92,3,steel)
                for j in (-1,1):
                    a=x+j*87
                    b(a,y,40,86,76,79,'c4d4d9')
                    for k in range(3):
                        b(a,y+39,17+25*k,78,3,20,'7c9db2')
                        b(a,y+42,22+25*k,16,3,2,steel)
                    b(a,y+70,44,38,38,5,'347391')
                    b(a,y+70,22,6,6,44,steel)
                    b(a,y-18,107,50,22,36,'333e47')
                    b(a,y-6,109,40,3,20,'88caca')
                    for t in (-1,1):b(a+t*18,y-5,95,6,3,5,'c05442')
                b(x,y,91,45,32,5,steel)
                rod(g,(x,y,92),(x,y,146),2,'afbfc1')
                rod(g,(x-24,y,146),(x+24,y,146),2,'afbfc1')
    else:
        for i in range(6):
            y=-282+109*i
            for j in (-3,-1,1,3):
                for side in (-1,1):
                    x=108*j+side*32
                    b(x,y,76,62,51,5,'caa67b')
                    b(x,y,65,56,46,16,'778687')
                    for s in (-1,1):
                        b(x+23*s,y,29,4,7,58,steel)
                        b(x+18*s,y+46,22,4,4,44,steel)
                    b(x,y+46,45,44,36,4,'b88858')
                    b(x,y+63,65,44,4,41,'bd9869')
                    for k in range(2+(i+j+side)%4):
                        b(x+side*15,y-9,80+3*k,19,25,2.7,'efe7ce')
                        b(x+side*15,y-9,81.5+3*k,20,26,.6,['367897','b44538','4b7964'][(i+k+j)%3])
                    b(x-side*10,y+6,79,23,17,1,'f5f0e9')
    b(0,-425,49,176,74,98,'9d683f')
    b(0,-425,101,186,86,7,'683e2a')
    b(0,-432,126,76,9,42,steel)
    return g.save('PhysicsBenches' if lab else 'TeachingDesks')

def build(gardens,spawn,cube,material,x,y,d,w,index):
    g=Geometry()
    b=g.box
    D=d/2
    span=(w-48)/10
    front=x-D
    def solid(a,c,z,length,width,height,color=None):
        assert min(length,width,height)>0
        actor=spawn(u.StaticMeshActor,u.Vector(a,c,z))
        actor.set_folder_path('Teaching%02d'%index)
        comp=actor.static_mesh_component
        comp.set_static_mesh(cube)
        actor.set_actor_scale3d(u.Vector(length/100,width/100,height/100))
        if color:comp.set_material(0,material('0x'+color))
        else:
            actor.set_actor_hidden_in_game(True)
            comp.set_cast_shadow(False)
        actor.set_actor_enable_collision(True)
    if not hasattr(gardens,'desks'):
        gardens.desks=[furniture(False),furniture(True)]
    # The original sample rooms retain their authored walls and furniture.
    centers=[y-3*span,y+2*span]
    if index==1:centers[0]=4850
    if index==5:centers=[-7628,-4785]
    half=640 if index==1 else 568 if index==5 else span-4
    stair_centres=[y-4.5*span] if index==2 else [y]
    voids=[(cy-half,cy+half) for cy in centers]+[(sy-260,sy+260) for sy in stair_centres]
    start=y-w/2
    for lo,hi in sorted(voids)+[(y+w/2,y+w/2)]:
        solid(x,(start+lo)/2,750,d,lo-start,1500,'d6d4c8')
        start=hi
    solid(x,y,1470,d,w,60,'d6d4c8')
    if index==2:
        import turnstairs
        turnstairs.assemble(solid,b,lambda a,c:rod(g,a,c,3,'805e41'))
    for j in range(11):
        solid(front-205,y+(j-5)*span,740,54,48,1480)
    for level in range(4):
        z=30+360*level
        solid(front-110,y,z-15,220,w,30)
        if level:
            if index==2:
                width=w/2+4*span
                solid(front-204,y-w/2+width/2,z+57,24,width,114)
            else:solid(front-204,y,z+57,24,w,114)
            for side in (-1,1):
                solid(front-108,y+side*(w/2-7),z+57,218,14,114,'71818a')
        if index==2:
            for sx,sy,direction in turnstairs.STAIRS:
                plate_y=sy+302 if direction==1 else sy
                b(front-32,plate_y,z+172,18,144,86,'28585d')
                letters(g,'%dF'%(level+1),front-44,plate_y,z+172,48,41,'f9f3d4',2,'dbceb0')
                if level<3:lamp(spawn,(sx+direction*460,sy,z+410),8,510)
                lamp(spawn,(sx-direction*138,sy,z+265),7,460)
        for sy in ([] if index==2 else stair_centres):
            # Open stair slot and an adjoining full-length return lane.
            for side in (-1,1):
                solid(x+side*(D+340)/2,sy,z-15,D-340,520,30,'d7d4c9')
            solid(x,sy+130,z-15,680,260,30,'d7d4c9')
            if not level:solid(x,sy-130,z-15,680,260,30,'d7d4c9')
            solid(x+D-9,sy,z+158,18,520,316,'edeae1')
            solid(x,sy-5,z+165,678,10,330,'edeae1')
            for side in [-1,1]:
                b(x+side*(D-68),sy,z+315,65,295,6,'fffbea')
            lamp(spawn,(x-352,sy+24,z+272),21,550)
            lamp(spawn,(x+354,sy-35,z+270),19,520)
            # 20 rises per storey. At the top, turn right and follow the return lane.
            if level<3:
                for k in range(20):
                    a=x-323+34*k
                    h=z+18*(k+1)
                    solid(a,sy-130,h-10,34,250,20)
                    b(a,sy-130,h-10,34,250,20,'bbb9b1')
                    b(a-14,sy-130,h+.4,5,242,1,'dfae50' if k in (0,19) else '686d71')
                for offset in (-246,-19):
                    rod(g,(x-340,sy+offset,z+101),(x+340,sy+offset,z+461),3,'826344')
                    for k in range(10):
                        b(x-323+68*k,sy+offset,z+62+k*36,4,4,93,'49575a')
            else:solid(x-340,sy-130,z+65,10,254,130,'69797c')
            plate_y=sy+342
            b(front-9,plate_y,z+172,18,148,86,'28585d')
            letters(g,'%dF'%(level+1),front-21,plate_y,z+172,48,41,'f9f3d4',2,'dbceb0')
        for j,cy in enumerate(centers):
            b(front-15,cy,z+269,12,164,40,'22575e')
            letters(g,'%d0%d'%(level+1,j+1),front-23,cy,z+269,28,23,'faf2dc',2,'d8cfbd')
            if not level and (index==5 or (index==1 and j==0)):continue
            solid(x,cy,z-15,d,2*half,30,'d3cdbd')
            solid(x,cy,z+323,d,2*half,14,'efece4')
            for s in (-1,1):
                solid(x,cy+s*(half-7),z+158,d,14,316,'ecece3')
                b(x,cy+s*(half-16),z+53,d-18,4,106,'bdcec7')
                b(x,cy+s*(half-19),z+7,d-18,3,14,'4a5654')
            for a,width in [(x+D-10,2*half-28),(front+10,2*(half-280))]:
                solid(a,cy,z+46,20,width,92,'c9d4d0')
                solid(a,cy,z+294,20,width,44,'efece5')
                solid(a,cy,z+181,5,width,180)
                for k in range(11):b(a,cy+width*(k/10-.5),z+182,12,5,180,'60767a')
                for hh in [93,233,271]:b(a,cy,z+hh,12,width,6,'587076')
            for s in (-1,1):
                door=cy+s*(half-200)
                solid(front+10,cy+s*(half-60),z+158,20,120,316,'e1ded0')
                solid(front+10,door,z+275,20,160,82,'e1ded0')
                for t in (-1,1):b(front+8,door+t*78,z+117,27,7,234,'714c30')
                b(front+8,door,z+234,27,164,8,'714c30')
                for k in range(11):b(x+D-36,cy+s*(half-28-9*k),z+177,15+k%2*6,10,200,'9dae8d' if k%2 else 'c1ccae')
                for k in (-1,0,1):
                    b(x+s*244,cy+k*312,z+288,26,219,6,'fffde9')
                    for t in (-1,1):b(x+s*244,cy+k*312+t*77,z+303,2,2,26,'6f7371')
            b(x,cy-half+23,z+156,607,10,145,'264e41')
            b(x,cy-half+30,z+156,241,8,142,'263238')
            b(x,cy-half+35,z+156,229,4,128,'a5c4ca')
            b(x,cy-half+27,z+80,616,24,6,'728182')
            b(x,cy+half-23,z+159,565,9,132,'254d45')
            b(x,cy,z+308,124,124,15,'d0d2d0')
            b(x,cy,z+299,83,83,4,'677676')
            for k in range(-7,8):b(x+5*k,cy,z+296,3,78,4,'f3f3ed')
            lamp(spawn,(x,cy,z+260),46,830)
            gardens.put(gardens.desks[int(index>=5)],(x,cy,z))
            solid(x,cy-425,z+53,188,86,106)
            if index>=5:
                for s in [-1,1]:solid(x+s*239,cy+14,z+45,286,762,90)
            else:
                for k in [-3,-1,1,3]:solid(x+k*108,cy+8,z+40,124,640,80)
    gardens.put(g.save('OpenWing%d'%index),(0,0,0))
    u.log('OPEN_WING %d %s'%(index,centers))
