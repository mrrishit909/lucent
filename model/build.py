"""LUCENT kit: a glass prism and a lens mount prop. Deterministic.
Run: Blender -b -P model/build.py   (writes model/source.blend, model/exports/*.glb, model/renders/poster.png)"""
import bpy, math, os

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "exports")
os.makedirs(OUT, exist_ok=True)
os.makedirs(os.path.join(HERE, "renders"), exist_ok=True)

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene

def mat(name, color, metal=0.0, rough=0.5, emit=None, strength=0.0, alpha=1.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*color, 1)
    b.inputs["Metallic"].default_value = metal
    b.inputs["Roughness"].default_value = rough
    if "Alpha" in b.inputs:
        b.inputs["Alpha"].default_value = alpha
        m.blend_method = "BLEND"
    if emit:
        b.inputs["Emission Color"].default_value = (*emit, 1)
        b.inputs["Emission Strength"].default_value = strength
    return m

M = {
    "glass": mat("Glass", (0.87, 0.93, 0.94), 0, 0.05, alpha=0.35),
    "steel": mat("MountSteel", (0.45, 0.48, 0.5), 0.8, 0.3),
    "cyan": mat("PrismCyan", (0, 0.85, 1.0), 0, 0.2, (0, 0.85, 1.0), 1.4),
}

def obj(name, mesh_fn, material, loc=(0, 0, 0), parent=None):
    bpy.ops.object.select_all(action="DESELECT")
    mesh_fn()
    o = bpy.context.active_object
    o.name = name
    o.location = loc
    o.data.materials.append(M[material] if isinstance(material, str) else material)
    if parent:
        o.parent = parent
    return o

def empty(name, loc, parent=None):
    e = bpy.data.objects.new(name, None)
    scene.collection.objects.link(e)
    e.location = loc
    if parent:
        e.parent = parent
    return e

def smooth(o):
    for p in o.data.polygons: p.use_smooth = True

# --- prism: a triangular glass prism on a steel mount
prism_root = empty("Prism", (0, 0, 0))
body = obj("PrismBody", lambda: bpy.ops.mesh.primitive_cone_add(vertices=3, radius1=0.45, depth=0.6, rotation=(math.pi / 2, 0, math.pi / 6)), "glass", (0, 0, 0.2), prism_root)
mount = obj("PrismMount", lambda: bpy.ops.mesh.primitive_cylinder_add(vertices=14, radius=0.08, depth=0.2), "steel", (0, 0, -0.1), prism_root)

# --- lens: a biconvex lens on a mount ring
lens_root = empty("Lens", (0, 0, 0))
glass = obj("LensGlass", lambda: bpy.ops.mesh.primitive_uv_sphere_add(segments=20, ring_count=12, radius=0.3), "glass", (0, 0, 0), lens_root)
glass.scale = (1, 1, 0.3); smooth(glass)
ring = obj("LensRing", lambda: bpy.ops.mesh.primitive_torus_add(major_radius=0.3, minor_radius=0.02, major_segments=20, minor_segments=8), "steel", (0, 0, 0), lens_root)
ring.rotation_euler = (math.pi / 2, 0, 0)

def hide(o):
    o.hide_render = True
    for c in o.children: hide(c)
bpy.ops.object.camera_add(location=(1.8, -2.0, 1.2)); cam_o = bpy.context.active_object
cam_o.name = "PosterCam"; scene.camera = cam_o; cam_o.data.lens = 42
cam_o.rotation_euler = (1.2, 0, 0.6)
for name, loc, e, col in (("Key", (-1.6, -2.4, 2.4), 800, (1, 1, 0.97)), ("Rim", (2.4, 1.6, 1.6), 700, (0, 0.85, 1.0)), ("Fill", (0, -0.8, -0.8), 150, (0.48, 0.38, 1.0))):
    bpy.ops.object.light_add(type="POINT", location=loc); l = bpy.context.active_object
    l.name = name; l.data.energy = e; l.data.color = col
world = bpy.data.worlds.new("OpticalWhite"); scene.world = world; world.use_nodes = True
world.node_tree.nodes["Background"].inputs[0].default_value = (0.98, 0.98, 0.97, 1)
scene.render.engine = "BLENDER_EEVEE_NEXT"
scene.render.resolution_x, scene.render.resolution_y = 1280, 720
scene.render.filepath = os.path.join(HERE, "renders", "poster.png")

def export(name, parents):
    bpy.ops.object.select_all(action="DESELECT")
    def pick(o):
        o.select_set(True)
        for c in o.children: pick(c)
    for p in parents: pick(p)
    bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, name), export_format="GLB", use_selection=True,
                              export_apply=True, export_yup=True, export_cameras=False, export_lights=False)

export("prism.glb", [prism_root])
export("lens.glb", [lens_root])
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(HERE, "source.blend"))
try:
    bpy.ops.render.render(write_still=True)
except Exception as e:
    print("poster render failed:", e)
print("BUILD OK")
