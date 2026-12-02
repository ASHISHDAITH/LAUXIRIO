import argparse
import json
import sys
import time
from pathlib import Path

import bpy
from mathutils.bvhtree import BVHTree


FRAME_START = 1
FRAME_END = 72
CONTACT_START = 40
CONTACT_END = 42
BVH_EPSILON = 0.0


def parse_arguments():
    extra = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
    parser = argparse.ArgumentParser(
        description="Audit evaluated Phase 4.3 interaction geometry across all frames."
    )
    parser.add_argument("--output", required=True, type=Path)
    return parser.parse_args(extra)


def compress_ranges(frames):
    if not frames:
        return []
    ranges = []
    start = previous = frames[0]
    for frame in frames[1:]:
        if frame != previous + 1:
            ranges.append([start, previous])
            start = frame
        previous = frame
    ranges.append([start, previous])
    return ranges


def evaluated_tree(obj, depsgraph):
    evaluated = obj.evaluated_get(depsgraph)
    mesh = evaluated.to_mesh()
    try:
        mesh.calc_loop_triangles()
        vertices = [
            evaluated.matrix_world @ vertex.co
            for vertex in mesh.vertices
        ]
        triangles = [
            tuple(triangle.vertices)
            for triangle in mesh.loop_triangles
        ]
        if not vertices or not triangles:
            return None
        return BVHTree.FromPolygons(
            vertices,
            triangles,
            all_triangles=True,
            epsilon=BVH_EPSILON,
        )
    finally:
        evaluated.to_mesh_clear()


def build_pairs(objects):
    hand = sorted(
        (
            obj
            for obj in objects
            if obj.name.startswith("TEMP_Hand_")
            and obj.type == "MESH"
        ),
        key=lambda obj: obj.name,
    )
    finger_meshes = [
        obj
        for obj in hand
        if any(
            obj.name.startswith("TEMP_Hand_{}_".format(name))
            for name in ("Index", "Middle", "Ring", "Little", "Thumb")
        )
    ]
    blades = [
        bpy.data.objects.get("TEMP_Scissors_Upper_Blade"),
        bpy.data.objects.get("TEMP_Scissors_Lower_Blade"),
    ]
    loops = [
        bpy.data.objects.get("TEMP_Scissors_Handle_Loop_1"),
        bpy.data.objects.get("TEMP_Scissors_Handle_Loop_2"),
    ]
    head = bpy.data.objects.get("TEMP_Mannequin_Head")
    neck = bpy.data.objects.get("TEMP_Mannequin_Neck")
    cap = bpy.data.objects.get("TEMP_Hair_Cap")
    lock = bpy.data.objects.get("TEMP_Distinct_Hair_Lock")
    strands = sorted(
        (
            obj
            for obj in objects
            if obj.name.startswith("TEMP_Hair_Lock_Strand_")
            and obj.type == "MESH"
        ),
        key=lambda obj: obj.name,
    )

    required = blades + loops + [head, neck, cap, lock]
    missing = [obj for obj in required if obj is None]
    if missing:
        raise RuntimeError("Required interaction object is missing from the scene.")

    pairs = []
    for blade in blades:
        for hand_obj in hand:
            pairs.append(("blade_hand", blade, hand_obj))
        pairs.append(("blade_head", blade, head))
        pairs.append(("blade_neck", blade, neck))
        for hair_obj in [lock] + strands:
            pairs.append(("blade_hair", blade, hair_obj))
    for loop in loops:
        for finger in finger_meshes:
            pairs.append(("loop_finger", loop, finger))
    for hand_obj in hand:
        for target in [head, cap, lock] + strands:
            pairs.append(("hand_head_hair", hand_obj, target))
    return pairs


