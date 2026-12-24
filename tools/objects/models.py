"""Every object in the set. One function per object, named for what it is.

Each function builds the thing around the origin and returns its pose (tilt, in degrees).
House habits: soft edges everywhere, one or two main colors, a real detail that proves
somebody has held one, and a silhouette that still reads at 22 points.
"""
from studio import *
from studio import _mesh

def smooth3(pts, n=8):
    P = [Vector(p) for p in pts]; out = []
    for i in range(len(P) - 1):
        p0, p1, p2, p3 = P[max(i-1, 0)], P[i], P[i+1], P[min(i+2, len(P)-1)]
        for k in range(n):
            t = k / n; out.append(0.5 * ((2*p1) + (p2-p0)*t + (2*p0-5*p1+4*p2-p3)*t*t + (3*p1-p0-3*p2+p3)*t**3))
    return out + [P[-1]]

OBJECTS = {}
def obj(fn): OBJECTS[fn.__name__.replace("_", "-")] = fn; return fn

# ---- paper, books, desk
@obj
def book():
    c = plastic("sky", rough=0.42, coat=0.2); W, H, T = 1.36, 1.86, 0.36
    slab(rrect(W, H, 0.09), 0.07, c, 0.03, (0, -T/2, 0)); slab(rrect(W, H, 0.09), 0.07, c, 0.03, (0, T/2, 0))
    sp = [(-W/2+0.02, a) for a in ()]
    # rounded spine
    pts = arc(-W/2+0.10, 0, 0.215, 90, 270, 20); inner = arc(-W/2+0.10, 0, 0.15, 270, 90, 20)
    s = slab(pts + inner, H, c, 0.03); s.rotation_euler = (math.radians(90), 0, 0)
    pg = paper("cream", bump="lines", bump_scale=26, bump_strength=0.35)
    box(W-0.16, T-0.05, H-0.14, pg, 0.02, (0.03, 0, 0))
    slab([(-0.09,0.35),(0.09,0.35),(0.09,-0.32),(0,-0.22),(-0.09,-0.32)], 0.02, satin("red"), 0.008, (0.16, -0.06, -H/2-0.02))
    slab(rrect(0.05, H*0.9, 0.02), 0.012, plastic("navy"), 0.005, (-W/2+0.2, -T/2-0.034, 0))
    return (-52, 32, 0)

@obj
def bell():
    m = metal("honey", rough=0.24, coat=0.5); prof = [(0,0.98),(0.10,0.97),(0.20,0.93),(0.34,0.82),(0.44,0.64),(0.49,0.42),(0.52,0.16),(0.57,-0.10),(0.68,-0.34),(0.82,-0.50),(0.86,-0.58),(0.84,-0.65),(0.78,-0.67),(0.70,-0.63),(0.5,-0.55),(0.3,-0.5),(0,-0.48)]
    revolve([p if i in (0,len(prof)-1) else p for i,p in enumerate(smooth(prof, closed=False, n=6))], m, angle=80)
    ball(0.17, metal("brass", rough=0.3), (0,0,-0.70)); tube(arc(0,1.06,0.12,0,360,32) and [(x,0,z) for x,z in arc(0,1.07,0.13,-60,240,32)], 0.045, metal("brass", rough=0.25))
    return (12, 16, 0)

@obj
def ticket():
    W,H,r = 2.1,1.12,0.17; p=[]
    p += arc(-W/2, H/2, r, 270, 360)[::1]; p += arc(W/2, H/2, r, 180, 270); p += [(W/2, 0.13)] + arc(W/2, 0, 0.13, 90, 270, 16)
    p += arc(W/2, -H/2, r, 90, 180); p += arc(-W/2, -H/2, r, 0, 90); p += arc(-W/2, 0, 0.13, -90, 90, 16)
    slab(p, 0.16, plastic("iris"), 0.045)
    for i in range(7): cyl(0.034, 0.05, satin("#2A1470"), 0.004, (0.46, -0.072, i*0.125-0.375), (90,0,0), n=20)
    slab([rrect(0.98,0.80,0.1,-0.30), rrect(0.92,0.74,0.08,-0.30)], 0.02, plastic("#A88BFF"), 0.006, (0,-0.085,0))
    slab(rounded(star(5, 0.33, 0.165), 0.035), 0.09, metal("honey", rough=0.28, coat=0.4), 0.035, (-0.22, -0.09, 0))
    slab(rrect(0.26,0.07,0.035), 0.05, plastic("azure"), 0.015, (0.74,-0.075,0.12)); slab(rrect(0.26,0.07,0.035), 0.05, plastic("azure"), 0.015, (0.74,-0.075,-0.06))
    return (-14, -22, -18)

@obj
def sun_cloud():
    ball(0.62, gloss("honey", color2="ember", axis="Z", lo=0.45, hi=-0.6, rough=0.28), (0.36, 0.42, 0.34))
    blob([(-0.62,0,-0.28,0.36),(-0.16,-0.04,0.0,0.52),(0.42,-0.02,-0.12,0.42),(0.74,0,-0.34,0.28),(-0.2,-0.05,-0.36,0.34),(0.3,-0.05,-0.38,0.32)], mat("white", rough=0.42, coat=0.3, sss=0.25), flat_bottom=-0.62)
    return (0, 0, 14)

@obj
def key():
    m = metal("honey", rough=0.22, coat=0.5)
    slab([rrect(0.92,0.92,0.42)] + [circle(-0.12,0.14,0.13,32)], 0.24, plastic("sky"), 0.08, (0,0,0.62))
    p = [(-0.14,0.25),(0.14,0.25),(0.14,-0.42),(0.30,-0.52),(0.16,-0.62),(0.16,-0.70),(0.32,-0.80),(0.16,-0.92),(0.16,-1.02),(0,-1.2),(-0.14,-1.06)]
    slab(rounded(p,0.03), 0.11, m, 0.03); slab(rrect(0.05,1.0,0.02), 0.02, metal("brass",rough=0.4), 0.008, (-0.05,-0.058,-0.45))
    tube([(x-0.12,0.0+z*0.35,z+0.98) for x,z in arc(0,0,0.26,0,350,40)], 0.035, metal("steel", rough=0.2), closed=True)
    return (-10, 38, -22)

def bow(m, z=0.44, s=1.0):
    """Two loops, two tails, one knot. Loops are solid rings so the ribbon never twists."""
    out = []
    for k in (-1, 1):
        o = smooth([(0,0),(0.24,0.30),(0.60,0.46),(0.84,0.30),(0.74,0.04),(0.38,-0.06)], n=8); i = smooth([(0.16,0.07),(0.32,0.26),(0.58,0.34),(0.72,0.25),(0.64,0.10),(0.38,0.03)], n=8)
        out.append(slab([[(k*x*s, y*s) for x, y in o], [(k*x*s, y*s) for x, y in i]], 0.34*s, m, 0.035, (0, 0, z), (0, 0, k*-14)))
        out.append(slab([(k*x*s, y*s) for x, y in rounded([(0,0.02),(0.16,0.06),(0.62,-0.10),(0.50,-0.16),(0.52,-0.27),(0.05,-0.08)], 0.02)], 0.22*s, m, 0.03, (0, -0.16, z+0.02), (18, 0, 0)))
    out.append(ball(0.16*s, m, (0, 0, z+0.08), (1.05, 1.2, 0.95))); return out

@obj
def gift():
    m = satin("red", rough=0.42); r = plastic("sky", rough=0.3)
    box(1.36,1.36,1.02,m,0.05,(0,0,-0.38)); box(1.54,1.54,0.36,m,0.06,(0,0,0.25))
    for a in (0, 90): box(0.28,1.40,1.03,r,0.012,(0,0,-0.38),(0,0,a)); box(0.28,1.58,0.40,r,0.012,(0,0,0.25),(0,0,a))
    bow(r, 0.45, 1.05); return (4, 0, 36)

@obj
def calendar():
    W=1.6; slab(rrect(W,1.6,0.3), 0.26, plastic("white"), 0.07)
    slab([(x,z) for x,z in rounded([(-W/2,0.36),(W/2,0.36),(W/2,0.8),(-W/2,0.8)],[0.01,0.01,0.28,0.28])], 0.30, plastic("red"), 0.06)
    for x in (-0.4,0.4): tube([(x,y,z+0.80) for y,z in arc(0,0,0.13,-60,240,20)],0.042,metal("steel",rough=0.2))
    for r in range(3):
        for c in range(4):
            hot = (r,c)==(1,2); slab(rrect(0.24,0.2,0.07,-0.51+c*0.34,0.10-r*0.30), 0.05, plastic("sky" if hot else "fog"), 0.02, (0,-0.135-(0.02 if hot else 0),0))
    return (-10,-10,-26)

