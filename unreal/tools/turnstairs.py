"""Building 2 only. UE world centimetres. Shared by UE and Blender reference."""
# Foot of outbound flight, stairwell centre, direction parallel to X.
STAIRS=((8250,3917.9,1),(7290,9712.1,-1))

def assemble(solid,detail,rail):
    for x,y,direction in STAIRS:
        east=direction<0
        wall='d8d7cf'
        # Half landing ends at local 590. Fill space behind the western stair.
        if east:
            solid(6388,y,716,464,552,1432,'bbbdb7')
            solid(6660,y,716,80,552,1432,wall)
            for side in (-1,1):
                solid(6995,y+side*268,730,590,16,1460,wall)
                for j in range(4):
                    detail(6995,y+side*279,212+360*j,480,7,154,'496775')
                    for k in range(-3,4):
                        detail(6995+k*80,y+side*284,212+360*j,6,7,157,'e5e2d8')
                    detail(6995,y+side*284,243+360*j,485,7,5,'eceae0')
                detail(7280,y+side*275,734,31,27,1468,'535653')
            solid(6963,y,1450,1614,583,34,'aba9a0')
        else:
            solid(9026,y,720,372,520,1440,wall)
        solid(x+direction*170,y,720,340,12,1440,wall)
        solid(x+direction*295,y,15,590,520,30,'b9b8ae')
        for level in range(4):
            z=30+level*360
            if east:
                solid(7530,y,z-15,480,520,30,'ccc9be')
                if level:
                    for s in (-1,1):
                        solid(7530,y+s*254,z+50,480,12,100,wall)
                        detail(7530,y+s*254,z+101,480,16,6,'4a5356')
            else:
                solid(8120,y,z-15,260,520,30,'ccc9be')
            if level==3:
                solid(x,y-130,z+57,12,260,114,wall)
                continue
            solid(x+direction*465,y,z+165,250,520,30,'c4c0b7')
            for leg in range(2):
                cy=y+(-130 if leg==0 else 130)
                run=direction if leg==0 else -direction
                start=x if leg==0 else x+direction*340
                base=z+180*leg
                for k in range(10):
                    a=start+run*(17+34*k)
                    h=base+18*(k+1)
                    solid(a,cy,h-10,34,250,20)
                    detail(a,cy,h-10,34,250,20,'c0beb5')
                    detail(a-run*14,cy,h+.5,5,244,1,'dba64c' if k in (0,9) else '555e61')
                for edge in (-110,110):
                    rail((start,cy+edge,base+101),(start+run*340,cy+edge,base+281))
                    for j in range(5):
                        detail(start+run*(17+68*j),cy+edge,base+62+36*j,4,4,93,'49575a')