def main():
    args = parse_arguments()
    scene = bpy.context.scene
    if scene.frame_start != FRAME_START or scene.frame_end != FRAME_END:
        raise RuntimeError(
            "Expected frames {}-{}, got {}-{}.".format(
                FRAME_START,
                FRAME_END,
                scene.frame_start,
                scene.frame_end,
            )
        )

    objects = list(scene.objects)
    pairs = build_pairs(objects)
    pair_reports = {
        (category, first.name, second.name): {
            "category": category,
            "object_a": first.name,
            "object_b": second.name,
            "overlap_by_frame": [],
        }
        for category, first, second in pairs
    }

    started = time.perf_counter()
    for frame in range(FRAME_START, FRAME_END + 1):
        scene.frame_set(frame)
        depsgraph = bpy.context.evaluated_depsgraph_get()
        trees = {}
        for category, first, second in pairs:
            for obj in (first, second):
                if obj.name not in trees:
                    trees[obj.name] = evaluated_tree(obj, depsgraph)
            first_tree = trees[first.name]
            second_tree = trees[second.name]
            if first_tree is None or second_tree is None:
                count = 0
            else:
                count = len(first_tree.overlap(second_tree))
            if count:
                pair_reports[
                    (category, first.name, second.name)
                ]["overlap_by_frame"].append(
                    {
                        "frame": frame,
                        "triangle_pair_count": count,
                        "classification": (
                            "intended_contact"
                            if category == "blade_hair"
                            and CONTACT_START <= frame <= CONTACT_END
                            else "unexpected_overlap_candidate"
                        ),
                    }
                )

    contact_frames = set(range(CONTACT_START, CONTACT_END + 1))
    unexpected = []
    observed_contact_frames = set()
    for report in pair_reports.values():
        category = report["category"]
        rows = report["overlap_by_frame"]
        frames = [row["frame"] for row in rows]
        report["frame_ranges"] = compress_ranges(frames)
        report["max_triangle_pair_count"] = max(
            (row["triangle_pair_count"] for row in rows),
            default=0,
        )
        if category == "blade_hair":
            observed_contact_frames.update(
                frame for frame in frames if frame in contact_frames
            )
        unexpected.extend(
            (report["object_a"], report["object_b"], row)
            for row in rows
            if row["classification"] == "unexpected_overlap_candidate"
        )

    missing_contact_frames = sorted(contact_frames - observed_contact_frames)
    passed = not unexpected and observed_contact_frames == contact_frames
    report = {
        "blender_version": bpy.app.version_string,
        "scene_file": bpy.data.filepath,
        "frame_count": FRAME_END - FRAME_START + 1,
        "frame_start": FRAME_START,
        "frame_end": FRAME_END,
        "contact_frames": [CONTACT_START, CONTACT_END],
        "observed_blade_hair_contact_frames": sorted(observed_contact_frames),
        "missing_expected_contact_frames": missing_contact_frames,
        "bvh_epsilon": BVH_EPSILON,
        "pair_count": len(pair_reports),
        "pair_summaries": list(pair_reports.values()),
        "unexpected_overlap_candidate_count": len(unexpected),
        "unexpected_overlap_candidates": [
            {
                "object_a": first,
                "object_b": second,
                **row,
            }
            for first, second, row in unexpected
        ],
        "elapsed_seconds": round(time.perf_counter() - started, 2),
        "interpretation": (
            "Counts are evaluated-world-space BVH triangle-pair surface overlaps. "
            "They identify geometric intersection candidates, not signed penetration "
            "depth or artistic intent. Blade/hair overlaps are classified as intended "
            "only inside the declared closure interval; all other overlaps require "
            "visual triage and are treated as validation failures."
        ),
        "passed": passed,
    }
    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(json.dumps(report, indent=2), encoding="utf-8")
    print(
        "PHASE4_3_COLLISION_AUDIT",
        json.dumps(
            {
                "passed": passed,
                "pair_count": report["pair_count"],
                "observed_blade_hair_contact_frames": report[
                    "observed_blade_hair_contact_frames"
                ],
                "missing_expected_contact_frames": missing_contact_frames,
                "unexpected_overlap_candidate_count": report[
                    "unexpected_overlap_candidate_count"
                ],
                "elapsed_seconds": report["elapsed_seconds"],
            },
            sort_keys=True,
        ),
    )
    if not passed:
        raise SystemExit(2)


if __name__ == "__main__":
    main()
