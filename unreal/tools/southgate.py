"""South gate, viewed from the street along positive X. All distances in cm."""
import json
from math import sin,cos,pi
from pathlib import Path
from random import Random
import unreal as u
from gardens import Geometry, rgb, plus, sub, radial

# The shared boxes retain collision. These colours identify the gate proxies.
PROXIES={"0xa49b91","0x575f65","0xaab0ba","0xd6dbdd","0x636d79","0x8e979f",
         "0xd4dce0","0x737d81","0x858e99"}
OUTLINES=json.loads(Path(__file__).with_name("southletters.json").read_text(encoding="utf-8-sig"))

def letters(g,text,x,y,z,size,pitch,face,depth,side):
    """Fill the glyph contours by even-odd scan bands, preserving counters."""
    for number,key in enumerate(text):
        if key==" ":
            continue
        points=OUTLINES[key]
        xs,ys,_=zip(*points)
        scale=size/256
        cy=y+(number-(len(text)-1)/2)*pitch-(min(xs)+max(xs))*scale/2
        cz=z+(min(ys)+max(ys))*scale/2
        loops=[]
        for px,py,kind in points:
            if kind==0:
                loops.append([])
            loops[-1].append((cy+px*scale,cz-py*scale))
        edges=[]
        for loop in loops:
            for a,b in zip(loop,loop[1:]+loop[:1]):
                if a==b:
                    continue
                g.quad((x,*a),(x,*b),(x+depth,*b),(x+depth,*a),rgb(side))
                if a[1]!=b[1]:
                    edges.append((a,b) if a[1]<b[1] else (b,a))
        heights=sorted({p[1] for loop in loops for p in loop})
        for lo,hi in zip(heights,heights[1:]):
            cuts=[]
            for (ay,az),(by,bz) in edges:
                if az<=lo and bz>=hi:
                    slope=(by-ay)/(bz-az)
                    cuts.append((ay+(lo-az)*slope,ay+(hi-az)*slope))
            cuts.sort(key=sum)
            assert len(cuts)%2==0
            for (l,L),(r,R) in zip(cuts[::2],cuts[1::2]):
                # Omit the zero area half at the tip of a stroke.
                a,b,c,d=(x,l,lo),(x,r,lo),(x,R,hi),(x,L,hi)
                if min(r-l,R-L)<.001:
                    p,q,s=(a,c,d) if r-l<.001 else (a,b,c)
                    if max(r-l,R-L)<.001:
                        continue
                    i=len(g.points)
                    g.points.extend(u.Vector(*v) for v in (p,q,s,p))
                    g.colors.extend([rgb(face)]*4)
                    g.faces.append(u.IntVector(i,i+1,i+2))
                else:
                    g.quad(a,b,c,d,rgb(face))

