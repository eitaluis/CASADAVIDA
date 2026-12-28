// Chains and groups of effects under one shared style. `sequence` plays one effect after another (a charge, then the
// blast, then the burning it leaves); `compose` plays several at once. Both are built on play and cue alone, so they
// work with a player from createVfx and with any host's.
import { restyled, sharedChain } from "./resolve.js";
import { hash } from "./rng.js";
import { num, playDelay } from "./style.js";
/** What a step takes from the shared options unless it gives its own: where it is, what it follows, what it draws from. */
const PLACING = ['x', 'y', 'z', 'rotation', 'direction', 'target', 'element', 'seed', 'text', 'follow', 'surfaceNormal', 'offset'];
const DEAD = { id: 0, alive: false, stop() { }, kill() { }, moveTo() { }, aim() { }, set() { }, style() { } };
// Only the player knows whether an id, cue or nested combo resolves to a contact. Pass one
// claim through those lookups and later sequence steps without changing the caller's options.
const CONTACT = Symbol('shared surface');
export function claimSurface(o) {
    const contact = o[CONTACT];
    if (!contact)
        return true;
    if (contact.used)
        return false;
    contact.used = true;
    return true;
}
/** One handle for every effect of a chain or a group: what it is told goes to those playing and to those still to come. */
export class Group {
    members;
    offsets;
    constructor(members = [], offsets) {
        this.members = members;
        this.offsets = offsets;
    }
    /** Steps of a sequence that have not started yet. */
    waiting = 0;
    /** stop() or kill() was called: nothing more starts. */
    off = false;
    contact;
    changes = null;
    place = null;
    aimed = null;
    inputs = new Map();
    /** The id of its first effect, 0 before any has started. */
    get id() { return this.members[0]?.id ?? 0; }
    get alive() { return (!this.off && this.waiting > 0) || this.members.some((m) => m.alive); }
    stop() {
        this.off = true;
        for (const m of this.members)
            m.stop();
    }
    kill() {
        this.off = true;
        for (const m of this.members)
            m.kill();
    }
    moveTo(x, y, z = 0) {
        if (!num(x) || !num(y))
            return;
        this.place = [x, y, num(z) ? z : 0];
        for (let i = 0; i < this.members.length; i++) {
            const d = this.offsets?.[i];
            this.members[i]?.moveTo(d ? x + d[0] : x, d ? y + d[1] : y, z);
        }
    }
    aim(x, y, z = 0) {
        if (!num(x) || !num(y))
            return;
        this.aimed = [x, y, num(z) ? z : 0];
        for (const m of this.members)
            m.aim(x, y, z);
    }
    set(name, value) {
        if (!num(value))
            return;
        this.inputs.set(name, value);
        for (const m of this.members)
            m.set(name, value);
    }
    style(changes) {
        if (typeof changes !== 'object' || changes === null)
            return;
        this.changes = restyled(this.changes ?? {}, changes);
        for (const m of this.members)
            m.style(changes);
    }
    /**
     * Play one step: the shared options under its own, with whatever the group was told since it began. `lead`: seconds
     * to wait before it starts, added to its own delay (null leaves its delay as the styles give it).
     */
    start(vfx, step, shared, lead, on) {
        const { effect, event, after: _after, ...own } = step;
        let o = { ...own, shared };
        if (own.surface === undefined && shared.surface !== undefined) {
            o.surface = shared.surface;
            o[CONTACT] = shared[CONTACT] ?? (this.contact ??= { used: false });
        }
        for (const key of PLACING) {
            if (o[key] === undefined && shared[key] !== undefined)
                o[key] = shared[key];
        }
        if (lead !== null)
            o.delay = lead + playDelay(own.delay);
        if (this.changes)
            o = restyled(o, this.changes);
        if (this.place) {
            o.x = this.place[0];
            o.y = this.place[1];
            o.z = this.place[2];
        }
        if (this.aimed)
            o.target = this.aimed;
        o.onEnd = () => {
            try {
                own.onEnd?.();
            }
            finally {
                on.end();
            }
        };
        o.onSignal = (name) => {
            try {
                own.onSignal?.(name);
                shared.onSignal?.(name);
            }
            finally {
                on.signal?.(name);
            }
        };
        const h = effect !== undefined ? vfx.play(effect, o) : typeof event === 'string' ? vfx.cue(event, o) : DEAD;
        if (h.alive) {
            this.members.push(h);
            for (const [name, value] of this.inputs)
                h.set(name, value);
        }
        return h;
    }
}
/**
 * Play several effects at once as one: each step is an effect (or a game event) with its own options, laid over
 * `shared`, which every step takes its style and its place from. The handle that comes back restyles, moves, stops
 * and kills them all. `shared.onEnd` is called when the last of them has finished by itself.
 */
