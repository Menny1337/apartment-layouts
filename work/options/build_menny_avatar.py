"""Build Menny's Walk-mode avatar GLB by grafting the approved 10:30 head
from Menny.blend onto the rigged Rocketbox body in avatar_orig.glb.

Run with Blender 5.x CLI:
  /Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup \
    -P work/options/build_menny_avatar.py -- \
    --base-avatar /path/to/avatar_orig.glb \
    --menny-blend /Users/menny/Documents/Codex/2026-12-25/create-a-realistic-3d-model-of/outputs/Menny.blend \
    --out work/options/avatar.glb \
    --preview-dir /path/to/preview_dir

Does NOT modify Menny.blend or read any private reference photos.
"""
import argparse
import math
import os
import sys
import time
from pathlib import Path

import bmesh
import bpy
import numpy as np
from mathutils import Vector, kdtree
from mathutils.bvhtree import BVHTree


def parse_args():
    argv = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
    p = argparse.ArgumentParser()
    p.add_argument("--base-avatar", required=True)
    p.add_argument("--menny-blend", required=True)
    p.add_argument("--out", required=True)
    p.add_argument("--preview-dir", default="")
    p.add_argument("--head-tris", type=int, default=13500)
    p.add_argument("--eye-tris", type=int, default=360)
    p.add_argument("--tex-size", type=int, default=1280)
    p.add_argument("--normal-size", type=int, default=1024)
    p.add_argument("--hair-tex-size", type=int, default=1024)
    p.add_argument("--slim", type=float, default=1.0, help="0=original Rocketbox physique, 1=leaner proportions")
    return p.parse_args(argv)


def gauss_1d(arr, sigma, axis):
    rad = int(math.ceil(sigma * 2.5))
    k = np.exp(-0.5 * (np.arange(-rad, rad + 1, dtype=np.float32) / sigma) ** 2)
    k /= k.sum()
    pad_w = [(0, 0)] * arr.ndim
    pad_w[axis] = (rad, rad)
    padded = np.pad(arr, pad_w, mode="edge")
    out = np.zeros_like(arr)
    for i, w in enumerate(k):
        sl = [slice(None)] * arr.ndim
        sl[axis] = slice(i, i + arr.shape[axis])
        out += w * padded[tuple(sl)]
    return out


def slim_body_and_rig(arm, body_obj, amount=1.0):
    """Slim AvatarBody and matching Bip01 limb bones consistently in world space
    (meters, facing -Y, +Z up, +X avatar-left) without touching the head.
    """
    if amount <= 0.0:
        return
    d = body_obj.data
    n_v = len(d.vertices)
    mw = np.array(body_obj.matrix_world, dtype=np.float64)
    inv_mw = np.linalg.inv(mw)
    vs = np.empty(n_v * 3, dtype=np.float32)
    d.vertices.foreach_get("co", vs)
    wvs = vs.reshape(-1, 3).astype(np.float64) @ mw[:3, :3].T + mw[:3, 3]

    def slice_span(pts, z0, tol=0.03):
        s = pts[np.abs(pts[:, 2] - z0) < tol]
        return (s[:, 0].max() - s[:, 0].min()) if len(s) else 0.0

    before_stats = (
        slice_span(wvs, 1.42),
        slice_span(wvs[np.abs(wvs[:, 0]) < 0.175], 1.32),
        slice_span(wvs[np.abs(wvs[:, 0]) < 0.175], 1.18),
    )

    amw = np.array(arm.matrix_world, dtype=np.float64)

    def bone_wpos(name):
        hl = np.array(arm.data.bones[name].head_local, dtype=np.float64)
        return hl @ amw[:3, :3].T + amw[:3, 3]

    b_pelvis = bone_wpos("Bip01 Pelvis")
    b_spine = bone_wpos("Bip01 Spine")
    b_spine1 = bone_wpos("Bip01 Spine1")
    b_spine2 = bone_wpos("Bip01 Spine2")
    b_neck = bone_wpos("Bip01 Neck")
    spine_pts = np.stack([b_pelvis, b_spine, b_spine1, b_spine2, b_neck], axis=0)

    def lerp_s(s):
        return 1.0 + amount * (s - 1.0)

    shift_arm = 0.018 * amount
    shift_leg = 0.008 * amount

    # Classify per-vertex skin weights into torso / left-arm / right-arm / left-leg / right-leg
    vg_names = [g.name for g in body_obj.vertex_groups]
    w_torso = np.zeros(n_v, dtype=np.float64)
    w_la = np.zeros(n_v, dtype=np.float64)
    w_ra = np.zeros(n_v, dtype=np.float64)
    w_ll = np.zeros(n_v, dtype=np.float64)
    w_rl = np.zeros(n_v, dtype=np.float64)
    w_lh = np.zeros(n_v, dtype=np.float64)
    w_rh = np.zeros(n_v, dtype=np.float64)

    for v in d.vertices:
        vi = v.index
        for ge in v.groups:
            nm = vg_names[ge.group]
            wt = ge.weight
            if wt <= 0.0:
                continue
            if "L Clavicle" in nm:
                w_torso[vi] += 0.5 * wt
                w_la[vi] += 0.5 * wt
            elif "R Clavicle" in nm:
                w_torso[vi] += 0.5 * wt
                w_ra[vi] += 0.5 * wt
            elif "L UpperArm" in nm or "L Forearm" in nm or "L Hand" in nm or "L Finger" in nm:
                w_la[vi] += wt
                if "L Hand" in nm or "L Finger" in nm:
                    w_lh[vi] += wt
            elif "R UpperArm" in nm or "R Forearm" in nm or "R Hand" in nm or "R Finger" in nm:
                w_ra[vi] += wt
                if "R Hand" in nm or "R Finger" in nm:
                    w_rh[vi] += wt
            elif "L Thigh" in nm or "L Calf" in nm or "L Foot" in nm or "L Toe" in nm:
                w_ll[vi] += wt
            elif "R Thigh" in nm or "R Calf" in nm or "R Foot" in nm or "R Toe" in nm:
                w_rl[vi] += wt
            else:
                w_torso[vi] += wt

    w_sum = w_torso + w_la + w_ra + w_ll + w_rl
    fallback = w_sum < 1e-6
    w_torso[fallback] = 1.0
    w_sum[fallback] = 1.0
    w_torso /= w_sum
    w_la /= w_sum
    w_ra /= w_sum
    w_ll /= w_sum
    w_rl /= w_sum

    # 1. Torso transform around centerline x=0 and spine y(z)
    z = wvs[:, 2]
    y_c = np.interp(z, spine_pts[:, 2], spine_pts[:, 1])
    sx = lerp_s(np.interp(z, [0.82, 0.96, 1.16, 1.34, 1.44, 1.50, 1.56], [0.91, 0.90, 0.89, 0.88, 0.88, 0.93, 0.95]))
    sy = lerp_s(np.interp(z, [0.82, 0.96, 1.16, 1.34, 1.44, 1.50, 1.56], [0.92, 0.91, 0.90, 0.88, 0.89, 0.95, 0.97]))
    p_torso = wvs.copy()
    p_torso[:, 0] = wvs[:, 0] * sx
    p_torso[:, 1] = y_c + (wvs[:, 1] - y_c) * sy
    p_torso[:, 2] = wvs[:, 2] - 0.0045 * amount * smoothstep(1.42, 1.50, z) * smoothstep(0.085, 0.165, np.abs(wvs[:, 0]))

    def proj_seg(pts, a, b):
        ab = b - a
        denom = max(float(np.dot(ab, ab)), 1e-12)
        t = np.clip(((pts - a[None, :]) @ ab) / denom, 0.0, 1.0)
        q = a[None, :] + t[:, None] * ab[None, :]
        dist = np.linalg.norm(pts - q, axis=1)
        return t, q, dist

    # 2. Arm transform around UpperArm->Forearm->Hand polyline
    def slim_arm(prefix, side, w_hand):
        p0 = bone_wpos(f"Bip01 {prefix} UpperArm")
        p1 = bone_wpos(f"Bip01 {prefix} Forearm")
        p2 = bone_wpos(f"Bip01 {prefix} Hand")
        t1, q1, d1 = proj_seg(wvs, p0, p1)
        t2, q2, d2 = proj_seg(wvs, p1, p2)
        use2 = d2 < d1
        q = np.where(use2[:, None], q2, q1)
        rad_s = np.where(
            use2,
            lerp_s(np.interp(t2, [0.0, 0.8, 1.0], [0.86, 0.90, 0.90])),
            lerp_s(0.84),
        )
        p_limb = q + (wvs - q) * rad_s[:, None]
        p_h = p2[None, :] + (wvs - p2[None, :]) * lerp_s(0.95)
        hm = (w_hand > 0.5)[:, None]
        p_out = np.where(hm, p_h, p_limb)
        p_out[:, 0] -= side * shift_arm
        return p_out

    p_la = slim_arm("L", +1.0, w_lh)
    p_ra = slim_arm("R", -1.0, w_rh)

    # 3. Leg transform around Thigh->Calf->Foot polyline (keeps sneakers flat at z=0)
    def slim_leg(prefix, side):
        p0 = bone_wpos(f"Bip01 {prefix} Thigh")
        p1 = bone_wpos(f"Bip01 {prefix} Calf")
        p2 = bone_wpos(f"Bip01 {prefix} Foot")
        t1, q1, d1 = proj_seg(wvs, p0, p1)
        t2, q2, d2 = proj_seg(wvs, p1, p2)
        use2 = d2 < d1
        q = np.where(use2[:, None], q2, q1)
        calf_s = lerp_s(np.interp(z, [0.10, 0.14, 0.45], [0.97, 0.97, 0.92]))
        rad_s = np.where(use2, calf_s, lerp_s(0.90))
        p_out = q + (wvs - q) * rad_s[:, None]
        p_out[:, 2] = wvs[:, 2]
        p_out[:, 0] -= side * shift_leg
        return p_out

    p_ll = slim_leg("L", +1.0)
    p_rl = slim_leg("R", -1.0)

    wvs_new = (
        w_torso[:, None] * p_torso
        + w_la[:, None] * p_la
        + w_ra[:, None] * p_ra
        + w_ll[:, None] * p_ll
        + w_rl[:, None] * p_rl
    )
    vs_new = ((wvs_new - mw[:3, 3]) @ inv_mw[:3, :3].T).astype(np.float32)
    d.vertices.foreach_set("co", vs_new.ravel())
    d.update()

    # Shift matching Bip01 edit bones identically (preserves bone orientations and rolls)
    bpy.ops.object.select_all(action="DESELECT")
    arm.select_set(True)
    bpy.context.view_layer.objects.active = arm
    bpy.ops.object.mode_set(mode="EDIT")
    arm_inv3 = arm.matrix_world.inverted().to_3x3()
    d_l_arm = arm_inv3 @ Vector((-shift_arm, 0.0, 0.0))
    d_r_arm = arm_inv3 @ Vector((+shift_arm, 0.0, 0.0))
    d_l_leg = arm_inv3 @ Vector((-shift_leg, 0.0, 0.0))
    d_r_leg = arm_inv3 @ Vector((+shift_leg, 0.0, 0.0))
    for eb in arm.data.edit_bones:
        nm = eb.name
        if nm in ("Bip01 L UpperArm", "Bip01 L Forearm", "Bip01 L Hand") or nm.startswith("Bip01 L Finger"):
            eb.head += d_l_arm
            eb.tail += d_l_arm
        elif nm in ("Bip01 R UpperArm", "Bip01 R Forearm", "Bip01 R Hand") or nm.startswith("Bip01 R Finger"):
            eb.head += d_r_arm
            eb.tail += d_r_arm
        elif nm in ("Bip01 L Thigh", "Bip01 L Calf", "Bip01 L Foot", "Bip01 L Toe0"):
            eb.head += d_l_leg
            eb.tail += d_l_leg
        elif nm in ("Bip01 R Thigh", "Bip01 R Calf", "Bip01 R Foot", "Bip01 R Toe0"):
            eb.head += d_r_leg
            eb.tail += d_r_leg
        elif nm == "Bip01 L Clavicle":
            eb.head += 0.35 * d_l_arm
            eb.tail += 0.35 * d_l_arm
        elif nm == "Bip01 R Clavicle":
            eb.head += 0.35 * d_r_arm
            eb.tail += 0.35 * d_r_arm
    bpy.ops.object.mode_set(mode="OBJECT")
    bpy.context.view_layer.update()

    after_stats = (
        slice_span(wvs_new, 1.42),
        slice_span(wvs_new[np.abs(wvs_new[:, 0]) < 0.175], 1.32),
        slice_span(wvs_new[np.abs(wvs_new[:, 0]) < 0.175], 1.18),
    )
    print(
        f"Slimmed AvatarBody (amount={amount:.2f}): "
        f"shoulders {before_stats[0]*100:.1f}->{after_stats[0]*100:.1f} cm, "
        f"chest {before_stats[1]*100:.1f}->{after_stats[1]*100:.1f} cm, "
        f"waist {before_stats[2]*100:.1f}->{after_stats[2]*100:.1f} cm"
    )


