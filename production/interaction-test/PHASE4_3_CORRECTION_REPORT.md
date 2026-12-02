# Phase 4.3 Correction Report

## Result

The v3 interaction test rendered and passed the all-frame collision audit in Blender 5.3.0. This is a temporary mechanics proxy, not a finished salon film or approval to begin Phase 5.

## Interaction and camera

- The hand root translates through approach, contact, and withdrawal; the wrist and independently posed finger bones are keyed separately.
- The scissors are parented to the palm, with a visible blade closure at frames 40-42 and release afterward.
- The 100 mm camera is locked; focus distance changes subtly during the contact interval.
- The selected lock and five strands use restrained shape-key deflection with a delayed return. This is not a physical hair simulation.

## Render validation

- Blender: 5.3.0; engine: BLENDER_EEVEE; resolution: 1920 x 1080; rate: 30 fps.
- Sequence: 72 newly rendered PNGs, frames 0001-0072, 1920 x 1080; missing or extra frames: none.
- Freshness: clean staging directory and per-file modification timestamps checked after render start.
- Elapsed render time: 421.90 seconds; average: 5.86 seconds per frame.
- Peak working set: 3349.5 MB; current working set after render: 2199.8 MB.
- The contact sheet samples frames 1, 18, 24, 30, 37, 40, 44, 52, and 72; frame 40 is also saved as the contact still.

## Collision audit

- Evaluated all 72 frames against 216 object pairs (15552 pair/frame checks), using evaluated world-space geometry and zero BVH epsilon.
- Intended blade/hair contact was observed on frames 40, 41, 42; expected frames: 40-42; missing expected frames: none.
- Unexpected overlap candidates: 0.
- Triangle-pair counts below are surface-overlap candidates, not signed penetration depths. The JSON audit contains the complete per-object/per-frame report.

| Object pair | Frames | Triangle-pair candidates by frame |
| --- | --- | --- |
| TEMP_Scissors_Lower_Blade vs TEMP_Hair_Lock_Strand_01 | 40, 41, 42 | 40: 4, 41: 4, 42: 4 |

## Remaining limitations

- The hand, head, scissors, and hair are procedural stylized proxy geometry. The pose is not a realistic human stylist or production-ready character.
- Hair response is a simple shape-key bend and delayed return; there is no strand simulation, actual cut, or removed-hair geometry.
- BVH results indicate triangle-surface overlap candidates only. They do not prove visual quality or physical penetration depth; the contact sheet and individual frames remain the visual reference.

## Deliverables

- Scene: `interaction_test_v3.blend`
- Fresh preview sequence, contact still, contact sheet, metrics, and collision JSON: `previews-v3/`
- Builder: `scripts/build_interaction_test_v3.py`
- Validator: `scripts/validate_interaction_v3.py`
