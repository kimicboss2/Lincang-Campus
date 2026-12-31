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
    # White trusses, cross-bracing, aisle rails and blue seats on the west stand.
    for i in range(-2,3):
        a=9353+i*1008
        for j in range(9):
            c=-29300+j*142
            rod(g,(a,c,921),(a,c+71,830),6,'bfc6c8')
            rod(g,(a,c+71,830),(a,c+142,921),6,'bfc6c8')
        b(a,-28664,829,12,1290,12,'c7cbcc')
    for k in range(-2,3):
        a=9353+k*756
        rod(g,(a,-28090,309),(a,-29072,641),4,'e7e6dd')
        for j in range(9):b(a,-28090-j*122,260+j*41,6,6,100,'e6e2d5')
    gardens.put(g.save('SportsEquipment'),(0,0,0))
