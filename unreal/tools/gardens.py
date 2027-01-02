"""Preview-only detailed geometry, in centimetres. No downloaded assets."""
import unreal as u
from math import sin, cos, pi, sqrt
from random import Random

def plus(a,b):
    return tuple(x+y for x,y in zip(a,b))

def mul(v,n):
    return tuple(x*n for x in v)

def sub(a,b):
    return plus(a,mul(b,-1))

def unit(v):
    return mul(v,1/max(.001,sqrt(sum(t*t for t in v))))

def cross(a,b):
    x,y,z=a
    i,j,k=b
    return (y*k-z*j,z*i-x*k,x*j-y*i)

def radial(a,r,z):
    return (r*cos(a),r*sin(a),z)

def rgb(hexcolor,brightness=1):
    return u.LinearColor(*[(int(hexcolor[i:i+2],16)/255)**2.2*brightness for i in (0,2,4)],1)

def create_material(distant=False):
    e=u.MaterialEditingLibrary
    m=u.AssetToolsHelpers.get_asset_tools().create_asset("M_Horizon" if distant else "M_LandscapeDetail","/Game/CampusMaterials",u.Material,u.MaterialFactoryNew())
    m.set_editor_property("two_sided",True)
    v=e.create_material_expression(m,u.MaterialExpressionVertexColor,-400,0)
    assert e.connect_material_property(v,"",u.MaterialProperty.MP_BASE_COLOR)
    if distant:
        m.set_editor_property("tangent_space_normal",False)
        up=e.create_material_expression(m,u.MaterialExpressionConstant3Vector,-600,450)
        up.set_editor_property("constant",u.LinearColor(0,0,1,1))
        assert e.connect_material_property(up,"",u.MaterialProperty.MP_NORMAL)
    for i,(prop,value) in enumerate([(u.MaterialProperty.MP_ROUGHNESS,.87),(u.MaterialProperty.MP_SPECULAR,.15)]):
        n=e.create_material_expression(m,u.MaterialExpressionConstant,-300,200+i*120)
        n.set_editor_property("r",value)
        assert e.connect_material_property(n,"",prop)
    e.recompile_material(m)
    u.EditorAssetLibrary.save_loaded_asset(m)
    return m