def finish_material(name,metal,rough,glow=False,colour=None):
    e=u.MaterialEditingLibrary
    m=u.AssetToolsHelpers.get_asset_tools().create_asset(name,"/Game/CampusMaterials",u.Material,u.MaterialFactoryNew())
    m.set_editor_property("two_sided",True)
    if colour is None:
        v=e.create_material_expression(m,u.MaterialExpressionVertexColor,-440,0)
    else:
        v=e.create_material_expression(m,u.MaterialExpressionConstant3Vector,-440,0)
        v.set_editor_property("constant",u.LinearColor(*colour,1))
        if name in ("M_SG_Granite","M_SG_Plinth","M_SG_Soil") or (name.startswith("M_W2_") and name.endswith(("_Tile","_Pier","_Roof","_Floor"))):
            pos=e.create_material_expression(m,u.MaterialExpressionWorldPosition,-930,-230)
            detail=e.create_material_expression(m,u.MaterialExpressionCustom,-200,-220)
            pins=[]
            for pin_name in ("P","Tint"):
                pin=u.CustomInput()
                pin.set_editor_property("input_name",pin_name)
                pins.append(pin)
            detail.set_editor_property("inputs",pins)
            detail.set_editor_property("output_type",u.CustomMaterialOutputType.CMOT_FLOAT3)
            detail.set_editor_property("code","""
float3 p=floor(P.xyz*2.0);
float grain=frac(52.982*frac(dot(p,float3(.06711,.005837,.01313))))-.5;
float fade=saturate(1.-length(fwidth(P.xyz)));
float shade=frac(dot(floor(P.yz/float2(100,88)),float2(.451,.379)))-.5;
return Tint.rgb*(1.+.35*grain*fade+.06*shade);
""")
            if name.startswith("M_W2_") and name.endswith("_Tile"):
                detail.set_editor_property("code","""
float2 uv=float2(P.x+P.y,P.z)/float2(30,15);
float2 fw=max(fwidth(uv),0.0001);
float2 edge=saturate((abs(frac(uv)-.5)-.495)/fw+.5);
float grout=max(edge.x,edge.y)*saturate(1.-max(fw.x,fw.y)*3.);
float hue=frac(dot(floor(uv),float2(.413,.777)))-.5;
return Tint.rgb*(1.-.24*grout+.085*hue*saturate(1.-max(fw.x,fw.y)));
""")
            assert e.connect_material_expressions(pos,"",detail,"P")
            assert e.connect_material_expressions(v,"",detail,"Tint")
            v=detail
    assert e.connect_material_property(v,"",u.MaterialProperty.MP_BASE_COLOR)
    for i,(prop,value) in enumerate([(u.MaterialProperty.MP_ROUGHNESS,rough),(u.MaterialProperty.MP_METALLIC,metal)]):
        n=e.create_material_expression(m,u.MaterialExpressionConstant,-300,180+i*110)
        n.set_editor_property("r",value)
        assert e.connect_material_property(n,"",prop)
    if glow:
        mult=e.create_material_expression(m,u.MaterialExpressionMultiply,-190,-230)
        mult.set_editor_property("const_b",6.0)
        assert e.connect_material_expressions(v,"",mult,"A")
        assert e.connect_material_property(mult,"",u.MaterialProperty.MP_EMISSIVE_COLOR)
    if name.startswith(('M_SG_','M_W2_')) and hasattr(u.MaterialUsage,'MATUSAGE_NANITE'):
        e.set_material_usage(m,u.MaterialUsage.MATUSAGE_NANITE)
    e.recompile_material(m)
    u.EditorAssetLibrary.save_loaded_asset(m)
    return m

# FBX slots use the names authored in assets/Architecture/SouthGate/model.py.
# Values are linear colour, metallic and roughness. Keep the LED independently replaceable.
FINISHES={
    "Granite":((.38,.351,.303),0,.49),
    "Plinth":((.113,.099,.092),0,.45),
    "Joints":((.079,.074,.068),0,.8),
    "Brass":((.91,.53,.135),.78,.3),
    "Frame":((.022,.024,.031),.46,.38),
    "Panel":((.009,.006,.009),0,.60),
    "LED":((1,.039,.004),0,.50),
    "Marble":((.71,.69,.63),0,.63),
    "Soil":((.056,.026,.014),0,.94),
}

def import_landmarks(gardens):
    mats={}
    for part in ("NameWall","SchoolName","LEDFrame","LEDMessage","Planter","Sage"):
        path=Path(__file__).with_name("SM_SG_"+part+".fbx")
        task=u.AssetImportTask()
        task.set_editor_property("filename",str(path))
        task.set_editor_property("automated",True)
        task.set_editor_property("save",True)
        task.set_editor_property("destination_path","/Game/SouthGate/"+part)
        u.AssetToolsHelpers.get_asset_tools().import_asset_tasks([task])
        mesh,=[o for o in task.get_objects() if isinstance(o,u.StaticMesh)]
        bounds=mesh.get_bounding_box()
        if part=="Sage":
            assert 375<bounds.max.z<385 and bounds.min.x<-60
        if part=="NameWall":
            assert abs(bounds.max.y-bounds.min.y-1668)<1 and abs(bounds.max.z-349)<1
        if part in ("SchoolName","LEDMessage","Planter"):
            assert bounds.max.x<-85
        # Use the common origin. The invisible wall proxy supplies collision.
        comp=gardens.put(mesh,(2784,118,0) if part=="Sage" else (0,0,0))
        comp.get_owner().set_actor_label(path.stem)
        slots=comp.get_material_slot_names()
        u.log("SG_IMPORTED "+path.stem+" "+str([str(s) for s in slots]))
        for index,slot in enumerate(slots):
            key=str(slot).removeprefix("MI_SG_")
            if key not in mats:
                colour,metal,rough=FINISHES[key]
                mats[key]=finish_material("M_SG_"+key,metal,rough,key=="LED",colour)
            comp.set_material(index,mats[key])
    assert set(mats)==set(FINISHES),list(mats)
    u.log("SG_WALL_READY")

