"""UE Python commandlet. Check room parity, signage and 42 cm clearance in the saved campus."""
from pathlib import Path
import json
import unreal as u

assert u.get_editor_subsystem(u.LevelEditorSubsystem).load_level('/Game/Campus')
root=Path(u.Paths.project_dir())
rooms=json.loads((root/'dorms.json').read_text())
assert set(rooms)=={str(100*f+i) for f in range(1,6) for i in range(1,9)}
assert rooms['504']==[26161,-5479,1412]
boxes=[]
parts={}
for actor in u.get_editor_subsystem(u.EditorActorSubsystem).get_all_level_actors():
    if not isinstance(actor,u.StaticMeshActor): continue
    mesh=actor.static_mesh_component.static_mesh
    if not mesh: continue
    name=mesh.get_name()
    if name.startswith('Dorm'):
        p=actor.get_actor_location()
        parts.setdefault((p.x,p.y,p.z),[]).append(name)
    if name=='Cube' and actor.get_actor_enable_collision():
        p,e=actor.get_actor_bounds(False)
        boxes.append((p.x,p.y,p.z,e.x,e.y,e.z))

for key,(x,y,z) in rooms.items():
    side=1 if int(key)%2==0 else -1
    suffix='Even' if side==1 else 'Odd'
    assert sorted(parts[x,y,z])==sorted(['DormNumber'+key]+['Dorm'+n+suffix for n in ('Room','Pane','Hardware')]),key
    near=[(a-x,b-y,w,h) for a,b,c,w,h,d in boxes
          if abs(c-z-99)<96+d and abs(a-x)<1300+w and abs(b-y)<620+h]
    def blocked(i,j):
        return any(max(0,abs(i-a)-w)**2+max(0,abs(j-b)-h)**2<42**2 for a,b,w,h in near)
    assert blocked(190,209) and blocked(790,side*220) and blocked(790,-side*164),key
    assert not blocked(670,-side*20),key
    for i in range(-85,1081,5):
        assert not blocked(i,0),(key,i)
    for i in (715,865):
        for j in range(-180,136,5):
            assert not blocked(i,side*j),(key,i,j)
    # Stop at the last entrance, before the end railing.
    for j in range(-270,1 if key.endswith('8') else 271,5):
        assert not blocked(-85,j),(key,'gallery',j)
u.log('DORM_TEST passed 40 rooms, 80 stalls, 40 balcony routes and gallery sections')