@obj
def clock():
    r=plastic("ember",rough=0.3); cyl(0.86,0.44,r,0.12,rot=(90,0,0)); cyl(0.70,0.06,plastic("white",rough=0.45),0.02,(0,-0.215,0),(90,0,0))
    for a in range(12):
        t=math.radians(a*30); big=a%3==0; slab(rrect(0.05,0.13 if big else 0.07,0.025), 0.03, satin("ink"), 0.01, (0.57*math.sin(t),-0.25,0.57*math.cos(t)), (0,a*30,0))
    ink=satin("ink"); tube([(0,-0.28,0),(-0.24,-0.28,0.22)],0.042,ink); tube([(0,-0.29,0),(0.18,-0.29,0.40)],0.034,ink); ball(0.07,plastic("ember"),(0,-0.29,0))
    for k in(-1,1):
        revolve([(0,0.2),(0.12,0.19),(0.23,0.12),(0.29,0),(0.29,-0.04),(0,-0.04)],metal("honey"),(k*0.56,0,0.84),(0,k*34,0)); cyl(0.055,0.34,metal("steel"),0.02,(k*0.52,0,-0.88),(0,k*-28,0)); ball(0.09,r,(k*0.60,0,-1.02))
    tube([(-0.2,0,0.84),(-0.2,0,1.08),(0.2,0,1.08),(0.2,0,0.84)] and [(x,0,z+0.86) for x,z in arc(0,0,0.24,0,180,20)],0.045,metal("steel",rough=0.2))
    return (-4,-9,-24)

@obj
def envelope():
    w=plastic("white",rough=0.5); W,H=1.96,1.36
    slab(rrect(W,H,0.2),0.2,w,0.06)
    slab(rounded([(-W/2+0.06,H/2-0.03),(W/2-0.06,H/2-0.03),(0.0,-0.16)],[0.12,0.12,0.16]),0.07,mat("white",rough=0.45,coat=0.2),0.03,(0,-0.115,0))
    for k in(-1,1): tube([(k*0.86,-0.105,-0.56),(k*0.30,-0.105,-0.10)],0.012,satin("fog"))
    cyl(0.2,0.08,plastic("red",rough=0.3),0.03,(0,-0.17,-0.02),(90,0,0)); slab(rounded(star(5,0.11,0.055),0.012),0.03,plastic("#FF7A70"),0.01,(0,-0.215,-0.02))
    return (-12,-12,-24)

@obj
def chat():
    p=rrect(1.9,1.36,0.5,0,0.12)
    slab(p,0.42,gloss("leaf",rough=0.3),0.16); slab(rounded([(-0.70,-0.10),(0.02,-0.30),(-0.70,-0.98)],[0.05,0.05,0.09]),0.36,gloss("leaf",rough=0.3),0.07)
    for i in(-1,0,1): ball(0.135,plastic("white"),(i*0.44,-0.19,0.12),(1,0.6,1))
    return (-8,-8,-24)

@obj
def phone():
    slab(rrect(0.98,2.0,0.24),0.17,metal("graphite",rough=0.3),0.05); slab(rrect(0.89,1.91,0.2),0.03,gloss("navy",color2="azure",axis="Z",lo=0.95,hi=-0.95,rough=0.12,coat=1),0.01,(0,-0.085,0))
    slab(rrect(0.26,0.075,0.037),0.02,gloss("ink"),0.006,(0,-0.105,0.83))
    for r in range(3):
        for c in range(3): slab(rrect(0.19,0.19,0.065),0.03,plastic(["honey","rose","leaf","white","iris","ember","tide","sky","pink"][r*3+c]),0.01,(-0.27+c*0.27,-0.108,0.50-r*0.28))
    slab(rrect(0.74,0.25,0.11),0.02,mat("white",rough=0.3,coat=0.6),0.008,(0,-0.105,-0.72))
    return (-12,16,-30)

@obj
def camera():
    b=satin("ink",rough=0.45,bump="noise",bump_scale=70,bump_strength=0.10); f=metal("fog",rough=0.3)
    box(1.9,0.62,1.16,f,0.13); box(1.93,0.60,0.66,b,0.10,(0,-0.02,-0.06)); box(0.62,0.5,0.28,f,0.08,(0,0,0.64)); slab(rrect(0.34,0.13,0.04),0.03,gloss("azure"),0.01,(0,-0.255,0.66))
    cyl(0.50,0.34,metal("graphite",rough=0.3),0.05,(0,-0.44,-0.05),(90,0,0)); cyl(0.42,0.20,satin("ink"),0.04,(0,-0.60,-0.05),(90,0,0)); ball(0.32,gloss("navy",rough=0.05,coat=1),(0,-0.60,-0.05),(1,0.42,1)); ball(0.09,mat("azure",rough=0.1,emit=0.6),(-0.12,-0.715,0.07),(1,0.35,1))
    cyl(0.12,0.14,plastic("ember"),0.03,(-0.66,0,0.64)); cyl(0.16,0.1,metal("steel"),0.03,(0.68,0,0.62)); cyl(0.07,0.05,plastic("red",emit=0.5),0.02,(0.72,-0.32,0.40),(90,0,0))
    return (-2,-7,-28)

@obj
def photo():
    slab(rrect(1.7,1.7,0.22),0.16,plastic("white",rough=0.5),0.05,(0.12,0.16,0.02),(0,12,0)); slab(rrect(1.7,1.7,0.22),0.16,plastic("white",rough=0.5),0.05)
    slab(rrect(1.44,1.44,0.13),0.03,gloss("sky",color2="#BFE3FF",axis="Z",lo=0.6,hi=-0.4),0.01,(0,-0.08,0)); ball(0.2,plastic("honey",emit=0.25),(0.36,-0.09,0.34),(1,0.45,1))
    base=[(0.72,-0.60),(0.72,-0.72),(-0.72,-0.72)]
    slab(rounded([(-0.72,-0.72),(0.72,-0.72),(0.72,-0.24),(0.40,0.02),(0.0,-0.42)],[0.13,0.13,0.06,0.10,0.05]),0.06,plastic("tide"),0.02,(0,-0.105,0)); slab(rounded([(-0.72,-0.72),(0.52,-0.72),(-0.20,0.14),(-0.72,-0.30)],[0.13,0.05,0.10,0.05]),0.07,plastic("leaf"),0.025,(0,-0.125,0))
    return (-10,-8,-26)

@obj
def music():
    m=gloss("rose",rough=0.26)
    for x,z in((-0.62,-0.72),(0.56,-0.52)): ball(0.36,m,(x,0,z),(1.12,0.72,0.82),(0,-18,0))
    slab(rrect(0.15,1.42,0.06),0.2,m,0.05,(-0.30,0,0.0)); slab(rrect(0.15,1.42,0.06),0.2,m,0.05,(0.88,0,0.2))
    slab(rounded([(-0.375,0.36),(0.955,0.58),(0.955,0.98),(-0.375,0.76)],0.07),0.24,m,0.07)
    return (-4,-6,-26)

@obj
def headphones():
    c=plastic("fog",rough=0.35); d=satin("graphite",rough=0.55)
    tube([(x,0,z) for x,z in arc(0,-0.02,0.86,-6,186,48,ry=0.98)],0.095,c); tube([(x,0,z) for x,z in arc(0,0.02,0.83,52,128,30,ry=0.94)],0.105,d)
    for k in(-1,1):
        cyl(0.44,0.26,c,0.11,(k*0.92,0,-0.36),(0,90,0),scale=(1.12,0.95,1)); cyl(0.38,0.24,d,0.10,(k*0.72,0,-0.36),(0,90,0),scale=(1.12,0.95,1)); cyl(0.2,0.03,metal("ember",rough=0.3),0.01,(k*1.055,0,-0.36),(0,90,0))
    return (4,-10,-34)

