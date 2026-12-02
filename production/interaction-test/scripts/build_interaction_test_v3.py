import argparse
import ctypes
import json
import math
import shutil
import subprocess
import sys
import tempfile
import time
import uuid
from pathlib import Path

import bpy
from mathutils import Vector


ROOT = Path(__file__).resolve().parents[3]
OUTPUT_DIR = ROOT / "production" / "interaction-test"
PREVIEW_DIR = OUTPUT_DIR / "previews-v3"
SCENE_PATH = OUTPUT_DIR / "interaction_test_v3.blend"
VALIDATOR_PATH = Path(__file__).with_name("validate_interaction_v3.py")
REPORT_PATH = OUTPUT_DIR / "PHASE4_3_CORRECTION_REPORT.md"
FRAME_COUNT = 72
CONTACT_FRAMES = range(40, 43)


def parse_arguments():
    extra = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
    parser = argparse.ArgumentParser(
        description="Build and validate a non-destructive Phase 4.3 interaction test."
    )
    parser.add_argument(
        "--overwrite",
        action="store_true",
        help="Archive existing Phase 4.3 outputs before publishing replacements.",
    )
    return parser.parse_args(extra)


def make_collection(name):
    collection = bpy.data.collections.new(name)
    bpy.context.scene.collection.children.link(collection)
    return collection


def move_to_collection(obj, collection):
    for existing in list(obj.users_collection):
        existing.objects.unlink(obj)
    collection.objects.link(obj)
    return obj


def make_material(name, color, metallic=0.0, roughness=0.45):
    material = bpy.data.materials.new(name=name)
    material.diffuse_color = (*color, 1.0)
    shader = material.node_tree.nodes.get("Principled BSDF")
    shader.inputs["Base Color"].default_value = (*color, 1.0)
    shader.inputs["Metallic"].default_value = metallic
    shader.inputs["Roughness"].default_value = roughness
    return material


def assign_material(obj, material):
    obj.data.materials.clear()
    obj.data.materials.append(material)


def add_box(name, location, dimensions, material, collection, bevel=0.0):
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=location)
    obj = bpy.context.object
    obj.name = name
    obj.dimensions = dimensions
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    assign_material(obj, material)
    if bevel:
        modifier = obj.modifiers.new(name="Soft edge", type="BEVEL")
        modifier.width = bevel
        modifier.segments = 3
    return move_to_collection(obj, collection)


def add_sphere(name, location, scale, material, collection, segments=32, rings=20):
    bpy.ops.mesh.primitive_uv_sphere_add(
        segments=segments, ring_count=rings, radius=1.0, location=location
    )
    obj = bpy.context.object
    obj.name = name
    obj.scale = scale
    for polygon in obj.data.polygons:
        polygon.use_smooth = True
    assign_material(obj, material)
    return move_to_collection(obj, collection)


def add_cylinder(name, location, radius, depth, material, collection, rotation=None):
    bpy.ops.mesh.primitive_cylinder_add(
        vertices=32, radius=radius, depth=depth, location=location
    )
    obj = bpy.context.object
    obj.name = name
    if rotation is not None:
        obj.rotation_euler = rotation
    for polygon in obj.data.polygons:
        polygon.use_smooth = True
    assign_material(obj, material)
    return move_to_collection(obj, collection)


def add_cylinder_between(name, start, end, radius, material, collection):
    start = Vector(start)
    end = Vector(end)
    direction = end - start
    bpy.ops.mesh.primitive_cylinder_add(
        vertices=24,
        radius=radius,
        depth=direction.length,
        location=(start + end) / 2.0,
    )
    obj = bpy.context.object
    obj.name = name
    obj.rotation_euler = direction.to_track_quat("Z", "Y").to_euler()
    for polygon in obj.data.polygons:
        polygon.use_smooth = True
    assign_material(obj, material)
    return move_to_collection(obj, collection)


def add_curve(name, points, radius, material, collection):
    curve = bpy.data.curves.new(name=name, type="CURVE")
    curve.dimensions = "3D"
    curve.resolution_u = 12
    curve.bevel_depth = radius
    curve.bevel_resolution = 3
    spline = curve.splines.new("BEZIER")
    spline.bezier_points.add(len(points) - 1)
    for point, coordinate in zip(spline.bezier_points, points):
        point.co = coordinate
        point.handle_left_type = "AUTO"
        point.handle_right_type = "AUTO"
    obj = bpy.data.objects.new(name, curve)
    collection.objects.link(obj)
    assign_material(obj, material)
    return obj


def add_deformable_strand(name, points, radius, material, collection, parent):
    points = [Vector(point) for point in points]
    sides = 8
    vertices = []
    faces = []
    reference = Vector((0.0, 1.0, 0.0))

    for index, point in enumerate(points):
        before = points[max(0, index - 1)]
        after = points[min(len(points) - 1, index + 1)]
        tangent = (after - before).normalized()
        side = tangent.cross(reference)
        if side.length_squared < 1e-8:
            side = tangent.cross(Vector((1.0, 0.0, 0.0)))
        side.normalize()
        depth = tangent.cross(side).normalized()
        for side_index in range(sides):
            angle = 2.0 * math.pi * side_index / sides
            offset = radius * (math.cos(angle) * side + math.sin(angle) * depth)
            vertices.append(tuple(point + offset))

    for point_index in range(len(points) - 1):
        for side_index in range(sides):
            current = point_index * sides + side_index
            next_side = point_index * sides + (side_index + 1) % sides
            faces.append(
                (
                    current,
                    next_side,
                    next_side + sides,
                    current + sides,
                )
            )

    mesh = bpy.data.meshes.new(name + "_Mesh")
    mesh.from_pydata(vertices, [], faces)
    mesh.update()
    obj = bpy.data.objects.new(name, mesh)
    collection.objects.link(obj)
    obj.parent = parent
    assign_material(obj, material)
    for polygon in mesh.polygons:
        polygon.use_smooth = True

    basis = obj.shape_key_add(name="Basis")
    deflected = obj.shape_key_add(name="Contact_Bend")
    for index, vertex in enumerate(basis.data):
        falloff = min(1.0, max(0.0, -vertex.co.z / 0.94))
        deflected.data[index].co.x += falloff * 0.08
    return deflected


