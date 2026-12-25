"""Repeat the ordinary classroom without rebuilding meshes or materials per room."""
import json
from pathlib import Path
import unreal as u
from gardens import Geometry,facade
from southgate import letters
from classroom import furnish

def class_name(wing,level,bay):
    # Same west-to-east bay numbering as prototype/src/classes.ts.
    i=level*4+(bay if wing==4 else 3-bay)
    if wing==4: grade,n='一',i+1
    elif wing==1: grade,n=('一',17+i) if i<5 else ('二',i-4)
    elif wing==2: grade,n=('二',12+i) if i<10 else ('三',32-i)
    else:
        rank=(3-level)*4+3-bay
        grade,n='三',1 if rank==1 else 2 if rank==0 else rank+1
    return '高'+grade+str(n)+'班'

class Part:
    def __init__(self,mesh,offset,angle):
        self.mesh,self.offset,self.angle=mesh,offset,angle
        self.mat=None
        self.props={}
    def set_material(self,index,mat):
        assert index==0
        self.mat=mat
    def set_editor_property(self,key,value):
        self.props[key]=value

class School:
    def __init__(self,gardens,spawn,cube,material,campus):
        self.g,self.spawn,self.cube,self.material=gardens,spawn,cube,material
        self.glass=gardens.glass
        self.parts,self.boxes,self.rooms=[],[],{}
        self.wings=[campus.footprint('wing-%02d'%i) for i in range(4,8)]
        self.facades={}
        furnish(self)

    def put(self,mesh,offset,scale=1,angle=0):
        assert scale==1
        part=Part(mesh,offset,angle)
        self.parts.append(part)
        return part

    def solid(self,x,y,z,d,w,h,color):
        a=self.spawn(u.StaticMeshActor,u.Vector(x,y,z))
        a.set_folder_path(self.folder)
        c=a.static_mesh_component
        c.set_static_mesh(self.cube)
        a.set_actor_scale3d(u.Vector(d/100,w/100,h/100))
        if color:
            c.set_material(0,self.material('0x'+color))
        else:
            a.set_actor_hidden_in_game(True)
            c.set_cast_shadow(False)
        a.set_actor_enable_collision(True)

    def room(self,wing,level,bay,x,y,z):
        key=f'{wing}-{level+1}-{bay+1}'
        name=class_name(wing,level,bay)
        self.folder=f'Teaching{wing:02d}/F{level+1}/B{bay+1}'
        self.rooms[key]=dict(label=name,origin=[x,y,z])
        for dx,dy,dz,d,w,h,col in self.boxes:
            self.solid(x+dx,y+dy,z+dz,d,w,h,col)
        for p in self.parts:
            dx,dy,dz=p.offset
            comp=self.g.put(p.mesh,(x+dx,y+dy,z+dz),1,p.angle)
            comp.get_owner().set_folder_path(self.folder)
            if p.mat is not None: comp.set_material(0,p.mat)
            for k,v in p.props.items(): comp.set_editor_property(k,v)
            comp.set_editor_property('ld_max_draw_distance',3800)
        for side in (-1,1):
            for j in (-1,0,1):
                a=self.spawn(u.PointLight,u.Vector(x+side*230,y-j*325,z+260))
                a.set_folder_path(self.folder)
                c=a.light_component
                c.set_mobility(u.ComponentMobility.MOVABLE)
                c.set_cast_shadows(j==0)
                c.set_intensity(16)
                for k,v in [('source_radius',12),('attenuation_radius',490),('max_draw_distance',1900),('max_distance_fade_range',400)]:
                    c.set_editor_property(k,v)
        label=Geometry()
        label.box(0,0,0,5,142,41,'245951')
        letters(label,name,-4,0,0,22,24,'f9f4e8',1,'dbd7cb')
        plaque=self.g.put(label.save('Plaque'+key.replace('-','_')),(x-595,y-430,z+278))
        plaque.get_owner().set_folder_path(self.folder)
        plaque.get_owner().set_actor_label(name)

    def add(self,x,y,d,w):
        wing=next((i for i,(a,b,_,_) in enumerate(self.wings,1) if abs(a-x)<1 and abs(b-y)<1),None)
        if not wing: return False
        # Keep the shared 11.75 m room depth against the south gallery.
        south=x-d/2
        cx=south+587.5
        if w not in self.facades:
            self.facades[w]=facade(w,1500,True)[0]
        self.g.put(self.facades[w],(south,y,0))
        end=(w-5120)/2
        assert end>600 and d>=1175
        self.folder=f'Teaching{wing:02d}/Shell'
        self.solid(x,y,1470,d,w,60,'d7d7cf')
        for level in range(4):
            z=30+360*level
            self.folder=f'Teaching{wing:02d}/F{level+1}/Gallery'
            self.solid(south-110,y,z-14,220,w,28,None)
            if level:
                self.solid(south-206,y,z+57,16,w,114,None)
            for i in range(11):
                self.solid(south-205,y+(i-5)*(w-48)/10,z+165,51,48,330,None)
            for s in (-1,1):
                if level: self.solid(south-110,y+s*(w/2-9),z+57,220,18,114,'b2b7b9')
                mid=y+s*(2560+end/2)
                self.solid(x,mid+s*(end/2-9),z+150,d,18,360,'dddcd1')
                self.solid(x+d/2-9,mid,z+150,18,end-18,360,'dfdfd4')
                self.solid(south+100,mid,z-15,200,end-18,30,'bebcb5')
                # Opposing flights with 20 risers and a common turn landing.
                if level<3:
                    self.solid(south+615,mid,z+165,230,end-18,30,'bbb9ae')
                    for k in range(10):
                        for sign,step in [(-1,k+1),(1,20-k)]:
                            self.solid(south+215+30*k,mid+sign*end/4,z+18*step-12,
                                       30,end/2-16,24,'cecabe')
                    self.solid(south+350,mid,z+215,300,12,490,'b4b6ae')
                else:
                    self.solid(south+350,mid-end/4,z-15,300,end/2-16,30,'bebcb5')
                    self.solid(south+350,mid,z+55,300,12,110,'b4b6ae')
                    self.solid(south+492,mid-end/4,z+55,16,end/2-16,110,'b4b6ae')
            for bay in range(4):
                self.room(wing,level,bay,cx,y+(bay-1.5)*1280,z)
            u.log(f'ROOMS Wing {wing} floor {level+1} ready')
        return True

    def verify(self):
        assert len(self.rooms)==len({r['label'] for r in self.rooms.values()})==64
        Path(__file__).with_name('rooms.json').write_text(json.dumps(self.rooms,ensure_ascii=False,indent=2),encoding='utf8')
        u.log('CLASSROOMS_READY 64')