# ---- going out, playing, moving
@obj
def film():
    k=satin("ink",rough=0.5,coat=0.3); w=plastic("white")
    slab(rrect(1.8,1.12,0.13),0.24,k,0.05,(0,0,-0.30))
    def arm(z,rot,piv):
        W=1.8;H=0.30; a=slab(rrect(W,H,0.07),0.26,k,0.04); parts=[a]
        for i in range(4): parts.append(slab(rounded([(-0.62+i*0.42,-H/2+0.02),(-0.42+i*0.42,-H/2+0.02),(-0.24+i*0.42,H/2-0.02),(-0.44+i*0.42,H/2-0.02)],0.015),0.27,w,0.02))
        for x in(-0.80,): parts.append(cyl(0.045,0.05,metal("steel"),0.015,(x,-0.13,0),(90,0,0)))
        return group(parts,(piv[0],0,piv[1]+z),(0,rot,0))
    arm(0,0,(0,0.40)); g=arm(0,0,(0,0)); g.location=(-0.03,0,0.90); g.rotation_euler=(0,math.radians(-17),0)
    slab(rrect(0.9,0.09,0.045,-0.28,-0.12),0.03,plastic("steel"),0.01,(0,-0.125,0)); slab(rrect(0.6,0.09,0.045,-0.43,-0.36),0.03,plastic("graphite"),0.01,(0,-0.125,0)); slab(rounded([(0.42,-0.50),(0.42,-0.14),(0.72,-0.32)],0.05),0.05,plastic("ember"),0.02,(0,-0.135,0))
    return (-10,-6,-26)

@obj
def gamepad():
    w=plastic("white",rough=0.4)
    slab(smooth([(-0.55,0.52),(0.55,0.52),(0.95,0.34),(1.14,-0.22),(1.04,-0.66),(0.76,-0.64),(0.42,-0.22),(-0.42,-0.22),(-0.76,-0.64),(-1.04,-0.66),(-1.14,-0.22),(-0.95,0.34)],n=8),0.50,w,0.21)
    d=satin("ink"); slab(rrect(0.40,0.13,0.05,-0.60,0.17),0.09,d,0.03,(0,-0.27,0)); slab(rrect(0.13,0.40,0.05,-0.60,0.17),0.09,d,0.03,(0,-0.27,0))
    for x,z,c in((0.60,0.33,"honey"),(0.60,0.01,"leaf"),(0.44,0.17,"sky"),(0.76,0.17,"red")): cyl(0.085,0.1,gloss(c),0.03,(x,-0.27,z),(90,0,0))
    for x in(-0.27,0.27): cyl(0.17,0.16,d,0.05,(x,-0.28,-0.09),(90,0,0)); cyl(0.12,0.04,satin("graphite"),0.015,(x,-0.37,-0.09),(90,0,0))
    slab(rrect(0.15,0.07,0.035,0,0.24),0.05,plastic("ember",emit=0.4),0.015,(0,-0.27,0)); return (-26,-10,-22)

@obj
def dumbbell():
    c=plastic("tide",rough=0.36); cyl(0.15,1.0,metal("fog",rough=0.25),0.02,rot=(0,90,0))
    for k in(-1,1):
        for x,r,h in((0.60,0.56,0.40),(0.90,0.42,0.26)): 
            o=slab(rounded(polygon(6,r,0),0.09),h,c,0.07,(k*x,0,0),(0,0,90))
        cyl(0.17,0.05,metal("fog"),0.02,(k*1.045,0,0),(0,90,0))
    return (0,30,-38)

@obj
def heart():
    p=smooth([(0,-0.86),(-0.52,-0.40),(-0.88,0.06),(-0.90,0.46),(-0.62,0.74),(-0.26,0.70),(0,0.44),(0.26,0.70),(0.62,0.74),(0.90,0.46),(0.88,0.06),(0.52,-0.40)],n=10)
    puff(p,0.78,gloss("rose",rough=0.24),0.36); return (-8,-12,-24)

@obj
def mug():
    w=plastic("ember",rough=0.34); prof=[(0,-0.72),(0.5,-0.72),(0.58,-0.70),(0.63,-0.62),(0.66,0.60),(0.655,0.66),(0.62,0.68),(0.585,0.65),(0.575,0.4)]
    revolve(prof,w,angle=70); cyl(0.585,0.05,gloss("#4A2412",rough=0.12),0.01,(0,0,0.46)); tube([(0.62+x*0.9,0,z) for x,z in smooth([(0,0.36),(0.28,0.34),(0.40,0.06),(0.30,-0.24),(0.0,-0.34)],closed=False)],0.09,w)
    for x,h in((-0.18,0),(0.16,0.10)): 
        pts=smooth([(x,0,0.84+h),(x+0.10,0,1.00+h),(x-0.06,0,1.16+h),(x+0.05,0,1.34+h)],closed=False); tube(pts,0.055,mat("white",rough=0.6,sss=0.3),radii=[0.45+0.55*math.sin(math.pi*i/(len(pts)-1)) for i in range(len(pts))])
    return (8,-8,-20)

@obj
def plant():
    c=plastic("clay",rough=0.55,coat=0.1); revolve([(0,-1),(0.36,-1),(0.42,-0.96),(0.54,-0.34),(0.62,-0.34),(0.64,-0.30),(0.64,-0.14),(0.61,-0.10),(0.54,-0.12),(0.5,-0.2),(0,-0.2)],c,angle=40); cyl(0.52,0.05,cloth("leather"),0.01,(0,0,-0.17))
    def leaf(a,tilt,L,w,col):
        def f(u,v):
            t=v; s=(u-0.5)*2; ww=w*math.sin(math.pi*min(1,t*0.94+0.06))**0.75; x=s*ww; bend=tilt*t*t; y=-0.16*abs(s)*ww-0.02; z=L*t*math.cos(bend*0.5); out=L*t*math.sin(bend)
            return (x, -out+y*0.6, z)
        return grid(f,8,14,plastic(col,rough=0.42,coat=0.3),0.035,(0,0,-0.2),(0,0,a),1)
    for a,t,L,w,c2 in((0,0.55,1.15,0.24,"leaf"),(70,0.95,1.1,0.25,"#0E8E3E"),(-75,0.95,1.05,0.25,"#17B85A"),(150,0.8,1.15,0.24,"#0E8E3E"),(-150,0.7,1.25,0.24,"leaf"),(28,0.12,1.45,0.22,"#17B85A")): leaf(a,t,L,w,c2)
    return (2,-4,-12)

@obj
def house():
    box(1.36,1.1,0.94,plastic("cream",rough=0.55),0.05,(0,0,-0.42)); r=plastic("red",rough=0.45)
    slab(rounded([(-0.98,0.0),(0,0.86),(0.98,0.0),(0.86,-0.12),(0,0.62),(-0.86,-0.12)],0.05),1.36,r,0.05,(0,0,0.12)); slab([(-0.66,0),(0.66,0),(0,0.58)],1.08,plastic("cream",rough=0.55),0.02,(0,0,0.03))
    slab(rrect(0.34,0.62,0.08),0.08,plastic("sky"),0.03,(-0.28,-0.56,-0.56)); ball(0.04,metal("honey"),(-0.18,-0.61,-0.56)); slab(rrect(0.36,0.34,0.07),0.07,mat("honey",emit=0.9,rough=0.3),0.02,(0.30,-0.56,-0.36)); slab(rrect(0.36,0.035,0.01),0.09,plastic("white"),0.01,(0.30,-0.56,-0.36)); slab(rrect(0.035,0.34,0.01),0.09,plastic("white"),0.01,(0.30,-0.56,-0.36))
    box(0.2,0.24,0.5,plastic("clay",rough=0.6),0.03,(0.44,0.2,0.62)); return (6,0,-30)

@obj
def car():
    c=gloss("ember",rough=0.2); L=2.2
    slab(smooth([(-1.08,-0.18),(-1.10,0.10),(-0.86,0.22),(-0.62,0.27),(-0.34,0.60),(0.05,0.68),(0.46,0.62),(0.74,0.30),(1.02,0.18),(1.10,-0.02),(1.04,-0.22),(0,-0.24)],n=14),0.96,c,0.13,res=10) if False else puff(smooth([(-1.08,-0.18),(-1.10,0.10),(-0.86,0.22),(-0.62,0.27),(-0.34,0.60),(0.05,0.68),(0.46,0.62),(0.74,0.30),(1.02,0.18),(1.10,-0.02),(1.04,-0.22),(0,-0.24)],n=10),0.98,c,0.16)
    g=gloss("ink",rough=0.06,coat=1); slab(smooth([(-0.50,0.29),(-0.29,0.53),(0.04,0.60),(0.42,0.55),(0.60,0.30),(0.05,0.27)],n=6),1.0,g,0.02)
    slab(rrect(0.05,0.36,0.02,0.07,0.42),1.01,c,0.01)
    for x in(-0.62,0.64):
        for y in(-0.42,0.42): cyl(0.27,0.2,satin("ink",rough=0.6),0.06,(x,y,-0.24),(90,0,0)); cyl(0.15,0.22,metal("fog"),0.03,(x,y,-0.24),(90,0,0))
    for y in(-0.30,0.30): ball(0.09,mat("white",emit=0.7),(-1.05,y,0.06),(0.5,1.2,0.8)); 
    slab(rrect(0.17,0.035,0.015,0.22,0.16),1.0,metal("fog"),0.01); return (12,0,-32)

