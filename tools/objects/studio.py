"""The studio: one camera, one light rig, one palette, shared by every object.

Units: each object is built around the origin, roughly within -1..1.
Axes:  X right, Z up, the front of an object faces -Y.
"""
import bpy, math, random
from mathutils import Vector, Matrix, Euler

TAU = math.tau
THREADS = max(1, (__import__("os").cpu_count() or 4) - 1)
VIEW = "Khronos PBR Neutral"
PALETTE = dict(
    paper="#F3ECDF", white="#F4F5F8", fog="#C9CDD6", ink="#17181D", graphite="#33353F", steel="#9AA0AC",
    ember="#FF5208", honey="#FFB414", rose="#FF2F63", red="#EA2B26", leaf="#12A84A", lime="#8FD014", tide="#0A9FA6",
    sky="#1F74F5", azure="#46B4FF", iris="#6E3FF5", brass="#F0AE35", leather="#7C3F20", wood="#C07F3F", cream="#FFE3B8",
    pink="#FF7FAE", navy="#1B3FA8", clay="#D9622F",
)

def srgb(h):
    h = PALETTE.get(h, h).lstrip("#")
    c = [int(h[i:i+2], 16) / 255 for i in (0, 2, 4)]
    return tuple(x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c)

# ---------------------------------------------------------------- materials
def mat(color="white", rough=0.38, coat=0.25, metal=0.0, sss=0.0, sheen=0.0, bump=None, bump_scale=60, bump_strength=0.06,
        emit=0.0, trans=0.0, ior=1.45, color2=None, stops=None, axis="Z", lo=-1.0, hi=1.0, coat_rough=0.12):
    m = bpy.data.materials.new("m"); nt = m.node_tree if m.node_tree else None
    if nt is None: m.use_nodes = True; nt = m.node_tree
    b = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED")
    s = b.inputs
    s["Base Color"].default_value = (*srgb(color), 1)
    s["Roughness"].default_value = rough; s["Metallic"].default_value = metal
    s["Coat Weight"].default_value = coat; s["Coat Roughness"].default_value = coat_rough
    s["IOR"].default_value = ior; s["Transmission Weight"].default_value = trans
    if sss: s["Subsurface Weight"].default_value = sss; s["Subsurface Radius"].default_value = (0.22, 0.12, 0.07); s["Subsurface Scale"].default_value = 0.35
    if sheen: s["Sheen Weight"].default_value = sheen; s["Sheen Roughness"].default_value = 0.4
    if emit: s["Emission Color"].default_value = (*srgb(color), 1); s["Emission Strength"].default_value = emit
    if color2 or stops:                                   # gradient along a local axis
        tc = nt.nodes.new("ShaderNodeTexCoord"); sep = nt.nodes.new("ShaderNodeSeparateXYZ")
        mr = nt.nodes.new("ShaderNodeMapRange"); mr.inputs["From Min"].default_value = lo; mr.inputs["From Max"].default_value = hi
        cr = nt.nodes.new("ShaderNodeValToRGB"); cr.color_ramp.interpolation = "EASE"
        st = stops or [(0, color), (1, color2)]
        cr.color_ramp.elements[0].position = st[0][0]; cr.color_ramp.elements[0].color = (*srgb(st[0][1]), 1)
        cr.color_ramp.elements[1].position = st[-1][0]; cr.color_ramp.elements[1].color = (*srgb(st[-1][1]), 1)
        for p, c in st[1:-1]:
            e = cr.color_ramp.elements.new(p); e.color = (*srgb(c), 1)
        nt.links.new(tc.outputs["Object"], sep.inputs[0]); nt.links.new(sep.outputs[axis], mr.inputs["Value"])
        nt.links.new(mr.outputs[0], cr.inputs[0]); nt.links.new(cr.outputs[0], s["Base Color"])
        if emit: nt.links.new(cr.outputs[0], s["Emission Color"])
    if bump:
        tc = nt.nodes.new("ShaderNodeTexCoord")
        if bump == "weave":
            t = nt.nodes.new("ShaderNodeTexWave"); t.inputs["Scale"].default_value = bump_scale; t.inputs["Distortion"].default_value = 1.5
        elif bump == "lines":
            t = nt.nodes.new("ShaderNodeTexWave"); t.bands_direction = "Z"; t.inputs["Scale"].default_value = bump_scale
        elif bump == "leather":
            t = nt.nodes.new("ShaderNodeTexVoronoi"); t.inputs["Scale"].default_value = bump_scale
        else:
            t = nt.nodes.new("ShaderNodeTexNoise"); t.inputs["Scale"].default_value = bump_scale; t.inputs["Detail"].default_value = 4
        bp = nt.nodes.new("ShaderNodeBump"); bp.inputs["Strength"].default_value = bump_strength; bp.inputs["Distance"].default_value = 0.05
        nt.links.new(tc.outputs["Object"], t.inputs["Vector"]); nt.links.new(t.outputs[0], bp.inputs["Height"]); nt.links.new(bp.outputs[0], s["Normal"])
    return m