def parent_keep_world(obj, parent):
    world_matrix = obj.matrix_world.copy()
    obj.parent = parent
    bpy.context.view_layer.update()
    obj.matrix_world = world_matrix
    bpy.context.view_layer.update()


def parent_to_bone_keep_world(obj, armature, bone_name):
    bpy.context.view_layer.update()
    world_matrix = obj.matrix_world.copy()
    obj.parent = armature
    obj.parent_type = "BONE"
    obj.parent_bone = bone_name
    bpy.context.view_layer.update()
    obj.matrix_world = world_matrix
    bpy.context.view_layer.update()


def add_bone_parented_segment(
    name,
    bone_name,
    head,
    tail,
    radius,
    material,
    collection,
    armature,
):
    head = Vector(head)
    tail = Vector(tail)
    direction = tail - head
    bpy.ops.mesh.primitive_uv_sphere_add(
        segments=20,
        ring_count=12,
        radius=1.0,
        location=(head + tail) / 2.0,
    )
    obj = bpy.context.object
    obj.name = name
    obj.rotation_mode = "QUATERNION"
    obj.rotation_quaternion = direction.to_track_quat("X", "Z")
    obj.scale = (direction.length / 2.0 + radius * 0.32, radius, radius)
    for polygon in obj.data.polygons:
        polygon.use_smooth = True
    assign_material(obj, material)
    move_to_collection(obj, collection)
    parent_to_bone_keep_world(obj, armature, bone_name)
    return obj


def add_bone_parented_palm(material, collection, armature):
    bpy.ops.mesh.primitive_uv_sphere_add(
        segments=32,
        ring_count=20,
        radius=1.0,
        location=(-0.76, -0.27, 0.52),
    )
    obj = bpy.context.object
    obj.name = "TEMP_Hand_Palm"
    obj.scale = (0.27, 0.105, 0.20)
    for polygon in obj.data.polygons:
        polygon.use_smooth = True
    assign_material(obj, material)
    move_to_collection(obj, collection)
    parent_to_bone_keep_world(obj, armature, "Palm")
    return obj


def build_hand_armature(collection, skin_material, root):
    bone_specs = [
        ("Wrist", (-1.20, -0.27, 0.52), (-0.94, -0.27, 0.52), None, 0.075),
        ("Palm", (-0.94, -0.27, 0.52), (-0.55, -0.27, 0.52), "Wrist", 0.0),
    ]
    finger_points = {
        "Index": [
            (-0.55, -0.27, 0.65),
            (-0.39, -0.27, 0.68),
            (-0.25, -0.27, 0.65),
            (-0.22, -0.27, 0.60),
        ],
        "Middle": [
            (-0.54, -0.27, 0.58),
            (-0.37, -0.27, 0.59),
            (-0.23, -0.27, 0.56),
            (-0.21, -0.27, 0.51),
        ],
        "Ring": [
            (-0.54, -0.27, 0.51),
            (-0.39, -0.27, 0.47),
            (-0.27, -0.27, 0.44),
            (-0.25, -0.27, 0.40),
        ],
        "Little": [
            (-0.56, -0.27, 0.44),
            (-0.43, -0.27, 0.40),
            (-0.33, -0.27, 0.38),
            (-0.31, -0.27, 0.35),
        ],
        "Thumb": [
            (-0.72, -0.27, 0.40),
            (-0.59, -0.27, 0.31),
            (-0.43, -0.27, 0.30),
            (-0.32, -0.27, 0.36),
        ],
    }

    parent = "Palm"
    for finger_name, points in finger_points.items():
        parent = "Palm"
        segment_radius = 0.042 if finger_name != "Little" else 0.036
        if finger_name == "Thumb":
            segment_radius = 0.046
        for index in range(3):
            bone_name = "{}_{:02d}".format(finger_name, index + 1)
            bone_specs.append(
                (bone_name, points[index], points[index + 1], parent, segment_radius)
            )
            parent = bone_name

    armature_data = bpy.data.armatures.new("TEMP_ArticulatedHand_Rig")
    armature = bpy.data.objects.new("TEMP_ArticulatedHand_Rig", armature_data)
    collection.objects.link(armature)
    armature.show_in_front = True
    armature.display_type = "WIRE"
    armature.parent = root

    bpy.ops.object.select_all(action="DESELECT")
    bpy.context.view_layer.objects.active = armature
    armature.select_set(True)
    bpy.ops.object.mode_set(mode="EDIT")
    edit_bones = {}
    for name, head, tail, parent_name, _radius in bone_specs:
        bone = armature_data.edit_bones.new(name)
        bone.head = head
        bone.tail = tail
        if parent_name:
            bone.parent = edit_bones[parent_name]
            bone.use_connect = False
        edit_bones[name] = bone
    bpy.ops.object.mode_set(mode="OBJECT")
    armature.select_set(False)

    for name, head, tail, _parent_name, radius in bone_specs:
        if name == "Palm":
            continue
        add_bone_parented_segment(
            "TEMP_Hand_" + name,
            name,
            head,
            tail,
            radius,
            skin_material,
            collection,
            armature,
        )
    add_bone_parented_palm(skin_material, collection, armature)

    finger_bones = [
        name
        for name, _head, _tail, _parent_name, _radius in bone_specs
        if name.startswith(("Index_", "Middle_", "Ring_", "Little_", "Thumb_"))
    ]
    return armature, finger_bones


