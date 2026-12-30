"""Coarse campus layout. Shared pixel survey → UE centimetres, X north, Y east."""
from pathlib import Path
from math import sin,cos,pi,atan2,degrees,hypot
import json
import unreal as u
from gardens import Geometry,rgb
from southgate import letters

data=json.loads(Path(__file__).with_name('campus-layout.inferred.json').read_text(encoding='utf-8-sig'))
features={f['id']:f for f in data['features']}
assert data['angle_deg']==0
unit=data['scale']*100
u0,v0,w0,d0=features['southGate-47']['rect_px']
u0+=w0/2
v0+=d0/2
assert (u0,v0,unit)==(715,739,47)

def position(i,j):
    return ((v0-j)*unit,(i-u0)*unit)

def rect(r):
    i,j,w,d=r
    return (*position(i+w/2,j+d/2),d*unit,w*unit)

def footprint(key):
    return rect(features[key]['rect_px'])

def line(g,p,q,width,z,color):
    x,y=p
    a,b=q
    s=width*.5/hypot(a-x,b-y)
    dx,dy=(b-y)*s,(x-a)*s
    g.quad((x+dx,y+dy,z),(x-dx,y-dy,z),(a-dx,b-dy,z),(a+dx,b+dy,z),rgb(color))

def ring(g,x,y,r,z,width=8):
    for k in range(48):
        a,b=k*pi/24,(k+1)*pi/24
        line(g,(x+r*cos(a),y+r*sin(a)),(x+r*cos(b),y+r*sin(b)),width,z,'f5f1df')

def roads(g):
    areas=[]
    for key,f in features.items():
        kind=f['kind']
        x,y,d,w=rect(f['rect_px'])
        if kind=='path' and not 52<=int(key[5:])<=58:
            areas.append((x-d/2,x+d/2,y-w/2,y+w/2))
        if kind in ('court','paving'):
            g.box(x,y,1,d,w,2,'c3bcb0')
    # Partition junctions into disjoint spans and merge adjacent strips.
    ends=sorted({x for a,b,c,d in areas for x in (a,b)})
    for a,b in zip(ends,ends[1:]):
        spans=[]
        for c,d in sorted((c,d) for i,j,c,d in areas if i<=a and b<=j):
            if spans and c<=spans[-1][1]:
                spans[-1][1]=max(spans[-1][1],d)
            else:
                spans.append([c,d])
        for c,d in spans:
            g.box((a+b)/2,(c+d)/2,1.5,b-a,d-c,3,'92938f')
    # Footways from the central square to the six teaching wings.
    for key,f in features.items():
        if f['kind']=='wing':
            x,y,d,w=footprint(key)
            end=y-w/2 if y>0 else y+w/2
            g.box(x,end*.5,1.2,d*.62,abs(end),2.4,'d3cab7')
        if f['kind']=='dorm' and key in ('roof-41','roof-42','roof-43','roof-44','roof-45'):
            x,y,d,w=footprint(key)
            g.box(x-d/2-210,y,1.1,420,6000,2.2,'c0b7a5')

