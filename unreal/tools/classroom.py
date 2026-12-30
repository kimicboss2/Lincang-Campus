"""Teaching 1, ground floor. Local +X looks at the board, +Y at the windows."""
from datetime import datetime,timezone,timedelta,date
from math import sin,cos,pi,atan2,sqrt
from random import Random
import unreal as u
from gardens import Geometry,rgb,plus,sub,mul,cross,unit
from southgate import letters

def build(gardens,spawn,cube,material):
    origin=(4958,4850,30)
    g=Geometry()
    b=g.box
    wood=Geometry()
    fabric=Geometry()
    tiles=Geometry()
    fittings(g,gardens,origin)
    def actor(x,y,z,d,w,h,color=None):
        a=spawn(u.StaticMeshActor,u.Vector(4958+y,4850-x,30+z))
        a.set_folder_path("Teaching01")
        c=a.static_mesh_component
        c.set_static_mesh(cube)
        a.set_actor_scale3d(u.Vector(w/100,d/100,h/100))
        if color:
            c.set_material(0,material('0x'+color))
        else:
            a.set_actor_hidden_in_game(True)
            c.set_cast_shadow(False)
        a.set_actor_enable_collision(True)
    actor(588,480,84,68,148,168)
    # Subtract the classroom from the original building proxy.
    for lo,hi in [(-5207.5,-640),(640,1325.5)]:
        actor((lo+hi)/2,0,150,hi-lo,1175,360,'d6d4c8')
    actor(-1941,0,900,6533,1175,1140,'d6d4c8')
    actor(0,0,-15,1280,1175,30,'817e74')
    actor(0,0,320,1280,1175,20,'ecebe3')
    for i in range(32):
        for j in range(29):
            tiles.box((i-15.5)*40,(j-14)*40,.35,39.65,39.65,.7,
                      ['d6cbb5','dbd3c3','d7cfbe'][(i*11+j*7+i*j)%3])
    for s in (-1,1):
        actor(631*s,0,155,18,1175,310,'ecebe0')
        b(621*s,0,53,3,1160,106,'c1d1cb')
        b(619*s,0,8,4,1160,16,'596466')
        # Paired open doors in the corridor wall.
        actor(561*s,-578,155,122,19,310,'e3e3d9')
        actor(430*s,-578,272,140,19,76,'e3e3d9')
        for j in (356,504):
            b(j*s,-578,118,9,24,236,'73513c')
        b(430*s,-578,234,152,24,9,'75533a')
        # Curtains stack clear of door openings.
        for i in range(10):
            b(s*(607-i*9),549,188,10,14+7*(i%2),221,'9db59d' if i%2 else 'c1d1ac')
        for i in range(7):
            b(s*(339-i*8),-537,182,8.2,11+6*(i%2),187,'95a993' if i%2 else 'c8d2b7')
    for y,d in [(-578,712),(578,1246)]:
        actor(0,y,47,d,19,94,'c1d1cb')
        actor(0,y,294,d,19,32,'ecebe0')
        actor(0,y,186,d,4,184)
        b(0,y,94,d,34,5,'bb9163')
        for j in range(11):
            b((j/10-.5)*d,y,186,5,12,184,'627377')
        for z in (99,232,277):
            b(0,y,z,d,12,6,'667578')
    # B01-026: metal security bars, overhead beams and narrow board lights.
    for j in range(-23,24):
        b(j*26,562,164,2.2,3,134,'c1c6c2')
    b(0,562,230,1224,4,4,'bfc3bf')
    for x in (-166,166):
        b(x,0,300,24,1135,19,'efeee8')
    for s in (-1,1):
        b(548,150*s,264,12,202,5,'a8b0ae')
        b(548,150*s,261,11,198,2,'fffdf3')
        for j in (-1,1):b(548,150*s+j*80,287,1,1,44,'778484')
    # Front wall. Flanking sliding boards and inset Seewo display.
    b(615,0,149,9,486,146,'839092')
    b(609,0,149,5,477,138,'23483e')
    b(603,0,149,9,231,138,'232c31')
    b(598,0,150,2,220,121,'bcd4d7')
    b(605,0,76,23,493,5,'899698')
    letters(g,'西沃',595,0,85,6,8,'e0e3de',1,'696969')
    for s,text in [(-1,'勤学修德'),(1,'明辨笃实')]:
        letters(g,text,614,s*172,255,31,43,'9e1f1d',4,'661615')
    b(615,0,236,9,109,32,'111418')
    today=datetime.now(timezone(timedelta(hours=8))).date()
    exam=date(today.year+int((today.month,today.day)>(6,7)),6,7)
    letters(g,'距高考还有 '+str((exam-today).days)+' 天',608,0,246,9,9,'ff6644',1,'9d3229')
    b(618,0,280,4,81,54,'d51f18')
    for k,(y,z) in enumerate([(5,5),(10,2),(12,4),(12,7),(10,9)]):
        cy,cz=(y-15)*2.7,280+(10-z)*2.7
        theta=0 if not k else atan2(5-y,z-5)
        def tip(i):
            a=theta+i*pi/5
            r=(2.7 if k else 8.1)*(.382 if i%2 else 1)
            return (615,cy+r*sin(a),cz+r*cos(a))
        for j in range(5):
            g.quad((615,cy,cz),tip(2*j-1),tip(2*j),tip(2*j+1),rgb('ffde45'))
    b(613,-345,162,6,105,135,'5d94ab')
    letters(g,'班级信息',607,-345,211,16,20,'ffffff',2,'d1d1ca')
    for i,text in enumerate(['早读 温故知新','午间 整理笔记','晚自习 回顾错题','每周 查漏补缺','考前 回归教材']):
        b(608,-345,184-i*16,3,84,12,'eeeae0')
        letters(g,text,606,-345,184-i*16,7,8,'344e59',.4,'3a5359')
    for x,y in [(601,-154),(600,187)]:
        b(x,y,81,11,18,5,'775c45')
        b(x,y,84,11,18,2,'c4b394')
    for j in range(5):
        rod(g,(599,123+6*j,80),(600,128+6*j,80),1.1,'f6ede3' if j%2 else 'e9bb85')
    wood.box(518,0,52,80,164,104,'865537')
    b(518,0,106,93,176,7,'623722')
    b(518,0,126,8,79,41,'273034')
    actor(518,0,55,93,176,110)
    back=Geometry()
    back.box(616,0,150,9,480,137,'828984')
    back.box(610,0,150,4,472,129,'23463e')
    back.box(615,0,254,6,536,48,'aa201b')
    letters(back,'高考加油  心有目标 脚下有路',608,0,254,25,31,'fff0d8',2,'e3decb')
    back.box(606,0,181,3,263,34,'e4d9c0')
    letters(back,'早读 温故知新',603,0,181,18,27,'883a34',1.5,'8d3932')
    for j in range(7):
        y=(j-3)*57
        back.box(606,y,125,2,45,29,'e8cc8f' if j%2 else 'eee9dd')
        back.box(604.7,y,136,.5,3,3,'a83424')
        back.box(604.7,y,131,.5,18,1.7,'384a57')
        for k in range(5):
            width=25+(k*5+j*3)%12
            back.box(604.7,y-18+width/2,127-k*3,.5,width,.65,'727269')
    back.box(605,0,83,15,483,4,'8e958f')
    gardens.put(back.save('RoomRear'),origin,1,90)
    rng=Random(115)
    steel='546266'
    covers=['d3a659','628a87','ddded0','5481a0','af5442']
    for row in range(6):
        x=270-row*108
        for group,y0 in enumerate([-324,-108,108,324]):
            actor(x-21,y0,39,112,124,78)
            for side in (-1,1):
                y=y0+side*32
                wood.box(x,y,77,53,62,5,rng.choice(['cfb78e','c6ab83','d5bc93']))
                b(x,y,74.8,53.4,62.4,1.1,'7d7061')
                b(x,y,66,50,57,16,'849091')
                b(x,y,57,52,60,2,steel)
                pull=rng.uniform(41,53)
                for s in (-1,1):
                    b(x,y+23*s,31,6,4,60,steel)
                    b(x,y+23*s,3,45,4,5,steel)
                    for i in (-1,1): b(x-pull+i*14,y+s*18,23,3,3,44,steel)
                wood.box(x-pull,y,45,37,44,4,'b78255')
                wood.box(x-pull-17,y,66,4,42,42,'bc8b68')
                drape(fabric,x,y)
                h=80.4
                for k in range(rng.randint(6,15)):
                    u0=x+rng.uniform(-4,4)
                    v0=y+side*rng.uniform(16,21)
                    thick=rng.uniform(2,4)
                    angle=rng.uniform(-.27,.27)
                    def book(z,d,w,height,col):
                        start=len(g.points)
                        b(u0,v0,z,d,w,height,col)
                        for pt in g.points[start:]:
                            dx,dy=pt.x-u0,pt.y-v0
                            pt.x=u0+dx*cos(angle)-dy*sin(angle)
                            pt.y=v0+dx*sin(angle)+dy*cos(angle)
                    book(h+thick*.5,26,17,thick,'ede3cf')
                    h+=thick
                    book(h,27,18,.45,rng.choice(covers))
                b(x-5,y-side*8,81,26,20,3,rng.choice(covers))
                b(x-5,y-side*8,83,25,19,1,'f5eddb')
    for s in (-1,1):
        for j in (-1,0,1):
            for dx in (-87,87): b(j*325+dx,s*230,294,2,2,32,steel)
            b(j*325,s*230,281,226,26,5,'a5a9a6')
            for i in range(-18,19):b(j*325+i*6,s*230,273,.8,24,1,'c1c5c2')
            for gap in (-6,0,6):
                rod(g,(j*325-109,s*230+gap,276),(j*325+109,s*230+gap,276),2.45,'fffdf0')
            light=spawn(u.PointLight,u.Vector(4958+s*230,4850-j*325,290))
            c=light.light_component
            c.set_mobility(u.ComponentMobility.MOVABLE)
            c.set_cast_shadows(j==0)
            c.set_intensity(16)
            c.set_editor_property('source_radius',12)
            c.set_editor_property('attenuation_radius',490)
    finishes(gardens,wood,origin)
    textiles(gardens,origin,tiles,fabric)
    b(0,0,303,129,129,12,'e7e7de')
    b(0,0,296,81,81,3,steel)
    for i in range(-7,8): b(i*5,0,293,3,77,4,'dadbd4')
    for s in (-1,1):
        b(51*s,0,296,8,87,4,'354245')
        b(0,51*s,296,87,8,4,'354245')
    b(53,54,296,6,3,4,'3bce94')
    gardens.put(g.save('Classroom01'),origin,1,-90)