def create_blade(name, collection, material, scissor_root, angle):
    vertices = [
        (0.00, -0.012, -0.030),
        (0.00, 0.012, -0.030),
        (0.00, -0.012, 0.030),
        (0.00, 0.012, 0.030),
        (0.60, -0.008, -0.002),
        (0.60, 0.008, -0.002),
    ]
    faces = [
        (0, 1, 3, 2),
        (2, 3, 5, 4),
        (0, 2, 4),
        (1, 5, 3),
        (0, 4, 5, 1),
    ]
    mesh = bpy.data.meshes.new(name + "_Mesh")
    mesh.from_pydata(vertices, [], faces)
    mesh.materials.append(material)
    obj = bpy.data.objects.new(name, mesh)
    collection.objects.link(obj)
    obj.parent = scissor_root
    obj.location = (0.0, 0.15, 0.0)
    obj.rotation_euler[1] = angle
    bevel = obj.modifiers.new(name="Blade edge", type="BEVEL")
    bevel.width = 0.006
    bevel.segments = 2
    return obj


def create_scissors(collection, materials, armature):
    pivot = Vector((0.05, -0.28, 0.52))
    root = bpy.data.objects.new("TEMP_Scissors_Bone_Parented_Root", None)
    collection.objects.link(root)
    root.empty_display_type = "CIRCLE"
    root.empty_display_size = 0.08
    root.location = pivot

    for index, z_offset in enumerate((0.13, -0.13)):
        bpy.ops.mesh.primitive_torus_add(
            major_segments=32,
            minor_segments=10,
            major_radius=0.075,
            minor_radius=0.015,
            location=(pivot.x - 0.27, pivot.y, pivot.z + z_offset),
            rotation=(math.radians(90), 0.0, 0.0),
        )
        handle = bpy.context.object
        handle.name = "TEMP_Scissors_Handle_Loop_{}".format(index + 1)
        assign_material(handle, materials["gold"])
        move_to_collection(handle, collection)
        parent_keep_world(handle, root)
        handle["purpose"] = "Temporary scissor finger loop."

    for index, z_offset in enumerate((0.13, -0.13)):
        connector = add_cylinder_between(
            "TEMP_Scissors_Handle_Bridge_{}".format(index + 1),
            (pivot.x - 0.27, pivot.y, pivot.z + z_offset),
            (pivot.x, pivot.y, pivot.z),
            0.018,
            materials["steel"],
            collection,
        )
        parent_keep_world(connector, root)

    screw = add_cylinder(
        "TEMP_Scissors_Pivot_Screw",
        (pivot.x, pivot.y - 0.018, pivot.z),
        0.024,
        0.025,
        materials["gold"],
        collection,
        rotation=(math.radians(90), 0.0, 0.0),
    )
    parent_keep_world(screw, root)

    upper_blade = create_blade(
        "TEMP_Scissors_Upper_Blade",
        collection,
        materials["steel"],
        root,
        math.radians(18),
    )
    lower_blade = create_blade(
        "TEMP_Scissors_Lower_Blade",
        collection,
        materials["steel"],
        root,
        math.radians(-18),
    )
    parent_to_bone_keep_world(root, armature, "Palm")
    root["purpose"] = "Separate pivoting scissor test prop parented to the articulated palm."
    return root, upper_blade, lower_blade


def create_hair_lock(collection, materials):
    head = add_sphere(
        "TEMP_Mannequin_Head",
        (0.54, 0.05, 0.82),
        (0.34, 0.30, 0.43),
        materials["skin"],
        collection,
    )
    neck = add_cylinder(
        "TEMP_Mannequin_Neck",
        (0.54, 0.06, 0.40),
        0.13,
        0.28,
        materials["skin"],
        collection,
    )
    cap = add_sphere(
        "TEMP_Hair_Cap",
        (0.54, -0.01, 1.12),
        (0.36, 0.31, 0.19),
        materials["hair"],
        collection,
    )

    root = bpy.data.objects.new("TEMP_Hair_Lock_Root_Control", None)
    collection.objects.link(root)
    root.location = (0.55, -0.27, 1.13)
    root.empty_display_type = "SPHERE"
    root.empty_display_size = 0.055

    ring_levels = [
        (0.00, 0.00, 0.13),
        (0.15, 0.01, 0.12),
        (0.31, 0.03, 0.105),
        (0.48, 0.045, 0.085),
        (0.65, 0.03, 0.061),
        (0.82, 0.00, 0.035),
        (0.94, -0.025, 0.012),
    ]
    vertices = []
    for z_drop, x_center, width in ring_levels:
        thickness = 0.028
        vertices.extend(
            [
                (x_center - width / 2.0, -thickness / 2.0, -z_drop),
                (x_center - width / 2.0, thickness / 2.0, -z_drop),
                (x_center + width / 2.0, -thickness / 2.0, -z_drop),
                (x_center + width / 2.0, thickness / 2.0, -z_drop),
            ]
        )
    faces = []
    for level in range(len(ring_levels) - 1):
        start = level * 4
        next_start = (level + 1) * 4
        faces.extend(
            [
                (start, start + 1, next_start + 1, next_start),
                (start + 2, next_start + 2, next_start + 3, start + 3),
                (start, next_start, next_start + 2, start + 2),
                (start + 1, start + 3, next_start + 3, next_start + 1),
            ]
        )
    mesh = bpy.data.meshes.new("TEMP_Distinct_Hair_Lock_Mesh")
    mesh.from_pydata(vertices, [], faces)
    mesh.materials.append(materials["hair"])
    lock = bpy.data.objects.new("TEMP_Distinct_Hair_Lock", mesh)
    collection.objects.link(lock)
    lock.parent = root
    basis = lock.shape_key_add(name="Basis")
    deflected = lock.shape_key_add(name="Contact_Bend")
    for index, vertex in enumerate(basis.data):
        falloff = min(1.0, max(0.0, -vertex.co.z / 0.94))
        deflected.data[index].co.x += falloff * 0.08
    for polygon in lock.data.polygons:
        polygon.use_smooth = True
    bevel = lock.modifiers.new(name="Soft lock edges", type="BEVEL")
    bevel.width = 0.009
    bevel.segments = 2
    lock["purpose"] = "Separate temporary lock; the animation is a simple deflection, not a haircut simulation."

    deformation_keys = [deflected]
    for strand_index in range(5):
        offset = (strand_index - 2) * 0.023
        points = [
            (offset, -0.023, 0.0),
            (offset + 0.025, -0.030, -0.24),
            (offset + 0.045, -0.031, -0.50),
            (offset + 0.02, -0.029, -0.72 - strand_index * 0.025),
            (offset - 0.005, -0.026, -0.91 - strand_index * 0.018),
        ]
        strand_deformation = add_deformable_strand(
            "TEMP_Hair_Lock_Strand_{:02d}".format(strand_index + 1),
            points,
            0.0045 if strand_index != 2 else 0.006,
            materials["highlight"] if strand_index in (1, 3) else materials["hair"],
            collection,
            root,
        )
        deformation_keys.append(strand_deformation)

    return head, neck, cap, root, lock, deformation_keys


