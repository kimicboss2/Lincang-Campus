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
    assert clear((7390,6685,120),(8200,6685,120)),'Wing approach'
    assert clear((6200,-17890,90),(8000,-17890,90)),'court walk'
    assert clear((25987,-29610,90),(26329,-29610,250)),'hall stairs'
    assert clear((31500,-29610,250),(31716,-29610,370)),'stage stairs'
    for x,y,z in [(6200,-17890,0),(7390,6685,0),(27800,-29610,160)]:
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
            if level==0:
                assert clear((front-340,y-130,z),(x-405,y-130,z)),('entry',i)
            if level<3:
                assert clear((x-340,y-130,z),(x+340,y-130,z+360)),('stairs',i,level)
                assert clear((a,y-130,z),(x-340,y-130,z)),('approach',i,level)
                assert clear((x+340,y-130,z+360),(x+440,y-130,z+360)),('landing',i,level)
                for k in range(20):
                    t=x-323+34*k
                    h=z-90+18*(k+1)
                    assert blocked((t,y-130,h+80),(t,y-130,h)),('tread',i,level,k)
            if level:
                path=[(x+440,y-130,z),(x+440,y+130,z),(a,y+130,z)]
                for p,q in zip(path,path[1:]):assert clear(p,q),('return',i,level,p)
            for j,cy in enumerate(centers):
                offset=half-200
                if not level and i==1 and j==0:offset=430
                if not level and i==5:offset=363
                for sign in (-1,1):
                    t=cy+sign*offset
                    assert clear((a,t,z),(front+100,t,z)),('door',i,level,j,t)
                    assert blocked((front+100,t,z),(front+100,t,z-110)),('floor',i,level,j,t)
    u.log('CAMPUS_CHECK_OK: %d splats, 96 doors, 360 steps, hall and courts'%len(clouds))
if __name__=='__main__':
    verify()
