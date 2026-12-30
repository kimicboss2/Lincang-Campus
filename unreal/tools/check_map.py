"""Run via the UE Python console after loading the generated Campus map."""
import unreal as u

def verify():
    actors=u.get_editor_subsystem(u.EditorActorSubsystem).get_all_level_actors()
    clouds=[a for a in actors if isinstance(a,u.GaussianSplatActor)]
    assert len(clouds)>0
    for a in clouds:
        asset=a.get_component_by_class(u.GaussianSplatComponent).get_editor_property('asset')
        assert asset and asset.get_name()=='BankShrub'
    world=u.get_editor_subsystem(u.UnrealEditorSubsystem).get_editor_world()
    def blocked(a,b):
        result=u.SystemLibrary.sphere_trace_single(
            world,u.Vector(*a),u.Vector(*b),34.0,u.TraceTypeQuery.TRACE_TYPE_QUERY1,
            False,[],u.DrawDebugTrace.NONE,True)
        return result is not None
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
