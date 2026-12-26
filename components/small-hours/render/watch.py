"""Small Hours: every picture on the site, modelled and lit in Blender's Cycles.
Run: python watch.py <scene> [--w 1760] [--s 64] [--out dir]   (pip install bpy numpy)
One unit is the radius of a watch case, about 20 mm."""
import bpy, bmesh, math, sys, os
import numpy as np
from mathutils import Vector, Matrix, noise

def arg(k, d):
    return type(d)(sys.argv[sys.argv.index(k) + 1]) if k in sys.argv else d
W, S, OUT = arg("--w", 900), arg("--s", 16), arg("--out", "renders")
rnd = np.random.default_rng(4)

def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.engine = "CYCLES"; sc.cycles.samples = S; sc.cycles.use_denoising = True
    sc.cycles.use_adaptive_sampling = True; sc.cycles.adaptive_threshold = .03; sc.cycles.max_bounces = 8
    sc.cycles.sample_clamp_indirect = 4; sc.cycles.caustics_reflective = False
    sc.view_settings.view_transform = "AgX"; sc.view_settings.look = "AgX - Medium High Contrast"
    sc.render.image_settings.file_format = "PNG"; sc.render.image_settings.compression = 15
    sc.render.use_persistent_data = True
    w = bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True
    return sc

def link(o):
    bpy.context.scene.collection.objects.link(o); return o

def mesh(name, v, f, mat=None, smooth=True, parent=None):
    me = bpy.data.meshes.new(name); me.from_pydata([tuple(map(float, p)) for p in v], [], f); me.update()
    if smooth: me.polygons.foreach_set("use_smooth", [True] * len(me.polygons))
    if mat: me.materials.append(mat)
    o = link(bpy.data.objects.new(name, me)); o.parent = parent; return o

def lathe(name, prof, mat, n=256, parent=None, sharp=35):
    """prof: list of (r, z), from the inside top to the outside bottom."""
    v, f = [], []
    a = np.linspace(0, 2 * math.pi, n, endpoint=False)
    for r, z in prof: v += [(r * math.cos(t), r * math.sin(t), z) for t in a]
    for i in range(len(prof) - 1):
        for j in range(n):
            k = (j + 1) % n; f.append((i * n + j, (i + 1) * n + j, (i + 1) * n + k, i * n + k))
    o = mesh(name, v, f, mat, parent=parent); autosharp(o, sharp); return o

def autosharp(o, deg):
    bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    for e in bm.edges: e.smooth = not (len(e.link_faces) == 2 and e.calc_face_angle(0) > math.radians(deg))
    bm.to_mesh(o.data); bm.free()

def bevel(o, w, seg=3):
    m = o.modifiers.new("b", "BEVEL"); m.width = w; m.segments = seg; m.limit_method = "ANGLE"; m.harden_normals = False
    return o

def plate(name, outline, z0, z1, mat, b=.008, parent=None, holes=()):
    """A flat part cut from a 2D outline, with a polished bevel round its edge. Holes are (x, y, r)."""
    cu = bpy.data.curves.new(name, "CURVE"); cu.dimensions = "2D"; cu.fill_mode = "BOTH"
    for pts in [outline] + [[(x + r * math.cos(t), y + r * math.sin(t)) for t in np.linspace(0, 2 * math.pi, 40, endpoint=False)] for x, y, r in holes]:
        s = cu.splines.new("POLY"); s.points.add(len(pts) - 1); s.use_cyclic_u = True
        for p, q in zip(s.points, pts): p.co = (float(q[0]), float(q[1]), 0, 1)
    cu.extrude = (z1 - z0) / 2 - b; cu.bevel_depth = b; cu.bevel_resolution = 2; cu.offset = -b
    cu.materials.append(mat)
    o = link(bpy.data.objects.new(name, cu)); o.location.z = (z0 + z1) / 2; o.parent = parent; return o