@obj
def plane():
    w=plastic("white",rough=0.36); b=plastic("sky")
    p=[(0,-1.12),(0.05,-1.10),(0.16,-0.92),(0.235,-0.60),(0.25,-0.2),(0.25,0.5),(0.235,0.8),(0.17,1.0),(0.08,1.09),(0,1.11)]; revolve([(max(0,a),b) for a,b in smooth(p,closed=False,n=5)],w,angle=180)
    slab(rounded([(0,0.30),(1.16,-0.42),(1.16,-0.60),(0,-0.22),(-1.16,-0.60),(-1.16,-0.42)],[0.1,0.05,0.05,0.1,0.05,0.05]),0.09,b,0.04); slab(rounded([(0,-0.78),(0.46,-1.06),(0.46,-1.18),(0,-1.04),(-0.46,-1.18),(-0.46,-1.06)],[0.05]*6),0.07,b,0.03)
    slab(rounded([(-0.12,-0.70),(-0.62,-1.02),(-0.62,-1.18),(-0.12,-1.08)],0.04),0.07,b,0.03,(0,0,0),(0,0,90)); 
    ball(0.17,gloss("ink",rough=0.06,coat=1),(0,-0.13,0.82),(0.95,0.9,0.75))
    for k in(-1,1): cyl(0.09,0.36,plastic("fog"),0.04,(k*0.56,-0.10,-0.02)); 
    for i in range(5):
        for k in(-1,1): ball(0.03,satin("ink"),(k*0.19,-0.165,0.45-i*0.18))
    return (-34,42,0)

@obj
def pin():
    p=[(0,-1.12),(0.03,-1.10),(0.09,-0.98),(0.24,-0.68),(0.46,-0.32),(0.60,-0.02),(0.66,0.26),(0.62,0.52),(0.46,0.76),(0.24,0.89),(0,0.93)]
    revolve([(max(0,a),b) for a,b in smooth(p,closed=False,n=6)],gloss("ember",rough=0.24),angle=180); ball(0.30,plastic("white"),(0,-0.46,0.27),(1,0.8,1)); return (-8,14,0)

@obj
def globe():
    ball(0.80,gloss("sky",rough=0.28),(0,0,0.16)); g=plastic("leaf",rough=0.45)
    def land(cx,cz,pts,s):
        def proj(x,z,r): 
            q=x*x+z*z; y=-math.sqrt(max(0.0,1-q)); return Vector((x,y,z))*r
        poly=smooth([(cx+x*s,cz+z*s) for x,z in pts],n=5); n=len(poly); rings=7; c=(sum(p[0] for p in poly)/n,sum(p[1] for p in poly)/n); V=[];F=[]
        for r in range(rings+1):
            t=r/rings
            for x,z in poly:
                h=0.838 if t<0.9 else 0.79; v=proj(c[0]+(x-c[0])*t,c[1]+(z-c[1])*t,h); V.append((v.x,v.y,v.z+0.16))
        for r in range(rings):
            for i in range(n): j=(i+1)%n; F.append((r*n+i,r*n+j,(r+1)*n+j,(r+1)*n+i))
        _mesh(V,F,g,(0,0,0),(0,0,0),(1,1,1),60)
    land(-0.36,0.34,[(-0.5,0.5),(0.1,0.7),(0.6,0.4),(0.3,0.0),(0.5,-0.4),(0.0,-0.3),(-0.4,0.0)],0.52); land(-0.08,-0.42,[(-0.3,0.5),(0.4,0.4),(0.5,-0.1),(0.1,-0.8),(-0.2,-0.2)],0.48); land(0.58,0.20,[(-0.3,0.6),(0.3,0.5),(0.4,-0.1),(0.0,-0.7),(-0.3,-0.1)],0.52)
    m=metal("honey"); tube([(x,0,z+0.16) for x,z in arc(0,0,0.96,-108,72,48)],0.05,m); cyl(0.07,0.18,m,0.03,(0,0,-0.88)); cyl(0.46,0.11,m,0.05,(0,0,-0.98)); ball(0.075,m,(0.30,0,1.07)); ball(0.075,m,(-0.30,0,-0.75))
    return (6,8,-14)

@obj
def sun():
    ball(0.56,gloss("#FFC21A",color2="ember",axis="Z",lo=0.35,hi=-0.8,rough=0.3)); m=gloss("honey",rough=0.3)
    for i in range(8):
        a=i*45; t=math.radians(a); revolve([(0,-0.18),(0.06,-0.17),(0.105,-0.10),(0.10,-0.02),(0.06,0.10),(0.025,0.18),(0,0.2)],m,(0.90*math.sin(t),0,0.90*math.cos(t)),(0,a,0),angle=180)
    return (-6,10,-18)

@obj
def rain():
    blob([(-0.62,0,-0.28,0.36),(-0.16,-0.04,0.02,0.54),(0.42,-0.02,-0.10,0.43),(0.74,0,-0.34,0.28),(-0.2,-0.05,-0.36,0.34),(0.3,-0.05,-0.38,0.32)],mat("#D5DAE4",rough=0.42,coat=0.3,sss=0.2),flat_bottom=-0.62,loc=(0,0,0.42)); d=gloss("sky",rough=0.14,coat=1)
    for x,z in((-0.52,-0.52),(-0.02,-0.72),(0.48,-0.52)): revolve([(max(0,a),b) for a,b in smooth([(0,-0.2),(0.09,-0.18),(0.135,-0.08),(0.11,0.05),(0.045,0.19),(0,0.28)],closed=False,n=5)],d,(x,-0.02,z),(0,14,0),angle=180)
    return (0,0,12)

@obj
def moon():
    o=arc(0,0,0.92,42,318,48); i=arc(0.36,0.0,0.70,298,62,40)
    puff(rounded(o+i[1:-1],0.05,n=3),0.50,gloss("#FFD25A",rough=0.32),0.22); m=gloss("azure",rough=0.3)
    puff(rounded(star(5,0.27,0.14),0.03),0.16,m,0.07,(0.50,-0.05,0.22)); puff(rounded(star(5,0.16,0.085),0.02),0.12,m,0.05,(0.72,-0.05,-0.26)); return (-8,-22,-24)

@obj
def umbrella():
    cs=["ember","white"]
    for k in range(8):
        a0=k*45; 
        def f(u,v,a0=a0):
            a=math.radians(a0+45*u); r=1.0*math.sin(v*math.pi/2*0.98); z=0.86*math.cos(v*math.pi/2*0.98)-0.10*(v**3)*math.sin(math.pi*u)*-1; s=1-0.05*math.sin(math.pi*u)*v
            return (r*s*math.cos(a),r*s*math.sin(a),z)
        grid(f,8,14,plastic(cs[k%2],rough=0.4),0.03,(0,0,0.1),sub=1)
    tube([(0,0,0.95),(0,0,-0.72)],0.045,metal("steel",rough=0.2)); tube([(x-0.15+0.0,0,z-0.76) for x,z in arc(0.0,0,0.15,0,-190,20)],0.075,plastic("leather",rough=0.4)); ball(0.07,plastic("ember"),(0,0,1.02)); return (16,20,10)

@obj
def bolt():
    puff(rounded([(0.18,1.05),(-0.66,-0.16),(-0.08,-0.16),(-0.26,-1.05),(0.66,0.24),(0.06,0.24),(0.44,1.05)],[0.08,0.09,0.03,0.07,0.09,0.03,0.08]),0.44,gloss("#FFC21A",rough=0.26),0.15); return (-8,6,-28)