def foliage():
    g=Geometry()
    rng=Random(274)
    r=rng.uniform
    for i in range(115):
        centre=(r(-45,45),r(-134,134),r(13,47))
        for j in range(31):
            a=j*2.4
            origin=plus(centre,radial(a,r(0,19),r(-9,9)))
            middle=plus(origin,radial(a,7,r(3,10)))
            end=plus(middle,radial(a,8,r(-6,4)))
            w=radial(a+1.57,r(3,6),0)
            g.quad(origin,plus(middle,w),end,sub(middle,w),
                   rgb(rng.choice(["812534","742230","942b34","672232","5d3925"]),r(.58,1.12)))
    return g.save("RedPhotinia")

def towers(g,glass,metal,sign):
    b=g.box
    rng=Random(97+sign)
    for j in range(3):
        y=sign*(2360+238*j)
        x=163-141*j
        h=1085-j*86
        base=440 if j==2 else 0
        b(x,y,(base+h)/2,128,616,h-base,"60646b")
        n=round((h-base)/88)
        step=(h-base)/n
        for side in (-1,1):
            for row in range(n):
                z=base+(row+.5)*step
                for k in range(-3,4):
                    b(x+side*66,y+k*88,z,4,86.9,step-1.2,
                      rng.choice(["9ba5b3","9ea7b5","9ba5b3","96a0b0"]))
                b(x,y+side*309,z,134,4,step-1.2,"b7bac0")
        b(x,y,h+3,141,622,6,"676c73")
        b(x,y,h+9,145,627,7,"e2e2dd")
        if not base:
            b(x,y,32,141,622,62,"787f86")
            b(x,y,66,145,626,7,"deddda")
    b(-119,sign*3040,220,136,154,440,"afb5ba")
    b(-119,sign*3040,35,145,161,69,"6c747d")
    glass.box(-144,sign*2795,210,22,335,418,"365062")
    for k in range(5):
        b(-165,sign*(2620+k*84),210,25,8,421,"d1d4d4")
    y=sign*2185
    b(-230,y,150,240,270,292,"e3e2db")
    b(-230,y,32,247,276,52,"6c7880")
    b(-230,y,297,285,324,16,"525d64")
    b(-230,y,309,291,329,9,"c6cccc")
    b(-230,y,133,255,282,8,"a4aaa9")
    glass.box(-352,y,201,6,251,122,"658699")
    glass.box(-230,y-sign*136,201,213,6,122,"668197")
    for k in range(4):
        b(-357,y+81*(k-1.5),201,7,6,125,"dde1e0")
        b(-230+69*(k-1.5),y-sign*141,201,7,6,125,"dde1e0")
    b(-357,y,264,10,264,7,"eaeae6")
    # Fence and masonry plinth continue the frontage beyond the two lodges.
    b(0,sign*4650,45,50,3070,90,"818384")
    for k in range(15):
        b(0,sign*(3160+213*k),148,51,48,296,"b6bbbd")
    for k in range(170):
        b(0,sign*(3160+18*k),166,5,4,166,"535d61")
    for h in (98,230):
        b(0,sign*4669,h,8,3052,8,"414c52")
    if sign<0:
        b(92,-2160,575,8,164,94,"252933")
        letters(metal,"南门",82,-2160,575,64,72,"e9cd89",8,"615537")

