export const ROLES = ['core', 'primary', 'secondary', 'accent', 'dark', 'light', 'good', 'bad', 'gold', 'ink'];
export const MARK_SHAPES = ['disc', 'glow', 'ring', 'square', 'diamond', 'streak', 'star', 'triangle', 'smoke', 'petal', 'drop', 'cross'];
/** Optional matter pictures. Unlike themed sprites, these need no mark in every theme. */
export const MATTER_SLOTS = ['fireball', 'flame', 'rolling-smoke', 'plume', 'ember', 'dust', 'dust-ring', 'shock', 'crown', 'droplets', 'steam', 'wisp', 'energy'];
export const SOUND_NAMES = [
    'hit', 'heavy', 'explosion', 'zap', 'thunder', 'whoosh', 'slash', 'shoot', 'coin', 'sparkle',
    'heal', 'shield', 'portal', 'rain', 'rise', 'pop', 'charge', 'sweep',
    'chime', 'pickup', 'shimmer', 'click', 'tick', 'step', 'boom',
    'splash', 'bubble', 'drip', 'water', 'hum', 'wind', 'hiss', 'fire',
];
/**
 * Every key accepted on `PlayOptions` (which extends `Styling`). The type checker keeps this map whole so runtime
 * option checks, `tools/new.mjs`, and the gate share one canonical source of truth.
 */
export const PLAY_KEYS = {
    depthLayout: true, x: true, y: true, z: true, rotation: true, direction: true, seed: true, text: true, target: true, element: true, offset: true,
    hold: true, onSignal: true, onEnd: true, anchor: true, follow: true, shared: true, surface: true, surfaceNormal: true,
    colors: true, hue: true, saturation: true, brightness: true, backdrop: true, variant: true, vary: true, theme: true, edge: true,
    outline: true, pixel: true, fps: true, chunk: true, solid: true, font: true, scale: true, radiusPx: true, radius: true, stretch: true, delay: true,
    intensity: true, level: true, speed: true, reverse: true, repeat: true, opacity: true, glow: true, density: true, particleSize: true, gravity: true, wind: true, spin: true,
    volume: true, pitch: true, sounds: true, shake: true, zoom: true, hitstop: true, flash: true, flashMax: true, reduced: true, order: true,
    light: true, mirror: true, shapes: true, blend: true, floor: true, clip: true, lift: true, jitter: true, parts: true, objects: true, params: true,
};
/** Canonical set of known `PlayOptions` / `Styling` keys. */
export const PLAY_OPTION_KEYS = /* @__PURE__ */ new Set(Object.keys(PLAY_KEYS));
/**
 * Parameter names disallowed on new effects: every `PlayOptions` / `Styling` key plus common colour aliases
 * (`color`, `colour`, `colours`) and wrapper/step keys (`effect`, `event`, `after`, `object`).
 */
export const RESERVED_PARAM_KEYS = /* @__PURE__ */ new Set([
    ...PLAY_OPTION_KEYS,
    'color', 'colour', 'colours', 'effect', 'event', 'after', 'object',
]);
