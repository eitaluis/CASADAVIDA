// One frame of drawing, as plain data. The core fills it; a renderer only has to put it on screen.
import { MARK_FLOATS, RIBBON_FLOATS } from "./glsl.js";
import { SLIM_2D } from "./target.js";
/** The shape number (float 3) of a mark drawn from its item's `tex` picture: one past the built-in marks. */
export const PICTURE_MARK = 12;
/** Per-play motion preference for hosts that need it. Keep the shared and baked light records plain. */
export const reducedLights = new WeakSet();
/** Where an effect layer sits in the host: origin, scale, the plane positions map onto and the plane marks face. */
export class Place {
    ox = 0;
    oy = 0;
    oz = 0;
    s = 1;
    bxx = 1;
    bxy = 0;
    bxz = 0;
    byx = 0;
    byy = 1;
    byz = 0;
    bnx = 0;
    bny = 0;
    bnz = 1;
    fxx = 1;
    fxy = 0;
    fxz = 0;
    fyx = 0;
    fyy = 1;
    fyz = 0;
    /** Marks and shapes placed here lie flat on the ground. */
    lying = false;
    /** Height of the floor the effect stands on, along the ground normal; null when it has no ground layers. */
    floor = null;
    /** Positions on `view`, ground, or upright world plane, turned by `rot`; marks face the camera unless `flat`. */
    set(view, ground, flat, rot, ox, oy, oz, s, upright = false) {
        const up = !SLIM_2D && upright;
        const ax = ground || up ? view.groundX : view.right;
        const ay = up ? view.groundN : ground ? view.groundY : view.up;
        const an = up ? [-view.groundY[0], -view.groundY[1], -view.groundY[2]] : ground ? view.groundN : view.normal;
        const c = Math.cos(rot);
        const sn = Math.sin(rot);
        this.ox = ox;
        this.oy = oy;
        this.oz = oz;
        this.s = s;
        this.bxx = ax[0] * c + ay[0] * sn;
        this.bxy = ax[1] * c + ay[1] * sn;
        this.bxz = ax[2] * c + ay[2] * sn;
        this.byx = ay[0] * c - ax[0] * sn;
        this.byy = ay[1] * c - ax[1] * sn;
        this.byz = ay[2] * c - ax[2] * sn;
        this.bnx = an[0];
        this.bny = an[1];
        this.bnz = an[2];
        this.lying = ground && flat && !up;
        if (flat || (!ground && !up)) {
            this.fxx = this.bxx;
            this.fxy = this.bxy;
            this.fxz = this.bxz;
            this.fyx = this.byx;
            this.fyy = this.byy;
            this.fyz = this.byz;
        }
        else {
            this.fxx = view.right[0];
            this.fxy = view.right[1];
            this.fxz = view.right[2];
            this.fyx = view.up[0];
            this.fyy = view.up[1];
            this.fyz = view.up[2];
        }
        return this;
    }
    /**
     * Move, turn and stretch what is placed here, in its own frame: one part of an effect, when the game asked
     * (PartStyle.offset, rotation, stretch). Marks that lie in the plane turn and stretch with it; marks that face
     * the camera keep their own shape and only their places change.
     */
    shift(dx, dy, rot, sx, sy) {
        const same = this.fxx === this.bxx && this.fxy === this.bxy && this.fxz === this.bxz && this.fyx === this.byx && this.fyy === this.byy && this.fyz === this.byz;
        this.ox += this.s * (this.bxx * dx + this.byx * dy);
        this.oy += this.s * (this.bxy * dx + this.byy * dy);
        this.oz += this.s * (this.bxz * dx + this.byz * dy);
        const c = Math.cos(rot);
        const sn = Math.sin(rot);
        const xx = (this.bxx * c + this.byx * sn) * sx;
        const xy = (this.bxy * c + this.byy * sn) * sx;
        const xz = (this.bxz * c + this.byz * sn) * sx;
        const yx = (this.byx * c - this.bxx * sn) * sy;
        const yy = (this.byy * c - this.bxy * sn) * sy;
        const yz = (this.byz * c - this.bxz * sn) * sy;
        this.bxx = xx;
        this.bxy = xy;
        this.bxz = xz;
        this.byx = yx;
        this.byy = yy;
        this.byz = yz;
        if (same) {
            this.fxx = xx;
            this.fxy = xy;
            this.fxz = xz;
            this.fyx = yx;
            this.fyy = yy;
            this.fyz = yz;
        }
        return this;
    }
}
export class Frame {
    marks = new Float32Array(MARK_FLOATS * 1024);
    markCount = 0;
    /** Final ceiling even if a callback replaces an emitter after the frame was budgeted. */
    markLimit = Infinity;
    verts = new Float32Array(RIBBON_FLOATS * 1024);
    vertCount = 0;
    items = [];
    lights = [];
    /** Art pixel size, edge softness, outline width, and the ink colour, for the shaders' style uniforms. */
    style = [0, 1, 0, 0];
    ink = [0, 0, 0];
    /**
     * The art style of the play being drawn, when it is not the frame's. The player sets it before each play's layers;
     * marks and ribbon pieces added while it is set carry it, and never join a run drawn in another style.
     */
    art = null;
    /** As `art`, for what is being drawn now: its blend, the picture its marks are drawn from, and its clip area. */
    blend = null;
    tex = null;
    clip = null;
    /** The ground's normal in host space, for hosts with a depth buffer (see Standing). */
    ground = [0, 0, 1];
    begin() {
        if (!SLIM_2D) {
            if (this.reach)
                delete this.reach;
            if (this.volumeSlots !== undefined)
                delete this.volumeSlots;
            if (this.volumeQuality)
                delete this.volumeQuality;
            if (this.contact)
                delete this.contact;
            if (this.flatSolids)
                delete this.flatSolids;
            if (this.spatialRibbons !== undefined)
                delete this.spatialRibbons;
        }
        if (this.deferSpatial)
            delete this.deferSpatial;
        if (this.needsSpatial)
            delete this.needsSpatial;
        if (this.lazyPaths)
            delete this.lazyPaths;
        if (this.skipPaths)
            delete this.skipPaths;
        if (this.flatParticles)
            delete this.flatParticles;
        this.markCount = 0;
        this.vertCount = 0;
        this.items.length = 0;
        this.lights.length = 0;
        this.art = null;
        this.blend = null;
        this.tex = null;
        this.clip = null;
    }
    /** Whether `last` was drawn in the state set now (art, blend, picture, clip), so more can join its run. */
    same(last) {
        return (last.art ?? null) === this.art && (last.blend ?? null) === this.blend && (last.tex ?? null) === this.tex && (last.clip ?? null) === this.clip;
    }
    /** Give a new item the state set now. Ordinary items get no extra fields at all. */
    stamp(item) {
        if (this.art)
            item.art = this.art;
        if (this.blend)
            item.blend = this.blend;
        if (this.tex)
            item.tex = this.tex;
        if (this.clip)
            item.clip = this.clip;
        return item;
    }
    /** Add one mark. Positions and size are in effect units; (wx, wy, wz) is an extra shift in host units. */
    mark(pl, x, y, z, size, aspect, rot, shape, r, g, b, a, soft, param, add, outline, rand, u, wx = 0, wy = 0, wz = 0) {
        // Written as "not above", so a NaN alpha or size (a curve that divided by zero) is skipped too.
        if (!(a > 0.003) || !(size > 0) || this.markCount >= this.markLimit)
            return;
        if ((this.markCount + 1) * MARK_FLOATS > this.marks.length) {
            const next = new Float32Array(this.marks.length * 2);
            next.set(this.marks);
            this.marks = next;
        }
        const m = this.marks;
        const o = this.markCount * MARK_FLOATS;
        const s = pl.s;
        const c = Math.cos(rot);
        const sn = Math.sin(rot);
        const hl = size * aspect * s;
        const hw = size * s;
        m[o] = pl.ox + wx + s * (pl.bxx * x + pl.byx * y + pl.bnx * z);
        m[o + 1] = pl.oy + wy + s * (pl.bxy * x + pl.byy * y + pl.bny * z);
        m[o + 2] = pl.oz + wz + s * (pl.bxz * x + pl.byz * y + pl.bnz * z);
        m[o + 3] = shape;
        m[o + 4] = (pl.fxx * c + pl.fyx * sn) * hl;
        m[o + 5] = (pl.fxy * c + pl.fyy * sn) * hl;
        m[o + 6] = (pl.fxz * c + pl.fyz * sn) * hl;
        m[o + 7] = soft;
        m[o + 8] = (pl.fyx * c - pl.fxx * sn) * hw;
        m[o + 9] = (pl.fyy * c - pl.fxy * sn) * hw;
        m[o + 10] = (pl.fyz * c - pl.fxz * sn) * hw;
        m[o + 11] = param;
        m[o + 12] = r;
        m[o + 13] = g;
        m[o + 14] = b;
        m[o + 15] = a;
        m[o + 16] = add;
        m[o + 17] = outline;
        m[o + 18] = rand;
        m[o + 19] = u;
        const last = this.items[this.items.length - 1];
        if (last && last.kind === 'marks' && last.first + last.count === this.markCount && last.lying === pl.lying && last.floor === pl.floor && this.same(last))
            last.count += 1;
        else
            this.items.push(this.stamp({ kind: 'marks', first: this.markCount, count: 1, lying: pl.lying, floor: pl.floor }));
        this.markCount += 1;
    }
    /** Add one ribbon vertex in host space. `side` is -1 or 1 across the width. */
    vert(x, y, z, add, s, side, soft, r, g, b, a) {
        if ((this.vertCount + 1) * RIBBON_FLOATS > this.verts.length) {
            const next = new Float32Array(this.verts.length * 2);
            next.set(this.verts);
            this.verts = next;
        }
        const m = this.verts;
        const o = this.vertCount * RIBBON_FLOATS;
        m[o] = x;
        m[o + 1] = y;
        m[o + 2] = z;
        m[o + 3] = add;
        m[o + 4] = s;
        m[o + 5] = side;
        m[o + 6] = soft;
        m[o + 7] = 0;
        m[o + 8] = r;
        m[o + 9] = g;
        m[o + 10] = b;
        m[o + 11] = a;
        const last = this.items[this.items.length - 1];
        if (last && last.kind === 'ribbon' && last.first + last.count === this.vertCount && this.same(last))
            last.count += 1;
        else
            this.items.push(this.stamp({ kind: 'ribbon', first: this.vertCount, count: 1 }));
        this.vertCount += 1;
    }
}
