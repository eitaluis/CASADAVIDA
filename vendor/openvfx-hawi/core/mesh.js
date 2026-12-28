import { at, clamp01, TAU } from "./curve.js";
import { MESH_VERTICES } from "./mesh-geometry.js";
import { solidVertexCount } from "./mesh-solids.js";
import { addOf, bounced, dragTerms, FLIGHT, placed } from "./part.js";
import { hash01 } from "./rng.js";
import { SLIM_2D } from "./target.js";
const SIN60 = Math.sqrt(0.75);
export function meshBatch(spec, look, m, density) {
    const kind = spec.geometry;
    const vertices = typeof kind === 'string' ? MESH_VERTICES[kind] : solidVertexCount(kind);
    const flying = kind === 'shards' || kind === 'chunks';
    const amount = (spec.count ?? 1) * density * m.density;
    const count = amount > 0 ? Math.min(4096, Math.max(1, Math.round(amount))) : 0;
    const instances = new Float32Array(count * 12);
    const colors = [look.rgb[spec.color ?? 'primary'], look.rgb[spec.color2 ?? 'secondary'], look.rgb[spec.color3 ?? 'accent']];
    const add = addOf(look, clamp01(spec.emissive ?? 0.25) * look.glow);
    const variation = clamp01(spec.variation ?? (flying || count > 1 ? 0.36 : 0));
    const ground = spec.space !== 'view';
    return (run, u, age, seed, size, alpha) => {
        const erode = clamp01(at(spec.erode, u, 0));
        if (!count || !(size > 0) || !(alpha > 0.003) || erode >= 1)
            return;
        const [ox, oy, oz] = typeof spec.pos === 'function' ? spec.pos(u) : (spec.pos ?? [0, 0, 0]);
        // Flat hosts: elevate ground meshes 30 degrees. Keep view meshes un-squashed and upright in 3D.
        const flat = SLIM_2D || (run.view.groundN[2] === 1 && run.view.normal[2] === 1);
        const pl = placed(run, ground, true, m, !ground && !flat);
        const silhouette = typeof kind !== 'string' && (flat || !!run.frame.flatSolids);
        const sign = run.view.up[1];
        const x = ground && flat ? [pl.bxx, pl.bxy * 0.5, -pl.bxy * sign * SIN60] : [pl.bxx, pl.bxy, pl.bxz];
        const y = ground && flat ? [pl.byx, pl.byy * 0.5, -pl.byy * sign * SIN60] : [pl.byx, pl.byy, pl.byz];
        const z = ground && flat ? [0, sign * SIN60, 0.5] : [pl.bnx, pl.bny, pl.bnz];
        const orig = [pl.ox, pl.oy, pl.oz];
        const sx = Math.hypot(pl.bxx, pl.bxy, pl.bxz);
        const gyLen = ground ? (Math.hypot(run.view.groundY[0], run.view.groundY[1], run.view.groundY[2]) || 1) : 1;
        const sy = Math.hypot(pl.byx, pl.byy, pl.byz) / gyLen;
        const radius = at(spec.radius, u, kind === 'spikes' && count > 1 ? size : 0);
        const turn = at(spec.rot, u, 0) + TAU * hash01(seed, 9) * variation;
        const tilt = at(spec.tilt, u, 0);
        const speed = spec.speed ?? (flying ? 1 : 0);
        const lift = spec.lift ?? (flying ? 1.5 : 0);
        const gravity = -(spec.gravity ?? (flying ? 4 : 0)) * look.gravity;
        const wind = flying || speed || lift || gravity ? look.wind : 0;
        const drag = Math.max(0, spec.drag ?? 0);
        const { d: travel, g: accel } = dragTerms(drag, age);
        const silUpScale = sy * (flat && ground ? SIN60 : 1);
        for (let i = 0; i < count; i++) {
            const jitter = (n) => variation * (hash01(seed, i, n) * 2 - 1);
            const theta = turn + TAU * (i + jitter(0) * 0.48) / count;
            const dx = Math.cos(theta), dy = Math.sin(theta);
            const r = radius * (1 + jitter(1) * 0.5);
            const v = speed * (1 + jitter(2)), vz = lift * (1 + jitter(3));
            let px = ox + dx * (r + travel * v) + wind * accel;
            let py = oy + dy * (r + travel * v);
            let pz = oz + vz * travel + gravity * accel;
            if (look.floor && (vz || gravity || flying)) {
                bounced(ox + dx * r, oz, v * dx, vz, wind, gravity, drag, age, look.floor);
                px = FLIGHT.x;
                pz = FLIGHT.y;
                bounced(oy + dy * r, oz, v * dy, vz, 0, gravity, drag, age, look.floor);
                py = FLIGHT.x;
            }
            const spin = (spec.spin ?? (flying ? 6 : 0)) * age * (1 + jitter(4));
            const a = theta + spin * 0.63, b = tilt + spin + (flying ? TAU * jitter(5) : 0);
            const c = Math.cos(a), s = Math.sin(a), t = Math.cos(b), h = Math.sin(b);
            const scale = size * pl.s * (1 + 0.8 * jitter(6));
            const aspect = 1 + jitter(7) * 0.5;
            const offset = i * 12;
            for (let k = 0; k < 3; k++) {
                if (silhouette) {
                    // Keep the anchor and tilt, preserve part/play stretch, and never turn the cutout edge-on.
                    const right = run.view.right[k] * sx, up = run.view.up[k] * silUpScale;
                    instances[offset + k] = scale * (right * t - up * h);
                    instances[offset + 4 + k] = -scale * run.view.normal[k];
                    instances[offset + 8 + k] = scale * (right * h + up * t);
                }
                else {
                    const right = x[k] * c + y[k] * s;
                    instances[offset + k] = scale * (right * t - z[k] * h);
                    instances[offset + 4 + k] = scale * (y[k] * c - x[k] * s) * aspect;
                    instances[offset + 8 + k] = scale * (right * h + z[k] * t);
                }
                instances[offset + 4 * k + 3] = orig[k] + pl.s * (x[k] * px + y[k] * py + z[k] * pz);
            }
        }
        const item = run.frame.stamp({ kind: 'mesh', geometry: kind, count, vertices: count * vertices, instances,
            firstLight: 0, lightCount: 0, colors, alpha, add, rim: spec.rim ?? 0.45, erode, age, seed: hash01(seed, 13) });
        if (silhouette)
            item.silhouette = true;
        return item;
    };
}
