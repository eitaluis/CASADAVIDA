// What an effect declares, without playing it: its layer kinds, sounds, camera feel and signals. Generated files
// (the registry, the gallery) and quality checks read this instead of parsing effect source. Also here: the shader programs
// a game's effects can need (programsOf), which a host hands its renderer to build before the first play.
import { backdropOf } from "./backdrop.js";
import { effectsById } from "./define.js";
import { spatialField } from "./field.js";
import { programKey } from "./glsl.js";
import { Builder } from "./layers.js";
import { profileFallback, profileOptions } from "./profile.js";
import { applyPalette, healPalette, resolveIntensity, resolveLook, resolveParams, resolveStyle } from "./resolve.js";
import { partLook, slotsOf, styledLook, styledTheme } from "./style.js";
/** Smart default peak visual age: authored `def.peakAgeSec`, or `min(0.28, duration * 0.28)`. */
export function peakAgeOf(def) {
    return def.peakAgeSec ?? Math.min(0.28, def.duration * 0.28);
}
export function describeEffect(def, theme, o = {}) {
    // Parameters, intensity and seed are resolved exactly as a play resolves them.
    const params = resolveParams(def, o.params);
    const reduced = o.reduced === true;
    const b = new Builder({
        def, look: resolveLook(theme, def.elemental ? (o.element ?? null) : null, o.backdrop), params, intensity: resolveIntensity(o.intensity),
        text: o.text ?? '', seed: typeof o.seed === 'number' && Number.isFinite(o.seed) ? o.seed : 1, density: 1, reduced,
        inputs: new Map(), aim: { target: null },
    });
    if (reduced && def.reduced)
        def.reduced(b);
    else
        def.build(b);
    // A calm build can suppress its particles with an explicit zero count or rate. Keep the original draw
    // order in the builder (it seeds later layers), but omit those layers from the reduced summary too.
    const layers = reduced ? b.uses.filter((u) => !u.flash && !u.warp && !u.empty) : b.uses;
    const kinds = [];
    const parts = [];
    const sheetSlots = new Set();
    const fieldPaths = new Set();
    let warps = 0;
    let warpsWithFallback = 0;
    for (const use of layers) {
        if (!kinds.includes(use.kind))
            kinds.push(use.kind);
        if (use.name !== undefined && !parts.includes(use.name))
            parts.push(use.name);
        if (use.sheet)
            sheetSlots.add(use.sheet);
        if (use.path)
            fieldPaths.add(use.path);
        if (use.warp) {
            warps += 1;
            if (use.fallback)
                warpsWithFallback += 1;
        }
    }
    return {
        ...(fieldPaths.size ? { fieldPaths: [...fieldPaths] } : {}),
        ...(sheetSlots.size ? { sheetSlots: [...sheetSlots] } : {}),
        layers,
        kinds,
        parts,
        sounds: b.timed.filter((t) => t.kind === 'sound').map((t) => ({ name: t.name, at: t.at, when: t.when, loop: t.sound?.loop === true })),
        feel: b.timed.filter((t) => t.kind === 'feel').map((t) => ({ at: t.at, when: t.when, shake: t.feel?.shake ?? 0, hitstop: t.feel?.hitstop ?? 0, zoom: t.feel?.zoom ?? 0 })),
        signals: b.timed.filter((t) => t.kind === 'signal').map((t) => ({ name: t.name ?? '', at: t.at })),
        flashes: reduced ? 0 : b.flashes,
        warps,
        warpsWithFallback,
        moves: b.motionFn !== null,
        peakAgeSec: peakAgeOf(def),
    };
}
const SLOTS = new WeakMap();
/**
 * The roles an effect paints with when a game recolours it, as the slots a list of colours is laid on (recolour):
 * found by building it once, unplayed, with its declared parameters, under the look it is played in marked as
 * recoloured (an effect may paint other roles then: fx.recoloured), and kept. Undefined (the usual order) when it
 * cannot be told: a paint that is code, a sim, or a build that throws.
 */