def railings(g,sign):
    b=g.box
    # Scissor links are retracted to keep the two entrances open.
    for i in range(13):
        y=sign*(1680+i*30)
        b(-40,y,99,15,8,172,"6d7880")
        b(-40,y,188,22,16,12,"acb4b6")
        for s in (-1,1):
            x=-53+s*4
            g.branch((x,y,31),(x,y+sign*30,167),4,4,6)
            b(x,y+sign*15,99,11,10,10,"9ba8aa")
            g.quad((x,y,162),(x,y,171),(x,y+sign*30,38),(x,y+sign*30,29),rgb("c3c9ce"))
        if i%2==0:
            b(-39,y,17,38,15,28,"2b3031")
    b(-38,sign*1684,97,65,41,183,"293340")
    b(-72,sign*1684,131,5,17,35,"c14236")
    # Paired street lights with tapered steel posts.
    y=sign*1640
    b(-680,y,505,16,17,1000,"a6adb1")
    b(-680,y,42,39,38,75,"686d70")
    for s in (-1,1):
        h=992+sign*s*47
        g.quad((-680,y,903),(-680,y,916),(-680,y+s*88,h+8),(-680,y+s*88,h),rgb("aab5bc"))
        b(-680,y+s*100,h,36,72,11,"717b84")
        b(-680,y+s*100,h-7,32,67,4,"e3e1d9")
    # Street barriers are split at both crossings.
    for lo,hi in [(0,1060),(1600,3200)]:
        for z in (21,122):
            b(-900,sign*(lo+hi)/2,z,9,hi-lo,9,"eaebea")
        for i in range(lo,hi,37):
            b(-900,sign*i,71,6,5,101,"e0e4e6")
            b(-901,sign*i,43,7,6,43,"637697")
        for i in [lo,(lo+hi)/2,hi]:
            b(-900,sign*i,71,13,14,131,"f4f4ed")
            b(-900,sign*i,11,38,42,12,"565b63")
    for i in range(0 if sign>0 else 1,7):
        y=sign*i*154
        b(-1220,y,93,29,29,10,"e3b542")
        b(-1220,y,105,30,30,5,"bdc0bd")

def street(g):
    b=g.box
    # Keep markings and pavement above the shared road and below ankle level.
    for side in (-1,1):
        b(-1409,side*2250,8,23,1700,6,"c4c1b3")
        for j in range(10):
            b(-2330,side*(275+j*520),7,13,265,1,"c3c3b7")
        b(-2760+side*10,0,7,10,10100,1,"c29943")
    for k in range(16):
        x=-1480-k*119
        b(x,1290,7,60,628,1,"d4d4c7")
        for sign in (-1,1):
            b(x,1290+sign*325,7,59,22,1,"cda256")
    for i in range(-15,16):
        b(-1371,195*i,6,14,192,1,"b7b09c")
    for y in (-1800,0,1800):
        for k in range(19):
            b(-1307,y+5*k,5,40,2,1,"494e51")
    # Reinforce the light-grey verge across the road at the viewing position.
    b(-3930,0,5,1198,13000,10,"929294")
    for j in range(-42,43):
        b(-3330,140*j,8,27,139,8,"b6b5af")
    for sign in (-1,1):
        b(-3480,sign*800,15,203,201,27,"6f716b")
        b(-3480,sign*800,29,178,176,3,"514434")