export function compose(vfx, steps, shared = {}) {
    const group = new Group();
    let left = steps.length;
    for (const step of steps) {
        let done = false;
        const end = () => {
            if (done)
                return;
            done = true;
            left -= 1;
            if (left === 0)
                shared.onEnd?.();
        };
        const h = group.start(vfx, step, shared, null, { end });
        // A step that could not be played (an unknown effect has already warned) is not waited for.
        if (!h.alive && !done) {
            done = true;
            left -= 1;
        }
    }
    return group;
}
/**
 * Play effects one after another as one chain: charge, then blast, then the burning it leaves. Each step is an
 * effect (or a game event) with its own options, laid over `shared`. A step starts when the one before it has
 * finished, or when `after` says: a signal that one sends, or a number of seconds after that one started. A looping
 * step needs a `hold`, or the chain waits for it until the handle is stopped. The handle that comes back restyles and
 * moves the step playing and those to come; stop() and kill() also call off the steps that have not started.
 * `shared.onEnd` is called when the last step in the list has finished by itself (with a timed `after`, an earlier
 * step may still be playing then).
 */
export function sequence(vfx, steps, shared = {}) {
    const group = new Group();
    group.waiting = steps.length;
    const run = (i, lead) => {
        const step = steps[i];
        if (!step || group.off) {
            group.waiting = 0;
            return;
        }
        group.waiting = steps.length - i - 1;
        const next = steps[i + 1];
        const wait = next ? (next.after ?? 'end') : 'end';
        let gone = false;
        const go = () => {
            if (gone)
                return;
            gone = true;
            if (next)
                run(i + 1, 0);
            else
                shared.onEnd?.();
        };
        const h = group.start(vfx, step, shared, lead, {
            // A step that ends before the signal the next one waits for still hands on, so a chain is never left hanging.
            end: go,
            signal: typeof wait === 'string' && wait !== 'end' ? (name) => { if (name === wait)
                go(); } : undefined,
        });
        if (next !== undefined && num(wait)) {
            // Counted from when this step starts, which is after its own delay.
            gone = true;
            run(i + 1, lead + playDelay(step.delay) + Math.max(0, wait));
        }
        else if (!h.alive && next)
            go();
    };
    run(0, playDelay(shared.delay));
    return group;
}
/** Marks a shared style as that of a combo, by name, so a combo can tell it is being played inside itself. */
const COMBO = Symbol('combo');
/** The chains, groups and combos one player has started, so its clear() can end those still waiting for a step. */
export class Groups {
    live = [];
    keep(h) {
        if (this.live.length >= 64)
            this.live = this.live.filter((g) => g.alive);
        this.live.push(h);
        return h;
    }
    end() {
        for (const g of this.live.splice(0))
            g.kill();
    }
    /** One row of ordinary plays. Only the admitted copies count towards the group's single completion. */
    repeat(o, spec, seed, start) {
        const members = [];
        const offsets = [];
        const row = new Group(members, offsets);
        let left = spec.count;
        const end = () => { if (--left === 0 && typeof o.onEnd === 'function')
            o.onEnd(); };
        // As for a surface companion, sample the game once per update, even after the first copy has ended.
        let follow = typeof o.follow === 'function' ? o.follow : undefined;
        let at;
        for (let i = 0; i < spec.count; i++) {
            const dx = i * spec.offset[0];
            const dy = i * spec.offset[1];
            const index = members.length;
            const copy = {
                ...o, x: (num(o.x) ? o.x : 0) + dx, y: (num(o.y) ? o.y : 0) + dy,
                seed: i === 0 ? seed : hash(seed, i), onEnd: end,
            };
            if (follow)
                copy.follow = () => {
                    if (!follow)
                        return null;
                    if (members.findIndex(m => m.alive) === index) {
                        try {
                            at = follow.call(o);
                        }
                        catch (error) {
                            follow = undefined;
                            throw error;
                        }
                    }
                    return at && [at[0] + dx, at[1] + dy, at[2]];
                };
            const h = start(copy, { row, lag: i * spec.delay });
            if (!h.alive) {
                left--;
                continue;
            }
            members.push(h);
            offsets.push([dx, dy]);
        }
        return members.length ? this.keep(row) : DEAD;
    }
    /**
     * Play a combo as one (VfxOptions.combos): its steps together or in turn, under its style, then the game's style
     * for its name, the event binding's, a group's shared style and the play's own options, each laid over the one
     * before as the styles of a single effect are (numbers multiply). Null, with a warning, when the combo is inside itself.
     */
    play(vfx, name, combo, game, o, bound, warn) {
        const { hold: _hold, ...binding } = bound ?? {};
        const { shared: outer, ...own } = o;
        // The styles this play sits under carry the names of the combos it is inside: one that is inside itself, at once
        // or as a later step of its own chain, would never end.
        const over = sharedChain(outer);
        if (over.some((s) => s[COMBO] === name)) {
            warn(`OpenVFX: combo "${name}" plays itself. Not played.`);
            return null;
        }
        let shared = {};
        for (const s of [combo.style, game, binding, ...over, own]) {
            if (typeof s === 'object' && s !== null)
                shared = { ...s, shared };
        }
        for (const s of sharedChain(shared)) {
            if (num(s.delay))
                shared.delay = playDelay(s.delay);
            for (const key of PLACING) {
                if (s[key] !== undefined)
                    shared[key] = s[key];
            }
            if (s.surface !== undefined) {
                shared.surface = s.surface;
                if (s[CONTACT] !== undefined)
                    shared[CONTACT] = s[CONTACT];
            }
        }
        shared[COMBO] = name;
        return this.keep((combo.chain === true ? sequence : compose)(vfx, Array.isArray(combo.steps) ? combo.steps : [], shared));
    }
}