def add_area_light(name, location, target, energy, color, size, collection):
    light_data = bpy.data.lights.new(name=name, type="AREA")
    light_data.energy = energy
    light_data.color = color
    light_data.shape = "DISK"
    light_data.size = size
    light = bpy.data.objects.new(name, light_data)
    collection.objects.link(light)
    light.location = location
    light.rotation_euler = (Vector(target) - light.location).to_track_quat("-Z", "Y").to_euler()
    return light


def set_keyframes(
    scene,
    interaction_root,
    armature,
    finger_bones,
    upper_blade,
    lower_blade,
    hair_deformation_keys,
    camera_data,
):
    poses = [
        (1, -0.42, 0.34, 18.0, 0.00, 0.02),
        (12, -0.44, 0.34, 18.0, 0.00, 0.015),
        (18, -0.44, 0.34, 18.0, 0.00, 0.00),
        (24, -0.42, 0.34, 16.0, 0.00, -0.01),
        (30, -0.36, 0.34, 10.0, 0.12, -0.04),
        (36, -0.20, 0.34, 6.0, 0.45, -0.08),
        (38, -0.13, 0.34, 4.0, 0.68, -0.09),
        (39, -0.10, 0.34, 2.5, 0.86, -0.10),
        (40, -0.02, 0.34, 1.5, 1.00, -0.10),
        (42, -0.02, 0.34, 1.5, 1.00, -0.10),
        (43, -0.10, 0.34, 5.0, 0.82, -0.08),
        (44, -0.16, 0.34, 9.0, 0.72, -0.07),
        (46, -0.24, 0.34, 13.0, 0.65, -0.05),
        (52, -0.38, 0.34, 16.0, 0.20, -0.03),
        (60, -0.42, 0.34, 18.0, 0.02, 0.00),
        (72, -0.42, 0.34, 18.0, 0.00, 0.02),
    ]
    finger_strength = {
        "Index": 0.72,
        "Middle": 0.84,
        "Ring": 0.92,
        "Little": 1.0,
        "Thumb": 0.58,
    }
    joint_strength = (0.50, 0.82, 1.12)

    for frame, hand_x, finger_curl, blade_angle, hair_deflection, wrist_angle in poses:
        scene.frame_set(frame)
        interaction_root.location.x = hand_x
        interaction_root.keyframe_insert(data_path="location", frame=frame)

        for bone_name in finger_bones:
            pose_bone = armature.pose.bones[bone_name]
            pose_bone.rotation_mode = "XYZ"
            finger_name, segment_number = bone_name.rsplit("_", 1)
            segment_index = int(segment_number) - 1
            direction = -1.0 if finger_name == "Thumb" else 1.0
            pose_bone.rotation_euler.z = (
                direction
                * finger_curl
                * finger_strength[finger_name]
                * joint_strength[segment_index]
            )
            if finger_name == "Thumb":
                pose_bone.rotation_euler.y = finger_curl * 0.24
            else:
                pose_bone.rotation_euler.y = 0.0
            pose_bone.keyframe_insert(data_path="rotation_euler", frame=frame)

        wrist = armature.pose.bones["Wrist"]
        wrist.rotation_mode = "XYZ"
        wrist.rotation_euler.z = wrist_angle
        wrist.keyframe_insert(data_path="rotation_euler", frame=frame)

        upper_blade.rotation_euler[1] = math.radians(blade_angle)
        lower_blade.rotation_euler[1] = math.radians(-blade_angle)
        upper_blade.keyframe_insert(data_path="rotation_euler", frame=frame)
        lower_blade.keyframe_insert(data_path="rotation_euler", frame=frame)

        for key in hair_deformation_keys:
            key.value = hair_deflection
            key.keyframe_insert(data_path="value", frame=frame)

        camera_data.dof.focus_distance = 8.2 - hair_deflection * 0.25
        camera_data.dof.keyframe_insert(data_path="focus_distance", frame=frame)


def get_memory_counters():
    if sys.platform != "win32":
        return None

    class ProcessMemoryCounters(ctypes.Structure):
        _fields_ = [
            ("cb", ctypes.c_ulong),
            ("PageFaultCount", ctypes.c_ulong),
            ("PeakWorkingSetSize", ctypes.c_size_t),
            ("WorkingSetSize", ctypes.c_size_t),
            ("QuotaPeakPagedPoolUsage", ctypes.c_size_t),
            ("QuotaPagedPoolUsage", ctypes.c_size_t),
            ("QuotaPeakNonPagedPoolUsage", ctypes.c_size_t),
            ("QuotaNonPagedPoolUsage", ctypes.c_size_t),
            ("PagefileUsage", ctypes.c_size_t),
            ("PeakPagefileUsage", ctypes.c_size_t),
        ]

    counters = ProcessMemoryCounters()
    counters.cb = ctypes.sizeof(counters)
    kernel32 = ctypes.windll.kernel32
    psapi = ctypes.windll.psapi
    kernel32.GetCurrentProcess.restype = ctypes.c_void_p
    psapi.GetProcessMemoryInfo.argtypes = [
        ctypes.c_void_p,
        ctypes.POINTER(ProcessMemoryCounters),
        ctypes.c_ulong,
    ]
    psapi.GetProcessMemoryInfo.restype = ctypes.c_bool
    process = kernel32.GetCurrentProcess()
    result = psapi.GetProcessMemoryInfo(process, ctypes.byref(counters), counters.cb)
    if not result:
        return None
    return {
        "peak_working_set_mb": round(counters.PeakWorkingSetSize / (1024 * 1024), 1),
        "current_working_set_mb": round(counters.WorkingSetSize / (1024 * 1024), 1),
    }


