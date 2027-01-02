"""Run via the UE Python console after loading the generated Campus map."""
import unreal as u

def verify():
    actors=u.get_editor_subsystem(u.EditorActorSubsystem).get_all_level_actors()
    clouds=[a for a in actors if isinstance(a,u.GaussianSplatActor)]
    from collections import Counter
    counts=Counter()
    for a in clouds:
        asset=a.get_component_by_class(u.GaussianSplatComponent).get_editor_property('asset')
        assert asset
        counts[asset.get_name()]+=1
    assert counts=={'BankShrub':64,'SilverDome':1,'PineCrown':24,'PitchGrass':70},counts
    u.log('GAUSSIAN_ASSETS '+str(counts))
    world=u.get_editor_subsystem(u.UnrealEditorSubsystem).get_editor_world()
    def blocked(a,b):
        result=u.SystemLibrary.sphere_trace_single(
            world,u.Vector(*a),u.Vector(*b),34.0,u.TraceTypeQuery.TRACE_TYPE_QUERY1,
            False,[],u.DrawDebugTrace.NONE,True)
        return result is not None
    for x,y in [(14100,-5030),(9588,-20140),(18988,-18900)]:
        assert blocked((x,y,100),(x,y,-40)),('ground',x,y)
        assert not blocked((x,y,88),(x+45,y,88)),('spawn',x,y)
    assert blocked((18988,-18900,90),(19400,-18900,90)),'lake bank'
    assert not blocked((9588,-20140,105),(9588,-26500,105)),'pitch crossing'
    for cy in (-4785,-7628):
        def pt(x,y):return (8531+y,cy-x,100)
        # Main aisle, two doors, and actual blockers (counter and rear wall).
        assert not blocked(pt(-470,0),pt(340,0)),cy
        for x in [-363,363]:
            assert not blocked(pt(x,-690),pt(x,-535)),(cy,x)
        assert blocked(pt(340,0),pt(470,0))
        assert blocked(pt(-470,0),pt(-600,0))

    def clear(a,b):
        # Sweep a 176 cm capsule. Leave 32 cm below its feet for the steps.
        def centre(t):return u.Vector(t[0],t[1],t[2]+30)
        return u.SystemLibrary.capsule_trace_single(
            world,centre(a),centre(b),34.0,88.0,u.TraceTypeQuery.TRACE_TYPE_QUERY1,
            False,[],u.DrawDebugTrace.NONE,True) is None
    from math import sin,cos,pi
    for lane in range(8):
        r=4653-121*(lane+.5)
        path=[(9588+sign*3995+r*cos(a+offset),-23453+r*sin(a+offset),90)
              for sign,offset in [(1,0),(-1,pi)]
              for a in [(k-24)*pi/48 for k in range(49)]]
        for start,end in zip(path,path[1:]+path[:1]):
            assert clear(start,end),('lane blocked',lane,start)
            assert blocked(start,(*start[:2],-5)),('lane support',lane,start)
    # Recheck the straight at both margins of the outer lane, including the stairs.
    for y in (-28086,-28045,-28005):
        assert clear((5593,y,90),(13583,y,90)),('outside lane',y)
    for i in range(82):
        for y in (-28045,-18860):
            x=5593+98*i
            assert blocked((x,y,90),(x,y,-5)),('straight ground',x,y)
    u.log('TRACK_OK 8 lanes')
    for j in range(-2,3):
        cx=9353+j*912
        path=[(cx,-28010,90),(cx,-28210,90),(cx,-28414,198),
              (cx,-29314,522),(cx,-29410,522)]
        for start,end in zip(path,path[1:]):
            assert clear(start,end),('aisle',j,start)
        for k in range(24):
            y=-28227-34*k if k<6 else -28439-50*(k-6)
            z=18*(k+1)
            assert blocked((cx,y,z+80),(cx,y,z)),('stand tread',j,k)
            assert not blocked((cx,y,z+95),(cx,y,z+65)),('stand overhead',j,k)
    assert clear((2440,-29410,522),(16260,-29410,522)),'rear walkway'
    assert blocked((9353,-29410,520),(9353,-29600,520)),'rear rail'
    assert blocked((9353,-29410,520),(9353,-29410,422)),'stand spawn floor'
    u.log('GRANDSTAND_OK 5 aisles, 120 steps, rear walkway')
    assert clear((7390,3788,120),(8200,3788,120)),'western approach'
    assert clear((7875,9582,120),(7350,9582,120)),'eastern corner'
    for sx,sy,direction in [(8250,3917.9,1),(7290,9712.1,-1)]:
        for floor in range(3):
            z=120+floor*360
            def point(t,v,h):
                return (sx+direction*t,sy+v,z+h)
            path=[(7880,sy-130,z),point(0,-130,0),point(340,-130,180),
                  point(465,-130,180),point(465,130,180),point(340,130,180),
                  point(0,130,360),(7880,sy+130,z+360)]
            for a,b in zip(path,path[1:]):
                assert clear(a,b) and clear(b,a),('switchback',sx,floor,a,b)
            for v in (-130,0,130):
                assert blocked(point(465,v,180),point(465,v,80)),('half landing',sx,floor,v)
            for k in range(20):
                t=17+34*(k if k<10 else 19-k)
                v=-130 if k<10 else 130
                h=(k+1)*18
                assert blocked(point(t,v,h),point(t,v,h-100)),('tread',sx,floor,k)
                assert clear(point(t,v,h),point(t+2,v,h)),('headroom',sx,floor,k)
            for yy in (sy-130,sy+130):
                assert blocked((7880,yy,z),(7880,yy,z-105)),('gallery',yy)
    assert blocked((7880,9582,120),(8200,9582,120)),'obsolete east opening'
    assert clear((6200,-17890,90),(8000,-17890,90)),'court walk'
    assert clear((25987,-29610,90),(26329,-29610,250)),'hall stairs'
    assert clear((31500,-29610,250),(31716,-29610,370)),'stage stairs'
    for x,y,z in [(6200,-17890,0),(7390,3788,0),(7875,9582,30),(27800,-29610,160)]:
        assert blocked((x,y,z+90),(x,y,z-10)),('support',x,y)
        assert not blocked((x,y,z+90),(x+80,y,z+90)),('start',x,y)
    assert clear((26380,-29610,250),(31450,-29610,250)),'hall aisle'
    assert blocked((28094,-29610,250),(28094,-29200,250)),'seats'
    assert blocked((3243,-18500,90),(3243,-18300,90)),'tree'
    wings=[(4958,6791,1175,6533),(8601,6815,1222,6486),(12290,6768,1269,6486),
           (4958,-5499,1175,6580),(8531,-5922,1269,5734),(12173,-5922,1410,5734)]
    for i,(x,y,d,w) in enumerate(wings,1):
        front=x-d/2
        span=(w-48)/10
        centers=[y-3*span,y+2*span]
        if i==1:centers[0]=4850
        if i==5:centers=[-7628,-4785]
        half=640 if i==1 else 568 if i==5 else span-4
        for level in range(4):
            z=120+360*level
            a=front-110
            assert clear((a,centers[0]-450,z),(a,centers[1]+450,z)),('balcony',i,level)
            if i==2:
                assert blocked((a,y-130,z),(x-405,y-130,z)),('former centre stair',level)
                assert clear((a,y-4.5*span-130,z),(a,y+4.5*span+130,z)),('full gallery',level)
            for sy in ([] if i==2 else [y]):
                if level==0:
                    assert clear((front-340,sy-130,z),(x-405,sy-130,z)),('entry',i)
                if level<3:
                    assert clear((x-340,sy-130,z),(x+340,sy-130,z+360)),('stairs',i,level)
                    assert clear((a,sy-130,z),(x-340,sy-130,z)),('approach',i,level)
                    assert clear((x+340,sy-130,z+360),(x+440,sy-130,z+360)),('landing',i,level)
                    for k in range(20):
                        t=x-323+34*k
                        h=z-90+18*(k+1)
                        assert blocked((t,sy-130,h+80),(t,sy-130,h)),('tread',i,level,k)
                if level:
                    path=[(x+440,sy-130,z),(x+440,sy+130,z),(a,sy+130,z)]
                    for p,q in zip(path,path[1:]):assert clear(p,q),('return',i,level,p)
            for j,cy in enumerate(centers):
                offset=half-200
                if not level and i==1 and j==0:offset=430
                if not level and i==5:offset=363
                for sign in (-1,1):
                    t=cy+sign*offset
                    assert clear((a,t,z),(front+100,t,z)),('door',i,level,j,t)
                    assert blocked((front+100,t,z),(front+100,t,z-110)),('floor',i,level,j,t)
    parts=set()
    old=[]
    for a in actors:
        if not isinstance(a,u.StaticMeshActor):continue
        mesh=a.static_mesh_component.get_editor_property('static_mesh')
        if not mesh:continue
        name=mesh.get_name()
        if name.startswith('SM_LC_W05_'):
            assert not a.get_actor_enable_collision(),name
            assert abs(a.get_actor_location().x-8601)<1 and abs(a.get_actor_location().y-6815)<1,name
            parts.add(name.removeprefix('SM_LC_W05_'))
        if name=='WingBack8601Y6815' or (name.startswith(('Gallery6486H1500','Windows6486H1500')) and abs(a.get_actor_location().x-7990)<1):
            old.append(name)
    if parts:
        assert parts=={'Gallery','Ends','Roof','North'} and not old,(parts,old)
        for side in (-1,1):
            assert blocked((8498,6815+side*3450,95),(8498,6815+side*3280,95)),('end',side)
        for level in range(4):
            z=120+360*level
            for k in range(61):
                t=3815+k*100
                assert blocked((7880,t,z),(7880,t,z-110)),('gallery floor',level,k)
            if level:assert blocked((7880,5100,z),(7700,5100,z)),('guard',level)
        u.log('WING02_OK four meshes, two end blockers, 244 floor samples, three guards')
    else:assert len(old)==3,old
    u.log('W2_SIDE_STAIRS_OK 2 switchbacks, 6 half landings, 120 treads, 4 galleries, centre blocked')
    u.log('CAMPUS_CHECK_OK: %d splats, 96 doors, 420 steps, hall and courts'%len(clouds))
if __name__=='__main__':
    verify()