def round_part(g,base,axis,profile,col,n=32):
    w=unit(axis)
    a=unit(cross(w,(0,1,0) if abs(w[1])<.9 else (1,0,0)))
    b=cross(w,a)
    last=None
    for z,r in profile:
        row=[plus(plus(base,mul(w,z)),plus(mul(a,r*cos(2*pi*i/n)),mul(b,r*sin(2*pi*i/n)))) for i in range(n)]
        if last:
            for i in range(n):
                g.quad(last[i-1],row[i-1],row[i],last[i],rgb(col))
        last=row

def rod(g,a,b,r,color):
    v=sub(b,a)
    round_part(g,a,v,[(0,r),(sqrt(sum(t*t for t in v)),r)],color,10)

def fittings(g,gardens,origin):
    b=g.box
    # Rear window corner. Aim the lens down the diagonal to the teacher.
    p=(-575,502,262)
    up=(0,0,1)
    b(-598,502,289,50,19,13,'e1dfd5')
    b(-618,502,288,6,32,36,'c2c3be')
    for y in (490,514):
        for z in (275,301): b(-614,y,z,3,3,3,'525354')
    round_part(g,p,up,[(4,17),(5,19),(8,19),(9,18),(18,17),(20,14),(20,.05)],'eeeae1')
    round_part(g,p,up,[(3,17),(4,18),(5,18)],'42484a')
    optic=Geometry()
    aim=unit((1,-.51,-.19))
    round_part(optic,p,up,[(-18,.01)]+[(18*sin(i*pi/32),18*cos(i*pi/32)) for i in range(-15,4)],'404953',48)
    lens=Geometry()
    round_part(lens,p,aim,[(12,10),(16,10),(17,9),(18,8.5),(19,8),(19,.1)],'10171c')
    round_part(lens,p,aim,[(18,8.6),(18.65,8.6),(18.75,8)],'a2abb5')
    round_part(lens,p,aim,[(19,5),(19.6,4),(19.8,.1)],'24507b')
    round_part(lens,plus(p,(1,-1,2)),aim,[(19.8,.9),(20,.05)],'c7effe')
    pivot=plus(origin,(p[1],-p[0],p[2]))
    unit_lens=gardens.put(lens.save('RoomPTZ'),origin,1,-90)
    unit_lens.set_material(0,patrol(pivot))
    unit_lens.set_editor_property('bounds_scale',3.0)
    b(-557,501,273,1,2,1,'57b68a')
    gardens.put(optic.save('RoomDomeGlass'),origin,1,-90).set_material(0,gardens.glass)
    # Pivoting display bracket, lower utility cupboard with broom and dustpan.
    b(612,352,229,14,30,39,'3f4a51')
    rod(g,(612,352,229),(555,352,225),5,'263037')
    tv=Geometry()
    tv.box(0,0,0,10,167,96,'151b20')
    tv.box(-5.7,0,0,1.5,159,89,'233746')
    tv.box(-6,67,-46,2,2,.7,'9ee5b2')
    gardens.put(tv.save('RoomTV'),(origin[0]+352,origin[1]-555,origin[2]+224),1,-58).set_material(0,gardens.glass)
    b(616,480,83,8,148,164,'cbb895')
    for z in (6,163): b(588,480,z,63,148,8,'dbcba9')
    for y in (409,480,551): b(588,y,83,63,5,162,'d9c69e')
    b(557,443,84,5,66,150,'ddcaaa')
    b(553,467,94,5,4,22,'343836')
    for j in range(2):
        y=498+j*31
        rod(g,(582,y,23),(606,y+7,151-26*j),2,'a57647' if not j else '377269')
        b(582,y,21,15,26,8,'ad6639' if not j else '487570')
        if j: b(574,y,13,33,26,3,'437d74')
        else:
            for i in range(9): b(582,y+3*i-12,14,12,2.8,9,'b9965d' if i%2 else '926641')
    # Window sill, stacked books, potted plant and pen cup.
    b(0,561,98,1190,30,4,'bc9167')
    round_part(g,(328,557,100),up,[(0,6),(13,8),(14,9),(15,9),(15,.1)],'a16646')
    for i in range(23):
        t=i*2.4
        a=(328,557,114)
        h=8+i%5*3
        v=(cos(t),sin(t),0)
        m=plus(plus(a,mul(v,11)),(0,0,h))
        r=(-4*sin(t),4*cos(t),0)
        g.quad(a,plus(m,r),plus(m,mul(v,9)),sub(m,r),rgb(['53713b','739050','426538'][i%3]))
    for i,c in enumerate(['688492','d9b660','9a5c4b']): b(-123+i,556,102+4*i,24,17,4,c)
    round_part(g,(-361,558,100),up,[(0,4),(11,4)],'b4c4c5')
    for i in range(4): rod(g,(-361,558,107),(-366+3*i,558,118+i),.62,'364859' if i%2 else 'b84e33')
    for s in (-1,1):
        y=534*s
        rod(g,(0,y,307),(0,y,248),2,'444e4d')
        round_part(g,(0,y,248),(0,1,0),[(-7,5),(7,5)],'55595d')
        for r in (10,19,29):
            for j in range(32):
                a=j*pi/16
                rod(g,(r*cos(a),y,r*sin(a)+248),(r*cos(a+pi/16),y,r*sin(a+pi/16)+248),.58,'566268')
        for j in range(18):
            a=j*pi/9
            rod(g,(0,y,248),(29*cos(a),y,248+29*sin(a)),.32,'5b6568')
            if j%6==0: rod(g,(0,y+2,248),(24*cos(a),y+2,248+24*sin(a)),4,'acbbb5')
        # Side mottos and retracted leaves of the two sliding doors.
        panel=Geometry()
        panel.box(0,0,0,2,398,28,'f2efe1')
        letters(panel,'勤思善问 笃学不倦' if s==1 else '沉着审题 规范作答',-2,0,0,19,29,'a32f25',1,'82322c')
        gardens.put(panel.save('RoomMotto'+str(s+1)),(origin[0]+564*s,origin[1],origin[2]+293),1,0 if s==1 else 180)
        x=s*276
        for j in (-1,1): b(x+j*76,-560,116,7,7,232,'714a38')
        b(x,-560,53,153,7,106,'a47d58')
        for z in (112,222): b(x,-560,z,153,8,11,'865d43')
        b(x+64*s,-554,114,4,6,28,'555252')
        b(430*s,-562,240,330,12,6,'666765')
    label=Geometry()
    label.box(0,0,0,5,142,41,'245951')
    letters(label,'高一20班',-4,0,0,22,24,'f9f4e8',1,'dbd7cb')
    gardens.put(label.save('RoomPlaque'),(4363,4420,308))