@obj
def flame():
    a=[(0.05,1.10),(-0.12,0.70),(-0.46,0.36),(-0.70,-0.10),(-0.66,-0.56),(-0.34,-0.90),(0.05,-0.98),(0.44,-0.86),(0.70,-0.48),(0.68,0.00),(0.48,0.36),(0.36,0.16),(0.24,0.66)]
    puff(smooth(a,n=8),0.66,gloss("#FF3D05",color2="#FF8A1F",axis="Z",lo=-0.7,hi=0.9,rough=0.3),0.30)
    b=[(0.04,0.22),(-0.22,-0.10),(-0.36,-0.46),(-0.22,-0.80),(0.06,-0.88),(0.34,-0.74),(0.38,-0.42),(0.22,-0.14),(0.14,-0.24)]
    puff(smooth(b,n=8),0.34,gloss("#FFD23D",rough=0.3,emit=0.3),0.15,(0,-0.24,0)); return (-6,-6,-24)

@obj
def bulb():
    p=smooth([(0,1.0),(0.30,0.95),(0.56,0.76),(0.66,0.46),(0.60,0.16),(0.42,-0.12),(0.32,-0.34),(0.30,-0.44)],closed=False,n=6)
    revolve([(max(0,a),b) for a,b in p]+[(0,-0.44)],mat("#FFD75E",rough=0.14,coat=1,sss=0.5,emit=0.45),angle=100); m=metal("steel",rough=0.25)
    for i in range(3): cyl(0.31-i*0.012,0.14,m,0.06,(0,0,-0.50-i*0.125))
    cyl(0.20,0.14,satin("ink"),0.06,(0,0,-0.90)); tube([(x,-0.60,z) for x,z in [(-0.2,0.38),(-0.1,0.52),(0,0.38),(0.1,0.52),(0.2,0.38)]],0.025,mat("ember",emit=1.5)); return (0,18,0)

@obj
def rocket():
    w=plastic("white",rough=0.35); r=gloss("red",rough=0.28)
    p=smooth([(0.26,-0.72),(0.40,-0.46),(0.46,-0.06),(0.42,0.36),(0.30,0.70)],closed=False,n=6); revolve([(0,-0.72)]+p+[(0,0.70)],w,angle=60)
    revolve([(0.302,0.695)]+smooth([(0.30,0.70),(0.18,0.94),(0.06,1.10),(0.0,1.14)],closed=False,n=6),r,angle=120)
    cyl(0.21,0.08,metal("steel"),0.03,(0,-0.41,0.20),(94,0,0)); ball(0.155,gloss("sky",rough=0.08,coat=1),(0,-0.43,0.20),(1,0.5,1)); cyl(0.24,0.16,satin("graphite"),0.04,(0,0,-0.78))
    for a in(0,120,240): slab(rounded([(0.30,-0.18),(0.80,-0.66),(0.80,-1.02),(0.30,-0.66)],[0.04,0.08,0.08,0.04]),0.10,r,0.04,rot=(0,0,a-60) )
    revolve([(max(0,a),b) for a,b in smooth([(0.0,-0.86),(0.19,-0.90),(0.20,-1.10),(0.10,-1.34),(0,-1.52)],closed=False,n=5)],mat("honey",emit=1.0,color2="ember",axis="Z",lo=-0.9,hi=-1.45),angle=180); return (-10,30,0)

@obj
def trophy():
    m=metal("honey",rough=0.24,coat=0.7); revolve(smooth([(0.0,-0.30),(0.16,-0.24),(0.44,0.0),(0.56,0.36),(0.60,0.86)],closed=False,n=6)+[(0.64,0.90),(0.62,0.95),(0.56,0.92),(0.52,0.5),(0,0.0)],m,angle=60)
    for k in(-1,1): tube([(k*x,0,z) for x,z in smooth([(0.54,0.74),(0.86,0.78),(0.96,0.50),(0.80,0.18),(0.44,0.06)],closed=False)],0.07,m)
    revolve([(0,-0.66)]+smooth([(0.24,-0.66),(0.10,-0.52),(0.09,-0.36),(0.20,-0.22)],closed=False,n=5),m,angle=70); cyl(0.36,0.12,m,0.05,(0,0,-0.68)); box(0.92,0.92,0.34,satin("ink",coat=0.5),0.06,(0,0,-0.90)); slab(rrect(0.46,0.14,0.04),0.03,m,0.01,(0,-0.47,-0.90))
    slab(rounded(star(5,0.23,0.115),0.02),0.08,plastic("white"),0.03,(0,-0.57,0.48),(6,0,0)); return (2,-6,-16)

@obj
def star_():
    puff(rounded(star(5,1.05,0.58),0.17,n=10),0.62,gloss("honey",rough=0.26),0.28); return (-8,-10,-24)
OBJECTS["star"]=OBJECTS.pop("star-")

@obj
def wallet():
    l=cloth("leather",rough=0.55,sheen=0.1,coat=0.25,bump="leather",bump_scale=34,bump_strength=0.12); W,H=1.8,1.34
    slab(rrect(1.36,0.9,0.1,-0.06,0.36),0.03,plastic("sky"),0.012,(0,0.07,0)); slab(rrect(1.36,0.9,0.1,0.02,0.26),0.03,plastic("ember"),0.012,(0,0.0,0)); slab(rrect(1.44,0.9,0.03,0.0,0.14),0.03,paper("#8FCB8B"),0.008,(0,-0.06,0))
    slab(rrect(W,H,0.2),0.14,l,0.06,(0,0.18,0)); slab(rrect(W,H-0.2,0.2,0,-0.1),0.20,l,0.09,(0,-0.16,0)); slab(rrect(0.62,0.34,0.15,0.66,-0.10),0.10,l,0.045,(0,-0.27,0)); cyl(0.08,0.05,metal("honey"),0.02,(0.52,-0.33,-0.10),(90,0,0)); return (-10,-10,-24)

@obj
def card():
    slab(rrect(2.0,1.26,0.17),0.09,gloss("ink",color2="iris",axis="X",lo=-0.9,hi=1.5,rough=0.24),0.03); slab(rrect(0.34,0.26,0.06),0.03,metal("honey",rough=0.3),0.01,(-0.64,-0.05,0.10)); slab(rrect(0.34,0.012,0.005),0.034,satin("leather"),0.003,(-0.64,-0.051,0.10))
    for i in range(4): slab(rrect(0.28,0.055,0.027),0.02,plastic("fog"),0.006,(-0.66+i*0.36,-0.048,-0.22))
    [tube([(0.70+x,-0.05,0.38+z) for x,z in arc(0,0,r,-48,48,12)],0.018,plastic("white")) for r in (0.10,0.19,0.28)]; return (-16,-20,-28)

@obj
def coins():
    m=metal("honey",rough=0.25,coat=0.7); d=metal("brass",rough=0.4)
    def coin(loc,rot): return group([cyl(0.60,0.15,m,0.045),cyl(0.47,0.158,d,0.01),slab(rounded(star(5,0.27,0.135),0.03),0.05,m,0.02,(0,0,0.085),(-90,0,0))],loc,rot)
    for i,(x,y) in enumerate(((0,0),(0.05,-0.03),(-0.04,0.02),(0.03,0.03))): coin((x-0.28,y+0.2,-0.66+i*0.158),(0,0,i*23))
    g=coin((0.44,-0.52,-0.16),(72,0,24)); return (10,0,-10)

@obj
def cash():
    g=paper("#6FBF73",rough=0.6); d=paper("#2F8B45",rough=0.6); W,H=1.9,1.02
    for i in range(4): slab(rrect(W,H,0.06),0.085,g if i%2==0 else paper("#8CD08E"),0.02,((-0.02,0.02,0.0,0.01)[i],0.14-i*0.085,(0.01,-0.01,0.01,0)[i]))
    slab([rrect(W-0.16,H-0.16,0.05),rrect(W-0.24,H-0.24,0.04)],0.02,d,0.005,(0.01,-0.165,0)); cyl(0.24,0.02,d,0.005,(0.01,-0.165,0),(90,0,0)); 
    for k in(-1,1): cyl(0.08,0.02,d,0.005,(0.01+k*0.62,-0.165,0),(90,0,0))
    box(0.30,0.40,1.05,paper("cream"),0.01,(0.01,0.0,0)) if False else None; return (-34,-26,-18)