def check_output_permissions(overwrite):
    existing = [
        path
        for path in (
            SCENE_PATH,
            SCENE_PATH.with_suffix(".blend1"),
            PREVIEW_DIR,
            REPORT_PATH,
        )
        if path.exists()
    ]
    if existing and not overwrite:
        paths = "\n".join(str(path) for path in existing)
        raise FileExistsError(
            "Phase 4.3 outputs already exist. Re-run with --overwrite to archive them:\n"
            + paths
        )


def read_png_dimensions(path):
    with path.open("rb") as image_file:
        header = image_file.read(24)
    if len(header) != 24 or header[:8] != b"\x89PNG\r\n\x1a\n":
        raise ValueError("Invalid PNG file: {}".format(path))
    return int.from_bytes(header[16:20], "big"), int.from_bytes(header[20:24], "big")


def validate_rendered_frames(preview_dir, render_started_ns):
    expected = set(range(1, FRAME_COUNT + 1))
    discovered = {}
    for path in preview_dir.glob("interaction_test_v3_*.png"):
        suffix = path.stem.rsplit("_", 1)[-1]
        if suffix.isdigit():
            discovered[int(suffix)] = path

    actual = set(discovered)
    if actual != expected:
        missing = sorted(expected - actual)
        extra = sorted(actual - expected)
        raise RuntimeError(
            "Rendered frame sequence mismatch; missing={}, extra={}".format(missing, extra)
        )

    for frame, path in discovered.items():
        if path.stat().st_mtime_ns < render_started_ns:
            raise RuntimeError("Rendered frame is older than this render: {}".format(path))
        dimensions = read_png_dimensions(path)
        if dimensions != (1920, 1080):
            raise RuntimeError(
                "Unexpected dimensions for frame {}: {}".format(frame, dimensions)
            )
    return {
        "frame_count": len(discovered),
        "first_frame": min(actual),
        "last_frame": max(actual),
        "dimensions": [1920, 1080],
        "freshness_check": "new staging directory and per-file modification timestamps",
    }


def create_contact_sheet(preview_dir):
    frames = (1, 18, 24, 30, 37, 40, 44, 52, 72)
    frame_list = ", ".join(str(frame) for frame in frames)
    escaped_dir = str(preview_dir).replace("'", "''")
    script = r"""
$ErrorActionPreference = "Stop"
Add-Type -AssemblyName System.Drawing
$previewDir = '__PREVIEW_DIR__'
$frames = @(__FRAMES__)
$bitmap = [System.Drawing.Bitmap]::new(1920, 1200)
$graphics = [System.Drawing.Graphics]::FromImage($bitmap)
$graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
$graphics.Clear([System.Drawing.Color]::FromArgb(24, 21, 19))
$headerBrush = [System.Drawing.SolidBrush]::new([System.Drawing.Color]::FromArgb(245, 237, 225))
$font = [System.Drawing.Font]::new("Segoe UI", 18, [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
$labelBrush = [System.Drawing.SolidBrush]::new([System.Drawing.Color]::FromArgb(225, 203, 174))
$labelFont = [System.Drawing.Font]::new("Segoe UI", 15, [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
try {
    for ($index = 0; $index -lt $frames.Count; $index++) {
        $frame = $frames[$index]
        $path = Join-Path $previewDir ("interaction_test_v3_{0:D4}.png" -f $frame)
        $image = [System.Drawing.Image]::FromFile($path)
        try {
            if ($image.Width -ne 1920 -or $image.Height -ne 1080) {
                throw ("Unexpected dimensions for " + $path)
            }
            $column = $index % 3
            $row = [math]::Floor($index / 3)
            $x = $column * 640
            $y = $row * 390
            $seconds = ([double]($frame - 1) / 30.0).ToString("0.00")
            $graphics.DrawString(("FRAME {0:D2} | {1}s" -f $frame, $seconds), $labelFont, $labelBrush, $x + 10, $y + 3)
            $graphics.DrawImage($image, $x + 4, $y + 26, 632, 355)
        }
        finally {
            $image.Dispose()
        }
    }
    $graphics.DrawString("PHASE 4.3 TEMPORARY INTERACTION TEST | 72 frames | 30 FPS", $font, $headerBrush, 18, 1170)
    $bitmap.Save((Join-Path $previewDir "interaction_test_v3_contact_sheet.png"), [System.Drawing.Imaging.ImageFormat]::Png)
}
finally {
    $graphics.Dispose()
    $bitmap.Dispose()
    $headerBrush.Dispose()
    $font.Dispose()
    $labelBrush.Dispose()
    $labelFont.Dispose()
}
"""
    script = (
        script.replace("__PREVIEW_DIR__", escaped_dir)
        .replace("__FRAMES__", frame_list)
    )
    result = subprocess.run(
        ["powershell.exe", "-NoProfile", "-NonInteractive", "-Command", script],
        capture_output=True,
        text=True,
    )
    if result.returncode:
        raise RuntimeError(
            "Contact sheet generation failed:\n{}".format(
                result.stderr or result.stdout
            )
        )
    if result.stdout:
        print(result.stdout.strip())