def surface(name,code,clock=False,roughness=.53):
    e=u.MaterialEditingLibrary
    m=u.AssetToolsHelpers.get_asset_tools().create_asset(name,'/Game/CampusMaterials',u.Material,u.MaterialFactoryNew())
    m.set_editor_property('two_sided',True)
    node=e.create_material_expression(m,u.MaterialExpressionCustom,-250,0)
    inputs=[]
    for key in ('P','T'):
        pin=u.CustomInput()
        pin.set_editor_property('input_name',key)
        inputs.append(pin)
    node.set_editor_property('inputs',inputs)
    node.set_editor_property('output_type',u.CustomMaterialOutputType.CMOT_FLOAT3)
    node.set_editor_property('code',code)
    for key,typ in [('P',u.MaterialExpressionWorldPosition),('T',u.MaterialExpressionTime if clock else u.MaterialExpressionVertexColor)]:
        arg=e.create_material_expression(m,typ,-560,0)
        assert e.connect_material_expressions(arg,'',node,key)
    assert e.connect_material_property(node,'',u.MaterialProperty.MP_EMISSIVE_COLOR if clock else u.MaterialProperty.MP_BASE_COLOR)
    rough=e.create_material_expression(m,u.MaterialExpressionConstant,-240,220)
    rough.set_editor_property('r',roughness)
    assert e.connect_material_property(rough,'',u.MaterialProperty.MP_ROUGHNESS)
    e.recompile_material(m)
    u.EditorAssetLibrary.save_loaded_asset(m)
    return m