@obj
def bag():
    c=plastic("ember",rough=0.5,coat=0.1); f=lambda s:s
    box(1.4,0.66,1.44,c,0.05,(0,0,-0.28)); box(1.32,0.58,0.02,satin("#8E2A00"),0.005,(0,0,0.445))
    for y in(-0.25,0.25): tube([(x,y,z+0.40) for x,z in smooth([(-0.32,-0.02),(-0.31,0.34),(-0.12,0.56),(0.12,0.56),(0.31,0.34),(0.32,-0.02)],closed=False)],0.045,plastic("white"))
    for x in(-0.32,0.32): cyl(0.065,0.04,metal("honey"),0.015,(x,-0.34,0.28),(90,0,0))
    slab([(x*0.36,z*0.36) for x,z in smooth([(0,-0.86),(-0.52,-0.40),(-0.88,0.06),(-0.90,0.46),(-0.62,0.74),(-0.26,0.70),(0,0.44),(0.26,0.70),(0.62,0.74),(0.90,0.46),(0.88,0.06),(0.52,-0.40)],n=6)],0.05,plastic("white"),0.02,(0,-0.34,-0.32)); return (6,0,-30)

# ---- making, working, learning
@obj
def package():
    c=paper("wood",rough=0.75); box(1.5,1.3,1.1,c,0.035,(0,0,-0.12)); t=satin("cream",rough=0.4); box(0.30,1.315,1.115,t,0.02,(0,0,-0.12)); slab(rrect(0.46,0.34,0.05),0.02,paper("white"),0.006,(0.44,-0.655,-0.38)); 
    for i in range(3): slab(rrect((0.32,0.24,0.28)[i],0.03,0.012,(-0.0,-0.04,-0.02)[i],0.09-i*0.08),0.025,satin("graphite"),0.004,(0.44,-0.658,-0.38))
    slab(rounded([(0,0.14),(0.11,0.0),(0.045,0.0),(0.045,-0.13),(-0.045,-0.13),(-0.045,0.0),(-0.11,0.0)],0.012),0.02,plastic("ember"),0.006,(-0.46,-0.655,-0.40)); return (8,0,-34)

@obj
def laptop():
    m=metal("fog",rough=0.32); box(2.0,1.36,0.10,m,0.045,(0,0,-0.52)); 
    for r in range(4): 
        for k in range(10): slab(rrect(0.135,0.12,0.03),0.03,satin("ink"),0.01,(-0.76+k*0.169,0.40-r*0.155,-0.465),(-90,0,0))
    slab(rrect(0.62,0.38,0.05),0.02,metal("steel",rough=0.4),0.006,(0,-0.44,-0.468),(-90,0,0))
    s=[slab(rrect(2.0,1.32,0.13),0.07,m,0.03),slab(rrect(1.88,1.2,0.09),0.02,gloss("ink",rough=0.15),0.006,(0,-0.036,0)),slab(rrect(1.80,1.12,0.07),0.02,gloss("iris",color2="ember",axis="Z",lo=0.6,hi=-0.55,rough=0.15,emit=0.12),0.006,(0,-0.045,0)),slab(rrect(0.9,0.12,0.06,-0.2,0.16),0.02,plastic("white"),0.006,(0,-0.055,0)),slab(rrect(0.6,0.12,0.06,-0.35,-0.06),0.02,mat("white",rough=0.4),0.006,(0,-0.055,0))]
    group(s,(0,0.80,0.12),(-16,0,0)); return (12,0,-28)

@obj
def folder():
    c=plastic("azure",rough=0.42); b=plastic("sky",rough=0.45); slab(rounded([(-0.95,-0.68),(-0.95,0.70),(-0.30,0.70),(-0.14,0.52),(0.95,0.52),(0.95,-0.68)],[0.13,0.13,0.10,0.06,0.13,0.13]),0.12,b,0.045,(0,0.14,0)); slab(rrect(1.6,1.0,0.08,0,0.02),0.05,paper("white"),0.015,(0,0.03,0.12),(0,0,0))
    slab(rrect(1.94,1.12,0.16,0,-0.12),0.13,c,0.055,(0,-0.12,0),(-7,0,0)); slab(rrect(0.5,0.09,0.045,-0.56,-0.44),0.03,plastic("white"),0.012,(0,-0.245,0),(-7,0,0)); return (-8,-8,-28)

@obj
def document():
    p=paper("white",rough=0.6,coat=0.1); W,H=1.42,1.86; slab(rounded([(-W/2,-H/2),(-W/2,H/2),(W/2-0.42,H/2),(W/2,H/2-0.42),(W/2,-H/2)],[0.14,0.14,0.03,0.03,0.14]),0.12,p,0.04); slab(rounded([(W/2-0.43,H/2),(W/2-0.43,H/2-0.43),(W/2,H/2-0.43)],[0.02,0.12,0.02]),0.06,plastic("azure"),0.02,(0,-0.07,0))
    slab(rrect(0.5,0.12,0.06,-0.31,0.52),0.04,plastic("sky"),0.015,(0,-0.07,0))
    for i,w in enumerate((1.02,1.02,0.86,1.02,0.56)): slab(rrect(w,0.085,0.042,-0.51+w/2,0.18-i*0.21),0.03,plastic("fog"),0.012,(0,-0.07,0))
    return (-12,-12,-26)

@obj
def chart():
    slab(rrect(1.7,1.7,0.42),0.24,plastic("white",rough=0.42),0.08)
    for i,(h,c) in enumerate(((0.46,"azure"),(0.78,"sky"),(0.60,"iris"),(1.08,"ember"))): slab(rrect(0.24,h,0.10,-0.51+i*0.34,-0.58+h/2),0.16,gloss(c,rough=0.3),0.06,(0,-0.16,0))
    return (-10,-10,-28)

@obj
def palette():
    w=satin("wood",rough=0.45,coat=0.4); puff([smooth([(-0.95,0.02),(-0.72,0.56),(-0.10,0.82),(0.60,0.66),(0.96,0.14),(0.80,-0.26),(0.42,-0.22),(0.26,-0.40),(0.34,-0.72),(-0.06,-0.80),(-0.66,-0.56)],n=8),circle(-0.02,-0.38,0.13,24)],0.16,w,0.06)
    for x,z,c,r in((-0.60,0.10,"red",0.15),(-0.42,0.44,"honey",0.15),(-0.02,0.54,"leaf",0.14),(0.38,0.42,"sky",0.15),(0.62,0.10,"iris",0.14)): ball(r,gloss(c,rough=0.18),(x,-0.09,z),(1,0.5,0.95))
    g=group([tube([(0,0,-0.2),(0,0,0.9)],0.055,plastic("ember")),cyl(0.07,0.2,metal("honey"),0.02,(0,0,-0.28)),revolve([(0,-0.74)]+smooth([(0.01,-0.74),(0.07,-0.58),(0.085,-0.44),(0.06,-0.36)],closed=False,n=5),satin("sky",rough=0.5),angle=180)],(0.42,-0.26,-0.10),(0,42,0)); return (-26,-4,-14)

@obj
def puzzle():
    k=0.26; b=0.66; e=[(-b,-b),(b,-b)]
    right=arc(b+0.17,0,k,-140,140,20); top=arc(0,b+0.17,k,-50,230,20); left=arc(-b+0.17,0,k,140,-140,20); 
    p=[(-b,-b),(b,-b)]+right+[(b,b)]+top+[(-b,b)]+left; puff(rounded(p,0.05,n=3) if False else p,0.40,plastic("leaf",rough=0.32),0.13); return (-12,-14,-28)

@obj
def gear():
    n=8; p=[]
    for i in range(n):
        a=360*i/n
        for da,r in((-15,0.70),(-10,0.98),(10,0.98),(15,0.70)): p.append((r*math.cos(math.radians(a+da)),r*math.sin(math.radians(a+da))))
    puff([rounded(p,0.06,n=4),circle(0,0,0.34,48)],0.42,metal("steel",rough=0.3),0.10); cyl(0.36,0.26,plastic("ember"),0.06,(0,0.02,0),(90,0,0)); cyl(0.15,0.30,metal("fog"),0.04,(0,0.0,0),(90,0,0)); return (-10,8,-30)

@obj
def toolbox():
    r=plastic("red",rough=0.36); box(1.9,0.86,0.86,r,0.09,(0,0,-0.30)); box(1.94,0.90,0.30,plastic("#C81E1A",rough=0.36),0.08,(0,0,0.24)); tube([(x,0,z+0.34) for x,z in smooth([(-0.52,0.0),(-0.50,0.30),(-0.36,0.42),(0.36,0.42),(0.50,0.30),(0.52,0.0)],closed=False)],0.075,satin("ink")); m=metal("honey")
    for x in(-0.55,0.55): box(0.24,0.08,0.34,m,0.03,(x,-0.45,0.10))
    slab(rrect(0.56,0.20,0.05),0.03,metal("fog"),0.01,(0,-0.44,-0.40)); return (8,0,-30)