def write_correction_report(path, render_result, frame_result, collision_result):
    memory = render_result["memory"]
    if memory:
        memory_text = (
            "Peak working set: {} MB; current working set after render: {} MB.".format(
                memory["peak_working_set_mb"],
                memory["current_working_set_mb"],
            )
        )
    else:
        memory_text = "Process memory counters were unavailable."

    contact_summaries = [
        summary
        for summary in collision_result["pair_summaries"]
        if any(
            row["classification"] == "intended_contact"
            for row in summary["overlap_by_frame"]
        )
    ]
    contact_table = [
        "| Object pair | Frames | Triangle-pair candidates by frame |",
        "| --- | --- | --- |",
    ]
    for summary in contact_summaries:
        rows = [
            row
            for row in summary["overlap_by_frame"]
            if row["classification"] == "intended_contact"
        ]
        frames = ", ".join(str(row["frame"]) for row in rows)
        counts = ", ".join(
            "{}: {}".format(row["frame"], row["triangle_pair_count"])
            for row in rows
        )
        contact_table.append(
            "| {} vs {} | {} | {} |".format(
                summary["object_a"],
                summary["object_b"],
                frames,
                counts,
            )
        )

    contact_text = "\n".join(contact_table)
    if not contact_summaries:
        contact_text += "\n\nNo intended blade/hair surface overlaps were recorded."

    render_seconds = render_result["render_elapsed_seconds"]
    text = """# Phase 4.3 Correction Report

## Result

The v3 interaction test rendered and passed the all-frame collision audit in Blender {blender_version}. This is a temporary mechanics proxy, not a finished salon film or approval to begin Phase 5.

## Interaction and camera

- The hand root translates through approach, contact, and withdrawal; the wrist and independently posed finger bones are keyed separately.
- The scissors are parented to the palm, with a visible blade closure at frames 40-42 and release afterward.
- The 100 mm camera is locked; focus distance changes subtly during the contact interval.
- The selected lock and five strands use restrained shape-key deflection with a delayed return. This is not a physical hair simulation.

## Render validation

- Blender: {blender_version}; engine: {engine}; resolution: {width} x {height}; rate: {fps} fps.
- Sequence: {frame_count} newly rendered PNGs, frames {first_frame:04d}-{last_frame:04d}, {validated_width} x {validated_height}; missing or extra frames: none.
- Freshness: clean staging directory and per-file modification timestamps checked after render start.
- Elapsed render time: {render_seconds:.2f} seconds; average: {average_seconds:.2f} seconds per frame.
- {memory_text}
- The contact sheet samples frames 1, 18, 24, 30, 37, 40, 44, 52, and 72; frame 40 is also saved as the contact still.

## Collision audit

- Evaluated all {frame_count} frames against {pair_count} object pairs ({pair_checks} pair/frame checks), using evaluated world-space geometry and zero BVH epsilon.
- Intended blade/hair contact was observed on frames {observed_contact}; expected frames: {expected_contact}; missing expected frames: {missing_contact}.
- Unexpected overlap candidates: {unexpected_count}.
- Triangle-pair counts below are surface-overlap candidates, not signed penetration depths. The JSON audit contains the complete per-object/per-frame report.

{contact_table}

## Remaining limitations

- The hand, head, scissors, and hair are procedural stylized proxy geometry. The pose is not a realistic human stylist or production-ready character.
- Hair response is a simple shape-key bend and delayed return; there is no strand simulation, actual cut, or removed-hair geometry.
- BVH results indicate triangle-surface overlap candidates only. They do not prove visual quality or physical penetration depth; the contact sheet and individual frames remain the visual reference.

## Deliverables

- Scene: `interaction_test_v3.blend`
- Fresh preview sequence, contact still, contact sheet, metrics, and collision JSON: `previews-v3/`
- Builder: `scripts/build_interaction_test_v3.py`
- Validator: `scripts/validate_interaction_v3.py`
""".format(
        blender_version=collision_result["blender_version"],
        engine=collision_result.get("engine", "BLENDER_EEVEE"),
        width=frame_result["dimensions"][0],
        height=frame_result["dimensions"][1],
        fps=collision_result.get("fps", 30),
        frame_count=frame_result["frame_count"],
        first_frame=frame_result["first_frame"],
        last_frame=frame_result["last_frame"],
        validated_width=frame_result["dimensions"][0],
        validated_height=frame_result["dimensions"][1],
        render_seconds=render_seconds,
        average_seconds=render_result["average_frame_seconds"],
        memory_text=memory_text,
        pair_count=collision_result["pair_count"],
        pair_checks=frame_result["frame_count"] * collision_result["pair_count"],
        observed_contact=", ".join(
            str(frame)
            for frame in collision_result["observed_blade_hair_contact_frames"]
        )
        or "none",
        expected_contact="{}-{}".format(*collision_result["contact_frames"]),
        missing_contact=", ".join(
            str(frame)
            for frame in collision_result["missing_expected_contact_frames"]
        )
        or "none",
        unexpected_count=collision_result["unexpected_overlap_candidate_count"],
        contact_table=contact_text,
    )
    path.write_text(text, encoding="utf-8")


def archive_existing_outputs():
    existing = [
        path
        for path in (
            SCENE_PATH,
            SCENE_PATH.with_suffix(".blend1"),
            PREVIEW_DIR,
            REPORT_PATH,
        )
        if path.exists()
    ]
    if not existing:
        return None, {}
    stamp = time.strftime("%Y%m%d-%H%M%S")
    backup_dir = OUTPUT_DIR / "phase4_3_backup_{}_{}".format(stamp, uuid.uuid4().hex[:8])
    backup_dir.mkdir()
    backups = {}
    try:
        for path in existing:
            backup_path = backup_dir / path.name
            path.rename(backup_path)
            backups[path] = backup_path
    except Exception:
        for original_path, backup_path in backups.items():
            if backup_path.exists():
                backup_path.rename(original_path)
        if backup_dir.exists() and not any(backup_dir.iterdir()):
            backup_dir.rmdir()
        raise
    return backup_dir, backups


def publish_outputs(staging_scene, staging_preview, staging_report, overwrite):
    backup_dir = None
    backups = {}
    if overwrite:
        backup_dir, backups = archive_existing_outputs()

    published = []
    try:
        staging_scene.rename(SCENE_PATH)
        published.append((SCENE_PATH, staging_scene))
        staging_preview.rename(PREVIEW_DIR)
        published.append((PREVIEW_DIR, staging_preview))
        staging_report.rename(REPORT_PATH)
        published.append((REPORT_PATH, staging_report))
    except Exception:
        for final_path, staging_path in reversed(published):
            if final_path.exists():
                final_path.rename(staging_path)
        for original_path, backup_path in backups.items():
            if backup_path.exists():
                backup_path.rename(original_path)
        if backup_dir and backup_dir.exists() and not any(backup_dir.iterdir()):
            backup_dir.rmdir()
        raise
    return backup_dir