def finishes(gardens,wood,origin):
    grain=surface('M_DeskOak',"""
float3 q=P.xyz;
float grain=q.y+q.z*.83+.55*sin(q.x*.077+q.y*.12)+.22*sin(q.x*.13+q.z*.27);
float mask=saturate(1.-fwidth(grain)*.63);
float noise=frac(52.982*frac(dot(floor(q.xy*3.),float2(.06711,.005837))))-.5;
float shade=sin(1.9*grain)+.62*sin(4.4*grain+.72*sin(.61*q.x))+.53*sin(grain*9.);
return T.rgb*(.94+.07*sin(.48*grain)+mask*(.067*shade+.096*noise));
""")
    gardens.put(wood.save('RoomOak'),origin,1,-90).set_material(0,grain)
    # Clock follows elapsed game time from a school morning.
    face=Geometry()
    face.box(0,0,0,1,102,16,'151514')
    led=surface('M_ExamTime',"""
float2 xy=float2(P.x-4958.,P.z-260.);
float t=floor(T)+28800.;
float lit=0.;
[unroll] for(int i=0;i<6;i++){
 float2 v=xy-float2((i-2.5)*11.+(floor(i*.5)-1.)*6.,0.);
 float divisor=(i<2)?3600.0:((i<4)?60.0:1.0);
 int pair=(int)fmod(floor(t/divisor),(i<2)?24.0:60.0);
 int digit=(i%2==0)?pair/10:pair%10;
 int bits[10]={63,6,91,79,102,109,125,7,127,111};
 int b=bits[digit];
 float edge=abs(abs(v.x)-3.5);
 if(edge<.72 && abs(abs(v.y)-3.)<2.45){
  int bit=v.x>0?(v.y>0?2:4):(v.y>0?32:16);
  if((b&bit)!=0)lit=1.;
 }
 if(abs(v.x)<3.2 && abs(v.y)<6.8 && min(abs(v.y),abs(abs(v.y)-6.))<.7){
  int bit=abs(v.y)<2.?64:(v.y>0?1:8);
  if((b&bit)!=0)lit=1.;
 }
}
if(abs(abs(xy.x)-14.)<.9 && abs(abs(xy.y)-2.8)<.9)lit=1.;
return float3(2.,.055,.012)*lit;
""",True)
    gardens.put(face.save('RoomClock'),(4958,4241,260),1,-90).set_material(0,led)