def plastic(c, **k): return mat(c, **{**dict(rough=0.34, coat=0.35, sss=0.06), **k})
def satin(c, **k):   return mat(c, **{**dict(rough=0.5, coat=0.12), **k})
def paper(c="paper", **k): return mat(c, **{**dict(rough=0.78, coat=0.0, sss=0.08), **k})
def cloth(c, **k):   return mat(c, **{**dict(rough=0.85, coat=0.0, sheen=0.35, bump="noise", bump_scale=90, bump_strength=0.05), **k})
def metal(c="brass", **k): return mat(c, **{**dict(rough=0.34, metal=0.38, coat=0.6, coat_rough=0.2), **k})
def gloss(c, **k):   return mat(c, **{**dict(rough=0.16, coat=0.8, sss=0.05), **k})
def glass(c="white", **k): return mat(c, **{**dict(rough=0.05, coat=0.5, trans=0.92, ior=1.3), **k})

# ---------------------------------------------------------------- 2D paths
def arc(cx, cy, r, a0, a1, n=24, ry=None):
    ry = r if ry is None else ry
    return [(cx + r * math.cos(math.radians(a0 + (a1 - a0) * i / n)), cy + ry * math.sin(math.radians(a0 + (a1 - a0) * i / n))) for i in range(n + 1)]
def circle(cx=0, cy=0, r=1, n=64, ry=None): return arc(cx, cy, r, 0, 360 - 360 / n, n - 1, ry)
def rrect(w, h, r, cx=0, cy=0, n=10, e=2.7):
    """Rounded rectangle with the system's own corner (superellipse, exponent 2.7)."""
    r = min(r, w / 2, h / 2); out = []
    for sx, sy, a in ((1, 1, 0), (-1, 1, 90), (-1, -1, 180), (1, -1, 270)):
        for i in range(n + 1):
            t = math.radians(a + 90 * i / n); c, s = math.cos(t), math.sin(t)
            x = math.copysign(abs(c) ** (2 / e), c) * r; y = math.copysign(abs(s) ** (2 / e), s) * r
            out.append((cx + sx * (w / 2 - r) + x, cy + sy * (h / 2 - r) + y))
    return out
def polygon(n, r, rot=90, cx=0, cy=0): return [(cx + r * math.cos(math.radians(rot + 360 * i / n)), cy + r * math.sin(math.radians(rot + 360 * i / n))) for i in range(n)]
def star(n=5, r=1, ri=0.5, rot=90, cx=0, cy=0):
    return [(cx + (r if i % 2 == 0 else ri) * math.cos(math.radians(rot + 180 * i / n)), cy + (r if i % 2 == 0 else ri) * math.sin(math.radians(rot + 180 * i / n))) for i in range(2 * n)]
def rounded(pts, r, n=8):
    """Round every corner of a polygon by radius r (number, or one per corner)."""
    out = []; m = len(pts)
    for i, p in enumerate(pts):
        rr = r[i] if isinstance(r, (list, tuple)) else r
        a, b, c = Vector(pts[i - 1]), Vector(p), Vector(pts[(i + 1) % m])
        u, v = (a - b), (c - b); lu, lv = u.length, v.length
        if rr <= 0 or lu < 1e-6 or lv < 1e-6: out.append(tuple(b)); continue
        u, v = u / lu, v / lv; ang = math.acos(max(-1, min(1, u.dot(v))))
        if abs(ang - math.pi) < 1e-3: out.append(tuple(b)); continue
        d = min(rr / math.tan(ang / 2), lu * 0.49, lv * 0.49); p0, p1 = b + u * d, b + v * d
        for k in range(n + 1):
            t = k / n; q = p0 * (1 - t) ** 2 + b * 2 * t * (1 - t) + p1 * t * t; out.append(tuple(q))
    return out
