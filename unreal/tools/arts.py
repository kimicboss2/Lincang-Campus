"""Arts building, assembly configuration. Positive X points towards the stage."""
from gardens import Geometry
from classroom import rod
from southgate import letters
from wings import lamp

def build(gardens,block,x,y,d,w):
    g=Geometry()
    b=g.box
    front=x-d/2
    half=w/2
    def solid(key,a,c,z,l,r,h,color=None):
        block(key,x+a,y+c,z,l,r,h,color)
    solid('ArtsFloor',-160,0,80,d+320,w,160,'ab7345')
    solid('ArtsBack',d/2-12,0,945,24,w,1570,'bf8052')
    solid('ArtsCeiling',0,0,1740,d, w,40,'79756e')
    solid('ArtsLintel',-d/2+10,0,1130,24,w,1180,'e8e4d9')
    for s in (-1,1):
        solid('ArtsSide',0,s*(half-12),945,d,24,1570,'be8051')
        solid('ArtsEntry',-d/2+10,s*(half+320)/2,350,24,half-320,380,'dcdad2')
        b(-d/2-21,325*s,350,59,19,380,'34474e')
        for k in range(13):
            a=(k-6)*435
            b(a,s*(half-32),1335,402,18,380,'acc7d0')
            for j in range(-2,3):b(a+j*84,s*(half-45),1335,9,12,383,'e8e6dc')
            b(a,s*(half-45),1400,402,12,11,'e8e6dc')
        # Keep the stage-facing gap between the two banks of raised seating.
        solid('ArtsSideSeats',-200,s*(half-500),405,3500,940,490,'995930')
        b(-200,s*(half-977),626,3500,22,96,'9e2530')
        for row in range(8):
            cy=s*(half-902+row*105)
            b(-200,cy,650+row*38,3500,108,43,'ac693c')
            for j in range(-24,25):
                if j%12==0:continue
                b(j*70-200,cy,702+row*38,60,51,59,'254d8d')
                b(j*70-200,cy+s*22,765+row*38,60,11,80,'3062a4')
        solid('ArtsRearSeats',-2450,s*1670,425,977,2340,530,'a86034')
        for row in range(9):
            a=-2010-row*107
            b(a,s*1670,690+row*47,109,2340,53,'b56e40')
            for j in range(33):
                if j in (10,22):continue
                c=s*(557+j*69)
                col='c49434' if j>=23 else 'a92135'
                b(a,c,745+row*47,56,59,54,col)
                b(a-22,c,792+row*47,11,59,75,col)
        b(-1946,s*1670,670,23,2340,94,'a3222b')
    b(-d/2-132,0,536,265,702,25,'34474e')
    # Timber floor seams and overhead steel lattice.
    for k in range(-115,116):
        b(0,k*25,161,d-60,1.2,1,'855937')
    for i in range(-6,7):
        a=i*453
        for z in (1495,1690):b(a,0,z,11,w-65,11,'c1c1b9')
        for j in range(-10,10):
            c=j*390
            rod(g,(a,c,1495),(a,c+195,1690),5,'deddd2')
            rod(g,(a,c+195,1690),(a,c+390,1495),5,'deddd2')
        if i%2==0:
            for j in (-2,-1,0,1,2):
                b(a,j*1240,1480,68,198,18,'fffcec')
                lamp(gardens.spawn,(x+a,y+j*1240,1160),270 if i==-6 else 410,1760)
    for j in range(-9,10):b(0,j*393,1654,d-40,9,10,'c3c2ba')
    # Two aisles between each set of side blocks and a continuous centre lane.
    chairs=Geometry()
    for s in (-1,1):
        for group in range(3):
            for j in range(10):
                c=s*(230+group*824+j*65)
                chairs.box(0,c,46,46,52,10,'e8e6d7')
                chairs.box(-21,c,71,7,52,49,'e3e1d6')
                for side in (-1,1):chairs.box(0,c+side*21,22,33,4,45,'5f6460')
    row_mesh=chairs.save('ArtsAssemblyRow')
    for row in range(25):
        a=-1540+row*127+(130 if row>=12 else 0)
        gardens.put(row_mesh,(x+a,y,160))
        for s in (-1,1):
            for j in range(3):solid('ArtsSeats',a,s*(522.5+824*j),209,53,640,98)
    # Timber dais, velvet folds, three screens and the lighting bridge.
    solid('ArtsStage',2500,0,220,835,3720,120,'894722')
    b(2500,0,280,836,3720,7,'dba570')
    for i in range(6):
        solid('StageStep',1885+i*36,0,170+10*i,36,1800,20+20*i,'ae7144')
        b(1869+i*36,0,181+i*20,5,1800,2,'e9cd87')
    b(2440,0,1380,762,3750,292,'af6636')
    b(2055,0,1370,15,3030,180,'70212a')
    letters(g,'临沧市第一中学',2043,0,1370,114,215,'ffe0a1',7,'c69763')
    b(2150,0,1176,120,3190,115,'5c1021')
    for s in (-1,1):
        b(2460,s*1760,766,730,220,974,'a25b32')
        for j in range(24):
            b(2230+(j%3)*16,s*(1197+19*j),710,36,21,855,['67112a','911a31','480d21'][j%3])
        b(2090,s*1910,964,86,96,293,'26252b')
        b(2010,s*2430,1340,15,14,586,'252630')
        lamp(gardens.spawn,(x+2030,y+s*670,883),190,1100)
    for side in (-1,0,1):
        a=1990 if side else 2810
        width=799 if side else 1860
        c=side*2430
        b(a,c,745,32,width+35,width*.42+35,'172431')
        b(a-19,c,745,8,width,width*.42,'163f64')
        b(a-24,c,745-width*.145,3,width,7,'d1aa69')
        letters(g,'高一新生入学教育',a-30,c,745,width*.072,width*.095,'fff8e5',4,'bbbfca')
    solid('ArtsPresidium',2350,0,330,111,980,98,'733528')
    b(2350,0,381,123,1007,10,'b87745')
    for j in range(-2,3):
        b(2440,188*j,365,19,67,150,'4c2925')
        b(2310,188*j,398,12,43,23,'f8d3b2')
    b(1980,0,1440,16,3630,13,'28282b')
    for i in range(-11,12):
        b(1980,i*154,1402,47,41,64,'25242a')
        b(1980,i*154,1368,38,36,5,'fff7cb')
    gardens.put(g.save('ArtsInterior'),(x,y,0))
