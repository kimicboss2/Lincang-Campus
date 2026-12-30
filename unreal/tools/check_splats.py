"""Validate binary Gaussian streams and emitter conventions without UE."""
import math
import tempfile
from pathlib import Path
from campus_splats import record,generators,write,props

def validate(path):
    header,data=path.read_bytes().split(b'end_header\n',1)
    lines=header.decode().splitlines()
    assert lines[:2]==['ply','format binary_little_endian 1.0']
    assert [s.split()[-1] for s in lines[3:]]==props.split()
    count=int(lines[2].split()[-1])
    assert count>0 and len(data)==count*record.size
    for row in record.iter_unpack(data):
        assert all(math.isfinite(v) for v in row)
        y,down,x=row[:3]
        z=-down
        assert abs(math.hypot(*row[7:11])-1)<1e-5
        assert all(.001<math.exp(v)<.35 for v in row[4:7])
        assert all(-.001<.5+dc*.28209479<1.001 for dc in row[-3:])
        if path.stem=='SilverDome':
            r=math.hypot(x,y,z)
            assert 3.24<r<3.28 and z>0
            w,i,j,k=row[7:11]
            # Rotate -Y to the dome normal in right/down/forward space.
            n=(2*(w*k-i*j),2*(i*i+k*k)-1,-2*(j*k+w*i))
            assert math.dist(n,(y/r,-z/r,x/r))<1e-5
        elif path.stem=='PitchGrass':
            assert abs(x)<=4.8851 and abs(y)<=4.9901 and .007<z<.023
        elif path.stem=='PineCrown':
            assert abs(x)<3 and abs(y)<3 and 0<z<11
    return count

if __name__=='__main__':
    with tempfile.TemporaryDirectory() as tmp:
        for name,fn in generators.items():
            path=Path(tmp)/(name+'.ply')
            write(path,fn())
            print(name,validate(path))