@obj
def magnifier():
    tube([(x,0,z+0.28) for x,z in arc(0,0,0.66,0,354,64)],0.10,metal("honey",rough=0.25),closed=True); cyl(0.62,0.07,mat("azure",rough=0.05,coat=1,trans=0.55,ior=1.2),0.03,(0,0,0.28),(90,0,0)); cyl(0.12,0.22,metal("steel"),0.03,(0,0,-0.52)); cyl(0.15,0.82,plastic("ink",rough=0.4),0.12,(0,0,-1.0)); tube([(x*0.44,-0.05,0.28+z*0.44) for x,z in arc(0,0,1,110,160,14)],0.035,mat("white",emit=0.4)); return (-8,-40,-18)

@obj
def shield():
    p=smooth([(0,1.0),(0.44,0.80),(0.84,0.72),(0.84,0.10),(0.62,-0.46),(0,-0.98),(-0.62,-0.46),(-0.84,0.10),(-0.84,0.72),(-0.44,0.80)],n=8); puff(p,0.40,gloss("sky",rough=0.3),0.16); q=[(x*0.80,z*0.80+0.01) for x,z in p]; puff(q,0.16,gloss("azure",rough=0.3),0.06,(0,-0.18,0)); tube([(x,-0.29,z) for x,z in((-0.30,0.02),(-0.07,-0.22),(0.33,0.28))],0.085,plastic("white")); return (-8,-10,-26)

@obj
def flag():
    tube([(-0.72,0,-1.05),(-0.72,0,1.02)],0.055,metal("fog")); ball(0.10,metal("honey"),(-0.72,0,1.08)); 
    grid(lambda u,v:(-0.68+1.5*u,-0.16*math.sin(u*5.2)*(0.3+u),0.92-1.0*v-0.10*u*u+0.05*math.sin(u*5)),24,12,plastic("ember",rough=0.42),0.05,sub=1); revolve([(0,-1.12),(0.36,-1.12),(0.40,-1.06),(0.30,-0.98),(0.10,-0.95),(0,-0.95)],satin("graphite"),(-0.72,0,0)); return (4,6,-14)

@obj
def compass():
    cyl(0.92,0.32,metal("honey",rough=0.25),0.10,rot=(90,0,0)); cyl(0.76,0.05,plastic("white",rough=0.5),0.015,(0,-0.155,0),(90,0,0))
    for a in range(0,360,30): t=math.radians(a); slab(rrect(0.04,0.13 if a%90==0 else 0.06,0.02),0.03,satin("ink"),0.008,(0.64*math.sin(t),-0.18,0.64*math.cos(t)),(0,a,0))
    slab(rounded([(-0.13,0),(0.13,0),(0,0.54)],0.02),0.07,gloss("red"),0.03,(0,-0.22,0),(0,38,0)); slab(rounded([(-0.13,0),(0.13,0),(0,-0.54)],0.02),0.07,plastic("steel"),0.03,(0,-0.22,0),(0,38,0)); cyl(0.07,0.12,metal("honey"),0.03,(0,-0.24,0),(90,0,0)); tube([(x,0,z+1.02) for x,z in arc(0,0,0.15,-60,240,24)],0.045,metal("honey")); return (-6,-12,-26)

@obj
def backpack():
    c=cloth("tide",rough=0.7,bump_strength=0.03); d=cloth("#077C83",rough=0.7,bump_strength=0.03)
    puff(smooth([(-0.72,-0.92),(0.72,-0.92),(0.80,-0.2),(0.72,0.56),(0.36,0.94),(-0.36,0.94),(-0.72,0.56),(-0.80,-0.2)],n=8),0.74,c,0.28,cell=0.02); puff(rrect(1.16,0.78,0.22,0,-0.46),0.44,d,0.17,(0,-0.32,0),cell=0.02); tube([(x,-0.545,-0.22) for x in(-0.44,0.44)],0.022,metal("honey")); slab(rrect(0.07,0.17,0.03,0.40,-0.32),0.04,metal("honey"),0.015,(0,-0.565,0))
    tube([(x,-0.05,z+0.90) for x,z in smooth([(-0.20,0),(-0.16,0.20),(0.16,0.20),(0.20,0)],closed=False)],0.055,d); tube([(x,-0.36+0.05*abs(x),0.24+0.10*(1-(x/0.6)**2)) for x in [-0.6+i*0.1 for i in range(13)]],0.02,metal("honey")); slab(rrect(0.38,0.18,0.05,0,0.50),0.04,plastic("ember"),0.015,(0,-0.37,0),(-8,0,0))
    for k in(-1,1): tube([(k*x,y,z) for x,y,z in [(0.42,0.36,0.66),(0.66,0.52,0.30),(0.74,0.50,-0.3),(0.62,0.34,-0.72)]],0.075,d)
    return (0,-8,-30)

@obj
def graduation():
    k=satin("ink",rough=0.6,coat=0.15); slab(rounded(polygon(4,1.24,0),0.05),0.09,k,0.03,(0,0,0.34),(-90,0,0)); revolve([(0,-0.28),(0.60,-0.28),(0.64,-0.24),(0.60,0.28),(0,0.30)],k,angle=40); h=plastic("honey"); cyl(0.08,0.06,h,0.02,(0,0,0.42)); tube(smooth([(0,0,0.42),(0.30,-0.30,0.44),(0.56,-0.62,0.40),(0.62,-0.70,0.12),(0.62,-0.70,-0.12)],closed=False) if False else [(0,0,0.42),(0.2,-0.2,0.43),(0.45,-0.46,0.42),(0.60,-0.62,0.38),(0.64,-0.67,0.25),(0.64,-0.68,-0.10)],0.026,h); revolve([(0,0.04),(0.06,0.03),(0.07,-0.04),(0.11,-0.32),(0,-0.33)],h,(0.64,-0.68,-0.12)); return (16,8,-8)

@obj
def shirt():
    w=cloth("white",rough=0.8,sss=0.1); 
    p=[(-0.34,0.92),(-0.62,0.84),(-1.06,0.44),(-0.80,0.10),(-0.60,0.24),(-0.60,-0.92),(0.60,-0.92),(0.60,0.24),(0.80,0.10),(1.06,0.44),(0.62,0.84),(0.34,0.92)]+arc(0,0.92,0.34,0,-180,14,ry=0.26)[1:-1]
    puff(rounded(p,[0.02,0.1,0.07,0.07,0.04,0.07,0.07,0.04,0.07,0.07,0.1,0.02]+[0]*13,n=4),0.34,w,0.15,cell=0.018); tube([(x,-0.15,z) for x,z in arc(0,0.94,0.37,-6,-174,24,ry=0.30)],0.035,cloth("fog",rough=0.8)); 
    slab([(x*0.17,z*0.17) for x,z in rounded(star(5,1,0.55),0.1)],0.05,plastic("ember"),0.02,(0.28,-0.18,0.34)); return (-14,-14,-22)

@obj
def briefcase():
    l=cloth("leather",rough=0.45,sheen=0.0,coat=0.35,bump="leather",bump_scale=34,bump_strength=0.10); d=cloth("#5C2C14",rough=0.45,sheen=0.0,coat=0.3)
    puff(rrect(1.9,1.26,0.2,0,-0.14),0.62,l,0.10,cell=0.02); slab(rounded([(-0.95,0.50),(0.95,0.50),(0.95,-0.02),(0.0,-0.20),(-0.95,-0.02)],[0.18,0.18,0.08,0.3,0.08]),0.70,d,0.05); h=metal("honey")
    slab(rrect(0.26,0.30,0.05,0,-0.20),0.05,h,0.02,(0,-0.36,0)); cyl(0.035,0.03,satin("ink"),0.005,(0,-0.39,-0.21),(90,0,0)); tube([(x,0,z+0.50) for x,z in smooth([(-0.38,0),(-0.36,0.20),(-0.22,0.31),(0.22,0.31),(0.36,0.20),(0.38,0)],closed=False)],0.07,d)
    for x in(-0.38,0.38): cyl(0.10,0.10,h,0.03,(x,0,0.52))
    return (6,-4,-30)