def smooth(pts, closed=True, n=8):
    """Catmull-Rom through the points."""
    out = []; m = len(pts); P = [Vector(p) for p in pts]
    rng = range(m) if closed else range(m - 1)
    for i in rng:
        p0 = P[(i - 1) % m] if closed or i > 0 else P[0]; p1 = P[i]; p2 = P[(i + 1) % m]; p3 = P[(i + 2) % m] if closed or i + 2 < m else P[-1]
        for k in range(n):
            t = k / n
            out.append(tuple(0.5 * ((2 * p1) + (p2 - p0) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (3 * p1 - p0 - 3 * p2 + p3) * t ** 3)))
    if not closed: out.append(tuple(P[-1]))
    return out

# ---------------------------------------------------------------- solids
_made = []
def _reg(o, m, loc=(0, 0, 0), rot=(0, 0, 0), scale=(1, 1, 1)):
    o.location = loc; o.rotation_euler = Euler([math.radians(a) for a in rot]); o.scale = scale if not isinstance(scale, (int, float)) else (scale,) * 3
    if o.name not in bpy.context.scene.collection.objects: bpy.context.scene.collection.objects.link(o)
    if m: o.data.materials.clear(); o.data.materials.append(m)
    _made.append(o); return o

def slab(paths, depth, m, bevel=0.03, loc=(0, 0, 0), rot=(0, 0, 0), scale=(1, 1, 1), face="front", res=5):
    """Extrude one outline (or outline + holes) with soft edges. Drawn in X/Z, thickness along Y."""
    if isinstance(paths[0][0], (int, float)): paths = [paths]
    cu = bpy.data.curves.new("slab", "CURVE"); cu.dimensions = "2D"; cu.fill_mode = "BOTH"
    bevel = min(bevel, depth / 2 * 0.98)
    cu.extrude = max(depth / 2 - bevel, 0); cu.bevel_depth = bevel; cu.bevel_resolution = res; cu.offset = -bevel
    for p in paths:
        sp = cu.splines.new("POLY"); sp.points.add(len(p) - 1); sp.use_cyclic_u = True; sp.use_smooth = True
        for i, q in enumerate(p): sp.points[i].co = (q[0], q[1], 0, 1)
    o = bpy.data.objects.new("slab", cu); _reg(o, m)
    # convert to mesh so shading and modifiers behave
    dg = bpy.context.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(o.evaluated_get(dg))
    bpy.data.objects.remove(o); _made.pop()
    o = bpy.data.objects.new("slab", me)
    if face == "front": me.transform(Matrix.Rotation(math.radians(90), 4, "X"))
    shade(o, 40); return _reg(o, m, loc, rot, scale)