def sport(g,block):
    x,y,length,width=footprint('track-01')
    radius=width/2
    half=length/2-radius
    # Stadium curves meet the tangent straights, not an ellipse.
    def edge(r):
        return [(x+side*half+r*cos(a+offset),y+r*sin(a+offset))
                for side,offset in [(1,0),(-1,pi)]
                for a in [(k-24)*pi/48 for k in range(49)]]
    red='b45748'
    g.box(x,y,3,half*2,width,4,red)
    for side in (-1,1):
        for k in range(0,48,2):
            pts=edge(radius)[(0 if side==1 else 49)+k:][:3]
            g.quad((x+side*half,y,5),*[(a,b,5) for a,b in pts],rgb(red))
    for lane in range(9):
        path=edge(radius-lane*121)
        for p,q in zip(path,path[1:]+path[:1]):
            line(g,p,q,6,6,'efcfb8')
    main,*others=data['pitchRects'].values()
    a,b,d,w=rect(main)
    # Fit the playing rectangle within the surveyed oval.
    d=min(d,half*2+1780)
    w=min(w,2*(radius-1160))
    for i in range(12):
        g.box(a+d*((i+.5)/12-.5),b,5,d/12,w,4,'4b8b43' if i%2 else '518f43')
    for sign in (-1,1):
        g.box(a+sign*(d/2-36),b,8,10,w-70,1,'efefda')
        g.box(a,b+sign*(w/2-36),8,d-70,10,1,'efefda')
        for size,span in [(1580,3750),(540,1770)]:
            g.box(a+sign*(d/2-size),b,8,9,span,1,'efefda')
            for s in (-1,1):
                g.box(a+sign*(d/2-size/2),b+s*span/2,8,size,9,1,'efefda')
        for s in (-1,1):
            g.box(a+sign*(d/2-36),b+s*366,129,12,12,244,'f7f4ee')
        g.box(a+sign*(d/2-36),b,251,12,744,12,'f7f4ee')
        # The south bend contains two grass insets separated by a path.
        g.quad((x-half-1450,y+sign*270,7),(x-half-1450,y+sign*2490,7),
               (x-half-2630,y+sign*1040,7),(x-half-2490,y+sign*570,7),rgb('719049'))
    ring(g,a,b,885,9)
    g.box(a,b,8,10,w-70,1,'efefda')
    assert len(others)==8
    for r in others:
        a,b,d,w=rect(r)
        g.box(a,b,2,d+120,w+120,4,red)
        g.box(a,b,4,d-120,w-80,3,'479279')
        ring(g,a,b,180,8)
        g.box(a,b,7,6,w-200,1,'f4e6cc')
        for s in (-1,1):
            g.box(a+s*(d/2-142),b,7,7,w-200,1,'f4e6cc')
            g.box(a,b+s*(w/2-100),7,d-284,7,1,'f4e6cc')
            g.box(a+s*(d/2-425),b,6,552,480,1,'c97259')
            g.box(a+s*(d/2-98),b,157,15,15,310,'31545a')
            g.box(a+s*(d/2-128),b,340,12,180,100,'e0eeea')
    a,b,d,w=footprint('stands-02')
    block('stands-02',a,b,95,d,w,190,'7a828c')
    for j in range(9):
        g.box(a,b+w*(.5-(j+.5)/9),194+j*42,d,w/9,39,'397cca')
    g.box(a,b,963,d*.32,w+255,45,'e4e6e4')
    for i in range(-2,3):
        g.box(a+d*i*.072,b-w*.42,735,35,32,490,'737a81')

