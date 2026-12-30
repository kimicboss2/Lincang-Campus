"""Photo-informed sample labs. Local X faces the board, local Y the courtyard."""
import unreal as u
from gardens import Geometry
from classroom import rod,round_part,surface

def build(gardens,spawn,cube,material):
    def solid(x,y,z,d,w,h,color=None):
        actor=spawn(u.StaticMeshActor,u.Vector(x,y,z))
        actor.set_folder_path('Teaching05')
        actor.static_mesh_component.set_static_mesh(cube)
        actor.set_actor_scale3d(u.Vector(d/100,w/100,h/100))
        if color:
            actor.static_mesh_component.set_material(0,material('0x'+color))
        else:
            actor.set_actor_hidden_in_game(True)
            actor.static_mesh_component.set_cast_shadow(False)
        actor.set_actor_enable_collision(True)
    # Keep the rest of the original proxy, with two ground-level voids.
    centers=(-7628,-4785)
    solid(8531,-5922,930,1269,5734,1140,'d6d4c8')
    for lo,hi in [(-8789,-8196),(-7060,-5353),(-4217,-3055)]:
        solid(8531,(lo+hi)/2,180,1269,hi-lo,360,'d6d4c8')
    for bio,cy in enumerate(centers):
        def wall(x,y,z,d,w,h,color='eeeae1'):
            solid(8531+y,cy-x,30+z,w,d,h,color)
        g=Geometry()
        screens=Geometry()
        b=g.box
        for i in range(-9,10):b(i*60,0,309,.7,1260,1,'a5abad')
        for i in range(-10,11):b(0,i*60,309,1120,.7,1,'a5abad')
        steel='919da5'
        white='eff1ed'
        dark='202b37'
        wall(0,0,-15,1136,1269,30,'c1bdac')
        wall(0,0,320,1136,1269,20)
        for j in range(-9,10):b(j*60,0,.3,.7,1269,.5,'898d86')
        for j in range(-10,11):b(0,j*60,.3,1136,.7,.5,'898d86')
        for s in [-1,1]:
            wall(s*560,0,155,16,1269,310)
            b(s*550,0,66,3,1250,130,'ccd3c9')
            b(s*548,0,8,3,1250,15,'566472')
            wall(s*503,-624,155,128,20,310)
            wall(s*363,-624,273,152,20,74)
            for t in [-1,1]:b(s*363+74*t,-624,118,7,25,236,'68757b')
            for k in range(16):b(s*(539-k*8),593,186,8.2,13+5*(k%2),219,'a6b895' if k%2 else 'd2ddbf')
        for y,width in [(-624,574),(624,1104)]:
            wall(0,y,45,width,20,90,'c7cdc6')
            wall(0,y,295,width,20,30)
            wall(0,y,185,width,4,190,None)
            for i in range(11):b((i/10-.5)*width,y,185,5,12,190,'748088')
            for h in [90,238,278]:b(0,y,h,width,14,6,steel)
        b(546,0,157,9,605,160,steel)
        b(540,0,157,5,594,150,'25493e')
        b(535,0,157,8,247,147,dark)
        b(530,0,157,2,232,131,'95b9c6')
        b(529,0,77,24,606,5,steel)
        wall(439,0,46,82,358,92,'849aaa')
        b(439,0,94,92,370,6,dark)
        for s in [-1,1]:
            for x in [-345,0,345]:
                b(x,s*308,291,226,32,6,white)
                for k in [-1,1]:b(x+90*k,s*308,301,2,2,19,steel)
                light=spawn(u.PointLight,u.Vector(8531+s*308,cy-x,307))
                c=light.light_component
                c.set_mobility(u.ComponentMobility.MOVABLE)
                c.set_cast_shadows(False)
                c.set_intensity(20)
                c.set_editor_property('attenuation_radius',490)
                c.set_editor_property('source_radius',18)
            v=s*277
            if not bio:
                b(-57,v,297,792,39,22,'374453')
                b(-57,v,288,790,31,9,white)
            for x in [-357,-157,43,243]:
                wall(x-20,v,46,134,360,92,None)
                b(x,v,85,94,360,7,'a1bfd8' if bio else 'd1dfed')
                b(x,v,81,95,361,3,'2c3845')
                b(x+22,v,40,36,349,80,'7996ac' if bio else 'ccd5dc')
                b(x,v,90,72,63,6,'101d29')
                for k in [-1,1]:
                    b(x+k*35,v,97,3,65,13,dark)
                    b(x,v+k*31,97,70,3,13,dark)
                rod(g,(x+28,v,98),(x+28,v,139),2,steel)
                rod(g,(x+28,v,139),(x-4,v,139),2,steel)
                rod(g,(x-4,v,139),(x-4,v,130),2,steel)
                for t in [-1,1]:
                    a=v+t*105
                    b(x+2,a,41,67,112,79,'8ca9c6' if bio else 'dee6ea')
                    for j in range(3):
                        b(x-32,a,20+j*24,2,107,22,'a8bdd3' if bio else 'ecf1ef')
                        b(x-34,a,26+j*24,3,26,2,steel)
                    round_part(g,(x-69,a,0),(0,0,1),[(1,20),(4,20),(7,4),(45,4),(46,20),(51,20),(52,.1)],'426c9b',16)
                    if bio:
                        b(x,a,92,42,33,6,white)
                        rod(g,(x+15,a,94),(x+23,a,124),5,white)
                        rod(g,(x+23,a,124),(x-6,a,135),5,white)
                        b(x-4,a,113,23,28,3,dark)
                        for j in [-1,1]:
                            rod(g,(x-6,a+4*j,134),(x-19,a+4*j,144),3,dark)
                            rod(g,(x-5,a+4*j,128),(x-5,a+4*j,119),2,dark)
                        b(x+25,a,135,4,3,83,dark)
                        b(x+23,a,164,5,53,35,dark)
                        screens.box(x+20,a,164,1.3,48,29,'ef98ac')
                        b(x-4,a+35*t,90,32,25,2,'963233')
                        for h in (92,107):b(x+12,a+48*t,h,12,46,2,'9a592f')
                        for k in range(5):
                            round_part(g,(x+12,a+(32+8*k)*t,93),(0,0,1),[(0,2),(18,2),(19,2.6)],'b8ced5',8)
                        rod(g,(x+12,a+68*t,90),(x+12,a+68*t,107),1.7,steel)
                        rod(g,(x+12,a+28*t,90),(x+12,a+28*t,107),1.7,steel)
                    else:
                        b(x,a,97,40,54,17,'b8c1c9')
                        b(x,a,106,41,55,3,white)
                        for j in [-1,1]:b(x-21,a+18*j,100,2,6,8,dark)
                        rod(g,(x+4,v,285),(x+4,v+t*55,216),6,white)
                        rod(g,(x+4,v+t*55,216),(x+4,a,261),6,white)
                        rod(g,(x+4,a,261),(x+4,a,198),6,white)
                        round_part(g,(x+4,a,178),(0,0,1),[(0,19),(3,19),(19,6),(23,6)],'cae2eb',20)
                        for yy,zz in [(v+t*55,216),(a,261)]:
                            rod(g,(x-4,yy,zz),(x+12,yy,zz),8,steel)
        if bio:
            screens.box(527,0,157,1,230,128,'ef98ac')
            slide=surface('M_Slide',"""
float2 q=P.xz/float2(11.,8.);
q+=.17*sin(q.yx*3.6)+.13*sin(q*1.53);
float2 cell=frac(q)-.5;
float r=length(cell);
float noise=frac(sin(dot(floor(q),float2(12.9898,78.233)))*43758.);
float3 stain=lerp(T.rgb,float3(.4,.02,.1),.32*noise+.36*smoothstep(.24,.52,r));
return lerp(float3(.14,.019,.09),stain,smoothstep(.07,.17,length(cell-float2(.12*noise,.04))));
""")
            gardens.put(screens.save('SlideDisplays'),(8531,cy,30),1,-90).set_material(0,slide)
        gardens.put(g.save('Biology' if bio else 'Chemistry'),(8531,cy,30),1,-90)
    u.log('LABS_READY')