# ---------- materials
class M:
    def __init__(s, name):
        s.m = bpy.data.materials.new(name); s.m.use_nodes = True; s.t = s.m.node_tree
        s.b = next(n for n in s.t.nodes if n.type == "BSDF_PRINCIPLED")
    def n(s, kind, **k):
        x = s.t.nodes.new("ShaderNode" + kind)
        for a, b in k.items(): setattr(x, a, b)
        return x
    def l(s, a, b): s.t.links.new(a, b)
    def set(s, **k):
        for a, b in k.items(): s.b.inputs[a.replace("_", " ")].default_value = b
        return s
    def math(s, op, a, b=None):
        x = s.n("Math", operation=op)
        for i, q in enumerate((a, b)):
            if q is None: continue
            if isinstance(q, (int, float)): x.inputs[i].default_value = q
            else: s.l(q, x.inputs[i])
        return x.outputs[0]
    def bump(s, h, dist, strength=1.0, to="Normal"):
        b = s.n("Bump"); b.inputs["Distance"].default_value = dist; b.inputs["Strength"].default_value = strength
        s.l(h, b.inputs["Height"]); s.l(b.outputs[0], s.b.inputs[to]); return b
    def noise(s, scale, detail=3, vec=None, stretch=None):
        x = s.n("TexNoise"); x.inputs["Scale"].default_value = scale; x.inputs["Detail"].default_value = detail
        c = vec or s.n("TexCoord").outputs["Object"]
        if stretch:
            mp = s.n("Mapping"); mp.inputs["Scale"].default_value = stretch; s.l(c, mp.inputs[0]); c = mp.outputs[0]
        s.l(c, x.inputs["Vector"]); return x.outputs[0]
    def ramp(s, f, cols):
        r = s.n("ValToRGB"); e = r.color_ramp.elements
        while len(e) < len(cols): e.new(.5)
        for q, (p, c) in zip(e, cols): q.position = p; q.color = (*c, 1)
        s.l(f, r.inputs[0]); return r.outputs[0]

def steel(name="steel", rough=.13, col=(.80, .79, .77), scratch=.0006):
    m = M(name).set(Metallic=1.0, Roughness=rough, Base_Color=(*col, 1))
    m.bump(m.noise(60, 2), scratch); return m.m

def brushed(name, col, rough=.3, stretch=(2, 220, 2), amt=.004):
    m = M(name).set(Metallic=1.0, Roughness=rough, Base_Color=(*col, 1))
    m.bump(m.noise(1, 4, stretch=stretch), amt); return m.m

ENAMEL = {  # deep colour, bright colour, pattern
    "first": ((.040, .001, .004), (.36, .007, .018), 0),
    "waking": ((.40, .40, .37), (.86, .86, .80), 1),
    "second": ((.001, .014, .016), (.012, .17, .17), 2),
}
def enamel(which):
    """Translucent enamel over an engine-turned silver ground: the pattern lies under a flat glassy coat."""
    deep, bright, pat = ENAMEL[which]; m = M("enamel " + which)
    p = m.n("SeparateXYZ"); m.l(m.n("TexCoord").outputs["Object"], p.inputs[0]); x, y = p.outputs[0], p.outputs[1]
    r = m.math("SQRT", m.math("ADD", m.math("MULTIPLY", x, x), m.math("MULTIPLY", y, y))); a = m.math("ARCTAN2", y, x)
    def sin(v): return m.math("SINE", v)
    def mul(v, k): return m.math("MULTIPLY", v, k)
    if pat == 0:    # rings running outwards, each one pushed into waves
        h = sin(m.math("ADD", mul(r, 235), mul(sin(m.math("ADD", mul(a, 36), mul(r, 7))), 2.0)))
    elif pat == 1:  # rays that swing from side to side
        h = sin(m.math("ADD", mul(a, 132), mul(sin(mul(r, 26)), 2.6)))
    else:           # two spirals crossing
        h = m.math("ADD", sin(m.math("ADD", mul(a, 84), mul(r, 58))), sin(m.math("SUBTRACT", mul(a, 84), mul(r, 58))))
        h = mul(h, .6)
    f = m.math("ADD", mul(h, .5), .5)
    m.l(m.ramp(f, [(0, deep), (1, bright)]), m.b.inputs["Base Color"])
    m.bump(h, .0021 if pat != 1 else .0016)
    m.set(Metallic=.86 if pat != 1 else .45, Roughness=.38, Coat_Weight=1.0, Coat_Roughness=.02, Coat_IOR=1.55); return m.m

def leather(name, col):
    m = M(name).set(Roughness=.5, Specular_IOR_Level=.4)
    v = m.n("TexVoronoi", feature="DISTANCE_TO_EDGE"); v.inputs["Scale"].default_value = 34
    c = m.n("TexCoord").outputs["Object"]
    w = m.n("VectorMath", operation="ADD"); nn = m.n("TexNoise"); nn.inputs["Scale"].default_value = 5; m.l(c, nn.inputs["Vector"])
    m.l(c, w.inputs[0]); m.l(nn.outputs[1], w.inputs[1]); m.l(w.outputs[0], v.inputs["Vector"])
    edge = m.math("MINIMUM", v.outputs[0], .10)
    m.l(m.ramp(m.noise(3, 4), [(.3, tuple(c * .65 for c in col)), (.7, col)]), m.b.inputs["Base Color"])
    m.bump(m.math("ADD", m.math("MULTIPLY", edge, 1.0), m.math("MULTIPLY", m.noise(120, 2), .008)), .03, .55); return m.m

