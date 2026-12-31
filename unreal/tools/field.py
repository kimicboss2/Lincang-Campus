"""Court verge planting and centimetre-scale track and goal details."""
from math import sin,cos,pi
from gardens import Geometry
from classroom import rod
from campus_splats import import_cloud,place

def grounds(gardens,block,rect,courts,x,y,half,radius):
    g=Geometry()
    b=g.box
    # Grass strips sit outside the 8 playing rectangles. Cross walks stay clear.
    hedge=import_cloud('BankShrub')
    for k in range(4):
        a,_,d,_=rect(courts[2*k])
        for side,cy in enumerate((-18300,-13780)):
            b(a,cy,4,d-150,425,8,'68833c')
            for s in (-1,1):b(a,cy+s*212,9,d-152,13,18,'c6c1ac')
            for j in range(-2,3):
                xx=a+j*598
                gardens.put(gardens.trees[(k+j+side)%3],(xx,cy,8),.83+.13*sin(k*9+j*2+side),j*103+k*61)
                block('CourtTrunk',xx,cy,137,44,44,274,None)
                place(gardens,hedge,(xx,cy+(-1 if side else 1)*128,8),'Sports/Hedges',90,.87)
                if j in (-1,1):
                    yy=cy+(-1 if side else 1)*266
                    xx+=285
                    for slat in range(5):
                        b(xx,yy+slat*10-20,48,176,8,6,'a56f44')
                        b(xx,yy+(31 if side else -31),63+slat*8,176,6,6,'975936')
                    for n in (-1,1):b(xx+n*62,yy,24,9,51,46,'40484a')
                    block('CourtBench',xx,yy,45,176,58,90,None)
    for a,c,d,w in map(rect,courts):
        for s in (-1,1):
            pole=a+s*(d/2-98)
            block('BasketPole',pole,c,155,22,22,310,None)
            b(pole,c,96,28,28,183,'1d6570')
            b(pole-s*16,c,315,48,12,13,'3f5150')
            xx=pole-s*66
            for i in range(16):
                def pt(j,r,z):return xx+r*cos(j*pi/8),c+r*sin(j*pi/8),z
                rod(g,pt(i,23,305),pt(i+1,23,305),1.7,'d74c25')
                if not i%2:
                    for n in [-1,1]:rod(g,pt(i,23,304),pt(i+n,14,268),.6,'dedcca')
            for n in [-1,1]:
                b(pole-s*37,c+29*n,328,2,4,46,'b13a22')
                b(pole-s*37,c,328+n*22,2,62,4,'b13a22')
    for s in (-1,1):
        goal=x+s*(half+890-36)
        for side in (-1,1):
            c=y+366*side
            block('GoalPost',goal,c,129,13,13,244,None)
            rod(g,(goal,c,250),(goal+s*145,c,9),4,'e3e4de')
            for i in range(10):
                rod(g,(goal+s*i*14,c,8),(goal+s*i*14,c,248-i*23),.85,'f0efdd')
        for i in range(-20,21):
            c=y+i*18
            rod(g,(goal,c,250),(goal+s*145,c,9),.82,'f5f4e6')
        for j in range(1,15):
            rod(g,(goal+s*j*10,y-366,250-j*16.6),(goal+s*j*10,y+366,250-j*16.6),.8,'f5f4e6')
        for side in (-1,1):
            c=y+side*3475
            rod(g,(goal,c,7),(goal,c,166),2.6,'f2eddd')
            b(goal+20,c,148,42,3,31,'e7b022')
        for i,number in enumerate(['1111110','0110000','1101101','1111001','0110011','1011011','1011111','1110000','1111111'][1:]):
            cx=x+s*(half-255)
            cy=y+s*(radius-121*(7.5-i))
            for bit,(a,c,l,w) in zip(number,[(36,0,8,40),(18,20,36,8),(-18,20,36,8),(-36,0,8,40),(-18,-20,36,8),(18,-20,36,8),(0,0,8,40)]):
                if bit=='1':b(cx+a*s,cy+c*s,9,l,w,1,'fff6d7')
    gardens.put(g.save('SportsEquipment'),(0,0,0))