def unify_body_skin_texture(body_obj, target_skin_lin, tmp_dir):
    """Match AvatarBody bare arm/hand skin tone to Menny's unified face/neck tone
    and add subtle multi-scale skin micro-texture to both color and normal maps.
    """
    im = bpy.data.images.get("body_final")
    if not im:
        return
    h, w = im.size[1], im.size[0]
    px = np.array(im.pixels[:], dtype=np.float32).reshape(h, w, 4)
    rgb_lin = srgb_to_lin(px[..., :3])

    # Build UV mask strictly from bare arm/hand triangles (protects shirt, jeans, watch, shoes)
    d = body_obj.data
    d.calc_loop_triangles()
    vg_names = [g.name for g in body_obj.vertex_groups]
    is_limb_v = np.zeros(len(d.vertices), dtype=bool)
    for v in d.vertices:
        arm_w = 0.0
        for ge in v.groups:
            nm = vg_names[ge.group]
            if any(k in nm for k in ("UpperArm", "Forearm", "Hand", "Finger")):
                arm_w += ge.weight
        is_limb_v[v.index] = arm_w > 0.5

    lt_v = np.empty(len(d.loop_triangles) * 3, np.int32)
    d.loop_triangles.foreach_get("vertices", lt_v)
    lt_v = lt_v.reshape(-1, 3)
    lt_l = np.empty(len(d.loop_triangles) * 3, np.int32)
    d.loop_triangles.foreach_get("loops", lt_l)
    lt_l = lt_l.reshape(-1, 3)
    uvs = np.empty(len(d.loops) * 2, np.float32)
    d.uv_layers[0].data.foreach_get("uv", uvs)
    uvs = uvs.reshape(-1, 2)

    limb_uv = np.zeros((h, w), dtype=np.float32)
    for ti in range(len(lt_v)):
        vi = lt_v[ti]
        if not is_limb_v[vi].all():
            continue
        uvt = uvs[lt_l[ti]] * np.array([w - 1, h - 1], np.float32)
        x0 = max(0, int(math.floor(uvt[:, 0].min())))
        x1 = min(w - 1, int(math.ceil(uvt[:, 0].max())))
        y0 = max(0, int(math.floor(uvt[:, 1].min())))
        y1 = min(h - 1, int(math.ceil(uvt[:, 1].max())))
        if x1 < x0 or y1 < y0:
            continue
        p0, p1, p2 = uvt[0], uvt[1], uvt[2]
        denom = (p1[1] - p2[1]) * (p0[0] - p2[0]) + (p2[0] - p1[0]) * (p0[1] - p2[1])
        if abs(denom) < 1e-6:
            continue
        gx, gy = np.meshgrid(np.arange(x0, x1 + 1, dtype=np.float32), np.arange(y0, y1 + 1, dtype=np.float32))
        w0 = ((p1[1] - p2[1]) * (gx - p2[0]) + (p2[0] - p1[0]) * (gy - p2[1])) / denom
        w1 = ((p2[1] - p0[1]) * (gx - p2[0]) + (p0[0] - p2[0]) * (gy - p2[1])) / denom
        w2 = 1.0 - w0 - w1
        ins = (w0 >= -0.01) & (w1 >= -0.01) & (w2 >= -0.01)
        if not ins.any():
            continue
        ys_i = np.nonzero(ins)[0] + y0
        xs_i = np.nonzero(ins)[1] + x0
        limb_uv[ys_i, xs_i] = 1.0

    # Restrict further to warm bare-skin chroma (excludes dark shirt sleeves and watch strap/face)
    r_c, g_c, b_c = px[..., 0], px[..., 1], px[..., 2]
    skin_chroma = (
        smoothstep(0.05, 0.11, r_c - g_c)
        * smoothstep(0.02, 0.08, g_c - b_c)
        * smoothstep(0.32, 0.44, r_c)
    )
    skin_mask = limb_uv * skin_chroma
    sample_sel = skin_mask > 0.65
    if not sample_sel.any():
        print("Warning: no body skin pixels matched for re-grading")
        return

    body_med_lin = np.median(rgb_lin[sample_sel], axis=0)
    ratio = np.clip(target_skin_lin / np.maximum(body_med_lin, 0.02), 0.68, 1.38)
    print(
        f"Body skin match: orig sRGB={np.round(lin_to_srgb(body_med_lin),3).tolist()} -> "
        f"target={np.round(lin_to_srgb(target_skin_lin),3).tolist()}, gain={np.round(ratio,3).tolist()}"
    )

    mask_soft = np.clip(gauss_1d(gauss_1d(skin_mask, 2.0, 0), 2.0, 1), 0.0, 1.0) * limb_uv
    gain = 1.0 + (ratio - 1.0) * 0.94
    graded = rgb_lin * gain[None, None, :]

    # Add subtle multi-scale skin micro-texture (pores + fine tonal variation) matching the face!
    rng = np.random.default_rng(2026)
    noise_fine = rng.normal(0.0, 1.0, (h, w)).astype(np.float32)
    noise_pores = gauss_1d(gauss_1d(noise_fine, 0.9, 0), 0.9, 1)
    noise_med = gauss_1d(gauss_1d(noise_fine, 4.5, 0), 4.5, 1)
    skin_grain = 1.0 + 0.028 * noise_pores + 0.035 * noise_med
    graded = np.clip(graded * skin_grain[..., None], 0.0, 1.0)

    out_lin = rgb_lin * (1.0 - mask_soft[..., None]) + graded * mask_soft[..., None]
    out_srgb = lin_to_srgb(out_lin)
    new_im = save_np_image("body_final_matched", out_srgb, "sRGB", tmp_dir / "body_final_matched.jpg")
    for mat in body_obj.data.materials:
        if mat and mat.use_nodes:
            for n in mat.node_tree.nodes:
                if n.type == "TEX_IMAGE" and n.image == im:
                    n.image = new_im

    # Add subtle pore relief onto body_normal over the exact same bare skin mask
    nm_im = bpy.data.images.get("body_normal")
    if nm_im:
        nh, nw = nm_im.size[1], nm_im.size[0]
        npx = np.array(nm_im.pixels[:], dtype=np.float32).reshape(nh, nw, 4)[..., :3]
        if (nh, nw) != (h, w):
            ys = np.clip(np.linspace(0, h - 1, nh).astype(np.int32), 0, h - 1)
            xs = np.clip(np.linspace(0, w - 1, nw).astype(np.int32), 0, w - 1)
            n_mask = mask_soft[np.ix_(ys, xs)]
            n_tex = noise_pores[np.ix_(ys, xs)]
        else:
            n_mask = mask_soft
            n_tex = noise_pores
        dy, dx = np.gradient(n_tex)
        nvec = npx * 2.0 - 1.0
        nvec[..., 0] -= dx * 0.14 * n_mask
        nvec[..., 1] -= dy * 0.14 * n_mask
        nlen = np.maximum(np.linalg.norm(nvec, axis=-1, keepdims=True), 1e-6)
        new_nm = save_np_image("body_normal_matched", nvec / nlen * 0.5 + 0.5, "Non-Color", tmp_dir / "body_normal_matched.jpg")
        for mat in body_obj.data.materials:
            if mat and mat.use_nodes:
                for n in mat.node_tree.nodes:
                    if n.type == "TEX_IMAGE" and n.image == nm_im:
                        n.image = new_nm


def smoothstep(a, b, x):
    diff = b - a
    safe = np.where(np.abs(diff) < 1e-8, 1e-8, diff)
    t = np.clip((x - a) / safe, 0.0, 1.0)
    return t * t * (3.0 - 2.0 * t)


def srgb_to_lin(c):
    c = np.clip(c, 0.0, 1.0)
    return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)


def lin_to_srgb(c):
    c = np.clip(c, 0.0, 1.0)
    return np.where(c <= 0.0031308, c * 12.92, 1.055 * (c ** (1.0 / 2.4)) - 0.055)


def world_verts(obj):
    d = obj.data
    vs = np.empty(len(d.vertices) * 3, np.float32)
    d.vertices.foreach_get("co", vs)
    vs = vs.reshape(-1, 3)
    mw = np.array(obj.matrix_world, dtype=np.float32)
    return vs @ mw[:3, :3].T + mw[:3, 3]


def open_boundary_verts(mesh):
    ec = {}
    for p in mesh.polygons:
        vv = p.vertices
        n = len(vv)
        for i in range(n):
            e = (vv[i], vv[(i + 1) % n])
            e = (e[0], e[1]) if e[0] < e[1] else (e[1], e[0])
            ec[e] = ec.get(e, 0) + 1
    return sorted(set(k for e, c in ec.items() if c == 1 for k in e))


def connected_components(mesh):
    bm = bmesh.new()
    bm.from_mesh(mesh)
    bm.verts.ensure_lookup_table()
    visited = set()
    comps = []
    for v in bm.verts:
        if v.index in visited:
            continue
        stack = [v]
        comp = []
        visited.add(v.index)
        while stack:
            cur = stack.pop()
            comp.append(cur.index)
            for e in cur.link_edges:
                o = e.other_vert(cur)
                if o.index not in visited:
                    visited.add(o.index)
                    stack.append(o)
        comps.append(comp)
    bm.free()
    comps.sort(key=len, reverse=True)
    return comps


def sample_body_skin_srgb(body_obj):
    im = bpy.data.images.get("body_final")
    if not im:
        return np.array([0.733, 0.490, 0.353], np.float32)
    w, h = im.size
    px = np.array(im.pixels[:], dtype=np.float32).reshape(h, w, 4)
    wvs = world_verts(body_obj)
    d = body_obj.data
    lvi = np.empty(len(d.loops), np.int32)
    d.loops.foreach_get("vertex_index", lvi)
    uvs = np.empty(len(d.loops) * 2, np.float32)
    d.uv_layers[0].data.foreach_get("uv", uvs)
    uvs = uvs.reshape(-1, 2)
    # Sample bare forearms where lighting in Rocketbox texture is uniform
    arm_mask = (wvs[lvi, 2] > 1.04) & (wvs[lvi, 2] < 1.24) & (np.abs(wvs[lvi, 0]) > 0.16)
    auvs = uvs[arm_mask]
    xs = np.clip((auvs[:, 0] * (w - 1)).astype(np.int32), 0, w - 1)
    ys = np.clip((auvs[:, 1] * (h - 1)).astype(np.int32), 0, h - 1)
    cols = px[ys, xs, :3]
    # Filter out watch strap (dark pixels)
    lum = cols @ np.array([0.299, 0.587, 0.114], np.float32)
    skin_cols = cols[lum > 0.38]
    med = np.median(skin_cols, axis=0)
    print(f"Body forearm skin median (raw image pixels): {np.round(med, 4).tolist()}")
    return med


def build_collar_lookup(collar_wvs):
    """Build smooth angular lookup for Rocketbox crew-neck collar loop."""
    c_xy = collar_wvs[:, :2].mean(axis=0)
    ang = np.arctan2(collar_wvs[:, 0] - c_xy[0], -(collar_wvs[:, 1] - c_xy[1]))
    rad = np.hypot(collar_wvs[:, 0] - c_xy[0], collar_wvs[:, 1] - c_xy[1])
    zs = collar_wvs[:, 2]
    order = np.argsort(ang)
    ang = ang[order]
    rad = rad[order]
    zs = zs[order]
    # Wrap periodically
    ang_w = np.r_[ang - 2 * math.pi, ang, ang + 2 * math.pi]
    rad_w = np.r_[rad, rad, rad]
    z_w = np.r_[zs, zs, zs]

    def query(xy):
        a = np.arctan2(xy[:, 0] - c_xy[0], -(xy[:, 1] - c_xy[1]))
        r = np.interp(a, ang_w, rad_w)
        z = np.interp(a, ang_w, z_w)
        return c_xy, a, r, z

    return query