def linen(col=(.70, .69, .69)):
    m = M("linen").set(Roughness=.92, Specular_IOR_Level=.12, Sheen_Weight=.25, Sheen_Roughness=.5)
    uv = m.n("UVMap"); sp = m.n("SeparateXYZ"); m.l(uv.outputs[0], sp.inputs[0])
    def threads(ax, stretch, off):
        slub = m.noise(1, 3, vec=uv.outputs[0], stretch=stretch)
        ph = m.math("ADD", m.math("MULTIPLY", sp.outputs[ax], 265), m.math("MULTIPLY", slub, 2.5))
        return m.math("MULTIPLY", m.math("ABSOLUTE", m.math("SINE", ph)), m.math("ADD", m.math("MULTIPLY", slub, .5), .5)), slub
    a, sa = threads(0, (60, 1.2, 1), 0); b, sb = threads(1, (1.2, 60, 1), 0)
    weave = m.math("MAXIMUM", a, b)
    m.bump(m.math("ADD", weave, m.math("MULTIPLY", m.noise(2.4, 4), 3)), .0075, .7)
    tone = m.math("ADD", m.math("MULTIPLY", m.math("ADD", sa, sb), .35), m.math("MULTIPLY", weave, .3))
    m.l(m.ramp(tone, [(.2, tuple(c * .84 for c in col)), (.8, col)]), m.b.inputs["Base Color"]); return m.m

# ---------- the cloth
def cloth(size=(9, 6), seed=1, flat=((0, 0, 1.15),), strap=None, amp=1.0, res=.022):
    """A sheet that has been slept in: sharp-topped folds that fan out, pressed flat under whatever lies on it."""
    nx, ny = int(size[0] / res), int(size[1] / res)
    X, Y = np.meshgrid(np.linspace(-size[0] / 2, size[0] / 2, nx), np.linspace(-size[1] / 2, size[1] / 2, ny))
    r = np.random.default_rng(seed); Z = np.zeros_like(X)
    def low(k, s):
        q = np.random.default_rng(s); o = np.zeros_like(X)
        for i in range(7):
            t = q.uniform(0, 6.28); f = k * q.uniform(.5, 1.5); o += np.sin((X * math.cos(t) + Y * math.sin(t)) * f + q.uniform(0, 6.28)) / 2.6
        return o
    Z += low(.55, seed + 50) * .10
    for i in range(34):
        cx, cy = r.uniform(-size[0] / 2, size[0] / 2), r.uniform(-size[1] / 2, size[1] / 2)
        th = r.normal(.55, .38) + (.9 if r.random() < .22 else 0); L = r.uniform(.8, 2.8); wd = r.uniform(.07, .24)
        u = (X - cx) * math.cos(th) + (Y - cy) * math.sin(th); v = -(X - cx) * math.sin(th) + (Y - cy) * math.cos(th)
        v = v + .16 * u * u * r.uniform(-1, 1) / L + .12 * low(1.3, seed * 100 + i)
        wid = wd * (1 + .5 * u / L); prof = 1 / np.cosh(np.clip(v / np.maximum(wid, .03), -30, 30)) ** 1.4
        lean = np.where(v > 0, prof ** 1.9, prof)          # steep on one side, long on the other
        Z += r.uniform(.05, .17) * lean * np.exp(-(u / L) ** 4) * amp
    Z += low(5, seed + 9) * .006
    Z *= .9
    mask = np.ones_like(X)
    for fx, fy, fr in flat:
        d = np.hypot(X - fx, Y - fy); t = np.clip((d - fr) / .85, 0, 1); mask *= t * t * (3 - 2 * t)
    if strap:
        for (sx, sy, sw, vertical) in strap:
            d = np.abs(X - sx) if vertical else np.abs(Y - sy); t = np.clip((d - sw) / .7, 0, 1); mask *= .25 + .75 * t * t * (3 - 2 * t)
    Z = (Z - .02) * mask
    v = np.stack([X, Y, Z], -1).reshape(-1, 3); idx = np.arange(nx * ny).reshape(ny, nx)
    f = np.stack([idx[:-1, :-1], idx[:-1, 1:], idx[1:, 1:], idx[1:, :-1]], -1).reshape(-1, 4)
    me = bpy.data.meshes.new("sheet"); me.vertices.add(len(v)); me.vertices.foreach_set("co", v.ravel())
    me.loops.add(f.size); me.loops.foreach_set("vertex_index", f.ravel()); me.polygons.add(len(f))
    me.polygons.foreach_set("loop_start", np.arange(0, f.size, 4)); me.polygons.foreach_set("use_smooth", np.ones(len(f), bool))
    me.update(); uv = me.uv_layers.new(); uv.data.foreach_set("uv", v[f.ravel()][:, :2].ravel())
    me.materials.append(linen()); o = link(bpy.data.objects.new("sheet", me))
    def at(x, y):
        i = np.clip(((x + size[0] / 2) / size[0] * (nx - 1)), 0, nx - 1).astype(int); j = np.clip(((y + size[1] / 2) / size[1] * (ny - 1)), 0, ny - 1).astype(int)
        return Z[j, i]
    return o, at