def grandstand(gardens,block,a,front,d,w):
    # Keep five clear routes from the track to the shared upper promenade.
    g=Geometry()
    b=g.box
    def slab(name,x,y,top,length,depth,col):
        block(name,x,y,top/2,length,depth,top,None)
        b(x,y,top/2,length,depth,top,col)
    for k in range(-2,3):
        cx=a+k*912
        for j in range(6):
            y=front+187-34*j
            h=18*(j+1)
            slab('StandEntry',cx,y,h,228,34,'bdbcb1')
            b(cx,y+13,h+.6,227,5,1,'efc65f')
        for side in [-1,1]:
            x=cx+side*107
            rod(g,(x,front+198,99),(x,front-899,501),3,'c1ccd5')
            for j in range(10):
                b(x,front-100*j,151+j*36,5,5,91,'6c7984')
            block('AisleEdge',x,front-347,255,7,1090,510,None)
        for j in range(18):
            y=front-25-50*j
            h=126+18*j
            slab('StandAisle',cx,y,h,228,50,'c0beba')
            b(cx,y+21,h+.6,210,6,1,'efc65f' if j%2==0 else '61696a')
    # Seat blocks stop at each aisle. The rear walkway is level with the last tread.
    edges=[(a-d/2,a-1938),(a+1938,a+d/2)]
    edges.extend((a+k*912+114,a+(k+1)*912-114) for k in range(-2,2))
    for left,right in edges:
        cx=(left+right)/2
        length=right-left
        for row in range(9):
            y=front-50-row*100
            h=144+36*row
            slab('Terrace',cx,y,h,length,100,'a7afb1')
            # Moulded blue seats and steel runners
            b(cx,y-10,h+17,length-15,14,10,'424f55')
            block('StandSeats',cx,y-12,h+35,length,65,70,None)
            n=int(length/57)
            for j in range(n):
                x=left+(j+.5)*length/n
                col=['2977bd','2467af','2a7bc3'][(row*7+j*5)%3]
                b(x,y-9,h+25,9,21,26,'485d6a')
                b(x,y-8,h+40,51,47,8,col)
                b(x,y-30,h+59,51,7,35,col)
                b(x,y-30,h+77,44,7,5,col)
                b(x,y+14,h+40,47,5,6,'539bd0')
        b(cx,front+2,86,length,7,46,'236699')
        b(cx,front+6,111,length,7,4,'edf3ed')
    rear=front-w
    slab('StandDeck',a,front-(w+900)/2,432,d,w-900,'b9bab4')
    block('DeckRail',a,rear+6,490,d,10,116,None)
    for h in [477,506,542]:b(a,rear+6,h,d,5,5,'e5e5df')
    for k in range(-48,49):b(a+d*k/97,rear+6,486,5,6,108,'657784')
    for sign in (-1,1):
        x=a+sign*(d/2-6)
        block('DeckEnd',x,rear+114,490,10,228,116,None)
        b(x,rear+114,485,10,228,106,'667987')
    # Cantilevered canopy, deep fascia and alternating white steel trusses.
    b(a,front-510,990,4620,1430,31,'c4cfd1')
    b(a,front+202,981,4620,14,62,'d8e3e6')
    b(a,front+210,956,4620,9,10,'3179a0')
    for j in range(-4,5):
        x=a+j*548
        c=rear+32
        b(x,c,698,28,32,532,'919da7')
        block('RoofColumn',x,c,698,28,32,532,None)
        rod(g,(x,c,704),(x,c+490,900),9,'abbac2')
        b(x,front-509,883,11,1404,12,'d6dfe0')
        for k in range(10):
            y=front-1210+140*k
            rod(g,(x,y,973),(x,y+70,884),5,'e3ecec')
            rod(g,(x,y+70,884),(x,y+140,973),5,'e3ecec')
    for k in range(-6,7):b(a,front-510+110*k,967,4590,10,14,'96a5ad')
    gardens.put(g.save('Grandstand'),(0,0,0))