def puff(paths, depth, m, bevel=0.2, loc=(0, 0, 0), rot=(0, 0, 0), scale=(1, 1, 1), cell=0.016, soft=1.2):
    """Extrude any outline, however spiky, into a soft inflated solid. Slower than slab, never cracks."""
    import numpy as np
    from scipy import ndimage as ni
    from skimage import measure, draw
    if isinstance(paths[0][0], (int, float)): paths = [paths]
    P = [np.array(p, float) for p in paths]; lo = P[0].min(0) - 0.12; hi = P[0].max(0) + 0.12; ss = 3; c = cell / ss
    n = np.ceil((hi - lo) / c).astype(int); mask = np.zeros((n[0], n[1]), bool)
    for p in P: mask ^= draw.polygon2mask(mask.shape, (p - lo) / c)
    d = (ni.distance_transform_edt(~mask) - ni.distance_transform_edt(mask)) * c
    d = ni.gaussian_filter(d, soft * ss)[ss // 2::ss, ss // 2::ss]
    h = depth / 2; r = min(bevel, h * 0.999); ys = np.arange(-h - 3 * cell, h + 3 * cell, cell)
    a = np.maximum(d[:, None, :] + r, 0) if False else (d + r)[:, None, :]; b = (np.abs(ys) - (h - r))[None, :, None]
    f = np.sqrt(np.maximum(a, 0) ** 2 + np.maximum(b, 0) ** 2) + np.minimum(np.maximum(a, b), 0) - r
    v, t, nrm, _ = measure.marching_cubes(f, 0.0, spacing=(cell,) * 3); v += np.array([lo[0] + cell / 2, ys[0], lo[1] + cell / 2])
    me = bpy.data.meshes.new("puff"); me.from_pydata(v.tolist(), [], t[:, ::-1].tolist()); me.update(); o = bpy.data.objects.new("puff", me); shade(o, 180)
    sm = o.modifiers.new("s", "SMOOTH"); sm.iterations = 4; sm.factor = 0.5
    return _reg(o, m, loc, rot, scale)

def shade(o, angle=35):
    me = o.data
    for p in me.polygons: p.use_smooth = True
    try: me.set_sharp_from_angle(angle=math.radians(angle))
    except Exception: pass

def _mesh(verts, faces, m, loc, rot, scale, angle=40, sub=0):
    me = bpy.data.meshes.new("mesh"); me.from_pydata(verts, [], faces); me.validate(); me.update()
    o = bpy.data.objects.new("mesh", me); shade(o, angle)
    if sub: md = o.modifiers.new("s", "SUBSURF"); md.levels = md.render_levels = sub
    return _reg(o, m, loc, rot, scale)

def revolve(profile, m, loc=(0, 0, 0), rot=(0, 0, 0), scale=(1, 1, 1), n=72, angle=50, arc_deg=360):
    """Lathe a list of (radius, height) around Z."""
    verts, faces = [], []; full = arc_deg >= 360; steps = n if full else n + 1
    for i in range(steps):
        a = math.radians(arc_deg) * i / n
        for r, z in profile: verts.append((r * math.cos(a), r * math.sin(a), z))
    k = len(profile)
    for i in range(n):
        j = (i + 1) % steps
        for q in range(k - 1): faces.append((i * k + q, j * k + q, j * k + q + 1, i * k + q + 1))
    import bmesh
    o = _mesh(verts, faces, m, loc, rot, scale, angle)
    bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(o.data); bm.free(); shade(o, angle)
    return o

def ball(r, m, loc=(0, 0, 0), scale=(1, 1, 1), rot=(0, 0, 0)):
    import bmesh
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=64, v_segments=40, radius=r); me = bpy.data.meshes.new("ball"); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new("ball", me); shade(o, 180); return _reg(o, m, loc, rot, scale)

def cyl(r, h, m, bevel=0.04, loc=(0, 0, 0), rot=(0, 0, 0), r2=None, scale=(1, 1, 1), n=72):
    """Cylinder or cone along Z with soft rims."""
    r2 = r if r2 is None else r2; b = min(bevel, h / 2, max(r, r2)); p = [(0, -h / 2)]
    p += [(r - b + b * math.sin(math.radians(a)), -h / 2 + b - b * math.cos(math.radians(a))) for a in range(0, 91, 15)]
    p += [(max(r2 - b, 0) + min(b, r2) * math.cos(math.radians(a)), h / 2 - b + b * math.sin(math.radians(a))) for a in range(0, 91, 15)]
    p += [(0, h / 2)]
    return revolve(p, m, loc, rot, scale, n=n, angle=60)

def box(w, d, h, m, bevel=0.06, loc=(0, 0, 0), rot=(0, 0, 0), seg=5):
    import bmesh
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bmesh.ops.scale(bm, vec=(w, d, h), verts=bm.verts)
    bmesh.ops.bevel(bm, geom=bm.edges[:], offset=bevel, segments=seg, profile=0.6, affect="EDGES"); me = bpy.data.meshes.new("box"); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new("box", me); shade(o, 40); return _reg(o, m, loc, rot)

def tube(pts, r, m, closed=False, loc=(0, 0, 0), rot=(0, 0, 0), caps=True, radii=None, flat=None, scale=(1, 1, 1)):
    """A round wire through 3D points. `flat` squashes the section for ribbons."""
    cu = bpy.data.curves.new("tube", "CURVE"); cu.dimensions = "3D"; cu.bevel_depth = r; cu.bevel_resolution = 8; cu.use_fill_caps = True
    if flat:
        prof = bpy.data.curves.new("prof", "CURVE"); prof.dimensions = "2D"; sp = prof.splines.new("POLY"); q = rrect(flat[0], flat[1], min(flat) / 2 * 0.95, n=4); sp.points.add(len(q) - 1); sp.use_cyclic_u = True
        for i, c in enumerate(q): sp.points[i].co = (c[0], c[1], 0, 1)
        po = bpy.data.objects.new("prof", prof); bpy.context.scene.collection.objects.link(po); po.hide_render = True; cu.bevel_mode = "OBJECT"; cu.bevel_object = po
    sp = cu.splines.new("POLY"); sp.points.add(len(pts) - 1); sp.use_cyclic_u = closed; sp.use_smooth = True
    for i, p in enumerate(pts):
        sp.points[i].co = (*p, 1)
        if radii: sp.points[i].radius = radii[i]
    o = bpy.data.objects.new("tube", cu); _reg(o, m, loc, rot, scale)
    if caps and not closed and not flat:
        for i in (0, -1):
            c = ball(r * (radii[i] if radii else 1), m, pts[i]); c.parent = o
    return o

