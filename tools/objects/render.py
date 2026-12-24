"""Render objects. python render.py OUT_DIR PX SAMPLES name name ...   (no names = all)
Writes name.png (studio light) and name.sill.png (lit only from below, for live tinting)."""
import sys, os, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, studio, models
out, px, samples, names = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4:] or list(models.OBJECTS)
os.makedirs(out, exist_ok=True)
for n in names:
    t = time.time(); studio.reset(); cam, lights, sill, bg = studio.stage(px, samples)
    pose = models.OBJECTS[n](); objs = studio.drain(); extra = {}
    if isinstance(pose, dict): extra = pose; pose = extra.pop("pose")
    studio.frame(objs, pose, **extra)
    sc = bpy.context.scene
    def shoot(suffix, a, b, world, n_s):
        for l in lights: l.hide_render = not a
        for l in sill: l.hide_render = not b
        bg.inputs[1].default_value = world; sc.cycles.samples = n_s; sc.render.filepath = os.path.join(out, n + suffix + ".png"); bpy.ops.render.render(write_still=True)
    shoot("", True, False, 0.8, samples); shoot(".sill", False, True, 0.0, max(24, samples // 2))
    print(f"OBJ {n} {time.time()-t:.1f}s", flush=True)