def build_scene(scene_path, preview_dir):
    if bpy.data.filepath:
        raise RuntimeError(
            "Run this builder with Blender --factory-startup. It refuses to modify an opened .blend."
        )

    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.delete(use_global=False)
    for existing in list(bpy.data.collections):
        bpy.data.collections.remove(existing)

    scene = bpy.context.scene
    collections = {
        "stage": make_collection("01_TEMP_STAGE"),
        "head_hair": make_collection("02_TEMP_HEAD_AND_HAIR"),
        "hand": make_collection("03_TEMP_ARTICULATED_HAND"),
        "scissors": make_collection("04_TEMP_PIVOTING_SCISSORS"),
        "camera_lights": make_collection("05_CLOSEUP_CAMERA_AND_LIGHTS"),
    }
    materials = {
        "background": make_material("TEMP | deep espresso backdrop", (0.035, 0.022, 0.018), roughness=0.76),
        "stage": make_material("TEMP | warm stone", (0.30, 0.25, 0.19), roughness=0.48),
        "skin": make_material("TEMP | neutral mannequin skin", (0.46, 0.30, 0.22), roughness=0.62),
        "hair": make_material("TEMP | deep brunette hair lock", (0.055, 0.022, 0.009), roughness=0.30),
        "highlight": make_material("TEMP | subtle warm hair highlight", (0.19, 0.075, 0.025), roughness=0.35),
        "steel": make_material("TEMP | scissor steel", (0.50, 0.56, 0.58), metallic=0.78, roughness=0.22),
        "gold": make_material("TEMP | neutral champagne hardware", (0.43, 0.31, 0.18), metallic=0.68, roughness=0.28),
    }

    add_box(
        "TEMP_Stage_Floor",
        (0.0, 0.35, -0.10),
        (4.8, 3.2, 0.18),
        materials["stage"],
        collections["stage"],
        bevel=0.035,
    )
    add_box(
        "TEMP_Stage_Backdrop",
        (0.0, 0.82, 1.05),
        (4.8, 0.12, 2.4),
        materials["background"],
        collections["stage"],
        bevel=0.025,
    )
    add_box(
        "TEMP_Stage_Champagne_Inlay",
        (1.55, 0.73, 1.05),
        (0.018, 0.02, 1.75),
        materials["gold"],
        collections["stage"],
    )

    head, neck, cap, hair_root, hair_lock, hair_deformation_keys = create_hair_lock(
        collections["head_hair"], materials
    )
    interaction_root = bpy.data.objects.new("TEMP_Interaction_Approach_Control", None)
    collections["hand"].objects.link(interaction_root)
    interaction_root.empty_display_type = "ARROWS"
    interaction_root.empty_display_size = 0.12

    armature, finger_bones = build_hand_armature(
        collections["hand"], materials["skin"], interaction_root
    )
    scissor_root, upper_blade, lower_blade = create_scissors(
        collections["scissors"], materials, armature
    )

    world = bpy.data.worlds.new("TEMP | neutral close-up world")
    scene.world = world
    world.node_tree.nodes["Background"].inputs["Color"].default_value = (0.10, 0.075, 0.055, 1.0)
    world.node_tree.nodes["Background"].inputs["Strength"].default_value = 0.32

    add_area_light(
        "TEMP_Key_Softbox",
        (-1.8, -2.6, 3.0),
        (0.15, -0.10, 0.68),
        500,
        (1.0, 0.83, 0.69),
        2.6,
        collections["camera_lights"],
    )
    add_area_light(
        "TEMP_Fill_Neutral",
        (2.1, -1.7, 1.7),
        (0.15, -0.1, 0.66),
        260,
        (0.72, 0.82, 1.0),
        2.2,
        collections["camera_lights"],
    )
    add_area_light(
        "TEMP_Hair_Rim",
        (0.3, 0.6, 2.7),
        (0.55, -0.1, 0.78),
        420,
        (1.0, 0.62, 0.34),
        1.6,
        collections["camera_lights"],
    )

    camera_data = bpy.data.cameras.new("TEMP | interaction macro insert 100 mm")
    camera = bpy.data.objects.new("TEMP_Interaction_Closeup_Camera", camera_data)
    collections["camera_lights"].objects.link(camera)
    camera_data.lens = 100
    camera_data.dof.use_dof = True
    camera_data.dof.aperture_fstop = 8.0
    camera.location = (-0.38, -8.2, 0.75)
    camera.rotation_euler = (
        Vector((-0.38, 0.0, 0.75)) - camera.location
    ).to_track_quat("-Z", "Y").to_euler()
    scene.camera = camera

    scene.frame_start = 1
    scene.frame_end = FRAME_COUNT
    scene.render.engine = "BLENDER_EEVEE"
    scene.eevee.taa_render_samples = 16
    scene.eevee.use_raytracing = False
    scene.render.resolution_x = 1920
    scene.render.resolution_y = 1080
    scene.render.resolution_percentage = 100
    scene.render.fps = 30
    scene.render.fps_base = 1.0
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGB"
    scene.render.film_transparent = False
    scene.view_settings.view_transform = "AgX"
    scene.render.filepath = "//previews-v3/interaction_test_v3_"
    scene.render.use_file_extension = True

    scene["production_stage"] = "Temporary interaction mechanics test; not a finished salon film."
    scene["animation_scope"] = (
        "Visible hand approach, controlled grip, one scissor closure and release, and "
        "restrained shape-key lock deflection; not a physical hair simulation or finished haircut."
    )
    scene["asset_status"] = (
        "All hand, head, hair and scissors are temporary procedural geometry; no external assets."
    )

    set_keyframes(
        scene,
        interaction_root,
        armature,
        finger_bones,
        upper_blade,
        lower_blade,
        hair_deformation_keys,
        camera_data,
    )
    scene.frame_set(1)
    bpy.ops.file.pack_all()
    result = bpy.ops.wm.save_as_mainfile(filepath=str(scene_path), check_existing=False)
    if "FINISHED" not in result:
        raise RuntimeError("Blender did not save the Phase 4.3 scene.")
    return scene


