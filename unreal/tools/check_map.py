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
    assert counts=={'BankShrub':24,'SilverDome':1,'PineCrown':24,'PitchGrass':70},counts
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
    u.log('CAMPUS_CHECK_OK: %d splat instances, two lab aisles and four doors'%len(clouds))

if __name__=='__main__':
    verify()