# ---------- the watch
def watch(which="first", loc=(0, 0), rot=0, pressed=0.0, ground=None, strapcol=(.045, .012, .012), length=2.6, back=False):
    e = link(bpy.data.objects.new("watch", None)); st = steel(); br = brushed("side", (.72, .71, .69), .28, (3, 3, 160), .002)
    lathe("bezel", [(.872, .335), (.885, .352), (.90, .356), (.955, .335), (.985, .30), (.992, .285)], st, parent=e)
    lathe("band", [(.992, .285), (1.0, .272), (1.0, .118), (.99, .105)], br, parent=e)
    lathe("under", [(.99, .105), (.94, .06), (.80, .035), (0.01, .035)], st, parent=e)
    prof = [(r, .335 + .05 * (1 - (r / .872) ** 2)) for r in np.linspace(.002, .872, 60)]
    lathe("face", prof, enamel(which), parent=e)
    # lugs
    for sy in (1, -1):
        for sx in (1, -1):
            pts = []
            for t in np.sin(np.linspace(0, 1, 26) * math.pi / 2):
                y = .74 + t * .47; x = .585 + .02 * math.sin(t * 3.1); z = .215 - .17 * t ** 1.7; e1 = math.sqrt(max(.0004, 1 - t ** 10)); w = .082 * (1 - .45 * t ** 2.2) * e1; h = .075 * (1 - .5 * t ** 2) * e1
                pts.append((x * sx, y * sy, z, w, h))
            v, f = [], []; K = 28
            for x, y, z, w, h in pts:
                for q in np.linspace(0, 2 * math.pi, K, endpoint=False):
                    c, d = math.cos(q), math.sin(q); v.append((x + w * abs(c) ** .55 * np.sign(c), y, z + h * abs(d) ** .75 * np.sign(d)))
            m = len(pts)
            f = [(i * K + k, i * K + (k + 1) % K, (i + 1) * K + (k + 1) % K, (i + 1) * K + k) for i in range(m - 1) for k in range(K)] + [tuple(range(K)), tuple(range((m - 1) * K, m * K))]
            autosharp(mesh("lug", v, f, st, parent=e), 50)
    # crown
    v, f = [], []; n = 120
    for k, (x, r) in enumerate([(1.0, .06), (1.03, .06), (1.035, .104), (1.05, .115), (1.15, .115), (1.17, .10), (1.178, .06), (1.18, .001)]):
        for j in range(n):
            t = j / n * 2 * math.pi; q = r * (1 - (.05 if 2 < k < 5 else 0) * (math.sin(t * 30) > 0)); v.append((x, q * math.cos(t), .195 + q * math.sin(t)))
        if k: f += [((k - 1) * n + j, k * n + j, k * n + (j + 1) % n, (k - 1) * n + (j + 1) % n) for j in range(n)]
    autosharp(mesh("crown", v, f, st, parent=e), 30)
    # the slide, in its rail on the left side. Pressed, it travels up.
    def arcbar(name, a0, a1, r0, r1, z0, z1, mat, teeth=0, b=.01):
        n = 160; v, f = [], []
        for i in range(n + 1):
            t = a0 + (a1 - a0) * i / n; k = r1 - (.016 if teeth and (i * teeth // n) % 2 else 0)
            end = min(1, i / 7, (n - i) / 7) if not teeth else 1; k = r0 + (k - r0) * max(.05, end) ** .5
            c, s = math.cos(t), math.sin(t); v += [(r0 * c, r0 * s, z0), (k * c, k * s, z0), (k * c, k * s, z1), (r0 * c, r0 * s, z1)]
            if i: f += [((i - 1) * 4 + q, i * 4 + q, i * 4 + (q + 1) % 4, (i - 1) * 4 + (q + 1) % 4) for q in range(4)]
        f += [(0, 1, 2, 3), (n * 4 + 3, n * 4 + 2, n * 4 + 1, n * 4)]
        o = mesh(name, v, f, mat, parent=e); autosharp(o, 30); bevel(o, b); return o
    D = math.radians
    arcbar("rail", D(150), D(212), .985, 1.05, .135, .255, br, b=.012)
    sh = -22 * pressed
    arcbar("slide", D(188 + sh), D(207 + sh), 1.04, 1.135, .118, .274, st, teeth=0, b=.014)
    for q in range(9): arcbar("grip", D(190.6 + sh + q * 1.75), D(191.5 + sh + q * 1.75), 1.10, 1.158, .125, .267, st, b=.004)
    # strap
    lm = leather("strap", strapcol); th = M("thread").set(Base_Color=(.52, .47, .43, 1), Roughness=.8).m
    e.rotation_euler.z = rot; e.location = (*loc, 0)
    c, s = math.cos(rot), math.sin(rot)
    for sy in (1, -1):
        N, K = 130, 26; v, f = [], []; cen = []
        for i in range(N):
            t = i / (N - 1); y = .93 + t * length; wx, wy = loc[0] - s * y * sy, loc[1] + c * y * sy
            g = float(np.mean([ground(np.array(wx + c * q), np.array(wy + s * q)) for q in (-.4, -.2, 0, .2, .4)])) if ground else 0
            cen.append((y, g))
        gs = np.array([g for _, g in cen]); k = np.hanning(41); k /= k.sum(); gs = np.convolve(np.pad(gs, 20, "edge"), k, "valid")
        for i in range(N):
            y = cen[i][0]; t = i / (N - 1); drop = max(0, 1 - (y - .98) / .8)
            base = gs[i] + .03 + .10 * drop ** 1.5; hw = .485 - .07 * min(1, t * 1.6)
            thick = .13 - .055 * min(1, t * 2.2)
            for j in range(K):
                q = j / (K - 1) * 2 - 1; pad = (1 - abs(q) ** 5); edge = .035
                v.append((q * hw, y * sy, base + edge + (thick - edge) * pad * (1 - .25 * abs(q))))
            v += [(hw, y * sy, base - .02), (-hw, y * sy, base - .02)]
            if i: a, b0 = (i - 1) * (K + 2), i * (K + 2); f += [(a + j, a + (j + 1) % (K + 2), b0 + (j + 1) % (K + 2), b0 + j) for j in range(K + 2)]
        autosharp(mesh("strap", v, f, lm, parent=e), 50)
        for sx in (1, -1):                       # stitches
            y = 1.32
            while y < .98 + length - .05:
                i = int((y - .98) / length * (N - 1)); t = i / (N - 1); hw = .485 - .07 * min(1, t * 1.6); drop = max(0, 1 - (y - .98) / .8)
                thick = .13 - .055 * min(1, t * 2.2); q = 1 - .062 / hw; zz = gs[i] + .03 + .10 * drop ** 1.5 + .035 + (thick - .035) * (1 - q ** 5) * (1 - .25 * q) + .006
                bpy.ops.mesh.primitive_uv_sphere_add(segments=12, ring_count=8, radius=1); o = bpy.context.object
                o.scale = (.0105, .034, .011); o.location = (sx * q * hw, y * sy, zz); o.rotation_euler.z = .12 * sx * sy; o.data.materials.append(th); o.parent = e; o.visible_shadow = False
                bpy.ops.object.shade_smooth(); y += .092
    return e

# ---------- light and camera
def area(loc, target, size, power, col, sy=None, cam=False):
    l = bpy.data.lights.new("a", "AREA"); l.energy = power; l.color = col; l.size = size
    if sy: l.shape = "RECTANGLE"; l.size_y = sy
    o = link(bpy.data.objects.new("a", l)); o.location = loc; o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler(); o.visible_camera = cam; return o

def world(col, k):
    b = bpy.context.scene.world.node_tree.nodes["Background"]; b.inputs[0].default_value = (*col, 1); b.inputs[1].default_value = k

def camera(loc, target, lens, fstop=0, focus=None):
    c = bpy.data.cameras.new("c"); c.lens = lens; o = link(bpy.data.objects.new("c", c)); o.location = loc
    o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler(); bpy.context.scene.camera = o
    if fstop: c.dof.use_dof = True; c.dof.aperture_fstop = fstop; c.dof.focus_distance = (Vector(focus or target) - Vector(loc)).length
    return o

def shoot(name, w, h, crop=None):
    sc = bpy.context.scene; sc.render.resolution_x = w; sc.render.resolution_y = h; sc.render.use_border = bool(crop); sc.render.use_crop_to_border = bool(crop)
    if crop: sc.render.border_min_x, sc.render.border_min_y, sc.render.border_max_x, sc.render.border_max_y = crop
    sc.render.filepath = f"{OUT}/{name}.png"; bpy.ops.render.render(write_still=True)

LAMP, MOON = (1, .66, .36), (.50, .62, 1)
def bedside(lamp=1.0, moon=1.0):
    """A lamp low on the left, a window behind on the right."""
    world((.42, .50, .75), .10 * moon + .06 * lamp)
    ls = []
    if lamp: ls += [area((-5.2, 3.4, 2.3), (0, 0, 0), .55, 520 * lamp, LAMP), area((-2.6, 3.4, 5.2), (0, 0, .2), 2.2, 70 * lamp, (1, .82, .62), 1.2)]
    if moon: ls += [area((6.5, 2.6, 3.4), (.6, -.2, 0), 1.3, 330 * moon, MOON, 2.4), area((3.0, -3.6, 6.2), (0, 0, .3), 1.4, 95 * moon, (.75, .83, 1), 2.6)]
    return ls

F = {"first": (.045, .012, .012), "waking": (.15, .075, .035), "second": (.012, .02, .024)}
def hero(tall=False, pressed=0.0, which="first", lamp=1.0, moon=1.0):
    sz = (7.0, 10.5) if tall else (10, 6.6); rot = -math.pi / 2 if tall else 0
    sh, at = cloth(sz, seed=3, strap=[(0, 0, .55, not tall)]); watch(which, rot=rot, pressed=pressed, ground=at, length=3.6, strapcol=F[which])
    bedside(lamp, moon)
    if tall: camera((0, -1.4, 11), (0, 0, .15), 76)
    else: camera((0, -1.5, 11), (0, 0, .15), 62)

def trio():
    sh, at = cloth((14, 6.6), seed=8, flat=((-3.3, 0, 1.15), (0, 0, 1.15), (3.3, 0, 1.15)), strap=[(q, 0, .55, True) for q in (-3.3, 0, 3.3)])
    for w, x in zip(F, (-3.3, 0, 3.3)): watch(w, loc=(x, 0), ground=at, length=3.4, strapcol=F[w])
    world((.42, .50, .75), .16)
    area((-8.5, 4.4, 3.4), (-1, 0, 0), .8, 820, LAMP); area((9.5, 3.2, 4.2), (1, 0, 0), 1.6, 760, MOON, 2.4); area((1, -4.5, 8), (0, 0, .3), 5, 210, (.86, .88, 1), 2.0)
    camera((0, -2.2, 16), (0, 0, .1), 50)

def macro(which):
    sh, at = cloth((18, 14), res=.028, amp=1.5, seed=6, strap=[(0, 0, .55, True)]); watch(which, ground=at, length=3.2, strapcol=F[which])
    for l in bedside(1.0, 1.1)[2:]: l.visible_glossy = False
    world((.50, .56, .75), .12)
    area((8.0, 1.6, 11.0), (0, 0, .3), 5, 520, (1, .95, .9), 2.6)   # high enough that the glass does not mirror it, only the silver underneath
    camera((-5.3, -1.55, 2.5), (-.12, -.02, .16), 84, 5.6, (-.9, -.25, .3)).data.shift_y = .10

def back(tall=False):
    """Turned over: a plain steel back with room for one minute."""
    sh, at = cloth((7.0, 10.5) if tall else (10, 6.6), seed=12, strap=[(0, 0, .55, True)])
    e = watch("first", ground=at, length=3.4, strapcol=F["first"])
    for o in list(e.children):
        if o.name.startswith(("face", "bezel")): bpy.data.objects.remove(o)
    sat = brushed("satin back", (.76, .75, .74), .3, (1.2, 150, 1), .0011)
    lathe("rim", [(.86, .372), (.875, .378), (.905, .378), (.955, .345), (.985, .30), (.992, .285)], steel("rim", .1), parent=e)
    lathe("back", [(.001, .366), (.85, .366), (.86, .372)], sat, parent=e)
    bedside(.9, 1.0); area((-.8, 3.2, 10.5), (0, 0, 0), 2.2, 130, (1, .92, .85), 2.2)
    camera((0, -1.5, 11), (0, 0, .15), 88 if tall else 78)

# ---------- inside: how the watch feels the hour
RSTEP = lambda h: .98 - .058 * h
PIV = (-1.55, .62)
def movement(h):
    """Hour snail with twelve steps. A feeler falls on to one of them; as many teeth pass the ruby as there are hours."""
    st = steel("polished", .12, (.80, .80, .80), .00012); pl = M("plate").set(Metallic=1.0, Roughness=.30, Base_Color=(.56, .54, .52, 1))
    p = pl.n("SeparateXYZ"); pl.l(pl.n("TexCoord").outputs["Object"], p.inputs[0])
    d = pl.math("ADD", pl.math("MULTIPLY", p.outputs[0], .8), pl.math("MULTIPLY", p.outputs[1], .6))
    stripe = pl.math("FRACT", pl.math("MULTIPLY", d, 1.9)); pl.l(pl.ramp(stripe, [(0, (.36, .35, .345)), (.92, (.62, .60, .575)), (1, (.36, .35, .345))]), pl.b.inputs["Base Color"]); pl.bump(pl.math("ADD", pl.math("MULTIPLY", stripe, .15), pl.math("MULTIPLY", pl.noise(1, 3, stretch=(160, 160, 160)), .004)), 1.0, .5)
    gold = brushed("gold", (.86, .56, .25), .24, (60, 60, 60), .001); br = brushed("satin", (.74, .74, .74), .2, (2, 90, 2), .0006)
    blue = M("blued").set(Metallic=1.0, Roughness=.16, Base_Color=(.03, .07, .34, 1)).m
    ruby = M("ruby").set(Base_Color=(.75, .01, .05, 1), Roughness=.04, Transmission_Weight=.5, IOR=1.76, Coat_Weight=1).m
    v = [(-9, -9, 0), (9, -9, 0), (9, 9, 0), (-9, 9, 0)]; mesh("plate", v, [(0, 1, 2, 3)], pl.m, False)
    def wheel(x, y, r, n, z, mat, spokes=5, turn=0):
        out = []
        for i in range(n):
            for q, k in ((0, .94), (.28, .945), (.42, 1), (.58, 1), (.72, .945)): t = (i + q) / n * 2 * math.pi + turn; out.append((x + r * k * math.cos(t), y + r * k * math.sin(t)))
        cu = plate("wheel", out, z, z + .055, mat, .006)
        for i in range(spokes):
            a0, a1 = [2 * math.pi * (i + q) / spokes + turn for q in (.10, .90)]
            pts = [(x + r * .80 * math.cos(t), y + r * .80 * math.sin(t)) for t in np.linspace(a0, a1, 24)] + [(x + r * .30 * math.cos(t), y + r * .30 * math.sin(t)) for t in np.linspace(a1 - .12, a0 + .12, 10)]
            s = cu.data.splines.new("POLY"); s.points.add(len(pts) - 1); s.use_cyclic_u = True
            for a, b in zip(s.points, pts): a.co = (b[0], b[1], 0, 1)
    def screw(x, y, r=.13, z=0, mat=None, slot=.7):
        lathe("screw", [(.001, .075), (r * .8, .075), (r, .055), (r, 0)], mat or blue, 64).location = (x, y, z)
        c, s = math.cos(slot), math.sin(slot); w, l = .016, r * .97
        k = [(x + c * a * l - s * b * w, y + s * a * l + c * b * w) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
        dark = bpy.data.materials.get("dark") or M("dark").set(Base_Color=(.004, .004, .006, 1), Roughness=.6).m
        mesh("slot", [(a, b, z + .0762) for a, b in k], [(0, 1, 2, 3)], dark, False)
    def jewel(x, y, r=.13, z=0):
        lathe("chaton", [(r * 1.0, .02), (r * 1.06, .045), (r * 1.42, .05), (r * 1.5, .035), (r * 1.5, 0)], gold, 96).location = (x, y, z)
        lathe("jewel", [(r * .22, .0), (r * .26, .02), (r * .5, .035), (r * 1.0, .05), (r * 1.02, 0)], ruby, 96).location = (x, y, z)
        lathe("pivot", [(.001, .045), (r * .18, .04), (r * .2, 0)], st, 32).location = (x, y, z)
    # wheels underneath
    wheel(0, 0, 1.18, 60, .10, gold, 6, .1); wheel(1.75, -.86, .82, 46, .03, gold, 5, .5); wheel(-.55, -1.95, .9, 50, .03, gold, 5, .2)
    # the snail: step h faces up when the hour is h
    turn = math.radians(90) + (h - .5) * math.pi / 6      # the long drop from twelve to one is on the side away from the arm
    out = []
    for q in range(1, 13):
        a0 = (q - 1) * math.pi / 6; r = RSTEP(q)
        out += [(r * math.cos(turn - t), r * math.sin(turn - t)) for t in np.linspace(a0 + .012, a0 + math.pi / 6 - .012, 16)]
    plate("snail", out, .24, .40, br, .014, holes=[(0, 0, .09)])
    lathe("arbor", [(.001, .52), (.05, .52), (.075, .50), (.075, .1)], st, 64); lathe("collar", [(.075, .43), (.15, .43), (.165, .415), (.165, .38)], st, 64)
    # the rack: tip on the step, teeth at the other end
    L = -PIV[0]; ang = lambda q: math.asin((RSTEP(q) + .055 - PIV[1]) / L)
    a = ang(h)
    def at(r, t): return (PIV[0] + r * math.cos(t + a), PIV[1] + r * math.sin(t + a))
    lt = L / math.cos(a)
    def ribbon(pts, ws):
        P = np.array(pts); d = np.gradient(P, axis=0); d /= np.linalg.norm(d, axis=1)[:, None]; nrm = np.stack([-d[:, 1], d[:, 0]], 1); w = np.array(ws)[:, None]
        return P + nrm * w, (P - nrm * w)[::-1]
    t = np.linspace(0, 1, 40); arm = [at(.0 + lt * q, .16 * math.sin(q * math.pi)) for q in t]
    A, B = ribbon(arm, .10 - .055 * t); tip = [(arm[-1][0] + .045 * math.cos(q), arm[-1][1] + .055 * math.sin(q)) for q in np.linspace(math.pi / 2, -math.pi / 2, 9)[1:-1]]
    plate("feeler", list(A) + tip + list(B), .27, .37, st, .012)
    R0 = 1.92; step = (ang(1) - ang(12)) / 11; base = math.radians(-90)
    leg = [at(R0 * .93 * q, base - .16 * math.sin(q * math.pi)) for q in t]; A, B = ribbon(leg, .10 - .03 * t); plate("leg", list(A) + list(B), .27, .37, st, .012)
    sec = []; first = base - ang(1) - step * .5     # after h teeth have passed, the ruby (straight below) stands behind tooth h
    
    for q in np.arange(0, 12):
        th = first + (q) * step + 0
        for k, rr in ((-.5, 1.0), (-.12, 1.062), (.12, 1.062), (.5, 1.0)): sec.append(at(R0 * rr, th + k * step + 0))
    e0, e1 = first - .9 * step, first + 11.9 * step
    sec = [at(R0 * 1.0, e0)] + sec + [at(R0 * 1.0, e1)] + [at(R0 * .90, q) for q in np.linspace(e1, e0, 30)]
    plate("sector", sec, .262, .378, st, .008)
    lathe("hub", [(.001, .47), (.06, .47), (.17, .44), (.2, .42), (.2, .1)], st, 96).location = (*PIV, 0); screw(*PIV, .13, .42, slot=a + .5)
    # the ruby that the teeth pass
    x, y = PIV[0], PIV[1] - R0 * 1.17
    plate("holder", [(x - .13, y - .5), (x + .13, y - .5), (x + .09, y - .06), (x - .09, y - .06)], .22, .36, br, .012)
    plate("pallet", [(x - .05, y - .2), (x + .05, y - .2), (x + .05, y + .05), (x, y + .10), (x - .05, y + .05)], .26, .40, ruby, .008); screw(x, y - .34, .085, .36, slot=.2)
    for q in ((2.35, .75, .16), (-2.75, .35, .14), (1.75, -.86, .11), (-.55, -1.95, .11)): jewel(*q, z=.09 if q[2] == .11 else 0)
    for q in ((1.75, 1.62, .15, .3), (-3.0, -1.2, .15, 1.1), (.75, -1.75, .12, 2.0)): screw(q[0], q[1], q[2], slot=q[3])

def movement_light():
    world((.42, .50, .75), .10)
    area((-4.2, 3.6, 2.6), (-.4, 0, 0), .9, 210, LAMP); area((4.6, 2.4, 3.2), (0, 0, 0), 1.6, 150, MOON, 2.6)
    area((-.6, 5.6, 5.0), (-.4, -.1, 0), 3.4, 170, (1, .88, .76), .9); area((.5, -4.4, 5.4), (0, 0, 0), 1.0, 60, (.8, .86, 1), 3.0)
    area((-1.6, 4.6, 8.6), (-.5, 0, 0), 2.6, 95, (1, .93, .86), 3.4)
    camera((-.35, -3.0, 9.2), (-.42, -.42, .1), 66)

if __name__ == "__main__":
    k = sys.argv[1]; reset()
    a = sys.argv[2] if len(sys.argv) > 2 else ""; T = "tall" in a; w, h = (W * 9 // 16, W) if T else (W, W * 9 // 16); n = k + ("-tall" if T else "")
    if k == "hero":
        kind = next((q for q in F if q in a), "first"); hero(T, 1.0 if "down" in a else 0.0, kind, *((0, .30) if "dark" in a else (1, 1)))
        shoot(n + "".join("-" + q for q in ("down", "dark", "waking", "second") if q in a), w, h, ((.12, .56, .78, .78) if T else (.28, .30, .42, .70)) if "down" in a else None)   # only the slide moves
    if k == "trio": trio(); shoot("trio", W, W * 2 // 5)
    if k == "macro": macro(a); shoot("macro-" + a, W, W * 5 // 8)
    if k == "back": back(T); shoot(n, w, h)
    if k == "move":
        for q in a.split(","): reset(); movement(int(q)); movement_light(); shoot("move-" + q, W, W * 2 // 3)