def render_test(scene, preview_dir):
    started = time.perf_counter()
    render_started_ns = time.time_ns()
    scene.render.filepath = str(preview_dir / "interaction_test_v3_")
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "PNG"
    scene.frame_set(scene.frame_start)
    result = bpy.ops.render.render(animation=True)
    if "FINISHED" not in result:
        raise RuntimeError("Blender animation render did not finish: {}".format(result))
    render_seconds = time.perf_counter() - started
    return {
        "render_elapsed_seconds": round(render_seconds, 2),
        "average_frame_seconds": round(render_seconds / FRAME_COUNT, 2),
        "render_started_ns": render_started_ns,
        "memory": get_memory_counters(),
    }


def run_collision_validator(scene_path, output_path):
    command = [
        bpy.app.binary_path,
        "--background",
        str(scene_path),
        "--python",
        str(VALIDATOR_PATH),
        "--",
        "--output",
        str(output_path),
    ]
    result = subprocess.run(command, capture_output=True, text=True)
    if result.stdout:
        print(result.stdout.strip())
    if result.returncode:
        raise RuntimeError(
            "Phase 4.3 collision validator failed:\n{}".format(
                result.stderr or result.stdout
            )
        )
    if not output_path.is_file():
        raise FileNotFoundError("Collision validator did not write {}".format(output_path))
    report = json.loads(output_path.read_text(encoding="utf-8"))
    if not report.get("passed"):
        raise RuntimeError(
            "Phase 4.3 collision audit did not pass; see {}".format(output_path)
        )
    report["scene_file"] = str(SCENE_PATH)
    output_path.write_text(json.dumps(report, indent=2), encoding="utf-8")
    return report


def main():
    args = parse_arguments()
    if bpy.data.filepath:
        raise RuntimeError(
            "Run this builder with Blender --factory-startup; an opened .blend is not modified."
        )
    check_output_permissions(args.overwrite)

    staging_dir = Path(
        tempfile.mkdtemp(prefix=".phase4_3-staging-", dir=str(OUTPUT_DIR))
    )
    staging_preview = staging_dir / "previews-v3"
    staging_preview.mkdir()
    staging_scene = staging_dir / "interaction_test_v3.blend"
    staging_report = staging_dir / REPORT_PATH.name
    collision_path = staging_preview / "interaction_test_v3_collision_audit.json"

    try:
        scene = build_scene(staging_scene, staging_preview)
        render_result = render_test(scene, staging_preview)
        frame_result = validate_rendered_frames(
            staging_preview, render_result["render_started_ns"]
        )
        collision_result = run_collision_validator(staging_scene, collision_path)

        contact_still = staging_preview / "interaction_test_v3_contact_still.png"
        shutil.copy2(
            staging_preview / "interaction_test_v3_0040.png",
            contact_still,
        )
        create_contact_sheet(staging_preview)

        image_textures = [
            image.name
            for image in bpy.data.images
            if image.source == "FILE"
            and not Path(bpy.path.abspath(image.filepath)).exists()
        ]
        scene.render.filepath = "//previews-v3/interaction_test_v3_"
        scene.frame_set(1)
        save_result = bpy.ops.wm.save_as_mainfile(
            filepath=str(staging_scene), check_existing=False
        )
        if "FINISHED" not in save_result:
            raise RuntimeError("Blender did not save the finalized Phase 4.3 scene.")

        metrics = {
            "blender_version": bpy.app.version_string,
            "engine": scene.render.engine,
            "resolution": [
                scene.render.resolution_x,
                scene.render.resolution_y,
            ],
            "render_samples": scene.eevee.taa_render_samples,
            "fps": scene.render.fps,
            "frame_start": scene.frame_start,
            "frame_end": scene.frame_end,
            "frames": FRAME_COUNT,
            "duration_seconds": round(
                FRAME_COUNT * scene.render.fps_base / scene.render.fps, 3
            ),
            "render_elapsed_seconds": render_result["render_elapsed_seconds"],
            "average_frame_seconds": render_result["average_frame_seconds"],
            "memory": render_result["memory"],
            "frame_validation": frame_result,
            "collision_audit": {
                "passed": collision_result["passed"],
                "frame_count": collision_result["frame_count"],
                "contact_frames": collision_result["contact_frames"],
                "pair_summaries": collision_result["pair_summaries"],
            },
            "missing_image_textures": image_textures,
            "animation_scope": scene["animation_scope"],
            "temporary_assets_only": True,
            "contact_sheet_frames": [1, 18, 24, 30, 37, 40, 44, 52, 72],
        }
        metrics_path = staging_preview / "interaction_test_v3_metrics.json"
        metrics_path.write_text(json.dumps(metrics, indent=2), encoding="utf-8")
        write_correction_report(
            staging_report,
            render_result,
            frame_result,
            collision_result,
        )

        backup_dir = publish_outputs(
            staging_scene,
            staging_preview,
            staging_report,
            overwrite=args.overwrite,
        )
        shutil.rmtree(staging_dir)
        print("PHASE4_3_OUTPUT_SCENE", SCENE_PATH)
        print("PHASE4_3_OUTPUT_PREVIEWS", PREVIEW_DIR)
        print(
            "PHASE4_3_COLLISION_AUDIT",
            PREVIEW_DIR / "interaction_test_v3_collision_audit.json",
        )
        print("PHASE4_3_METRICS", json.dumps(metrics, sort_keys=True))
        if backup_dir:
            print("PHASE4_3_PREVIOUS_OUTPUTS_ARCHIVED", backup_dir)
    except Exception:
        print("PHASE4_3_STAGING_RETAINED", staging_dir)
        raise


if __name__ == "__main__":
    main()