def blob(balls, m, voxel=0.035, smooth_it=14, loc=(0, 0, 0), rot=(0, 0, 0), scale=(1, 1, 1), flat_bottom=None):
    """Fuse spheres (x, y, z, r) into one soft body."""
    import bmesh
    bm = bmesh.new()
    for x, y, z, r in balls:
        bmesh.ops.create_icosphere(bm, subdivisions=4, radius=r, matrix=Matrix.Translation((x, y, z)))
    if flat_bottom is not None:
        for v in bm.verts:
            if v.co.z < flat_bottom: v.co.z = flat_bottom
    me = bpy.data.meshes.new("blob"); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new("blob", me)
    r = o.modifiers.new("r", "REMESH"); r.mode = "VOXEL"; r.voxel_size = voxel; r.use_smooth_shade = True
    s = o.modifiers.new("s", "SMOOTH"); s.iterations = smooth_it; s.factor = 0.5
    u = o.modifiers.new("u", "SUBSURF"); u.levels = u.render_levels = 1
    return _reg(o, m, loc, rot, scale)

def grid(fn, nu, nv, m, thick=0.03, loc=(0, 0, 0), rot=(0, 0, 0), sub=1, scale=(1, 1, 1), bevel=False):
    """A sheet from fn(u, v) -> (x, y, z), u and v in 0..1, given thickness."""
    verts = [fn(i / nu, j / nv) for j in range(nv + 1) for i in range(nu + 1)]
    faces = [(j * (nu + 1) + i, j * (nu + 1) + i + 1, (j + 1) * (nu + 1) + i + 1, (j + 1) * (nu + 1) + i) for j in range(nv) for i in range(nu)]
    o = _mesh(verts, faces, m, loc, rot, scale, 60)
    if thick: md = o.modifiers.new("t", "SOLIDIFY"); md.thickness = thick; md.offset = 0
    if sub: s = o.modifiers.new("s", "SUBSURF"); s.levels = s.render_levels = sub
    return o

def group(objs, loc=(0, 0, 0), rot=(0, 0, 0), scale=1):
    e = bpy.data.objects.new("group", None); bpy.context.scene.collection.objects.link(e)
    for o in objs:
        if o.parent is None: o.parent = e
    e.location = loc; e.rotation_euler = Euler([math.radians(a) for a in rot]); e.scale = (scale,) * 3; _made.append(e); return e

def drain():
    out = list(_made); _made.clear(); return out

# ---------------------------------------------------------------- stage
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True); _made.clear()

def area(name, loc, size, power, color=(1, 1, 1), target=(0, 0, 0), size_y=None):
    l = bpy.data.lights.new(name, "AREA"); l.shape = "RECTANGLE" if size_y else "DISK"; l.size = size
    if size_y: l.size_y = size_y
    l.energy = power; l.color = color; o = bpy.data.objects.new(name, l); bpy.context.scene.collection.objects.link(o)
    o.location = loc; o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler(); return o