def plaza(g,gardens):
    b=g.box
    # Pedestal inscription is provisional. The statue faces south.
    letters(g,"至圣先师",2715,117,79,25,31,"dab261",2,"917034")
    gardens.put(gardens.trees[2],(3060,117,60),1.28,62)
    for s in (-1,1):
        b(3042,117+s*250,22,408,12,44,"b8b7ae")
        b(3042+s*200,117,22,12,500,44,"b8b7ae")
    rng=Random(2026)
    def flowers(x,y,z,r):
        for j in range(30):
            a=j*2.4
            span=r*rng.random()**.5
            p=plus((x,y,z),radial(a,span,rng.uniform(-6,5)))
            w=radial(a+pi/2,5,0)
            mid=plus(p,radial(a,8,7))
            g.quad(p,plus(mid,w),plus(mid,radial(a,8,-2)),sub(mid,w),
                   rgb(rng.choice(["315626","164632","304c26"])))
            if j%4==0:
                c=plus(p,(0,0,13))
                for k in range(6):
                    t=k*pi/3
                    m=plus(c,radial(t,5,2))
                    v=radial(t+pi/2,3,0)
                    g.quad(c,plus(m,v),plus(m,radial(t,5,2)),sub(m,v),
                           rgb(rng.choice(["c81725","a31123","e72e32"])))
    for i in range(9):
        for j in range(11):
            flowers(2866+i*44,-103+j*44,94,24)
    # Three approach steps with matching walkable proxies in campus.py.
    marble="e1dfd6"
    for i in range(3):
        x=14652+i*34
        for s in (-1,1):
            b(x,165+s*68,15+i*20,34,135,18,"b98c7d")
            b(x-1,165+s*68,24+i*20,36,135,3,"d2ab9c")
    for side in (-1,1):
        for j in range(4):
            y=165+side*(145+146*j)
            for x in (14750,15282):
                b(x,y,113,22,22,98,marble)
                b(x,y,161,28,28,8,"c7c7bd")
                b(x,y,174,24,24,20,marble)
                if j<3:
                    for z,h in [(78,25),(127,9)]:
                        b(x,y+side*73,z,13,146,h,marble)
                    b(x,y+side*73,106,12,20,34,"d4d4ca")
        for j in range(4):
            x=14750+133*j
            y=165+side*583
            b(x+66.5,y,79,133,15,28,marble)
            b(x+66.5,y,127,133,14,10,marble)
            if j:
                b(x,y,114,21,21,100,marble)
                b(x,y,173,25,25,25,marble)
        for j in range(8):
            y=165+side*(181+j*53)
            for x,z in [(14663,5),(14710,41)]:
                for k in range(12):
                    a=k*pi/6
                    def pot(t,r,h):
                        return plus((x,y,z),radial(t,r,h))
                    g.quad(pot(a,14,0),pot(a+pi/6,14,0),pot(a+pi/6,21,31),
                           pot(a,21,31),rgb("eae8dd",.86+.12*cos(a)))
                b(x,y,z+19,20,20,36,"315326")
                flowers(x,y,z+36,20)
    # Dark stone traffic bollards across the centre only.
    for i in range(10):
        y=117+(i-4.5)*72
        b(2010,y,9,38,38,10,"6b6966")
        for j in range(12):
            for k in range(6):
                def ball(m,n):
                    a=(n-3)*pi/6
                    return plus((2010,y,31),radial(m*pi/6,21*cos(a),21*sin(a)))
                g.quad(ball(j,k),ball(j+1,k),ball(j+1,k+1),ball(j,k+1),rgb("84827d"))

def build(gardens):
    stone,metal,glass=[Geometry() for _ in range(3)]
    import_landmarks(gardens)
    street(stone)
    plaza(stone,gardens)
    foliage_mesh=foliage()
    for j in range(6):
        gardens.put(foliage_mesh,(-172,(j-2.5)*277,39.2),1,j%2*180)
    for sign in (-1,1):
        towers(stone,glass,metal,sign)
        railings(metal,sign)
        for j in range(4):
            gardens.put(foliage_mesh,(-454,sign*(2290+282*j),18),1,j%2*180)
            stone.box(-454,sign*(2290+282*j),13,143,282,22,"b2aba1")
        gardens.put(gardens.trees[0],(-3480,sign*800,0),1.15,sign*80)
        for i in range(8):
            gardens.put(gardens.trees[(i+1)%3],(573+i%2*312,sign*(1700+i*440),0),1.38+i%3*.17,37*i)
        for i in range(4):
            gardens.put(gardens.trees[i%3],(-628,sign*(3210+i*720),0),1.16+i*.11,i*132)
    # Provisional green backdrop behind the pavement, outside the walkable area.
    stone.box(-6170,0,-10,3700,16000,16,"536343")
    stone.box(-4500,0,42,47,15200,84,"888681")
    for i in range(-9,10):
        gardens.put(gardens.trees[i%3],(-4780-195*(i%2),i*764,0),1.15+.24*sin(7*i),i*42)
        gardens.put(gardens.hedge,(-4595,i*764,0),.91,90)
    # Street-facing display offset to the left of the school name.
    stone.box(430,-1210,93,64,64,186,"626a71")
    stone.box(430,-1210,371,49,628,340,"41434a")
    stone.box(403,-1210,371,7,606,317,"1e242c")
    metal.box(430,-1210,544,78,644,9,"61686e")
    for name,g,mat in [
        ("SouthStone",stone,gardens.mat),
        ("SouthRail",metal,finish_material("M_Steel",.48,.32)),
        ("SouthGlazing",glass,gardens.glass)]:
        comp=gardens.put(g.save(name),(0,0,0))
        comp.set_material(0,mat)