def rasterize_curve_points_to_uv(
    curve_objs,
    target_obj,
    uv_layer_name,
    width,
    height,
    colors_linear,
    out_rgb,
    out_alpha,
    out_height,
    rad_mult=1.0,
    max_dist=0.012,
    height_alpha_fn=None,
    clip_mask_fn=None,
):
    """Project 3D curve points onto target_obj's UV atlas via BVH nearest surface.
    Vectorized splatting in UV space gives silky anti-aliased hair/beard/brow baking
    with zero Cycles ray-miss noise or WebGL sub-pixel shimmer.
    """
    d = target_obj.data
    d.calc_loop_triangles()
    v_co = np.empty(len(d.vertices) * 3, np.float32)
    d.vertices.foreach_get("co", v_co)
    v_co = v_co.reshape(-1, 3)
    tris = np.empty(len(d.loop_triangles) * 3, np.int32)
    d.loop_triangles.foreach_get("vertices", tris)
    tris = tris.reshape(-1, 3)
    tri_loops = np.empty(len(d.loop_triangles) * 3, np.int32)
    d.loop_triangles.foreach_get("loops", tri_loops)
    tri_loops = tri_loops.reshape(-1, 3)
    uv_all = np.empty(len(d.loops) * 2, np.float32)
    d.uv_layers[uv_layer_name].data.foreach_get("uv", uv_all)
    uv_all = uv_all.reshape(-1, 2)
    tri_uvs = uv_all[tri_loops]  # (T, 3, 2)
    tri_pts = v_co[tris]  # (T, 3, 3)
    bvh = BVHTree.FromPolygons(v_co.tolist(), tris.tolist(), all_triangles=True)

    # Estimate local UV pixels per world meter for realistic splat radius
    du1 = tri_uvs[:, 1] - tri_uvs[:, 0]
    du2 = tri_uvs[:, 2] - tri_uvs[:, 0]
    uv_area = np.abs(du1[:, 0] * du2[:, 1] - du1[:, 1] * du2[:, 0]) * 0.5
    e1 = tri_pts[:, 1] - tri_pts[:, 0]
    e2 = tri_pts[:, 2] - tri_pts[:, 0]
    w_area = np.linalg.norm(np.cross(e1, e2), axis=1) * 0.5
    tri_ppm = np.sqrt(np.clip(uv_area / np.maximum(w_area, 1e-12), 0.0, 1e9)) * math.sqrt(width * height)

    total_splats = 0
    for ob in curve_objs:
        cd = ob.data
        mat_name = ob.data.materials[0].name if ob.data.materials else ""
        col = colors_linear.get(mat_name, np.array([0.02, 0.015, 0.012], np.float32))
        n_pts = len(cd.points)
        if n_pts == 0:
            continue
        pos = np.empty(n_pts * 3, np.float32)
        cd.points.foreach_get("position", pos)
        pos = pos.reshape(-1, 3)
        mw = np.array(ob.matrix_world, dtype=np.float32)
        pos = pos @ mw[:3, :3].T + mw[:3, 3]
        if "radius" in cd.attributes:
            rad = np.empty(n_pts, np.float32)
            cd.attributes["radius"].data.foreach_get("value", rad)
        else:
            rad = np.full(n_pts, 0.000045, np.float32)

        # Sample curve points (every point for short beard/brow/fade curves -> ultra fast!)
        p_all = pos
        r_all = rad * rad_mult
        if clip_mask_fn is not None:
            keep = clip_mask_fn(p_all)
            p_all = p_all[keep]
            r_all = r_all[keep]
        if len(p_all) == 0:
            continue

        # Sort farthest -> nearest so front/outer strands sit naturally on top of deeper strands
        hits_uv = []
        hits_dist = []
        hits_rad = []
        n_miss = 0
        for i in range(len(p_all)):
            p = p_all[i]
            loc, norm, ti, dist = bvh.find_nearest(Vector((float(p[0]), float(p[1]), float(p[2]))), max_dist)
            if ti is None:
                n_miss += 1
                continue
            a, b, c = tri_pts[ti]
            # Barycentric coords
            v0 = b - a
            v1 = c - a
            v2 = np.array([loc.x, loc.y, loc.z], np.float32) - a
            d00 = float(np.dot(v0, v0))
            d01 = float(np.dot(v0, v1))
            d11 = float(np.dot(v1, v1))
            d20 = float(np.dot(v2, v0))
            d21 = float(np.dot(v2, v1))
            denom = d00 * d11 - d01 * d01
            if abs(denom) < 1e-16:
                continue
            bv = (d11 * d20 - d01 * d21) / denom
            bw = (d00 * d21 - d01 * d20) / denom
            bu = 1.0 - bv - bw
            if bu < -0.05 or bv < -0.05 or bw < -0.05:
                continue
            uv = bu * tri_uvs[ti, 0] + bv * tri_uvs[ti, 1] + bw * tri_uvs[ti, 2]
            px_r = max(0.35, min(2.4, float(r_all[i]) * float(tri_ppm[ti])))
            hits_uv.append((uv[0] * (width - 1), uv[1] * (height - 1)))
            hits_dist.append(dist)
            hits_rad.append(px_r)

        if not hits_uv:
            print(f"  [{ob.name}] p_all={len(p_all)} miss={n_miss} p_range={np.round(p_all.min(0),3).tolist()}..{np.round(p_all.max(0),3).tolist()} mesh={np.round(v_co.min(0),3).tolist()}..{np.round(v_co.max(0),3).tolist()}")
            continue
        uv_px = np.array(hits_uv, dtype=np.float32)
        ds = np.array(hits_dist, dtype=np.float32)
        rs = np.array(hits_rad, dtype=np.float32)
        # Painter's blend: alpha-over onto accumulated hair layer
        alphas = np.clip(rs * 0.48, 0.08, 0.58)
        if height_alpha_fn is not None:
            alphas *= height_alpha_fn(ds)
        xs = np.round(uv_px[:, 0]).astype(np.int32)
        ys = np.round(uv_px[:, 1]).astype(np.int32)
        valid = (xs >= 0) & (xs < width) & (ys >= 0) & (ys < height)
        xs, ys, alphas, ds = xs[valid], ys[valid], alphas[valid], ds[valid]

        # Also accumulate slightly with bilinear neighbor weight for smooth anti-aliasing
        fx = uv_px[valid, 0]
        fy = uv_px[valid, 1]
        x0 = np.clip(np.floor(fx).astype(np.int32), 0, width - 2)
        y0 = np.clip(np.floor(fy).astype(np.int32), 0, height - 2)
        tx = fx - x0
        ty = fy - y0
        for ox, oy, w_arr in (
            (0, 0, (1.0 - tx) * (1.0 - ty)),
            (1, 0, tx * (1.0 - ty)),
            (0, 1, (1.0 - tx) * ty),
            (1, 1, tx * ty),
        ):
            a_splat = np.clip(alphas * w_arr * 0.9, 0.0, 0.85)
            np.add.at(out_alpha, (y0 + oy, x0 + ox), a_splat)
            np.add.at(out_rgb[..., 0], (y0 + oy, x0 + ox), a_splat * col[0])
            np.add.at(out_rgb[..., 1], (y0 + oy, x0 + ox), a_splat * col[1])
            np.add.at(out_rgb[..., 2], (y0 + oy, x0 + ox), a_splat * col[2])
            np.add.at(out_height, (y0 + oy, x0 + ox), a_splat * np.clip(ds / max_dist, 0.0, 1.0))
        total_splats += len(xs)
    return total_splats