def build(gardens,spawn,cube,material):
    def block(key,x,y,z,d,w,h,color,angle=0):
        actor=spawn(u.StaticMeshActor,u.Vector(x,y,z),u.Rotator(yaw=angle))
        actor.set_actor_label(key)
        actor.set_folder_path("CampusLayout")
        comp=actor.static_mesh_component
        comp.set_static_mesh(cube)
        actor.set_actor_scale3d(u.Vector(d/100,w/100,h/100))
        if color:
            comp.set_material(0,material("0x"+color))
        else:
            actor.set_actor_hidden_in_game(True)
            comp.set_cast_shadow(False)
        actor.set_actor_enable_collision(True)
    g=Geometry()
    roads(g)
    for i in range(3):
        block('FlagStep',14652+i*34,165,13+10*i,34,270,26+20*i,None)
    for s in (-1,1):
        block('FlagRail',15016,165+s*583,116,532,23,104,None)
        for x in (14750,15282):
            block('FlagRail',x,165+s*364,116,24,450,104,None)
    block('FlagRear',15282,165,116,24,270,104,None)
    g.box(15282,165,127,14,270,10,'e1dfd6')
    block('StoneBalls',2010,117,26,39,690,52,None)
    # Tree corridors flanking the teaching area. Leave cross streets open.
    for road in ('path-50','path-51'):
        x,y,d,w=footprint(road)
        for j in range(18):
            xx=3120+j*1030
            if abs(xx-14311)<680: continue
            gardens.put(gardens.trees[j%3],(xx,y+(w/2+173)*(1 if road=='path-50' else -1),0),
                        1.02+.17*sin(j*4),137*j)
    # B02-009 / 011: paired tree wells flanking the open teaching courts.
    for cx,cy in [(6460,6815),(10150,6815),(6450,-5922),(10050,-5922)]:
        for s in (-1,1):
            for j in range(-3,4):
                x,y=cx+s*426,cy+j*735
                g.box(x,y,14,232,226,28,'aaa18d')
                g.box(x,y,29,209,204,4,'604e3a')
                block('TreeWell',x,y,32,232,226,64,None)
                gardens.put(gardens.trees[(j+s)%3],(x,y,30),.56+.12*sin(j*3.7+s),j*113)
    sport(g,block)
    shore=[position(*p) for p in features['pond-28']['shore_px']]
    centre=position(309,290)
    import lake
    lake.build(gardens,shore,centre)
    for i,(p,q) in enumerate(zip(shore,shore[1:]+shore[:1])):
        a,b=p
        c,d=q
        mid=((a+c)/2,(b+d)/2)

        line(g,p,q,90,7,'b9b49f')
        block('Shore%02d'%i,*mid,90,hypot(c-a,d-b)+20,38,180,None,degrees(atan2(d-b,c-a)))
    floors={'dorm':5,'dining':3,'library':2,'arts':4,'multiHall':3,'auditorium':3,
            'annex':3,'westRoom':3,'barber':1,'laundry':1,'domeWing':4,'stair':4}
    counts={}
    for key,f in features.items():
        k=f['kind']
        x,y,d,w=footprint(key)
        if k=='gallery':
            for j in range(4):
                g.box(x,y,350+j*360,d,w,23,'c9c9bd')
            continue
        if k not in floors:
            continue
        counts[k]=counts.get(k,0)+1
        n=floors[k]
        h=n*(440 if k in ('arts','library','multiHall') else 348)
        wall={'dorm':'d8cab6','library':'945934','arts':'a53f37','dining':'cb9170'}.get(k,'bfc8ca')
        block(f.get('label',key),x,y,h/2,d,w,h,wall)
        g.box(x,y,h+16,d+30,w+30,32,'a8aaa7')
        for sign in (-1,1):
            for j in range(n):
                z=(j+.52)*h/n
                if d>w or k=='library':
                    g.box(x,y+sign*(w/2+4),z,d-90,8,155,'406372')
                else:
                    g.box(x+sign*(d/2+4),y,z,8,w-90,157,'496976')
        if k=='arts':
            front=x-d/2
            g.box(front-38,y,914,62,w-220,1510,'a33829')
            g.box(front-78,y,974,28,w*.69,810,'42667a')
            for j in range(-16,17):
                g.box(front-102,y+j*w*.021,974,20,13,812,'91a7ae')
            for j in (-1,1):
                g.box(front-159,y+j*(w/2-170),840,320,340,1680,'dbdbd3')
            g.box(front-159,y,1580,320,w,360,'d9d9d5')
            letters(g,'艺体楼',front-336,y,1587,155,218,'514842',16,'312b28')
            g.box(x,y+w/2+34,950,d-360,48,1150,'a23e32')
            g.box(x,y+w/2+65,944,d*.77,24,696,'4b7689')
            for j in range(-14,15):
                g.box(x+j*d*.027,y+w/2+84,944,12,15,696,'a8b4b4')
            for j in range(9):
                g.box(front-339-j*38,y,81-j*9,38,w*.57,158-j*18,'bdbfbb')
                block('ArtsStep',front-339-j*38,y,80-j*9,38,w*.57,160-j*18,None)
        if k=='library':
            # West face toward path-51.
            g.box(x,y-w/2-120,380,d-80,300,38,'965931')
            g.box(x,y-w/2-236,4,d-100,470,6,'cfbea5')
            for i in range(-32,33):
                g.box(x+i*(d-100)/65,y-w/2-26,620,19,45,440,'b27142')
            g.box(x,y-w/2-14,164,630,20,328,'263a44')
            sign=Geometry()
            letters(sign,'墨香斋',0,0,0,154,262,'fff6e5',14,'432b21')
            gardens.put(sign.save('LibrarySign'),(x,y-w/2-75,503),1,90)
            for j in range(-4,5):
                g.box(x+j*330,y-w/2-51,713,68,14,193,'25353a')
            for j in range(-3,4):
                g.box(x+j*103,y-w/2-33,167,7,10,330,'969f9f')
            for j in range(3):
                g.box(x,y-w/2-110-j*138,21-j*6,1410,138,36-j*12,'c8bba6')
                block('LibraryStep',x,y-w/2-110-j*138,19.5-j*6,1410,138,39-j*12,None)
    for s in (-1,1):
        block('WestGate',*position(16,222+s*25),261,650,402,522,'a4a6a5')
    # Border with breaks at south and west entrances.
    def fence(i,j,k,l):
        a,b=position(i,j)
        c,d=position(k,l)
        block('Boundary',(a+c)/2,(b+d)/2,99,hypot(a-c,b-d),27,198,'929996',degrees(atan2(d-b,c-a)))
    outline=data['outline_px']
    for p,q in zip(outline,outline[1:]):
        if p[1]>730 and q[1]>730 and q[0]<715<p[0]:
            continue
        if p[0]==q[0]==0:
            fence(0,727,0,242)
            fence(0,184,0,7)
        else:
            fence(*p,*q)
    gardens.put(g.save('CampusLayout'),(0,0,0))
    assert counts['dining']==3 and counts['dorm']==17
    u.log('LAYOUT_READY '+str(counts))