class Geometry:
    def __init__(self):
        self.points=[]
        self.faces=[]
        self.colors=[]

    def quad(self,a,b,c,d,color):
        i=len(self.points)
        self.points.extend(u.Vector(*v) for v in (a,b,c,d))
        self.faces.extend([u.IntVector(i,i+1,i+2),u.IntVector(i,i+2,i+3)])
        self.colors.extend([color]*4)

    def box(self,x,y,z,d,w,h,color):
        c=rgb(color)
        p=[(x+i*d/2,y+j*w/2,z+k*h/2) for k in (-1,1) for i,j in [(-1,-1),(-1,1),(1,1),(1,-1)]]
        self.quad(p[4],p[5],p[6],p[7],c)
        self.quad(p[3],p[2],p[1],p[0],c)
        for i in range(4):
            j=(i+1)%4
            self.quad(p[i],p[j],p[j+4],p[i+4],c)

    def branch(self,a,b,r,s,n=5):
        along=unit(sub(b,a))
        right=unit(cross(along,(0,1,0)))
        up=cross(right,along)
        def ray(t):
            return plus(mul(right,cos(t)),mul(up,sin(t)))
        for i in range(n):
            v=ray(2*pi*i/n)
            w=ray(2*pi*(i+1)/n)
            self.quad(plus(a,mul(v,r)),plus(b,mul(v,s)),plus(b,mul(w,s)),plus(a,mul(w,r)),rgb('665039',.76+.22*sin(7*i)))

    def save(self,name):
        buf=u.GeometryScriptSimpleMeshBuffers()
        buf.set_editor_property("vertices",self.points)
        buf.set_editor_property("uv0",[u.Vector2D(0,0),u.Vector2D(1,0),
                                      u.Vector2D(1,1),u.Vector2D(0,1)]*(len(self.points)//4))
        buf.set_editor_property("triangles",self.faces)
        buf.set_editor_property("vertex_colors",self.colors)
        mesh=u.DynamicMesh()
        mesh.append_buffers_to_mesh(buf)
        mesh.set_per_face_normals()
        opts=u.GeometryScriptCreateNewStaticMeshAssetOptions()
        opts.set_editor_property("enable_collision",False)
        asset,_=u.GeometryScript_NewAssetUtils.create_new_static_mesh_asset_from_mesh(mesh,"/Game/Detail/"+name,opts)
        assert asset
        u.EditorAssetLibrary.save_loaded_asset(asset)
        return asset

def tree(index):
    g=Geometry()
    rand=Random(188+index)
    r=rand.uniform
    core=(0,0,0)
    for k in range(4):
        tip=(r(-10,10),r(-10,10),90*(k+1))
        g.branch(core,tip,27-k*4,23-k*4,10)
        core=tip
    for i in range(18):
        angle=i*2.4+r(-.3,.3)
        height=i/18
        span=r(210,335)*(1-height*.72)
        start=core if i<5 else (0,0,360+height*300)
        joint=radial(angle,span*.56,435+height*350+r(-40,40))
        if i==5:
            g.branch(core,(0,0,670),13,4)
        g.branch(start,joint,10,6)
        for j in range(5):
            head=radial(angle+r(-.43,.43),span*r(.75,1.24),joint[2]+r(40,180))
            g.branch(joint,head,5,1.4)
            for t in range(9):
                sprig=plus(head,radial(r(0,6.28),r(12,104),r(-65,90)))
                g.branch(head,sprig,1.6,.4,3)
                tint=rand.choice(['476624','36591f','547328','638334','385b2c','77903b'])
                for k in range(21):
                    a=k*2.4+t
                    base=plus(sprig,radial(a,r(0,55),r(-43,42)))
                    mid=plus(base,radial(a,11,r(-5,12)))
                    end=plus(mid,radial(a,13,r(-10,4)))
                    width=radial(a+pi/2,r(4,9),r(-5,5))
                    g.quad(base,plus(mid,width),end,sub(mid,width),rgb(tint,r(.58,1.18)))
    return g.save("Broadleaf"+str(index))

def palm(index):
    # Each rachis bends under the leaflets, with older fronds lower on the stem.
    g=Geometry()
    rng=Random(510+index)
    r=rng.uniform
    tip=(0,0,0)
    for j in range(44):
        z=(j+1)*12
        p=(12*sin(j*.09),j*.4,z)
        radius=12+6*(1-j/44)**4+2*sin(j*.6)
        g.branch(tip,p,radius+1,radius-1,9)
        tip=p
    for i in range(30):
        angle=i*2.4+r(-.18,.18)
        t=i/30
        reach=r(228,292)*(1-.74*t**3)
        top=70+164*t
        bend=220-142*t
        def axis(f):
            return plus(tip,radial(angle,reach*f,top*f-bend*f*f))
        for j in range(9):
            g.branch(axis(j/9),axis((j+1)/9),5-j*.49,4.5-j*.49,3)
        for j in range(33):
            f=.14+.025*j
            for side in (-1,1):
                origin=axis(f)
                length=(18+55*sin(f*pi))*r(.84,1.13)
                a=angle+side*(1.23-.78*f)
                middle=plus(origin,radial(a,length*.55,r(-6,10)))
                end=plus(origin,radial(a,length,-length*r(.25,.65)))
                w=radial(angle,r(2.2,4.1),1)
                g.quad(origin,plus(middle,w),end,sub(middle,w),
                       rgb(rng.choice(["548025","68852d","849a40","3c681d"]),.59+.51*t))
    return g.save("Palm"+str(index))

def planting():
    g=Geometry()
    rng=Random(173)
    r=rng.uniform
    for i in range(74):
        base=(r(-391,391),r(-65,65),23)
        height=r(30,82)
        for j in range(25):
            a=j*2.4
            l=r(13,47)
            mid=plus(base,radial(a,l*.45,height*.74))
            w=radial(a+1.57,r(1.8,4.7),0)
            end=plus(base,radial(a,l,height*r(.64,1.27)))
            g.quad(base,plus(mid,w),end,sub(mid,w),rgb(rng.choice(["546a2f","788b35","465b2c","93a34a"])))
    g.box(0,0,15,800,156,24,"918978")
    g.box(0,0,28,781,138,7,"54442e")
    for i in range(80):
        p=(r(-405,405),rng.choice([-1,1])*(96+r(0,1)**3*315),5+r(0,1))
        a=r(0,6.28)
        mid=plus(p,radial(a,6,1.1))
        w=radial(a+1.57,3,0)
        g.quad(p,plus(mid,w),plus(p,radial(a,13,1)),sub(mid,w),rgb(rng.choice(["865e2c","967d3a","a48848"])))
    return g.save("BorderPlanting")

def window_material():
    e=u.MaterialEditingLibrary
    m=u.AssetToolsHelpers.get_asset_tools().create_asset("M_Glazing","/Game/CampusMaterials",u.Material,u.MaterialFactoryNew())
    m.set_editor_property("two_sided",True)
    v=e.create_material_expression(m,u.MaterialExpressionVertexColor,-420,0)
    assert e.connect_material_property(v,"",u.MaterialProperty.MP_BASE_COLOR)
    for i,(prop,value) in enumerate([(u.MaterialProperty.MP_ROUGHNESS,.17),(u.MaterialProperty.MP_METALLIC,.46),(u.MaterialProperty.MP_SPECULAR,.76)]):
        n=e.create_material_expression(m,u.MaterialExpressionConstant,-300,180+i*110)
        n.set_editor_property("r",value)
        assert e.connect_material_property(n,"",prop)
    e.recompile_material(m)
    u.EditorAssetLibrary.save_loaded_asset(m)
    return m


def facade(width,h,side_stairs=False):
    g=Geometry()
    b=g.box
    panes=Geometry()
    rng=Random(width)
    floors=round(h/360)
    span=(width-48)/10
    for level in range(floors):
        z=level*360
        b(-100,0,z+16,222,width,27,"bdbeba")
        b(-214,0,z+24,14,width,43,"e2e2db")
        b(-110,0,z+342,210,width,28,"dddcd4")
        b(-200,0,z+310,32,width,46,"d7d6d1")
        for i in range(10):
            if h==1500 and i in ((0,1,2,6,7) if side_stairs else (1,2,4,5,6,7)):continue
            y=(i-4.5)*span
            for k in range(6):
                cy=y+(k-2.5)*(span-57)/6
                tint=rng.choice(["708e9b","577583","7b9499","638490","55747a"])
                panes.box(-13,cy,z+182,20,(span-57)/6-.5,188,tint)
            for j in range(6):
                cy=y+(j-2.5)*(span-57)/6
                b(-26,cy,z+180,7,5,190,"d3d9d6")
            b(-25,y,z+228,6,span-57,6,"b1c2c2")
            b(-25,y,z+87,21,span-43,9,"c3c7c5")
            if level and not (side_stairs and i==9):
                b(-204,y,z+69,14,span-32,75,"b1b9bd")
                b(-204,y,z+137,8,span,7,"717c81")
                for k in range(10):
                    b(-204,y+span*(k/10-.5),z+121,4,4,29,"778184")
        if level and not side_stairs:
            b(-100,0,z+74,6,width-45,12,"878884")
    for k in range(11):
        b(-205,(k-5)*span,h/2,54,48,h+78,"585751")
        b(-205,(k-5)*span,h+42,59,55,16,"444440")
        if k==10:continue
        y=(k-4.5)*span
        b(-210,y,h+44,6,span,7,"363636")
        for j in range(18):
            b(-210,y+(j-8.5)*span/18,h+21,4,3,44,"393839")
        for level in range(floors):
            z=360*level
            if level and not (side_stairs and k==9):
                b(-220,y,z+70,14,span*.54,113,"ddd9cd")
                for j in [-1,1]:
                    b(-229,y+j*span*.2,z+80,5,14,10,"bbb2a3")
            if level and k%2==0:
                b(-46,y+span*.35,z+275,46,91,59,"d4d2c7")
                for j in range(8):b(-70,y+span*.35,z+255+j*5,3,75,2,"646867")
    b(-95,0,h-12,266,width+24,25,"f4f2ed")
    key=str(width)+"H"+str(h)+("Sides" if side_stairs else "")
    return g.save("Gallery"+key),panes.save("Windows"+key)

def pedestal():
    g=Geometry()
    g.box(0,0,10,198,222,16,'4e4e4e')
    g.box(0,0,24,167,184,14,'323537')
    g.box(0,0,120,157,174,13,'323335')
    g.box(-68,0,72,4,128,65,'161b1e')
    return g.save("MarbleBase")

def foothills():
    g=Geometry()
    # Model the slopes down to the valley instead of vertical skyline cards.
    for layer in range(3):
        previous=None
        for j in range(601):
            a=pi*(j/600-.5)
            k=a+layer*1.39
            peak=.078+.022*layer+.014*cos(6*k)+.014*sin(13*k)+.009*sin(33*k)+.003*cos(87*k)+.0015*sin(202*k)
            radius=72000+layer*27000
            line=[]
            for n in range(16):
                t=n/15
                ridge=sin(36*k+2*t)+.52*cos(94*k-4*t)+.26*sin(233*k+t*4)
                depth=radius*(.68+.32*t+.009*ridge)
                line.append(radial(a,depth,radius*(peak*t**.83-.04*(1-t))))
            if previous:
                for n in range(15):
                    shade=.74+.04*sin(31*k+n*.15)+.022*sin(92*k-n*.35)+.01*cos(212*k)
                    c=rgb(["4c606b","596e7c","697f8f"][layer],shade)
                    g.quad(previous[n],previous[n+1],line[n+1],line[n],c)
            previous=line
    return g.save("Hills")


class Gardens:
    def __init__(self,spawn):
        self.spawn=spawn
        self.mat=create_material()
        self.glass=window_material()
        self.trees=[tree(i) for i in range(3)]
        self.facades={}
        self.rng=Random(94)
        self.hedge=self.make_hedge()

    def put(self,mesh,xyz,scale=1,angle=0):
        actor=self.spawn(u.StaticMeshActor,u.Vector(*xyz),u.Rotator(yaw=angle))
        comp=actor.static_mesh_component
        comp.set_static_mesh(mesh)
        comp.set_material(0,self.mat)
        actor.set_actor_scale3d(u.Vector(scale,scale,scale))
        actor.set_actor_enable_collision(False)
        return comp

    def make_hedge(self):
        g=Geometry()
        g.box(0,0,15,899,210,26,"95958d")
        g.box(0,0,37,892,184,37,"294023")
        r=self.rng.uniform
        for k in range(3500):
            p=(r(-448,448),r(-98,98),r(41,87))
            a=r(0,6.28)
            mid=plus(p,radial(a,7,8))
            w=radial(a+1.57,6,1)
            g.quad(p,plus(mid,w),plus(mid,radial(a,8,5)),sub(mid,w),rgb(self.rng.choice(["608339","6b8f32","405c29","4e6926"]),r(.6,1.15)))
        return g.save("Hedge")

    def rear(self,x,y,d,w,h):
        g=Geometry()
        front=x+d/2
        span=(w-48)/10
        for j in range(11):
            yy=y+(j-5)*span
            g.box(front+15,yy,h/2,36,45,h+46,'5c5a51')
            if j==10:continue
            yy+=span/2
            for level in range(round(h/360)):
                if h==1500 and j in (1,2,6,7):continue
                z=level*360
                g.box(front+6,yy,z+190,9,span-62,190,'476878')
                for m in range(7):g.box(front+14,yy+(m-3)*(span-62)/6,z+190,9,6,190,'ecebe0')
                for zz in (94,237,285):g.box(front+15,yy,z+zz,15,span-51,7,'ecebe0')
                if level and j%2:
                    g.box(front+30,yy+span*.35,z+315,48,90,58,'dbd9cf')
                    for a in range(9):g.box(front+55,yy+span*.35,z+295+a*5,3,74,2,'6f706d')
            g.box(front,yy,h+41,6,span,6,'363737')
            for a in range(18):g.box(front,yy+(a-8.5)*span/18,h+21,4,4,42,'363737')
        for s in (-1,1):
            end=y+s*(w/2+9)
            for a in (-1,1):
                g.box(x+a*d*.35,end,h*.5,d*.15,16,h-110,'557380')
                for j in range(round(h/360)):
                    g.box(x+a*d*.35,end+s*10,j*360+46,d*.16,15,96,'ece9e2')
                    g.box(x+a*d*.35,end+s*12,j*360+209,6,14,250,'eae9e1')
            g.box(x,end,h+17,d+32,44,38,'5b5852')
        self.put(g.save('WingBack'+str(x)+'Y'+str(abs(y))),(0,0,0))

    def add(self,color,x,y,z,d,w,h):
        if color=="0xd6d4c8":
            side_stairs=(x,y)==(8601,6815)
            key=(w,h,side_stairs)
            if key not in self.facades:
                self.facades[key]=facade(*key)
            gallery,panes=self.facades[key]
            self.rear(x,y,d,w,h)
            self.put(gallery,(x-d/2,y,0))
            self.put(panes,(x-d/2,y,0)).set_material(0,self.glass)
        if color=="0x705342":
            self.put(self.rng.choice(self.trees),(x,y,0),self.rng.uniform(.87,1.28),self.rng.randrange(360))
            if x not in (6600,14700):
                self.put(self.hedge,(x,y,0))
        return color in {"0xf2eadd","0x386547","0x49764a","0x436d43","0x537a45","0x547484","0xeeeae1"}

    def finish(self):
        for side in [-1,1]:
            for i in range(9):
                x=2730+i*1430
                y=side*(2010 if x<6600 else 2920)
                self.put(self.rng.choice(self.trees),(x,y,0),self.rng.uniform(1.18,1.64),i*71)
        palms=[palm(i) for i in range(2)]
        border=planting()
        for sign in (-1,1):
            for i,(x,width) in enumerate([(1590,1080),(4020,1280),(5500,1280),(7400,2050),(9400,2050),(12150,2060),(14400,2050),(16400,1590)]):
                y=sign*width+110
                self.put(palms[i%2],(x,y,0),self.rng.uniform(.90,1.17),i*69+sign*27)
                self.put(border,(x,y,0),1,90 if i==0 else 0)
        self.put(pedestal(),(2784,118,0))
        hills=self.put(foothills(),(0,0,0))
        hills.set_material(0,create_material(True))
        hills.set_cast_shadow(False)
        self.put(self.hedge,(3040,118,0),.55,90)
        self.put(self.hedge,(3150,118,0),.55,90)
        for sign in (-1,1):
            self.put(self.trees[1],(2790,sign*1210,0),1.24,sign*51)
            self.put(self.hedge,(2780,sign*1220,0),.92)
            self.put(self.hedge,(3450,sign*1200,0),.57)
            for i in range(3):
                board=Geometry()
                board.box(0,0,153,24,286,148,"813326")
                board.box(-13,0,155,4,262,117,"ded6c8")
                board.box(0,0,231,45,306,9,"8f3025")
                for y in (-110,110):
                    board.box(0,y,43,13,13,85,"65372b")
                for k in range(4):
                    board.box(-16,(k-1.5)*62,158,3,56,88,"b8bfc4" if k%2 else "eae7df")
                    board.box(-18,(k-1.5)*62,194,2,56,10,"a64831")
                    for j in range(5):
                        board.box(-19,(k-1.5)*62,123+j*11,1,41,3,"888e8e")
                    if (k+i)%3==0:
                        board.box(-20,(k-1.5)*62,166,1,42,34,"69808a")
                mesh=board.save("Sign"+str(sign+1)+str(i))
                self.put(mesh,(2510,sign*(1490+i*320),0))
                self.put(mesh,(17200,sign*(930+i*300),0))