def build_hair_shell_and_bake(
    quiff_objs,
    scalp_obj,
    head_center,
    tex_size=1024,
):
    """Build a smooth, naturally tapered opaque hair volume shell fitted to the
    exact 10:30 Quiff and fade curves above the clipper-fade line, using a
    pinch-free front-over-crown-to-nape UV sheet, and bake crisp anti-aliased
    salt-and-pepper waves + normals from all 110k curves.
    """
    t0 = time.perf_counter()
    # Natural deep espresso/umber base with restrained pewter/silver matching Portrait.png
    mat_colors = {
        "Groom · Espresso": np.array([0.013, 0.010, 0.0085], np.float32),
        "Groom · Umber": np.array([0.036, 0.027, 0.021], np.float32),
        "Groom · Pewter": np.array([0.145, 0.138, 0.130], np.float32),
        "Groom · Silver": np.array([0.295, 0.285, 0.268], np.float32),
    }
    pts_all, cols_all, dirs_all = [], [], []
    for ob in quiff_objs:
        cd = ob.data
        mname = cd.materials[0].name if cd.materials else ""
        col = mat_colors.get(mname, np.array([0.018, 0.014, 0.011], np.float32))
        n = len(cd.points)
        if n == 0:
            continue
        p = np.empty(n * 3, np.float32)
        cd.points.foreach_get("position", p)
        p = p.reshape(-1, 3)
        mw = np.array(ob.matrix_world, dtype=np.float32)
        p = p @ mw[:3, :3].T + mw[:3, 3]
        tdir = np.zeros_like(p)
        tdir[:-1] = p[1:] - p[:-1]
        tdir[-1] = tdir[-2]
        tdir /= np.maximum(np.linalg.norm(tdir, axis=1, keepdims=True), 1e-8)
        pts_all.append(p)
        cols_all.append(np.broadcast_to(col, (n, 3)).copy())
        dirs_all.append(tdir)
    P = np.vstack(pts_all)
    C = np.vstack(cols_all)
    D = np.vstack(dirs_all)
    print(f"Hair curves gathered: {len(P)} points across {len(quiff_objs)} objects")

    sd = scalp_obj.data
    sd.calc_loop_triangles()
    sv = np.empty(len(sd.vertices) * 3, np.float32)
    sd.vertices.foreach_get("co", sv)
    sv = sv.reshape(-1, 3)
    stri = np.empty(len(sd.loop_triangles) * 3, np.int32)
    sd.loop_triangles.foreach_get("vertices", stri)
    stri = stri.reshape(-1, 3)
    sbvh = BVHTree.FromPolygons(sv.tolist(), stri.tolist(), all_triangles=True)

    c = np.array(head_center, dtype=np.float32)
    rel = P - c
    R_p = np.linalg.norm(rel, axis=1)
    az = np.arctan2(rel[:, 0], -rel[:, 1])  # 0=front, +pi/2=viewer right (+X), +-pi=back
    el = np.arcsin(np.clip(rel[:, 2] / np.maximum(R_p, 1e-6), -1.0, 1.0))

    n_az, n_el = 144, 72
    az_edges = np.linspace(-math.pi, math.pi, n_az + 1)
    el_min, el_max = math.radians(-26.0), math.radians(89.5)
    el_edges = np.linspace(el_min, el_max, n_el + 1)
    az_c = 0.5 * (az_edges[:-1] + az_edges[1:])
    el_c = 0.5 * (el_edges[:-1] + el_edges[1:])
    AA, EE = np.meshgrid(az_c, el_c)
    ray_dirs = np.stack([np.sin(AA) * np.cos(EE), -np.cos(AA) * np.cos(EE), np.sin(EE)], axis=-1)

    scalp_r = np.zeros((n_el, n_az), np.float32)
    for j in range(n_el):
        for i in range(n_az):
            rd = ray_dirs[j, i]
            _, _, _, dist = sbvh.ray_cast(c.tolist(), rd.tolist(), 0.25)
            scalp_r[j, i] = dist if dist is not None else 0.088

    def blur_grid(arr, iters=2, wrap_az=True):
        out = arr.copy()
        for _ in range(iters):
            vert = np.pad(out, ((1, 1), (0, 0)), mode="edge")
            out = 0.25 * vert[:-2] + 0.5 * vert[1:-1] + 0.25 * vert[2:]
            if wrap_az:
                out = 0.25 * np.roll(out, 1, axis=1) + 0.5 * out + 0.25 * np.roll(out, -1, axis=1)
            else:
                hz = np.pad(out, ((0, 0), (1, 1)), mode="edge")
                out = 0.25 * hz[:, :-2] + 0.5 * hz[:, 1:-1] + 0.25 * hz[:, 2:]
        return out

    scalp_r_smooth = blur_grid(scalp_r, 3)

    ai = np.clip(((az + math.pi) / (2 * math.pi) * n_az).astype(np.int32), 0, n_az - 1)
    ei = np.clip(((el - el_min) / (el_max - el_min) * n_el).astype(np.int32), 0, n_el - 1)
    lin_bin = ei * n_az + ai
    hair_r = scalp_r_smooth.copy()
    hair_dens = np.zeros(n_el * n_az, np.float32)
    np.add.at(hair_dens, lin_bin, 1.0)
    hair_dens = hair_dens.reshape(n_el, n_az)

    order = np.argsort(lin_bin)
    lb_s, rp_s = lin_bin[order], R_p[order]
    uniq, start_idx, counts = np.unique(lb_s, return_index=True, return_counts=True)
    flat_hr = hair_r.ravel()
    flat_sr = scalp_r_smooth.ravel()
    for u_bin, st, cnt in zip(uniq, start_idx, counts):
        if cnt < 18:
            continue
        vals = rp_s[st : st + cnt]
        q = float(np.percentile(vals, 85))
        if q > flat_sr[u_bin] + 0.0020:
            flat_hr[u_bin] = q
    hair_r = flat_hr.reshape(n_el, n_az)
    hair_r[-1, :] = np.median(hair_r[-3:, :])
    hair_r[-2, :] = 0.5 * hair_r[-1, :] + 0.5 * np.median(hair_r[-2:, :])

    thick = np.maximum(0.0, hair_r - scalp_r_smooth)
    thick_sm = blur_grid(thick, 3)

    # Pinch-free front-over-top-to-back UV mapping calibrated to the actual curve bounds!
    def dir_to_uv_raw(dirs):
        dx, dy, dz = dirs[..., 0], dirs[..., 1], dirs[..., 2]
        arc_fb = np.arctan2(-dy, np.maximum(dz, -0.35))
        return dx, arc_fb

    dirs_p = rel / np.maximum(R_p[:, None], 1e-6)
    dx_p, arc_p = dir_to_uv_raw(dirs_p)
    # Calibrate arc_hi strictly on the CENTER forehead/crown (excludes sideburns U-shape!)
    center_crown = np.abs(dx_p) < 0.65
    arc_lo = float(np.percentile(arc_p[center_crown], 1.0)) - 0.12
    arc_hi = float(np.percentile(arc_p[center_crown], 99.0)) + 0.04
    dx_abs = float(np.percentile(np.abs(dx_p), 99.6)) + 0.04
    print(f"Hair UV calibrated (no sideburn U): arc=[{arc_lo:.3f}, {arc_hi:.3f}], |dx|<={dx_abs:.3f}")

    def dir_to_uv(dirs):
        dx, arc_fb = dir_to_uv_raw(dirs)
        u = np.clip(0.5 + (dx / dx_abs) * 0.47, 0.01, 0.99)
        v = np.clip((arc_fb - arc_lo) / max(arc_hi - arc_lo, 0.1) * 0.96 + 0.02, 0.01, 0.99)
        return u, v

    # Tuck the opaque shell gently behind Hair wisps without sharp side ridges
    front_weight = smoothstep(math.radians(72.0), math.radians(32.0), np.abs(AA))
    el_cutoff = math.radians(31.0) * front_weight + math.radians(10.0) * (1.0 - front_weight)
    side_fade = smoothstep(el_cutoff - 0.14, el_cutoff + 0.24, EE)
    vol_mask = smoothstep(0.0020, 0.0105, thick_sm) * smoothstep(10.0, 42.0, hair_dens) * side_fade
    thick_final = blur_grid(thick_sm * vol_mask, 3)

    shell_r = scalp_r_smooth + thick_final
    shell_pts = c[None, None, :] + ray_dirs * shell_r[..., None]
    back_crown = smoothstep(math.radians(46.0), math.radians(102.0), np.abs(AA)) * smoothstep(
        math.radians(22.0), math.radians(65.0), EE
    )
    # Smoothly taper rear/side shell into the scalp so profile shows a natural rounded head curve (zero shelf!)
    rear_taper = smoothstep(math.radians(52.0), math.radians(118.0), np.abs(AA))
    shoulder_lat = smoothstep(0.024, 0.066, np.abs(shell_pts[..., 0])) * back_crown
    shell_r -= shoulder_lat * 0.0082
    shell_r -= rear_taper * smoothstep(math.radians(48.0), math.radians(16.0), EE) * 0.0060
    crown_dome = smoothstep(math.radians(48.0), math.radians(80.0), EE) * smoothstep(0.050, 0.0, np.abs(shell_pts[..., 0]))
    shell_r += crown_dome * 0.0035 * smoothstep(math.radians(20.0), math.radians(88.0), np.abs(AA))
    edge_tuck = (1.0 - smoothstep(0.0018, 0.0095, thick_final)) * 0.0050
    shell_r = np.maximum(scalp_r_smooth - 0.0034, shell_r - edge_tuck)
    shell_r = blur_grid(shell_r, 3)
    keep_v = (thick_final > 0.0020) | (vol_mask > 0.20)
    for _ in range(1):
        kv = np.pad(keep_v.astype(np.float32), ((1, 1), (0, 0)), mode="edge")
        hz = np.maximum.reduce([kv[:-2], kv[1:-1], kv[2:]])
        keep_v = np.maximum.reduce([hz, np.roll(hz, 1, axis=1), np.roll(hz, -1, axis=1)]) > 0.5
    keep_v[-2:, :] = True

    step = 2
    sub_az = np.arange(0, n_az, step)
    sub_el = np.arange(0, n_el, step)
    if sub_el[-1] != n_el - 1:
        sub_el = np.append(sub_el, n_el - 1)
    m_el, m_az = len(sub_el), len(sub_az)
    rd_sub = ray_dirs[np.ix_(sub_el, sub_az)]
    pts_sub = c[None, None, :] + rd_sub * shell_r[np.ix_(sub_el, sub_az)][..., None]
    keep_sub = keep_v[np.ix_(sub_el, sub_az)]
    u_sub, v_sub = dir_to_uv(rd_sub)

    verts, uvs = [], []
    vmap = np.full((m_el, m_az), -1, dtype=np.int32)
    for j in range(m_el):
        for i in range(m_az):
            if keep_sub[j, i]:
                vmap[j, i] = len(verts)
                verts.append(pts_sub[j, i].tolist())
                uvs.append((float(u_sub[j, i]), float(v_sub[j, i])))
    faces = []
    for j in range(m_el - 1):
        for i in range(m_az):
            i2 = (i + 1) % m_az
            a, b, cc, dd = vmap[j, i], vmap[j, i2], vmap[j + 1, i2], vmap[j + 1, i]
            if a >= 0 and b >= 0 and cc >= 0 and dd >= 0:
                faces.append((a, b, cc, dd))
    top_ring = [int(vmap[m_el - 1, i]) for i in range(m_az) if vmap[m_el - 1, i] >= 0]
    if len(top_ring) >= 3:
        center_pos = np.mean([verts[k] for k in top_ring], axis=0).tolist()
        ci = len(verts)
        verts.append(center_pos)
        u_c, v_c = dir_to_uv(np.array([0.0, 0.0, 1.0], np.float32))
        uvs.append((float(u_c), float(v_c)))
        for i in range(len(top_ring)):
            faces.append((top_ring[i], top_ring[(i + 1) % len(top_ring)], ci))

    me = bpy.data.meshes.new("Swept hair")
    me.from_pydata(verts, [], faces)
    me.update()
    me.polygons.foreach_set("use_smooth", np.ones(len(faces), dtype=bool))
    uvl = me.uv_layers.new(name="UVMap")
    lvi = np.empty(len(me.loops), np.int32)
    me.loops.foreach_get("vertex_index", lvi)
    uvl.data.foreach_set("uv", np.array(uvs, dtype=np.float32)[lvi].ravel())
    shell_obj = bpy.data.objects.new("Swept hair", me)
    bpy.context.scene.collection.objects.link(shell_obj)

    # Bake ALL 110k 10:30 curve points into the calibrated pinch-free UV!
    up_f, vp_f = dir_to_uv(dirs_p)
    up = up_f * (tex_size - 1)
    vp = vp_f * (tex_size - 1)

    ai_p = np.clip(((az + math.pi) / (2 * math.pi) * n_az).astype(np.int32), 0, n_az - 1)
    ei_p = np.clip(((el - el_min) / (el_max - el_min) * n_el).astype(np.int32), 0, n_el - 1)
    sr_p = scalp_r_smooth[ei_p, ai_p]
    hr_p = np.maximum(sr_p + 0.004, shell_r[ei_p, ai_p])
    depth_norm = np.clip((R_p - sr_p) / np.maximum(hr_p - sr_p, 0.003), 0.0, 1.15)
    w_pt = 0.25 + 2.4 * (np.clip(depth_norm, 0.0, 1.05) ** 2.4)
    ao_shade = 0.35 + 0.72 * np.clip(depth_norm, 0.0, 1.05)
    hero_silver = smoothstep(0.03, -0.05, rel[:, 1]) * smoothstep(0.032, 0.068, rel[:, 2])
    c_mod = C.copy()
    is_pale = C[:, 0] > 0.10
    pale_scale = 0.42 + 0.58 * hero_silver[is_pale]
    c_mod[is_pale] *= pale_scale[:, None]

    acc_w = np.zeros((tex_size, tex_size), np.float32)
    acc_c = np.zeros((tex_size, tex_size, 3), np.float32)
    acc_h = np.zeros((tex_size, tex_size), np.float32)

    xi = np.round(up).astype(np.int32)
    yi = np.round(vp).astype(np.int32)
    ok = (xi >= 1) & (xi < tex_size - 1) & (yi >= 1) & (yi < tex_size - 1) & (depth_norm > 0.0)
    xi, yi = xi[ok], yi[ok]
    w_ok = w_pt[ok]
    c_ok = c_mod[ok] * ao_shade[ok, None]
    d_ok = np.clip(depth_norm[ok], 0.0, 1.05)

    tx_p = D[ok, 0]
    ty_p = -D[ok, 1]
    tlen = np.hypot(tx_p, ty_p)
    tx_p = np.where(tlen > 1e-4, tx_p / np.maximum(tlen, 1e-4), 0.0)
    ty_p = np.where(tlen > 1e-4, ty_p / np.maximum(tlen, 1e-4), 1.0)
    for step_t, kw in ((-1.5, 0.30), (0.0, 1.0), (1.5, 0.30)):
        sx = np.clip(np.round(xi + tx_p * step_t).astype(np.int32), 0, tex_size - 1)
        sy = np.clip(np.round(yi + ty_p * step_t).astype(np.int32), 0, tex_size - 1)
        ww = w_ok * kw
        np.add.at(acc_w, (sy, sx), ww)
        np.add.at(acc_c[..., 0], (sy, sx), ww * c_ok[:, 0])
        np.add.at(acc_c[..., 1], (sy, sx), ww * c_ok[:, 1])
        np.add.at(acc_c[..., 2], (sy, sx), ww * c_ok[:, 2])
        np.add.at(acc_h, (sy, sx), ww * d_ok)

    base_col = np.array([0.015, 0.011, 0.009], np.float32)
    # Smoothly fill gaps WITHOUT stretching pale silver pixels into vertical barcode stripes!
    has = acc_w > 0.05
    alb_lin = np.broadcast_to(base_col, (tex_size, tex_size, 3)).copy()
    alb_lin[has] = acc_c[has] / acc_w[has, None]
    h_map = np.zeros((tex_size, tex_size), np.float32)
    h_map[has] = acc_h[has] / acc_w[has]

    mask_f = has.astype(np.float32)
    for _ in range(18):
        if mask_f.min() > 0.95:
            break
        pad_c = np.pad(alb_lin * mask_f[..., None], ((2, 2), (2, 2), (0, 0)), mode="edge")
        pad_m = np.pad(mask_f, ((2, 2), (2, 2)), mode="edge")
        nb_c = pad_c[:-4, 2:-2] + pad_c[4:, 2:-2] + pad_c[2:-2, :-4] + pad_c[2:-2, 4:]
        nb_m = pad_m[:-4, 2:-2] + pad_m[4:, 2:-2] + pad_m[2:-2, :-4] + pad_m[2:-2, 4:]
        fill = (mask_f < 0.5) & (nb_m > 0.1)
        if not fill.any():
            break
        alb_lin[fill] = (nb_c[fill] / nb_m[fill, None]) * 0.65 + base_col * 0.35
        mask_f[fill] = 0.75

    for _ in range(2):
        pc = np.pad(alb_lin, ((1, 1), (1, 1), (0, 0)), mode="edge")
        alb_sm = 0.52 * alb_lin + 0.12 * (pc[:-2, 1:-1] + pc[2:, 1:-1] + pc[1:-1, :-2] + pc[1:-1, 2:])
        keep_str = np.clip(acc_w / 1.5, 0.0, 1.0)[..., None]
        alb_lin = alb_lin * (0.45 * keep_str) + alb_sm * (1.0 - 0.45 * keep_str)

    # Keep front quiff bright & natural right to hairline (only darken rear nape perimeter slightly)
    yy_h = np.linspace(0.0, 1.0, tex_size)[:, None]
    rim_fade = smoothstep(0.01, 0.14, yy_h)
    alb_lin = alb_lin * (0.68 + 0.32 * rim_fade[..., None])

    hair_srgb = lin_to_srgb(np.clip(alb_lin, 0.0, 0.62))

    h_blur = blur_grid(h_map, 1, wrap_az=False)
    dh_dy, dh_dx = np.gradient(h_blur)
    nx, ny, nz = -dh_dx * 3.0, -dh_dy * 3.0, np.ones_like(dh_dx)
    nlen = np.sqrt(nx * nx + ny * ny + nz * nz)
    n_rgb = np.stack([nx / nlen * 0.5 + 0.5, ny / nlen * 0.5 + 0.5, nz / nlen * 0.5 + 0.5], axis=-1)

    print(
        f"Swept hair shell ready in {time.perf_counter()-t0:.2f}s: "
        f"verts={len(verts)} faces={len(faces)} tris={sum(len(f)-2 for f in faces)}"
    )
    return shell_obj, hair_srgb, n_rgb, c, ray_dirs, shell_r, scalp_r_smooth, az_c, el_c