export function paintSlots(def, look) {
    let byLook = SLOTS.get(def);
    if (!byLook)
        SLOTS.set(def, (byLook = new WeakMap()));
    if (byLook.has(look))
        return byLook.get(look);
    let slots;
    try {
        const b = new Builder({ def, look: { ...look, recoloured: true }, params: resolveParams(def), intensity: 1, text: '', seed: 1, density: 1, reduced: false, inputs: new Map(), aim: { target: null } });
        def.build(b);
        slots = slotsOf(b.paints);
    }
    catch {
        slots = undefined;
    }
    byLook.set(look, slots);
    return slots;
}
/** A Builder that also keeps the program each layer it is given is drawn with. Nothing it builds is ever drawn. */
class Probe extends Builder {
    found = [];
    restyled;
    warps;
    constructor(o, warps) {
        super(o);
        this.restyled = o.parts ?? null;
        this.warps = warps;
    }
    /** Note the program of a layer of part `name`, in the blend its part is drawn with (as Builder gives it its look). */
    note(kind, name, shape, screen = false, spatial = false) {
        const part = name !== undefined && this.restyled && Object.hasOwn(this.restyled, name) ? this.restyled[name] : undefined;
        if (part?.off)
            return;
        const use = shape ? { kind, shape } : { kind };
        if (screen)
            use.screen = true;
        if (spatial)
            use.spatial = true;
        if (kind === 'text') {
            const font = this.look.theme.font;
            use.font = { family: font.family, weight: font.weight, outline: font.outline };
        }
        // A warp redraws the picture under it, so it is never blended.
        const blend = shape?.warp ? undefined : partLook(this.look, part).blend;
        if (blend === 'multiply' || blend === 'screen')
            use.blend = blend;
        this.found.push(use);
    }
    field(spec) { this.note('field', spec.name, undefined, false, spatialField(spec)); super.field(spec); }
    sprites(spec) { this.note('marks', spec.name); super.sprites(spec); }
    sim(spec) { this.note('marks', spec.name); super.sim(spec); }
    ribbon(spec) { this.note('ribbon', spec.name); super.ribbon(spec); }
    trail(spec) { this.note('ribbon', spec.name); super.trail(spec); }
    text(spec) { this.note('text', spec.name); super.text(spec); }
    shape(def, spec) { this.note('shape', spec.name, def); super.shape(def, spec); }
    volume(spec) {
        this.note('shape', spec.name, spec.fallback);
        super.volume(spec);
    }
    mesh(spec) {
        this.note('mesh', spec.name);
        if (typeof spec.geometry !== 'string' && spec.fallback && spec.fallback !== 'none')
            this.note('shape', spec.name, spec.fallback.shape);
        super.mesh(spec);
    }
    post(def, spec) {
        // A warp is drawn where the host hands over its picture; elsewhere what stands in for it is drawn, as a shape.
        if (!def.warp || this.warps)
            this.note('shape', spec.name, def, true);
        else if (spec.fallback && spec.fallback !== 'none')
            this.note('shape', spec.name, spec.fallback.shape);
        super.post(def, spec);
    }
}
/** Every parameter an effect declares at the low or the high end of its range. */
function ends(def, end) {
    const out = {};
    for (const [name, spec] of Object.entries(def.params))
        out[name] = spec[end];
    return out;
}
/** The look a play under style `st` is built with: the game's art style, element and backdrop unless the style has its own. */
function lookUnder(game, def, st, looks) {
    const theme = styledTheme(game.theme, st);
    const backdrop = backdropOf(game, st.backdrop);
    const natural = !game.element && Array.isArray(game.elements) ? game.elements.find((e) => e?.id === def.category) ?? null : null;
    const element = def.elemental ? (game.element ?? natural) : null;
    const palette = !element && !game.element && Array.isArray(game.elements) && game.elements.length > 0
        ? (natural ?? (def.category === 'heal' ? healPalette(theme) : null))
        : null;
    if (theme !== game.theme) {
        const base = resolveLook(theme, element, backdrop);
        return styledLook(palette ? applyPalette(base, palette) : base, st);
    }
    const key = `${element ? element.id : palette ? `p:${def.category}` : ''}|${backdrop}`;
    let base = looks.get(key);
    if (!base) {
        const plain = resolveLook(theme, element, backdrop);
        base = palette ? applyPalette(plain, palette) : plain;
        looks.set(key, base);
    }
    return styledLook(base, st);
}
/** The styles a game is seen to play each effect under, besides its plain play and its variants: by effect id. */
function seenStyles(game) {
    const ids = new Set(game.effects.map((def) => def.id));
    // Former ids (EffectDef.aliases) play the effect that has them, as the player does.
    const byName = effectsById(game.effects);
    const all = game.styles?.['*'];
    const seen = new Map();
    const add = (id, over) => {
        if (!ids.has(id))
            return;
        const list = seen.get(id) ?? [];
        list.push([all, game.styles?.[id], ...over]);
        seen.set(id, list);
    };
    const binding = (event) => game.theme.events?.[event] ?? game.events?.[event];
    /** A name played as the player plays it: an installed effect, else a combo, whose steps play under its styles. */
    const named = (name, over, depth) => {
        if (ids.has(name)) {
            add(name, over);
            return;
        }
        const combo = game.combos && Object.hasOwn(game.combos, name) ? game.combos[name] : undefined;
        const former = combo ? undefined : byName.get(name);
        if (former) {
            add(former.id, over);
            return;
        }
        if (!combo || depth >= 8)
            return;
        const shared = [combo.style, game.styles?.[name], ...over];
        for (const step of combo.steps ?? [])
            stepped(step, shared, depth + 1);
    };
    const stepped = (step, shared, depth) => {
        if (typeof step !== 'object' || step === null)
            return;
        if (typeof step.effect === 'string')
            named(step.effect, [...shared, step], depth);
        else if (step.effect)
            add(step.effect.id, [...shared, step]);
        else if (typeof step.event === 'string') {
            const bound = binding(step.event);
            if (typeof bound?.effect === 'string')
                named(bound.effect, [bound, ...shared, step], depth);
        }
    };
    for (const bindings of [game.theme.events, game.events]) {
        for (const bound of Object.values(bindings ?? {}))
            if (typeof bound?.effect === 'string')
                named(bound.effect, [bound], 0);
    }
    for (const name of Object.keys(game.combos ?? {}))
        named(name, [], 0);
    return seen;
}
/**
 * The programs one effect can be drawn with in a game, in the order first met: its particles, ribbons, text and
 * shapes, each in the usual mix or the blend it is given. The effect is built, never played or drawn, the way the
 * player builds it under each style the game is seen to play it in (`seen`, from seenStyles) and as each of its
 * variants; and under the plain style also with and without a text and a target, in reduced motion, at the least and
 * the most intensity, and with every parameter at the low and at the high end of its range, since a layer may be
 * declared only in some of these. A build that throws is skipped past: it fails the same way in play, where the
 * player reports it.
 */