def stage(px=512, samples=72):
    sc = bpy.context.scene; sc.render.engine = "CYCLES"; cy = sc.cycles
    cy.device = "CPU"; cy.samples = samples; cy.use_adaptive_sampling = True; cy.adaptive_threshold = 0.03
    cy.use_denoising = True; cy.denoiser = "OPENIMAGEDENOISE"; cy.max_bounces = 6; cy.transparent_max_bounces = 6
    cy.caustics_reflective = cy.caustics_refractive = False
    sc.render.resolution_x = sc.render.resolution_y = px; sc.render.film_transparent = True; sc.render.image_settings.file_format = "PNG"; sc.render.image_settings.color_mode = "RGBA"; sc.render.image_settings.color_depth = "8"
    sc.render.use_persistent_data = True; sc.render.threads_mode = "FIXED"; sc.render.threads = THREADS
    vs = sc.view_settings; vs.view_transform = VIEW; vs.look = "None"; vs.exposure = 0.28
    cam = bpy.data.cameras.new("cam"); cam.lens = 120; cam.sensor_width = 36; co = bpy.data.objects.new("cam", cam); sc.collection.objects.link(co); sc.camera = co
    el = math.radians(20); dist = 11; co.location = (0, -dist * math.cos(el), dist * math.sin(el)); co.rotation_euler = (Vector((0, 0, 0)) - co.location).to_track_quat("-Z", "Y").to_euler()
    w = bpy.data.worlds.new("w"); sc.world = w
    if not w.node_tree: w.use_nodes = True
    nt = w.node_tree; bg = next(n for n in nt.nodes if n.type == "BACKGROUND")
    tc = nt.nodes.new("ShaderNodeTexCoord"); sep = nt.nodes.new("ShaderNodeSeparateXYZ"); cr = nt.nodes.new("ShaderNodeValToRGB")
    cr.color_ramp.elements[0].position = 0.25; cr.color_ramp.elements[0].color = (0.055, 0.055, 0.07, 1); cr.color_ramp.elements[1].position = 0.85; cr.color_ramp.elements[1].color = (0.80, 0.86, 1.0, 1)
    mr = nt.nodes.new("ShaderNodeMapRange"); mr.inputs["From Min"].default_value = -1; mr.inputs["From Max"].default_value = 1
    nt.links.new(tc.outputs["Generated"], sep.inputs[0]); nt.links.new(sep.outputs["Z"], mr.inputs[0]); nt.links.new(mr.outputs[0], cr.inputs[0]); nt.links.new(cr.outputs[0], bg.inputs[0]); bg.inputs[1].default_value = 0.8
    studio = [area("key", (-4.4, -4.2, 6.4), 4.8, 560, (1, 0.98, 0.95)), area("fill", (6.0, -3.0, 0.6), 5.0, 70, (0.88, 0.93, 1)),
              area("rim", (3.4, 4.6, 5.0), 3.2, 420, (1, 1, 1)), area("front", (-1.0, -8, 1.4), 7.0, 55)]
    sill = [area("sill", (0.0, -1.6, -3.6), 4.6, 420, (1, 1, 1), size_y=2.2), area("sillback", (0.0, 2.6, -3.0), 4.0, 160, (1, 1, 1), size_y=2.0)]
    return co, studio, sill, bg

def frame(objs, pose=(0, 0, 0), fill=0.92, nudge=(0, 0)):
    """Pose the object, then size it so every icon in the set carries the same optical weight."""
    from bpy_extras.object_utils import world_to_camera_view
    sc = bpy.context.scene; root = bpy.data.objects.new("root", None); sc.collection.objects.link(root)
    for o in objs:
        if o.parent is None: o.parent = root
    root.rotation_euler = Euler([math.radians(a) for a in pose], "XYZ")
    def bounds():
        bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); xs, ys = [], []
        for o in objs:
            if o.type not in ("MESH", "CURVE", "FONT") or o.hide_render: continue
            e = o.evaluated_get(dg); me = e.to_mesh(); mw = e.matrix_world; step = max(1, len(me.vertices) // 4000)
            for k in range(0, len(me.vertices), step):
                c = world_to_camera_view(sc, sc.camera, mw @ me.vertices[k].co); xs.append(c.x); ys.append(c.y)
            e.to_mesh_clear()
        return min(xs), max(xs), min(ys), max(ys)
    cam = sc.camera; right = cam.matrix_world.to_quaternion() @ Vector((1, 0, 0)); up = cam.matrix_world.to_quaternion() @ Vector((0, 1, 0))
    for _ in range(4):
        x0, x1, y0, y1 = bounds(); w, h = x1 - x0, y1 - y0
        # square things look bigger than long things, so weigh the longest side against the area
        optical = max(max(w, h), 1.11 * math.sqrt(w * h))
        s = fill / optical; root.scale = root.scale * s
        bpy.context.view_layer.update(); x0, x1, y0, y1 = bounds()
        d = (cam.location - root.location).length; span = 36 / cam.data.lens * d
        root.location += right * ((0.5 + nudge[0] - (x0 + x1) / 2) * span) + up * ((0.5 + nudge[1] - (y0 + y1) / 2) * span)
    return root