def patrol(pivot):
    # Only the optical assembly moves. No scene capture or recording component.
    e=u.MaterialEditingLibrary
    m=u.AssetToolsHelpers.get_asset_tools().create_asset('M_RoomPatrol','/Game/CampusMaterials',u.Material,u.MaterialFactoryNew())
    m.set_editor_property('two_sided',True)
    tint=e.create_material_expression(m,u.MaterialExpressionVertexColor,-300,-310)
    assert e.connect_material_property(tint,'',u.MaterialProperty.MP_BASE_COLOR)
    node=e.create_material_expression(m,u.MaterialExpressionCustom,-290,0)
    inputs=[]
    for key in ('P','T'):
        pin=u.CustomInput()
        pin.set_editor_property('input_name',key)
        inputs.append(pin)
    node.set_editor_property('inputs',inputs)
    node.set_editor_property('output_type',u.CustomMaterialOutputType.CMOT_FLOAT3)
    node.set_editor_property('code',"""
float3 p=P.xyz-float3(PIVOT);
float sweep=.55*sin(T*.39269908)-.15;
float nod=.09*sin(T*.78539816+.8)+.058;
float3 side=normalize(float3(1.,-.51,0.));
float3 v=p*cos(nod)+cross(side,p)*sin(nod)+side*dot(side,p)*(1.-cos(nod));
return float3(v.x*cos(sweep)-v.y*sin(sweep),v.x*sin(sweep)+v.y*cos(sweep),v.z)-p;
""".replace('PIVOT',','.join(map(str,pivot))))
    for key,typ in [('P',u.MaterialExpressionWorldPosition),('T',u.MaterialExpressionTime)]:
        arg=e.create_material_expression(m,typ,-600,0)
        assert e.connect_material_expressions(arg,'',node,key)
    assert e.connect_material_property(node,'',u.MaterialProperty.MP_WORLD_POSITION_OFFSET)
    e.recompile_material(m)
    u.EditorAssetLibrary.save_loaded_asset(m)
    return m