function programsUnder(game, def, seen, looks) {
    const plain = [game.styles?.['*'], game.styles?.[def.id]];
    const trials = [
        { styles: plain, bare: true }, { styles: plain }, { styles: plain, reduced: true }, { styles: plain, intensity: 0.25 },
        { styles: plain, intensity: 3 }, { styles: plain, params: 'min' }, { styles: plain, params: 'max' },
    ];
    for (const name of Object.keys(def.variants ?? {}))
        trials.push({ styles: [...plain, { variant: name }] });
    for (const styles of seen)
        trials.push({ styles });
    const found = [];
    for (const trial of trials) {
        const st = resolveStyle(def, trial.styles, () => { }, game);
        const reduced = trial.reduced === true || st.reduced;
        const options = {
            def, look: lookUnder(game, def, st, looks), params: resolveParams(def, trial.params ? ends(def, trial.params) : st.params),
            intensity: trial.intensity === undefined ? st.intensity : resolveIntensity(trial.intensity), text: trial.bare ? '' : '1', seed: 1,
            density: 1, reduced, inputs: new Map(), aim: { target: trial.bare ? null : [1, 0] }, parts: st.parts, flash: st.flash,
            particleSize: st.particleSize,
        };
        let b = new Probe(options, game.sceneImage === true);
        try {
            if (reduced && def.reduced)
                def.reduced(b);
            else
                def.build(b);
            if (st.profileHidden) {
                const fallback = profileFallback(def, st, b.uses, (game.density ?? 1) * st.density, reduced, game.sceneImage === true);
                if (fallback) {
                    b = new Probe({ ...options, parts: fallback.parts }, game.sceneImage === true);
                    if (reduced && def.reduced)
                        def.reduced(b);
                    else
                        def.build(b);
                }
            }
        }
        catch {
            // What it declared before it threw still counts.
        }
        found.push(...b.found);
    }
    return found;
}
/**
 * Every shader program a game's effects can need, each once, for a renderer to build before the first play
 * (Gl2Renderer.warm, ThreeRenderer.warm). It is made one effect at a time as it is read, so a renderer can spread the
 * work over several moments; `[...programsOf(game)]` gives the whole list, and the same game always gives the same
 * list in the same order.
 *
 * Found without being told: what each effect draws in a plain play and as each of its variants, and under every style
 * the game names where it can be seen: `styles`, `events`, `combos` and the theme's own event bindings, with the
 * blends, art styles, parameters and switched-off parts they ask for. With `sceneImage` the warps are listed, without
 * it the shapes that stand in for them. Not found: what a game asks for only as it plays (a play's own `blend` or
 * `theme`, a restyle). Name those blends in `o.blends` and every program is listed in them too; anything still
 * missing is built the first time it is drawn, as it always was.
 */
export function* programsOf(game, o = {}) {
    game = profileOptions(game);
    const seen = seenStyles(game);
    const looks = new Map();
    const extra = ['multiply', 'screen'].filter((blend) => o.blends?.includes(blend));
    const listed = new Set();
    for (const def of game.effects) {
        for (const use of programsUnder(game, def, seen.get(def.id) ?? [], looks)) {
            // As it is drawn, and again in each blend asked for by name. A warp is never blended.
            const uses = use.shape?.warp ? [use] : [use, ...extra.filter((blend) => blend !== use.blend).map((blend) => ({ ...use, blend }))];
            for (const u of uses) {
                const key = programKey(u);
                if (listed.has(key))
                    continue;
                listed.add(key);
                yield u;
            }
        }
    }
}
/** What a drawing host's `warm` option asks its renderer to build: nothing when it is false, else programsOf(game). */
export function warmList(game, warm) {
    return warm === false ? [] : programsOf(game, typeof warm === 'object' && warm !== null ? warm : {});
}
