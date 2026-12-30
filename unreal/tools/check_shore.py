"""Offline validation of Blender outputs, without importing bpy or unreal."""
import json
import math
from pathlib import Path
import struct

root=Path(__file__).resolve().parent
bird=json.loads((root/'Swan.json').read_text())
assert len(bird)>=6
vertices=[]
for color,points,faces in bird:
    assert len(color)==6 and int(color,16)>=0
    assert all(len(face)==4 and len(set(face))==4 and min(face)>=0 and max(face)<len(points) for face in faces)
    vertices.extend(points)
assert all(math.isfinite(v) for p in vertices for v in p)
assert -20<min(p[2] for p in vertices)<0<max(p[2] for p in vertices)<105
header,buf=(root/'BankShrub.ply').read_bytes().split(b'end_header\n',1)
lines=header.decode().splitlines()
assert lines[:2]==['ply','format binary_little_endian 1.0']
assert [s.split()[-1] for s in lines[3:]]=='x y z opacity scale_0 scale_1 scale_2 rot_0 rot_1 rot_2 rot_3 f_dc_0 f_dc_1 f_dc_2'.split()
n=int(lines[2].split()[-1])
assert n>0 and len(buf)==56*n
for row in struct.iter_unpack('<14f',buf):
    assert all(math.isfinite(v) for v in row)
    y,down,x=row[:3]
    assert abs(y)<3 and abs(x)<1 and 0<-down<1.1
    assert all(.005<math.exp(v)<.2 for v in row[4:7])
    assert abs(math.hypot(*row[7:11])-1)<.0001
print('Shore OK:',len(vertices),'mesh vertices,',n,'Gaussian splats')