def drape(g,x,y):
    # Crown, rolled edges and four freely hanging hems in centimetres.
    tint=rgb('ffffff')
    g.quad((x-26,y-30.8,80),(x-26,y+30.8,80),(x+26,y+30.8,80),(x+26,y-30.8,80),tint)
    for axis in range(2):
        half,width=(26,30.8) if axis==0 else (30.8,26)
        for s in (-1,1):
            def strip(t):
                a=t*width
                f=sin(.57*a+.08*x+y)+.38*sin(1.08*a+y)
                def pt(h,z):
                    return (x+s*h,y+a,z) if axis==0 else (x+a,y+s*h,z)
                return [pt(half,80),pt(half+.92,79.56),pt(half+1.15,78.9),
                        pt(half+1.26+.22*f,75),pt(half+1.31+.44*f,71.4+.48*f+abs(t)**7)]
            prev=strip(-1)
            for i in range(1,25):
                nxt=strip(i/12-1)
                for j in range(4):
                    g.quad(prev[j],prev[j+1],nxt[j+1],nxt[j],tint)
                prev=nxt

def textiles(gardens,origin,tiles,fabric):
    ceramic=surface('M_CeramicFlower',"""
float2 uv=frac((P.xy-float2(4958.,4850.))/40.+float2(.5,0.))-.5;
float2 p=abs(uv);
float2 v=float2(max(p.x,p.y),min(p.x,p.y));
float r=length(v);
float a=atan2(v.y,v.x+.00001);
float aa=clamp(fwidth(r),.003,.028);
float3 c=T.rgb;
float3 jade=float3(.147,.218,.191);
float3 clay=float3(.38,.217,.113);
float d=max(v.x,v.y);
float border=1.-smoothstep(.005,.005+aa,abs(d-.432));
c=lerp(c,jade,border*.8);
float leaf=length((v-float2(.259,.0))*float2(.95,1.85));
float petal=abs(r-.221-.089*cos(4.*a));
float pattern=1.-smoothstep(.009,.009+aa,petal);
c=lerp(c,jade,.62*pattern);
c=lerp(c,clay,.49*(1.-smoothstep(.046,.046+aa,leaf)));
float corner=length(.5-p);
c=lerp(c,jade,.86*(1.-smoothstep(.131,.131+aa,corner)));
c=lerp(c,clay,.85*(1.-smoothstep(.082,.082+aa,corner)));
c=lerp(c,jade,.62*(1.-smoothstep(.047,.047+aa,r)));
float dust=frac(52.982*frac(dot(floor(P.xy*3.),float2(.06711,.005837))))-.5;
return c*(.98+.07*dust+.015*sin(P.x+sin(P.y)))*(1.-.34*smoothstep(.482,.5,d));
""",roughness=.32)
    cloth=surface('M_FieldCloth',"""
float2 q=P.xy+float2(.43,.84)*(80.-P.z);
q=floor(q*1.1)/1.1;
float noise=0.;
float gain=.55;
float2 v=q*.069;
[unroll] for(int j=0;j<4;j++){
 float2 i=floor(v);
 float2 f=frac(v);
 f=f*f*(3.-2.*f);
 float4 h=frac(sin(dot(i,float2(15.73,51.51))+float4(0.,15.73,51.51,67.24))*1733.73);
 noise+=gain*lerp(lerp(h.x,h.y,f.x),lerp(h.z,h.w,f.x),f.y);
 v=mul(float2x2(1.64,1.27,-1.27,1.64),v)+23.;
 gain*=.51;
}
float3 c=float3(.037,.055,.031);
c=lerp(c,float3(.115,.156,.074),smoothstep(.345,.36,noise));
c=lerp(c,float3(.265,.27,.128),smoothstep(.53,.54,noise));
c=lerp(c,float3(.11,.078,.044),smoothstep(.642,.65,noise));
c=lerp(c,float3(.025,.028,.021),smoothstep(.78,.79,noise));
float weave=(sin(P.x*27.)+sin(P.y*27.))*.038*saturate(1.-length(fwidth(P.xy))*5.);
return c*(.97+weave+.036*sin(P.x*.76+sin(P.y*.5)));
""",roughness=.87)
    gardens.put(tiles.save('RoomCeramic'),origin,1,-90).set_material(0,ceramic)
    gardens.put(fabric.save('RoomCloth'),origin,1,-90).set_material(0,cloth)