@obj
def tag():
    r=plastic("red",rough=0.36); slab([rounded([(-0.62,-1.0),(0.62,-1.0),(0.62,0.42),(0.26,0.86),(-0.26,0.86),(-0.62,0.42)],[0.16,0.16,0.12,0.12,0.12,0.12])],0.16,r,0.05); tube([(x,-0.07,z+0.52) for x,z in arc(0,0,0.13,0,350,30)],0.045,metal("honey"),closed=True); cyl(0.11,0.05,satin("ink"),0.005,(0,-0.07,0.52),(90,0,0))
    tube([tuple(p) for p in smooth3([(0,-0.12,0.52),(0.02,-0.20,0.80),(0.16,-0.08,1.12),(0.40,0.02,1.22),(0.46,0.10,0.98),(0.24,0.14,0.80),(0.02,0.12,0.56)])],0.032,cloth("cream")); tube([(-0.22,-0.09,-0.62),(0.22,-0.09,-0.02)],0.045,plastic("white")); ball(0.10,plastic("white"),(-0.20,-0.08,-0.10),(1,0.5,1)); ball(0.10,plastic("white"),(0.20,-0.08,-0.54),(1,0.5,1)); return (-10,32,-24)

@obj
def lock():
    tube([(x,0,z+0.24) for x,z in [(-0.46,-0.3)]+arc(0,0.28,0.46,180,0,30)+[(0.46,-0.3)]],0.115,metal("fog",rough=0.22)); puff(rrect(1.54,1.24,0.30,0,-0.42),0.62,plastic("iris",rough=0.32),0.14,cell=0.02); cyl(0.16,0.05,satin("#2A1470"),0.01,(0,-0.31,-0.32),(90,0,0)); slab(rounded([(-0.06,0),(0.06,0),(0.10,-0.36),(-0.10,-0.36)],0.03),0.05,satin("#2A1470"),0.01,(0,-0.31,-0.34)); return (-2,-8,-28)

@obj
def newspaper():
    p=paper("paper",rough=0.85); slab(rrect(1.62,1.92,0.05),0.10,p,0.03,(0.10,0.13,-0.04)); slab(rrect(1.62,1.92,0.05),0.12,p,0.04); tube([(-0.80,0.06,-0.93),(-0.80,0.06,0.93)],0.115,p); k=satin("graphite",rough=0.8,coat=0); g=satin("steel",rough=0.8,coat=0); y=-0.065
    slab(rrect(1.30,0.22,0.02,0.02,0.70),0.02,k,0.004,(0,y,0)); slab(rrect(0.62,0.58,0.03,-0.32,0.20),0.02,satin("sky",rough=0.7,coat=0),0.004,(0,y,0)); ball(0.12,satin("honey",rough=0.7),(-0.20,y,0.32),(1,0.15,1))
    for i in range(6): slab(rrect(0.54,0.05,0.02,0.40,0.46-i*0.11),0.02,g,0.004,(0,y,0))
    for i in range(6):
        for x in(-0.32,0.40): slab(rrect(0.60 if x<0 else 0.54,0.05,0.02,x,-0.24-i*0.11),0.02,g,0.004,(0,y,0))
    return (-30,-20,-24)

@obj
def open_book():
    c=plastic("sky",rough=0.42); p=paper("cream",rough=0.75)
    def page(s,dy=0,lift=1): 
        f=lambda u,v:(s*(0.02+1.02*u),-(0.16*math.sin(min(1,u*1.25)*math.pi)*lift+0.05*lift*(1-u))-dy,0.78-1.56*v); return grid(f,18,2,p,0.03,sub=1)
    for s in(-1,1):
        for i in range(4): page(s,i*0.03-0.02,0.55+i*0.15)
        slab(rrect(1.12,1.72,0.07,s*0.56,0),0.06,c,0.025,(0,0.10,0),(0,0,s*-3))
        for r in range(6):
            n0, n1 = 0.20, (0.88 if r != 5 else 0.55); us = [n0 + (n1 - n0) * k / 14 for k in range(15)]
            if s < 0: us = [1.08 - u for u in us]
            tube([(s*(0.02+1.02*u), -(0.16*math.sin(min(1,u*1.25)*math.pi)*1.0+0.05*(1-u))-0.07-0.022, 0.50-r*0.18) for u in us], 0.022, satin("steel",rough=0.8,coat=0))
    slab([(-0.05,0.35),(0.05,0.35),(0.05,-0.28),(0,-0.20),(-0.05,-0.28)],0.02,satin("red"),0.006,(0.0,-0.02,-0.86)); return (-44,-14,-10)

@obj
def mic():
    ball(0.42,mat("steel",rough=0.35,metal=0.5,bump="leather",bump_scale=16,bump_strength=0.5),(0,0,0.68)); cyl(0.42,0.12,metal("honey"),0.04,(0,0,0.42)); revolve([(0,0.38),(0.34,0.38),(0.36,0.32),(0.20,-0.96),(0.17,-1.02),(0,-1.02)],satin("ink",rough=0.42,coat=0.4),angle=50); slab(rrect(0.11,0.24,0.05),0.05,plastic("ember",emit=0.3),0.02,(0,-0.315,0.08),(-7,0,0)); return (-6,34,0)

@obj
def plug():
    w=plastic("white",rough=0.35); box(0.92,0.62,0.72,w,0.16,(0,0,-0.04)); cyl(0.20,0.34,plastic("fog"),0.06,(0,0,-0.52)); tube([(x,0,z) for x,z in smooth([(0,-0.60),(0.02,-0.92),(0.30,-1.08),(0.62,-0.94),(0.72,-0.60)],closed=False)],0.075,plastic("ink",rough=0.45))
    for x in(-0.22,0.22): slab(rrect(0.10,0.52,0.03,x,0.52),0.20,metal("honey"),0.03)
    slab(rounded([(0.05,0.20),(-0.15,-0.05),(-0.02,-0.05),(-0.06,-0.24),(0.15,0.03),(0.02,0.03),(0.10,0.20)],0.012),0.04,plastic("leaf"),0.012,(0,-0.325,-0.03)); return (6,-26,-26)

@obj
def pill():
    p=lambda s:[(0,s*1.0)]+[(0.42*math.cos(math.radians(a)),s*(0.58+0.42*math.sin(math.radians(a)))) for a in range(80,-1,-10)]+[(0.42,0.0),(0,0)]
    revolve(p(1),gloss("ember",rough=0.2),angle=60); revolve(p(-1),gloss("white",rough=0.2),angle=60); return (0,42,0)

@obj
def apple():
    pr=smooth([(0.0,0.52),(0.14,0.60),(0.40,0.70),(0.70,0.56),(0.80,0.20),(0.72,-0.28),(0.46,-0.68),(0.20,-0.76),(0.0,-0.68)],closed=False,n=7); revolve([(max(0,a),b) for a,b in pr],gloss("red",rough=0.24),angle=180); tube([(0,0,0.50),(0.03,0,0.74),(0.10,0,0.94)],0.045,cloth("leather")); 
    grid(lambda u,v:(0.10+0.62*v,-0.04*math.sin(v*3)+0.05*(u-0.5)**2,0.78+0.30*v-0.18*v*v+(u-0.5)*0.42*math.sin(math.pi*min(1,v*0.95+0.05))),8,12,plastic("leaf",rough=0.4),0.035); return (4,-10,0)

@obj
def orb():
    ball(0.92,mat("#15161C",rough=0.10,coat=1,color2="ember",axis="Z",lo=0.15,hi=-0.95,emit=0.22)); return (0,0,0)

@obj
def die():
    puff(rrect(1.4,1.4,0.34),1.4,plastic("white",rough=0.3),0.26,cell=0.03); r=gloss("ink"); d=0.70
    for x,z in((-0.34,-0.34),(0.34,0.34),(0,0),(-0.34,0.34),(0.34,-0.34)): ball(0.125,r,(x,-d,z),(1,0.35,1))
    for y,z in((-0.32,0.32),(0,0),(0.32,-0.32)): ball(0.125,r,(d,y,z),(0.35,1,1))
    ball(0.19,gloss("red"),(0,0,d),(1,1,0.3)); return (14,8,-34)

@obj
def pillow():
    f=[]; w=cloth("white",rough=0.85,sss=0.15); puff(smooth([(-1.05,0.70),(0,0.60),(1.05,0.70),(0.94,0),(1.05,-0.70),(0,-0.60),(-1.05,-0.70),(-0.94,0)],n=8),0.66,w,0.33,cell=0.02,soft=2.5); b=cloth("iris",rough=0.8); puff(smooth([(-0.80,0.52),(0,0.46),(0.80,0.52),(0.72,0),(0.80,-0.52),(0,-0.46),(-0.80,-0.52),(-0.72,0)],n=8),0.50,b,0.25,(0.06,-0.40,-0.10),cell=0.02,soft=2.5); return (-26,-10,-26)