def build_hair_wisps(
    quiff_objs,
    head_center,
    scalp_r_smooth,
    shell_r,
    az_c,
    el_c,
):
    """Build ~84 wide, curved, soft-edged macro-lock cards along the real 10:30
    crest silhouette so the forehead hairline and crown wave feel airy and organic
    without sub-pixel mirror shimmer.
    """
    rng = np.random.default_rng(1030)
    # Extract silver + espresso representative curved strands from front crest region
    pts_crest = []
    is_silver = []
    for ob in quiff_objs:
        cd = ob.data
        mname = cd.materials[0].name if cd.materials else ""
        sil = ("Silver" in mname) or ("Pewter" in mname)
        n_c = len(cd.curves)
        if n_c == 0:
            continue
        sizes = np.empty(n_c, np.int32)
        cd.curves.foreach_get("points_length", sizes)
        starts = np.cumsum(np.r_[0, sizes[:-1]])
        pos = np.empty(len(cd.points) * 3, np.float32)
        cd.points.foreach_get("position", pos)
        pos = pos.reshape(-1, 3)
        mw = np.array(ob.matrix_world, dtype=np.float32)
        pos = pos @ mw[:3, :3].T + mw[:3, 3]
        # Candidate long front/top crest strands (25+ control points in Menny Cycles groom!)
        c_vec = np.array(head_center, dtype=np.float32)
        for s, ln in zip(starts, sizes):
            if ln < 20:
                continue
            seg = pos[s : s + ln]
            # Must rise high on the forehead/crown (above z = 1.745, front y < 0.04)
            if seg[:, 2].max() > 1.752 and seg[:, 1].min() < -0.02:
                # Resample to 8 smooth points
                t_src = np.linspace(0, 1, ln)
                t_dst = np.linspace(0, 1, 8)
                resamp = np.stack([np.interp(t_dst, t_src, seg[:, k]) for k in range(3)], axis=1)
                pts_crest.append(resamp)
                is_silver.append(sil)

    print(f"Found {len(pts_crest)} candidate crest strands ({sum(is_silver)} silver/pewter)")
    if len(pts_crest) == 0:
        return None, None

    # Bin by starting X across forehead [-0.062..0.065] to pick evenly spaced macro locks
    pts_crest = np.array(pts_crest, dtype=np.float32)
    is_silver = np.array(is_silver, dtype=bool)
    x_starts = pts_crest[:, 0, 0]
    chosen = []
    # Add organic curved dark-rooted wisps hugging the forehead hairline seam to feather it seamlessly!
    bins = np.linspace(-0.064, 0.066, 38)
    for b0, b1 in zip(bins[:-1], bins[1:]):
        in_bin = np.flatnonzero((x_starts >= b0) & (x_starts < b1))
        if len(in_bin) == 0:
            continue
        dark_b = in_bin[~is_silver[in_bin]]
        sil_b = in_bin[is_silver[in_bin]]
        if len(dark_b):
            picks = rng.choice(dark_b, size=min(3, len(dark_b)), replace=False)
            for p in picks:
                chosen.append((pts_crest[p], False))
        if len(sil_b) and rng.random() < (0.72 if (b0 > 0.005) else 0.35):
            picks = rng.choice(sil_b, size=min(1, len(sil_b)), replace=False)
            for p in picks:
                chosen.append((pts_crest[p], True))

    # Construct broad, gently arched ribbon cards (8 segments long, width 10-16mm!)
    verts, uvs, faces = [], [], []
    c_vec = np.array(head_center, dtype=np.float32)
    for path, sil in chosen:
        # Push slightly outward by 1-2 mm above the underlying shell so wisps float softly
        width = rng.uniform(0.011, 0.016) * (0.82 if sil else 1.0)
        # Smooth path lightly
        sm = path.copy()
        for _ in range(2):
            sm[1:-1] = 0.25 * sm[:-2] + 0.5 * sm[1:-1] + 0.25 * sm[2:]
        tang = np.zeros_like(sm)
        tang[:-1] = sm[1:] - sm[:-1]
        tang[-1] = tang[-2]
        tang /= np.maximum(np.linalg.norm(tang, axis=1, keepdims=True), 1e-8)
        rad_out = sm - c_vec[None, :]
        rad_out /= np.maximum(np.linalg.norm(rad_out, axis=1, keepdims=True), 1e-8)
        lat = np.cross(tang, rad_out)
        lat /= np.maximum(np.linalg.norm(lat, axis=1, keepdims=True), 1e-8)
        # Subtle random tilt around tangent so locks look volumetric from all angles
        tilt = rng.uniform(-0.35, 0.35)
        lat = lat * math.cos(tilt) + rad_out * math.sin(tilt)
        lift = rng.uniform(0.0008, 0.0028)
        card_drop = rng.uniform(0.0016, 0.0050)
        card_fwd = rng.uniform(0.0, 0.0009)
        base_idx = len(verts)
        k_len = len(sm)
        u_tile = 0.5 if sil else 0.0  # Left half of RGBA atlas = espresso/umber; right half = salt-and-pepper silver
        for k in range(k_len):
            t = k / (k_len - 1)
            taper = math.sin(math.pi * t) ** 0.52
            hw = 0.5 * width * (0.42 + 0.58 * taper)
            # Tight natural forehead hairline roots (never hanging jaggedly onto brow/skin!)
            root_drop = (1.0 - t) ** 2.2 * card_drop
            root_fwd = (1.0 - t) ** 2.5 * card_fwd
            center = sm[k] + rad_out[k] * (lift * taper + 0.0004) + np.array([0.0, -root_fwd, -root_drop], np.float32)
            verts.append((center - lat[k] * hw).tolist())
            verts.append((center + lat[k] * hw).tolist())
            uvs.append((u_tile + 0.02, t))
            uvs.append((u_tile + 0.48, t))
            if k > 0:
                j = base_idx + k * 2
                faces.append((j - 2, j - 1, j + 1, j))

    me = bpy.data.meshes.new("Hair wisps")
    me.from_pydata(verts, [], faces)
    me.update()
    me.polygons.foreach_set("use_smooth", np.ones(len(faces), dtype=bool))
    uvl = me.uv_layers.new(name="UVMap")
    lvi = np.empty(len(me.loops), np.int32)
    me.loops.foreach_get("vertex_index", lvi)
    uvl.data.foreach_set("uv", np.array(uvs, dtype=np.float32)[lvi].ravel())
    wisp_obj = bpy.data.objects.new("Hair wisps", me)
    bpy.context.scene.collection.objects.link(wisp_obj)

    # Synthesize crisp, fine-stranded RGBA lock atlas (512x256) matching Portrait.png tones!
    W, H = 512, 256
    atlas = np.zeros((H, W, 4), np.float32)
    rng_t = np.random.default_rng(77)
    vv = np.linspace(0.0, 1.0, H)[:, None]
    root_tip = smoothstep(0.0, 0.16, vv) * smoothstep(1.0, 0.65, vv)
    for half, is_sil_half in ((0, False), (1, True)):
        x0 = half * (W // 2)
        hw = W // 2
        uu = np.linspace(-1.0, 1.0, hw)[None, :]
        edge_fade = smoothstep(1.0, 0.25, np.abs(uu))
        alpha_acc = np.zeros((H, hw), np.float32)
        rgb_acc = np.zeros((H, hw, 3), np.float32)
        n_fibers = 96
        for _ in range(n_fibers):
            u0 = rng_t.uniform(-0.88, 0.88)
            wave_amp = rng_t.uniform(0.015, 0.048)
            wave_f = rng_t.uniform(2.5, 5.5)
            phase = rng_t.uniform(0.0, 2 * math.pi)
            fw = rng_t.uniform(0.014, 0.036)
            center_u = u0 + wave_amp * np.sin(wave_f * vv + phase)
            d = np.exp(-((uu - center_u) / fw) ** 2)
            s0 = rng_t.uniform(0.0, 0.12)
            s1 = rng_t.uniform(0.68, 1.0)
            len_m = smoothstep(s0, s0 + 0.14, vv) * smoothstep(s1, s1 - 0.16, vv)
            a_f = d * len_m * rng_t.uniform(0.55, 0.95)
            if is_sil_half:
                r = rng_t.random()
                if r < 0.20:
                    c_f = np.array([0.28, 0.27, 0.255], np.float32)  # tasteful subtle silver
                elif r < 0.42:
                    c_f = np.array([0.13, 0.125, 0.118], np.float32)  # pewter
                else:
                    c_f = np.array([0.015, 0.012, 0.010], np.float32)  # rich espresso base
            else:
                r = rng_t.random()
                if r < 0.05:
                    c_f = np.array([0.15, 0.142, 0.134], np.float32)
                elif r < 0.28:
                    c_f = np.array([0.038, 0.029, 0.022], np.float32)
                else:
                    c_f = np.array([0.013, 0.010, 0.0085], np.float32)
            shade = 0.58 + 0.48 * np.sin(math.pi * vv)
            rgb_acc += (a_f[..., None] * c_f[None, None, :] * shade[..., None])
            alpha_acc += a_f
        has = alpha_acc > 1e-4
        col = np.zeros((H, hw, 3), np.float32)
        col[has] = np.clip(rgb_acc[has] / alpha_acc[has, None], 0.0, 0.70)
        alp = np.clip((1.0 - np.exp(-alpha_acc * 1.4)) * edge_fade * root_tip, 0.0, 0.96)
        atlas[:, x0 : x0 + hw, :3] = lin_to_srgb(col)
        atlas[:, x0 : x0 + hw, 3] = alp

    print(f"Hair wisps built: {len(chosen)} cards, {sum(len(f)-2 for f in faces)} tris")
    return wisp_obj, atlas


def save_np_image(name, arr_rgba_or_rgb, colorspace="sRGB", out_path=None):
    h, w, c = arr_rgba_or_rgb.shape
    if c == 3:
        rgba = np.ones((h, w, 4), np.float32)
        rgba[..., :3] = np.clip(arr_rgba_or_rgb, 0.0, 1.0)
    else:
        rgba = np.clip(arr_rgba_or_rgb, 0.0, 1.0).astype(np.float32)
    im = bpy.data.images.new(name, width=w, height=h, alpha=(c == 4), float_buffer=False)
    im.colorspace_settings.name = colorspace
    im.pixels.foreach_set(rgba.ravel())
    if out_path:
        im.filepath_raw = str(out_path)
        im.file_format = "PNG" if str(out_path).endswith(".png") else "JPEG"
        im.save()
        # Reload from saved path so glTF exporter preserves format/settings cleanly
        im_disk = bpy.data.images.load(str(out_path), check_existing=False)
        im_disk.name = name
        im_disk.colorspace_settings.name = colorspace
        im_disk.pack()
        bpy.data.images.remove(im)
        return im_disk
    im.pack()
    return im


def create_blink_shape_key(head_obj, eye_centers, eye_mask_fn):
    """Build an anatomical 'Blink' morph target that sweeps each upper eyelid
    smoothly around the eyeball sphere surface, meeting a gentle lower-lid lift
    with +1.3mm cornea clearance so pupils never clip through during blinking.
    """
    d = head_obj.data
    n = len(d.vertices)
    basis_co = np.empty(n * 3, np.float32)
    d.vertices.foreach_get("co", basis_co)
    basis_co = basis_co.reshape(-1, 3)
    eye_v = eye_mask_fn(head_obj, basis_co)

    if not d.shape_keys:
        head_obj.shape_key_add(name="Basis", from_mix=False)
    sk = head_obj.shape_key_add(name="Blink", from_mix=False)
    blink_co = basis_co.copy()

    # Eyeball sphere radius ~0.0124m; keep closed lid surface at >= 0.0138m from eye center
    R_clear = 0.0138
    for side, ec in eye_centers.items():
        ec = np.array(ec, dtype=np.float32)
        rel = basis_co - ec[None, :]
        # Restrict strictly BELOW eyebrow ridge (z < +0.0112 relative to eye center)
        in_box = (
            (~eye_v)
            & (rel[:, 0] * side > -0.0225)
            & (rel[:, 0] * side < 0.0225)
            & (rel[:, 2] > -0.0110)
            & (rel[:, 2] < 0.0118)
            & (rel[:, 1] < 0.0025)
        )
        idxs = np.flatnonzero(in_box)
        if len(idxs) == 0:
            continue
        p = rel[idxs]
        wx = np.maximum(0.0, np.cos(np.clip(p[:, 0] / 0.0225, -1.0, 1.0) * math.pi * 0.5)) ** 0.50
        z_meet = -0.0052
        upper_zone = smoothstep(z_meet - 0.0020, z_meet + 0.0012, p[:, 2]) * smoothstep(0.0116, 0.0040, p[:, 2])
        lower_zone = smoothstep(z_meet + 0.0020, z_meet - 0.0012, p[:, 2]) * smoothstep(-0.0102, -0.0046, p[:, 2])

        cur_theta = np.arctan2(p[:, 2], -p[:, 1])
        meet_theta = math.atan2(z_meet, math.sqrt(max(0.001, R_clear ** 2 - z_meet ** 2)))
        u_w = np.clip(upper_zone * wx * 1.45, 0.0, 1.0)
        l_w = np.clip(lower_zone * wx * 1.30, 0.0, 1.0)
        target_theta = cur_theta - np.maximum(0.0, cur_theta - meet_theta) * u_w
        target_theta += np.maximum(0.0, meet_theta - cur_theta) * (l_w * 0.72)

        yz_r = np.hypot(p[:, 1], p[:, 2])
        active = np.maximum(u_w, l_w)
        min_yz_r = np.sqrt(np.maximum(0.0, R_clear ** 2 - p[:, 0] ** 2))
        new_yz_r = np.maximum(yz_r, yz_r + (min_yz_r - yz_r) * smoothstep(0.04, 0.35, active))
        new_yz_r += 0.0006 * active * wx

        new_p = p.copy()
        new_p[:, 1] = -np.cos(target_theta) * new_yz_r
        new_p[:, 2] = np.sin(target_theta) * new_yz_r
        blink_co[idxs] = ec[None, :] + new_p

    sk.data.foreach_set("co", blink_co.ravel())
    d.update()
    # Measure max displacement
    disp = np.linalg.norm(blink_co - basis_co, axis=1)
    print(f"Blink shape key ready: max_disp={disp.max()*1000:.2f} mm, verts_moved={(disp>0.0003).sum()}")


def main():
    args = parse_args()
    t_start = time.perf_counter()
    tmp_dir = Path(args.preview_dir) if args.preview_dir else Path(args.out).resolve().parent / "_tmp_avatar_bake"
    tmp_dir.mkdir(parents=True, exist_ok=True)

    # 1. Import base Rocketbox rigged avatar
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=args.base_avatar)
    arm = bpy.data.objects["Bip01"]
    body_obj = bpy.data.objects["AvatarBody"]
    old_head = bpy.data.objects["AvatarHead"]
    if "Icosphere" in bpy.data.objects:
        bpy.data.objects.remove(bpy.data.objects["Icosphere"], do_unlink=True)

    # Slim AvatarBody and matching Bip01 limb bones before measuring collar seam loop!
    slim_body_and_rig(arm, body_obj, amount=args.slim)

    # Record Rocketbox eye midpoint and collar seam loop in world space
    arm_mw = np.array(arm.matrix_world, dtype=np.float32)
    l_eye_b = np.array(arm.data.bones["Bip01 LEye"].head_local, np.float32) @ arm_mw[:3, :3].T + arm_mw[:3, 3]
    r_eye_b = np.array(arm.data.bones["Bip01 REye"].head_local, np.float32) @ arm_mw[:3, :3].T + arm_mw[:3, 3]
    rb_eye_mid = 0.5 * (l_eye_b + r_eye_b)
    rb_ipd = float(np.linalg.norm(l_eye_b - r_eye_b))
    print(f"Rocketbox eye mid={np.round(rb_eye_mid, 5).tolist()}, IPD={rb_ipd:.5f}m")

    body_wvs = world_verts(body_obj)
    bo = open_boundary_verts(body_obj.data)
    collar_pts = np.array([body_wvs[i] for i in bo if body_wvs[i, 2] > 1.45 and abs(body_wvs[i, 0]) < 0.12])
    collar_query = build_collar_lookup(collar_pts)
    print(f"AvatarBody collar loop: {len(collar_pts)} verts, z=[{collar_pts[:,2].min():.4f}, {collar_pts[:,2].max():.4f}]")

    body_skin_srgb = sample_body_skin_srgb(body_obj)

    # Keep old head world verts + bone weights reference, then remove old head
    old_head_wvs = world_verts(old_head)
    old_head_kdt = kdtree.KDTree(len(old_head_wvs))
    for i, p in enumerate(old_head_wvs):
        old_head_kdt.insert(p, i)
    old_head_kdt.balance()
    old_vgroup_names = [g.name for g in old_head.vertex_groups]

    # 2. Append 10:30 approved Head and Groom curves from Menny.blend (read-only!)
    with bpy.data.libraries.load(args.menny_blend, link=False) as (data_from, data_to):
        want = [n for n in data_from.objects if n == "Head" or any(n.startswith(p) for p in ("Quiff and fade", "Beard detail", "Brows"))]
        data_to.objects = want
    appended = [o for o in data_to.objects if o is not None]
    for o in appended:
        bpy.context.scene.collection.objects.link(o)

    menny_head = bpy.data.objects["Head"]
    quiff_objs = [o for o in appended if o.type == "CURVES" and o.name.startswith("Quiff and fade")]
    beard_objs = [o for o in appended if o.type == "CURVES" and o.name.startswith("Beard detail")]
    brow_objs = [o for o in appended if o.type == "CURVES" and o.name.startswith("Brows")]
    print(f"Appended Menny 10:30: Head ({len(menny_head.data.vertices)} verts), {len(quiff_objs)} quiff, {len(beard_objs)} beard, {len(brow_objs)} brow curve objs")

    # Clear parent from Turntable empty and apply exact alignment transform
    for o in [menny_head] + quiff_objs + beard_objs + brow_objs:
        o.parent = None
        o.matrix_world.identity()

    # Measure Menny IPD and compute exact uniform scale & offset
    md = menny_head.data
    m_vs = np.empty(len(md.vertices) * 3, np.float32)
    md.vertices.foreach_get("co", m_vs)
    m_vs = m_vs.reshape(-1, 3)
    comps = connected_components(md)
    eye_comps = comps[1:3]
    eye_centers_m = [m_vs[c].mean(axis=0) for c in eye_comps]
    m_ipd = float(np.linalg.norm(eye_centers_m[0] - eye_centers_m[1]))
    scale_factor = rb_ipd / m_ipd  # ~1.0063
    print(f"Menny IPD={m_ipd:.5f}m -> scale={scale_factor:.5f}")

    # 3. Undo the turtleneck tuck on Menny vertices below z = -0.139 (exact inverse of revision/build.py)
    tucked = m_vs[:, 2] < -0.139
    u_t = np.clip((-m_vs[tucked, 2] - 0.139) / 0.042, 0.0, 1.0)
    m_vs[tucked, 0] = m_vs[tucked, 0] / (1.0 - u_t * 0.46)
    m_vs[tucked, 1] = 0.083 + (m_vs[tucked, 1] - 0.083) / (1.0 - u_t * 0.41)
    # Apply slight scale & align pupil midpoint (0,0,0) -> rb_eye_mid
    # Also nudge slightly down/back by 0..2mm only if needed; keep exact pupil alignment!
    m_vs_w = m_vs * scale_factor + rb_eye_mid[None, :]
    md.vertices.foreach_set("co", m_vs_w.ravel())

    # Transform all curves into the exact same Rocketbox world space!
    for ob in quiff_objs + beard_objs + brow_objs:
        cd = ob.data
        cp = np.empty(len(cd.points) * 3, np.float32)
        cd.points.foreach_get("position", cp)
        cp = cp.reshape(-1, 3) * scale_factor + rb_eye_mid[None, :]
        cd.points.foreach_set("position", cp.ravel())
        if "radius" in cd.attributes:
            rr = np.empty(len(cd.points), np.float32)
            cd.attributes["radius"].data.foreach_get("value", rr)
            cd.attributes["radius"].data.foreach_set("value", rr * scale_factor)
        cd.update_tag()

    # Record eyeball centers in world space (L = x<0, R = x>0)
    eye_centers_w = {}
    eye_vset_orig = set()
    for c in eye_comps:
        eye_vset_orig.update(c)
        ec = m_vs_w[c].mean(axis=0)
        eye_centers_w[-1 if ec[0] < 0 else 1] = ec
    print(f"Aligned Menny eye centers: L={np.round(eye_centers_w[-1],4).tolist()}, R={np.round(eye_centers_w[1],4).tolist()}")

    # Remove neck bottom cap vertex (last cap center, z ~ 1.503, |x| < 0.01, y > -0.02)
    # Leave mouth cap intact so mouth interior stays watertight!
    neck_cap_v = [i for i in range(len(m_vs_w) - 10, len(m_vs_w)) if m_vs_w[i, 2] < 1.525]
    if neck_cap_v:
        bm = bmesh.new()
        bm.from_mesh(md)
        bm.verts.ensure_lookup_table()
        for vi in sorted(neck_cap_v, reverse=True):
            bm.verts.remove(bm.verts[vi])
        bm.to_mesh(md)
        bm.free()
    md.update()

    # Update verts array & conform bottom neck skirt smoothly onto AvatarBody collar loop!
    m_vs_w = np.empty(len(md.vertices) * 3, np.float32)
    md.vertices.foreach_get("co", m_vs_w)
    m_vs_w = m_vs_w.reshape(-1, 3)

    c_xy, a_col, r_col, z_col = collar_query(m_vs_w)
    # Keep sides & back snugly sealing the crew-neck opening (v7-tight corner seal!),
    # while blending the front throat with a straight slope (v8-clean side profile!).
    rel_xy = m_vs_w[:, :2] - c_xy[None, :]
    r_cur = np.linalg.norm(rel_xy, axis=1)
    lat_seal = 0.0032 + 0.0030 * smoothstep(0.030, 0.068, np.abs(m_vs_w[:, 0]))
    r_target = np.maximum(0.032, r_col + lat_seal)
    blend_side = smoothstep(1.572, 1.522, m_vs_w[:, 2])
    blend_front = np.clip((1.564 - m_vs_w[:, 2]) / (1.564 - 1.478), 0.0, 1.0)
    is_front = smoothstep(0.005, -0.042, m_vs_w[:, 1])
    blend_neck = blend_side * (1.0 - is_front) + blend_front * is_front
    new_r = r_cur * (1.0 - blend_neck) + r_target * blend_neck
    scale_xy = np.where(r_cur > 1e-5, new_r / np.maximum(r_cur, 1e-5), 1.0)
    m_vs_w[:, 0] = c_xy[0] + rel_xy[:, 0] * scale_xy
    m_vs_w[:, 1] = c_xy[1] + rel_xy[:, 1] * scale_xy
    # Pull very front lower edge slightly inward so chest curve flows straight down into shirt front
    front_tuck = is_front * smoothstep(1.522, 1.492, m_vs_w[:, 2]) * 0.004
    m_vs_w[:, 1] += front_tuck
    bottom_drop = smoothstep(1.522, 1.500, m_vs_w[:, 2]) * (0.042 * (1.0 - smoothstep(0.0, 0.05, m_vs_w[:, 1])))
    z_dip = np.maximum(0.0, m_vs_w[:, 2] - (z_col - 0.016)) * smoothstep(1.524, 1.502, m_vs_w[:, 2])
    m_vs_w[:, 2] -= np.maximum(bottom_drop, z_dip)
    md.vertices.foreach_set("co", m_vs_w.ravel())
    md.update()

    # 4. Compose high-resolution 10:30 Head Albedo Texture (Skin + Complexion + Softened Temple Fade
    #    + Baked 10:30 Beard, Brows & Clipper Fade + Neck-to-Body Skin Match!)
    tex_w = args.tex_size
    tex_h = args.tex_size
    skin_im = bpy.data.images["Menny · complexion"]
    sw, sh = skin_im.size
    print(f"Reading 4K skin image ({sw}x{sh})...")
    skin_px = np.array(skin_im.pixels[:], dtype=np.float32).reshape(sh, sw, 4)[..., :3]
    # Note: Blender raw image pixels for sRGB PNG are sRGB-encoded floats in [0,1].
    # Convert to linear for accurate vertex-color & hair compositing!
    # Wait: let's verify! In Menny.blend's shader, `skin.png` is sRGB so Blender decodes to linear before Multiply.
    # Let's inspect median to confirm: skin_px cheek ~ [0.71, 0.52, 0.41] -> that's clearly sRGB-encoded!
    skin_lin_4k = srgb_to_lin(skin_px)

    # Downsample 4K skin -> tex_w x tex_h via simple 4x4 block average (box filter = ultra clean!)
    def resize_bilinear(img, new_h, new_w):
        ih, iw = img.shape[:2]
        ys = np.linspace(0, ih - 1, new_h, dtype=np.float32)
        xs = np.linspace(0, iw - 1, new_w, dtype=np.float32)
        y0 = np.clip(np.floor(ys).astype(np.int32), 0, ih - 2)
        x0 = np.clip(np.floor(xs).astype(np.int32), 0, iw - 2)
        ty = (ys - y0)[:, None, None]
        tx = (xs - x0)[None, :, None]
        c00 = img[y0[:, None], x0[None, :]]
        c01 = img[y0[:, None], x0[None, :] + 1]
        c10 = img[y0[:, None] + 1, x0[None, :]]
        c11 = img[y0[:, None] + 1, x0[None, :] + 1]
        return (c00 * (1 - tx) + c01 * tx) * (1 - ty) + (c10 * (1 - tx) + c11 * tx) * ty

    alb_lin = resize_bilinear(skin_lin_4k, tex_h, tex_w)
    # Keep pristine crisp copy of eyes (v > 0.835)
    eye_uv_clean = alb_lin.copy()

    # Rasterize per-vertex attributes (Complexion balance, Temple gradient RGB+A, and world Z/Y/X)
    # onto the UV atlas using exact triangle scanlines!
    ca_comp = np.empty(len(md.vertices) * 4, np.float32)
    md.color_attributes["Complexion balance"].data.foreach_get("color", ca_comp)
    ca_comp = ca_comp.reshape(-1, 4)[:, :3]
    ca_fade = np.empty(len(md.vertices) * 4, np.float32)
    md.color_attributes["Temple gradient"].data.foreach_get("color", ca_fade)
    ca_fade = ca_fade.reshape(-1, 4)

    # Note: In Menny.blend, `revision/fade.py` stores linear colors in Temple gradient vertex color.
    # Let's smoothly feather the harsh cheek-temple edge from m_34/m_prof!
    # Check vertices near cheek/temple border (x in [0.045..0.072], y in [-0.07..-0.025], z in [1.60..1.76])
    md.calc_loop_triangles()
    lt_v = np.empty(len(md.loop_triangles) * 3, np.int32)
    md.loop_triangles.foreach_get("vertices", lt_v)
    lt_v = lt_v.reshape(-1, 3)
    lt_l = np.empty(len(md.loop_triangles) * 3, np.int32)
    md.loop_triangles.foreach_get("loops", lt_l)
    lt_l = lt_l.reshape(-1, 3)
    lt_m = np.empty(len(md.loop_triangles), np.int32)
    md.loop_triangles.foreach_get("material_index", lt_m)
    uv_data = np.empty(len(md.loops) * 2, np.float32)
    md.uv_layers["Portrait UV"].data.foreach_get("uv", uv_data)
    uv_data = uv_data.reshape(-1, 2)

    comp_map = np.ones((tex_h, tex_w, 3), np.float32)
    fade_map = np.zeros((tex_h, tex_w, 4), np.float32)
    wpos_map = np.zeros((tex_h, tex_w, 3), np.float32)
    filled = np.zeros((tex_h, tex_w), bool)

    for ti in range(len(lt_v)):
        if lt_m[ti] == 1:
            continue  # Skip eyeballs
        uvt = uv_data[lt_l[ti]] * np.array([tex_w - 1, tex_h - 1], np.float32)
        x0 = max(0, int(math.floor(uvt[:, 0].min())))
        x1 = min(tex_w - 1, int(math.ceil(uvt[:, 0].max())))
        y0 = max(0, int(math.floor(uvt[:, 1].min())))
        y1 = min(tex_h - 1, int(math.ceil(uvt[:, 1].max())))
        if x1 < x0 or y1 < y0:
            continue
        p0, p1, p2 = uvt[0], uvt[1], uvt[2]
        denom = (p1[1] - p2[1]) * (p0[0] - p2[0]) + (p2[0] - p1[0]) * (p0[1] - p2[1])
        if abs(denom) < 1e-6:
            continue
        gx, gy = np.meshgrid(np.arange(x0, x1 + 1, dtype=np.float32), np.arange(y0, y1 + 1, dtype=np.float32))
        w0 = ((p1[1] - p2[1]) * (gx - p2[0]) + (p2[0] - p1[0]) * (gy - p2[1])) / denom
        w1 = ((p2[1] - p0[1]) * (gx - p2[0]) + (p0[0] - p2[0]) * (gy - p2[1])) / denom
        w2 = 1.0 - w0 - w1
        ins = (w0 >= -0.002) & (w1 >= -0.002) & (w2 >= -0.002)
        if not ins.any():
            continue
        vi0, vi1, vi2 = lt_v[ti]
        ys_i = np.nonzero(ins)[0] + y0
        xs_i = np.nonzero(ins)[1] + x0
        b0, b1, b2 = w0[ins, None], w1[ins, None], w2[ins, None]
        comp_map[ys_i, xs_i] = b0 * ca_comp[vi0] + b1 * ca_comp[vi1] + b2 * ca_comp[vi2]
        fade_map[ys_i, xs_i] = b0 * ca_fade[vi0] + b1 * ca_fade[vi1] + b2 * ca_fade[vi2]
        wpos_map[ys_i, xs_i] = b0 * m_vs_w[vi0] + b1 * m_vs_w[vi1] + b2 * m_vs_w[vi2]
        filled[ys_i, xs_i] = True

    # Apply Menny.blend Complexion balance multiplication
    alb_lin = alb_lin * comp_map
    # True separable Gaussian feather (sigma ~ 9 px) softens the cheek-to-temple fade seamlessly!
    fa = gauss_1d(gauss_1d(fade_map[..., 3].copy(), 9.0, 0), 9.0, 1)
    # Protect only the ear pinna itself
    ear_keep = (np.abs(wpos_map[..., 0]) > 0.068) & (wpos_map[..., 1] > -0.028) & (wpos_map[..., 1] < 0.015) & (wpos_map[..., 2] > 1.622) & (wpos_map[..., 2] < 1.698)
    fa = np.where(ear_keep, fade_map[..., 3], fa)
    # Subtle micro-noise on clipper fade (prevents flat painted look)
    rng_f = np.random.default_rng(42)
    clip_grain = 0.90 + 0.20 * rng_f.random((tex_h, tex_w), dtype=np.float32)
    # Also softly feather the RGB transition so blurred fringe never pulls dark into cheek
    fade_rgb_sm = gauss_1d(gauss_1d(fade_map[..., :3].copy(), 5.0, 0), 5.0, 1)
    fade_col = np.where(fade_map[..., 3:4] > 0.25, fade_map[..., :3], fade_rgb_sm) * clip_grain[..., None]
    body_skin_lin = srgb_to_lin(body_skin_srgb)
    # Match brightness gently on the fade border
    fade_zone = fa * filled.astype(np.float32)
    alb_lin = alb_lin * (1.0 - fade_zone[..., None]) + fade_col * fade_zone[..., None]

    # Bake 10:30 Beard detail, Brows, and short lower Quiff fade curves onto albedo + height!
    hair_cols_lin = {
        "Groom · Espresso": np.array([0.009, 0.007, 0.0055], np.float32),
        "Groom · Umber": np.array([0.025, 0.018, 0.013], np.float32),
        "Groom · Pewter": np.array([0.16, 0.152, 0.142], np.float32),
        "Groom · Silver": np.array([0.39, 0.38, 0.36], np.float32),
    }
    b_rgb = np.zeros((tex_h, tex_w, 3), np.float32)
    b_alp = np.zeros((tex_h, tex_w), np.float32)
    b_h = np.zeros((tex_h, tex_w), np.float32)
    print("Baking 10:30 Beard detail, Brows & short clipper fade onto head atlas...")
    nb = rasterize_curve_points_to_uv(
        beard_objs, menny_head, "Portrait UV", tex_w, tex_h, hair_cols_lin, b_rgb, b_alp, b_h, rad_mult=2.2, max_dist=0.010
    )
    nbr = rasterize_curve_points_to_uv(
        brow_objs, menny_head, "Portrait UV", tex_w, tex_h, hair_cols_lin, b_rgb, b_alp, b_h, rad_mult=2.0, max_dist=0.008
    )
    # Also bake lower short clipper-fade strands (< 1.745 z on sides/nape) onto head UV for crisp fade texture!
    def fade_clip_mask(pts):
        return (pts[:, 2] < 1.750) & ((np.abs(pts[:, 0]) > 0.048) | (pts[:, 1] > 0.020))

    nfd = rasterize_curve_points_to_uv(
        quiff_objs,
        menny_head,
        "Portrait UV",
        tex_w,
        tex_h,
        hair_cols_lin,
        b_rgb,
        b_alp,
        b_h,
        rad_mult=1.55,
        max_dist=0.008,
        clip_mask_fn=fade_clip_mask,
    )
    print(f"Baked splats: beard={nb}, brows={nbr}, fade={nfd}")
    has_b = b_alp > 1e-4
    avg_hair = np.zeros_like(b_rgb)
    avg_hair[has_b] = b_rgb[has_b] / b_alp[has_b, None]
    # Soft Beer-Lambert opacity keeps underlying skin visible in stubble/beard just like Portrait.png!
    cov = np.clip(1.0 - np.exp(-b_alp * 0.55), 0.0, 0.88)
    alb_lin = alb_lin * (1.0 - cov[..., None]) + avg_hair * cov[..., None]

    # Unify complexion across forehead, cheeks, jaw, neck, AND body arms (fixes lighter forehead vs lower face/body!)
    eye_uv_m = np.linspace(0.0, 1.0, tex_h)[:, None] > 0.836
    cheek_m = (
        filled
        & (~eye_uv_m)
        & (wpos_map[..., 2] > 1.630)
        & (wpos_map[..., 2] < 1.675)
        & (np.abs(wpos_map[..., 0]) > 0.025)
        & (np.abs(wpos_map[..., 0]) < 0.052)
        & (wpos_map[..., 1] < -0.068)
        & (cov < 0.12)
        & (fade_zone < 0.15)
    )
    if cheek_m.any():
        cheek_med_lin = np.median(alb_lin[cheek_m], axis=0)
        target_skin_lin = cheek_med_lin * 0.78 + body_skin_lin * 0.22
        print(
            f"Unified skin target sRGB={np.round(lin_to_srgb(target_skin_lin),3).tolist()} "
            f"(cheek={np.round(lin_to_srgb(cheek_med_lin),3).tolist()}, body={np.round(body_skin_srgb,3).tolist()})"
        )
        lip_m = (np.abs(wpos_map[..., 0]) < 0.032) & (wpos_map[..., 2] > 1.608) & (wpos_map[..., 2] < 1.634) & (wpos_map[..., 1] < -0.075)
        ear_m = (np.abs(wpos_map[..., 0]) > 0.066) & (wpos_map[..., 2] > 1.615) & (wpos_map[..., 2] < 1.705)
        skin_only = filled & (~eye_uv_m) & (~lip_m) & (~ear_m) & (cov < 0.18) & (fade_zone < 0.20)
        # Fast 4x-downsampled normalized Gaussian (equivalent to sigma ~ 46 px at 1280px)
        sh_s, sw_s = tex_h // 4, tex_w // 4
        skin_lo = skin_only.astype(np.float32).reshape(sh_s, 4, sw_s, 4).mean(axis=(1, 3))
        rgb_lo = (alb_lin * skin_only[..., None]).reshape(sh_s, 4, sw_s, 4, 3).mean(axis=(1, 3))
        sm_w_lo = gauss_1d(gauss_1d(skin_lo, 11.5, 0), 11.5, 1)
        sm_rgb_lo = np.stack([
            gauss_1d(gauss_1d(rgb_lo[..., c], 11.5, 0), 11.5, 1) for c in range(3)
        ], axis=-1) / np.maximum(sm_w_lo[..., None], 1e-4)
        sm_w = resize_bilinear(sm_w_lo[..., None], tex_h, tex_w)[..., 0]
        sm_rgb = resize_bilinear(sm_rgb_lo, tex_h, tex_w)
        valid_lf = sm_w > 0.08
        eq_ratio = np.where(
            valid_lf[..., None],
            np.clip(target_skin_lin[None, None, :] / np.maximum(sm_rgb, 0.03), 0.72, 1.32),
            1.0,
        )
        eq_mask = np.clip(gauss_1d(gauss_1d(skin_only.astype(np.float32), 6.0, 0), 6.0, 1), 0.0, 1.0)
        eq_mask = eq_mask * (1.0 - cov) * (1.0 - fade_zone) * (~eye_uv_m)
        eq_gain = 1.0 + (eq_ratio - 1.0) * (0.78 * eq_mask[..., None])
        alb_lin = np.where(filled[..., None], np.clip(alb_lin * eq_gain, 0.0, 1.0), alb_lin)
    else:
        target_skin_lin = body_skin_lin

    # Smoothly blend the lower neck into the exact same unified skin tone with subtle natural under-chin shadow!
    z_m = wpos_map[..., 2]
    y_m = wpos_map[..., 1]
    neck_t = smoothstep(1.578, 1.528, z_m) * filled.astype(np.float32) * (1.0 - cov * 0.75)
    nape_protect = smoothstep(1.545, 1.585, z_m) * smoothstep(0.015, 0.045, y_m)
    neck_t *= (1.0 - nape_protect)
    under_chin = smoothstep(1.588, 1.556, z_m) * smoothstep(-0.006, -0.058, y_m) * smoothstep(1.515, 1.556, z_m)
    neck_target = target_skin_lin[None, None, :] * (0.98 - 0.12 * under_chin[..., None])
    alb_lin = alb_lin * (1.0 - neck_t[..., None]) + neck_target * neck_t[..., None]

    # Match AvatarBody bare arm/hand skin tone to target_skin_lin and add subtle skin micro-texture!
    unify_body_skin_texture(body_obj, target_skin_lin, tmp_dir)

    # Restore pristine crisp eyes!
    yy_idx = np.linspace(0.0, 1.0, tex_h)[:, None]
    # Boost sclera/iris brightness slightly so eyes read bright & alive under bathroom mirror lighting
    eye_boost = np.clip(eye_uv_clean * 1.15, 0.0, 1.0)
    alb_lin = np.where(eye_uv_m[..., None], eye_boost, alb_lin)

    # Subtle margin bleed around UV islands (avoids dark seams at mip levels!)
    for _ in range(5):
        pf_m = np.pad(filled.astype(np.float32), ((1, 1), (1, 1)), mode="edge")
        pa = np.pad(alb_lin * filled[..., None], ((1, 1), (1, 1), (0, 0)), mode="edge")
        nb_m = pf_m[:-2, 1:-1] + pf_m[2:, 1:-1] + pf_m[1:-1, :-2] + pf_m[1:-1, 2:]
        nb_c = pa[:-2, 1:-1] + pa[2:, 1:-1] + pa[1:-1, :-2] + pa[1:-1, 2:]
        todo = (~filled) & (nb_m > 0.5) & (~eye_uv_m)
        alb_lin[todo] = nb_c[todo] / nb_m[todo, None]
        filled[todo] = True

    # Smoothly blend the back-of-head vertical UV seam (wider band erases the dark center nape crease!)
    seam_h = int(tex_h * 0.83)
    edge_w = 56
    ref_left = alb_lin[:seam_h, edge_w : edge_w + 18].mean(axis=1, keepdims=True)
    ref_right = alb_lin[:seam_h, -edge_w - 18 : -edge_w].mean(axis=1, keepdims=True)
    ref_mid = 0.5 * (ref_left + ref_right)
    for k in range(edge_w):
        wt = float(smoothstep(0, edge_w, k))
        alb_lin[:seam_h, k] = ref_mid[:, 0] * (1.0 - wt) + alb_lin[:seam_h, k] * wt
        alb_lin[:seam_h, -1 - k] = ref_mid[:, 0] * (1.0 - wt) + alb_lin[:seam_h, -1 - k] * wt

    head_srgb = lin_to_srgb(alb_lin)

    # Build subtle crisp tangent-space normal map combining Menny microheight relief + beard/brow hair relief
    mh_im = bpy.data.images.get("Skin · relief")
    norm_s = args.normal_size
    if mh_im:
        mw_i, mh_i = mh_im.size
        mh_px = np.array(mh_im.pixels[:], dtype=np.float32).reshape(mh_i, mw_i, 4)[..., 0]
        mh_rs = resize_bilinear(mh_px[..., None], norm_s, norm_s)[..., 0]
    else:
        mh_rs = np.zeros((norm_s, norm_s), np.float32)
    bh_rs = resize_bilinear((b_h / np.maximum(b_alp, 1.0))[..., None], norm_s, norm_s)[..., 0]
    cov_rs = resize_bilinear(cov[..., None], norm_s, norm_s)[..., 0]
    relief = mh_rs * 0.65 + bh_rs * cov_rs * 1.1
    # Keep eyeballs glass-smooth and compute clamp-padded gradients (zero rear neck UV seam!)
    yy_n = np.linspace(0.0, 1.0, norm_s)[:, None]
    xx_n = np.linspace(0.0, 1.0, norm_s)[None, :]
    relief = np.where(yy_n > 0.836, 0.0, relief)
    dy, dx = np.gradient(relief)
    seam_fade = smoothstep(0.012, 0.045, np.minimum(xx_n, 1.0 - xx_n))
    dx = dx * 2.1 * seam_fade
    dy = dy * 2.1 * seam_fade
    nx, ny, nz = -dx, -dy, np.ones_like(dx)
    nl = np.sqrt(nx * nx + ny * ny + nz * nz)
    head_norm = np.stack([nx / nl * 0.5 + 0.5, ny / nl * 0.5 + 0.5, nz / nl * 0.5 + 0.5], axis=-1)

    # 5. Build optimized real-time Hair shell + soft feathered Crest wisps from 10:30 curves!
    hair_shell, hair_srgb, hair_norm, head_c, _, shell_r, scalp_r_sm, az_c, el_c = build_hair_shell_and_bake(
        quiff_objs, menny_head, (0.0, -0.006, 1.694), tex_size=args.hair_tex_size
    )
    hair_wisps, wisp_rgba = build_hair_wisps(quiff_objs, head_c, scalp_r_sm, shell_r, az_c, el_c)

    # Remove all heavy Curves objects (no longer needed!)
    for o in quiff_objs + beard_objs + brow_objs:
        cd = o.data
        bpy.data.objects.remove(o, do_unlink=True)
        bpy.data.curves.remove(cd) if isinstance(cd, bpy.types.Curve) else bpy.data.hair_curves.remove(cd)

    # 6. Decimate Menny Head & Eyeballs smartly (~13.5k + ~720 tris) preserving likeness!
    def is_eye_vertex(obj, co_arr):
        # Use UV check or eyeball proximity: faster via material slot 1 polygons
        m = np.zeros(len(obj.data.vertices), dtype=bool)
        for p in obj.data.polygons:
            if p.material_index == 1:
                for vi in p.vertices:
                    m[vi] = True
        return m

    # Separate eyeballs cleanly into their own object temporarily
    bpy.ops.object.select_all(action="DESELECT")
    menny_head.select_set(True)
    bpy.context.view_layer.objects.active = menny_head
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="DESELECT")
    bpy.ops.object.mode_set(mode="OBJECT")
    for p in menny_head.data.polygons:
        p.select = p.material_index == 1
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.separate(type="SELECTED")
    bpy.ops.object.mode_set(mode="OBJECT")
    sep_objs = [o for o in bpy.context.selected_objects if o != menny_head]
    eyes_obj = sep_objs[0]
    eyes_obj.name = "MennyEyes"
    print(f"Separated eyes_obj: verts={len(eyes_obj.data.vertices)} polys={len(eyes_obj.data.polygons)}, head={len(menny_head.data.polygons)}")

    # Weighted decimation on Head+neck (protect eyelids, lips, nostrils, ears, brows!)
    vg = menny_head.vertex_groups.new(name="preserve")
    hv = np.empty(len(menny_head.data.vertices) * 3, np.float32)
    menny_head.data.vertices.foreach_get("co", hv)
    hv = hv.reshape(-1, 3)
    x_h, y_h, z_h = hv.T
    ax_h = np.abs(x_h)
    w_p = np.full(len(hv), 0.14, dtype=np.float32)
    # Cheeks, jaw, forehead
    front_m = smoothstep(-0.015, -0.065, y_h) * smoothstep(1.565, 1.605, z_h) * smoothstep(1.785, 1.735, z_h)
    w_p = np.maximum(w_p, 0.42 * front_m)
    # Ears
    ear_m = smoothstep(0.062, 0.075, ax_h) * smoothstep(1.615, 1.645, z_h) * smoothstep(1.720, 1.690, z_h)
    w_p = np.maximum(w_p, 0.65 * ear_m)
    # Nose
    nose_m = np.exp(-((ax_h / 0.022) ** 2) - (((z_h - 1.656) / 0.032) ** 2)) * smoothstep(-0.075, -0.105, y_h)
    w_p = np.maximum(w_p, 0.96 * nose_m)
    # Lips
    lip_m = np.exp(-((ax_h / 0.032) ** 2) - (((z_h - 1.622) / 0.015) ** 2)) * smoothstep(-0.072, -0.100, y_h)
    w_p = np.maximum(w_p, 1.0 * lip_m)
    # Eyelids & rims (critical for blinking!)
    eye_rim_m = (
        np.exp(-(((ax_h - 0.032) / 0.020) ** 2) - (((z_h - 1.686) / 0.013) ** 2))
        * smoothstep(-0.068, -0.090, y_h)
    )
    w_p = np.maximum(w_p, 1.0 * eye_rim_m)
    # Collar rim preservation (keep bottom open edge smooth!)
    collar_rim = smoothstep(1.535, 1.500, z_h)
    w_p = np.maximum(w_p, 0.45 * collar_rim)

    for vi, val in enumerate(w_p):
        if val > 0.05:
            vg.add([vi], float(val), "REPLACE")

    head_ratio = min(1.0, args.head_tris / max(1, len(menny_head.data.polygons)))
    mod = menny_head.modifiers.new("dec", "DECIMATE")
    mod.decimate_type = "COLLAPSE"
    mod.ratio = head_ratio
    mod.delimit = {"UV"}
    mod.vertex_group = "preserve"
    mod.vertex_group_factor = 0.35
    mod.use_collapse_triangulate = True
    bpy.context.view_layer.objects.active = menny_head
    bpy.ops.object.modifier_apply(modifier="dec")
    vg_rem = menny_head.vertex_groups.get("preserve")
    if vg_rem:
        menny_head.vertex_groups.remove(vg_rem)

    # Decimate eyeballs cleanly keeping UV seam intact (~1,560 tris for BOTH eyes combined!)
    eye_ratio = min(1.0, 1560.0 / max(1, len(eyes_obj.data.polygons)))
    emod = eyes_obj.modifiers.new("dec", "DECIMATE")
    emod.decimate_type = "COLLAPSE"
    emod.ratio = eye_ratio
    emod.delimit = {"UV"}
    emod.use_collapse_triangulate = True
    bpy.context.view_layer.objects.active = eyes_obj
    bpy.ops.object.modifier_apply(modifier="dec")
    print(f"After decimate: head={len(menny_head.data.polygons)} polys, eyes={len(eyes_obj.data.polygons)} polys")

    # Join eyes back into AvatarHead
    bpy.ops.object.select_all(action="DESELECT")
    menny_head.select_set(True)
    eyes_obj.select_set(True)
    bpy.context.view_layer.objects.active = menny_head
    bpy.ops.object.join()
    print(f"Optimized Head+Eyes: verts={len(menny_head.data.vertices)} polys={len(menny_head.data.polygons)}")

    # Clear old color attributes (already baked into head_albedo!)
    while len(menny_head.data.color_attributes) > 0:
        menny_head.data.color_attributes.remove(menny_head.data.color_attributes[0])
    menny_head.data.uv_layers["Portrait UV"].name = "UVMap"
    menny_head.data.polygons.foreach_set("use_smooth", np.ones(len(menny_head.data.polygons), dtype=bool))

    # Build clean anatomical Blink shape key on decimated head!
    create_blink_shape_key(menny_head, eye_centers_w, is_eye_vertex)

    # 7. Save optimized JPEG/PNG textures (packed into GLB)
    head_alb_im = save_np_image("menny_head_albedo", head_srgb, "sRGB", tmp_dir / "menny_head_albedo.jpg")
    head_nrm_im = save_np_image("menny_head_normal", head_norm, "Non-Color", tmp_dir / "menny_head_normal.jpg")
    hair_alb_im = save_np_image("menny_hair_albedo", hair_srgb, "sRGB", tmp_dir / "menny_hair_albedo.jpg")
    # Downsample hair normal to 512x512 for tiny GLB size
    hair_norm_512 = resize_bilinear(hair_norm, 512, 512)
    hair_nrm_im = save_np_image("menny_hair_normal", hair_norm_512, "Non-Color", tmp_dir / "menny_hair_normal.jpg")
    wisp_im = save_np_image("menny_hair_wisps", wisp_rgba, "sRGB", tmp_dir / "menny_hair_wisps.png") if hair_wisps else None

    # Create clean Principled BSDF materials for glTF export
    def make_pbr_mat(name, base_im, norm_im=None, rough=0.58, alpha_blend=False, double_sided=False):
        m = bpy.data.materials.new(name)
        m.use_nodes = True
        nt = m.node_tree
        bsdf = nt.nodes["Principled BSDF"]
        tex = nt.nodes.new("ShaderNodeTexImage")
        tex.image = base_im
        nt.links.new(tex.outputs["Color"], bsdf.inputs["Base Color"])
        bsdf.inputs["Roughness"].default_value = rough
        bsdf.inputs["Specular IOR Level"].default_value = 0.25
        if norm_im is not None:
            ntex = nt.nodes.new("ShaderNodeTexImage")
            ntex.image = norm_im
            nmap = nt.nodes.new("ShaderNodeNormalMap")
            nmap.inputs["Strength"].default_value = 0.85
            nt.links.new(ntex.outputs["Color"], nmap.inputs["Color"])
            nt.links.new(nmap.outputs["Normal"], bsdf.inputs["Normal"])
        if alpha_blend:
            nt.links.new(tex.outputs["Alpha"], bsdf.inputs["Alpha"])
            if hasattr(m, "surface_render_method"):
                m.surface_render_method = "BLENDED"
            elif hasattr(m, "blend_method"):
                m.blend_method = "BLEND"
        m.use_backface_culling = not double_sided
        return m

    head_mat = make_pbr_mat("menny_head", head_alb_im, head_nrm_im, rough=0.52)
    menny_head.data.materials.clear()
    menny_head.data.materials.append(head_mat)
    # Set all polygons to slot 0 so AvatarHead exports as a SINGLE clean glTF primitive!
    menny_head.data.polygons.foreach_set("material_index", np.zeros(len(menny_head.data.polygons), dtype=np.int32))

    hair_mat = make_pbr_mat("menny_hair", hair_alb_im, hair_nrm_im, rough=0.68, double_sided=True)
    hair_shell.data.materials.clear()
    hair_shell.data.materials.append(hair_mat)

    if hair_wisps and wisp_im:
        wisp_mat = make_pbr_mat("menny_hair_wisps", wisp_im, None, rough=0.65, alpha_blend=True, double_sided=True)
        hair_wisps.data.materials.clear()
        hair_wisps.data.materials.append(wisp_mat)

    # 8. Bind AvatarHead (and hair!) cleanly to Bip01 armature with smooth neck/collar weights
    bpy.data.objects.remove(old_head, do_unlink=True)
    menny_head.name = "AvatarHead"
    # Match armature coordinate transform (AvatarHead has identity world matrix -> parent to Bip01 with keep_transform)
    menny_head.parent = arm
    menny_head.matrix_parent_inverse = arm.matrix_world.inverted()
    arm_mod = menny_head.modifiers.new("Armature", "ARMATURE")
    arm_mod.object = arm

    vg_map = {}
    for bname in ("Bip01 Head", "Bip01 Neck", "Bip01 Spine2", "Bip01 L Clavicle", "Bip01 R Clavicle"):
        vg_map[bname] = menny_head.vertex_groups.new(name=bname)
    # Also ensure blink bone names exist in vertex groups (unused weights) if needed
    hv_f = np.empty(len(menny_head.data.vertices) * 3, np.float32)
    menny_head.data.vertices.foreach_get("co", hv_f)
    hv_f = hv_f.reshape(-1, 3)
    for vi, p in enumerate(hv_f):
        z = float(p[2])
        if z >= 1.592:
            vg_map["Bip01 Head"].add([vi], 1.0, "REPLACE")
        elif z >= 1.552:
            # Smooth neck-to-head blend
            t = float(smoothstep(1.552, 1.592, z))
            vg_map["Bip01 Head"].add([vi], t, "REPLACE")
            vg_map["Bip01 Neck"].add([vi], 1.0 - t, "REPLACE")
        else:
            # Blend smoothly to Bip01 Spine2 + Clavicles at crew-neck collar (exact match to AvatarBody!)
            t_neck = float(smoothstep(1.500, 1.552, z))
            lat = float(smoothstep(0.032, 0.072, abs(p[0]))) * (1.0 - t_neck)
            clav = 0.14 * lat
            w_s2 = max(0.0, 1.0 - t_neck - clav)
            if t_neck > 1e-4:
                vg_map["Bip01 Neck"].add([vi], t_neck, "REPLACE")
            if w_s2 > 1e-4:
                vg_map["Bip01 Spine2"].add([vi], w_s2, "REPLACE")
            if clav > 1e-4:
                vg_map["Bip01 L Clavicle" if p[0] > 0 else "Bip01 R Clavicle"].add([vi], clav, "REPLACE")

    # Skin hair shell & wisps 100% to Bip01 Head (guarantees exact alignment during idle sway/nod/glance!)
    for ho in ([hair_shell] + ([hair_wisps] if hair_wisps else [])):
        ho.parent = arm
        ho.matrix_parent_inverse = arm.matrix_world.inverted()
        hm = ho.modifiers.new("Armature", "ARMATURE")
        hm.object = arm
        hvg = ho.vertex_groups.new(name="Bip01 Head")
        hvg.add(list(range(len(ho.data.vertices))), 1.0, "REPLACE")

    # 9. Quick diagnostic renders in Blender (front, 3/4, profile, back, blink) if preview_dir specified
    if args.preview_dir:
        sc = bpy.context.scene
        sc.render.engine = "CYCLES"
        sc.cycles.samples = 16
        sc.cycles.use_denoising = True
        try:
            pref = bpy.context.preferences.addons["cycles"].preferences
            pref.compute_device_type = "METAL"
            pref.refresh_devices()
            for d in pref.devices:
                d.use = d.type == "METAL"
            if any(d.use for d in pref.devices):
                sc.cycles.device = "GPU"
        except Exception:
            sc.cycles.device = "CPU"
        # Add clean soft studio light + camera
        world = bpy.data.worlds.new("Preview")
        world.use_nodes = True
        world.node_tree.nodes["Background"].inputs["Color"].default_value = (0.72, 0.72, 0.74, 1.0)
        world.node_tree.nodes["Background"].inputs["Strength"].default_value = 0.85
        sc.world = world
        ldata = bpy.data.lights.new("Key", type="AREA")
        ldata.energy = 14.0
        ldata.size = 0.9
        lobj = bpy.data.objects.new("Key", ldata)
        sc.collection.objects.link(lobj)
        lobj.location = (0.6, -1.1, 2.0)
        lobj.rotation_euler = (Vector((0, -0.05, 1.62)) - lobj.location).to_track_quat("-Z", "Y").to_euler()
        cdata = bpy.data.cameras.new("Cam")
        cdata.lens = 65
        cobj = bpy.data.objects.new("Cam", cdata)
        sc.collection.objects.link(cobj)
        sc.camera = cobj
        sc.render.resolution_x = 420
        sc.render.resolution_y = 480
        sc.view_settings.view_transform = "Standard"
        target = Vector((0.0, -0.02, 1.63))
        for tag, az_d, el_d, blink in [
            ("b_front", 0, 2, 0.0),
            ("b_34", -38, 3, 0.0),
            ("b_prof", -85, 2, 0.0),
            ("b_back", 180, 4, 0.0),
            ("b_blink", 0, 2, 1.0),
        ]:
            menny_head.data.shape_keys.key_blocks["Blink"].value = blink
            az, el = math.radians(az_d), math.radians(el_d)
            cobj.location = target + 0.72 * Vector((math.sin(az) * math.cos(el), -math.cos(az) * math.cos(el), math.sin(el)))
            cobj.rotation_euler = (target - cobj.location).to_track_quat("-Z", "Y").to_euler()
            sc.render.filepath = str(tmp_dir / f"{tag}.png")
            bpy.ops.render.render(write_still=True)
        menny_head.data.shape_keys.key_blocks["Blink"].value = 0.0
        bpy.data.objects.remove(cobj, do_unlink=True)
        bpy.data.objects.remove(lobj, do_unlink=True)

    # Also keep body_final/body_normal packed cleanly and export GLB
    out_path = Path(args.out)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    # Remove any unreferenced temporary images (4K Menny originals) before export
    for im in list(bpy.data.images):
        if im.users == 0:
            bpy.data.images.remove(im)
    # Export ONLY armature + AvatarBody + AvatarHead + Swept hair + Hair wisps
    bpy.ops.object.select_all(action="DESELECT")
    for o in [arm, body_obj, menny_head, hair_shell] + ([hair_wisps] if hair_wisps else []):
        o.select_set(True)
    bpy.context.view_layer.objects.active = arm
    bpy.ops.export_scene.gltf(
        filepath=str(out_path),
        export_format="GLB",
        use_selection=True,
        export_yup=True,
        export_apply=False,
        export_skins=True,
        export_morph=True,
        export_morph_normal=True,
        export_texcoords=True,
        export_normals=True,
        export_materials="EXPORT",
        export_image_format="AUTO",
        export_jpeg_quality=90,
        export_animations=False,
    )
    print(f"Exported {out_path}: {out_path.stat().st_size / (1024*1024):.2f} MB in {time.perf_counter()-t_start:.1f}s")


if __name__ == "__main__":
    main()
