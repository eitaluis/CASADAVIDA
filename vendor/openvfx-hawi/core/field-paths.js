/** Rows are particles, columns are samples including both endpoints. RGB hold low bytes;
 * A holds the upper two bits of X, Y and Z, in that order from the low end. No colour conversion. */
// Append only: the baker seeds each row with the path index.
export const FIELD_PATH_NAMES = ['debris', 'sparks', 'vortex', 'fountain', 'swarm', 'flutter', 'spiral-rise', 'splash-crown', 'orbit-shell', 'drift'];
/** Decode one component of a recorded RGB10 point (byte offset, not sample index). */
export function pathComponent(bytes, j, k) {
    return (bytes[j + k] + ((bytes[j + 3] >> (2 * k)) & 3) * 256 - 512) / 192;
}
/** Inferred sprites keep their seeded xy launch and use the matching take only for depth. */
export function pathDepth(path, seed, id, u) {
    const { samples, particles, takes, bytes } = path;
    const row = (seed % takes) * particles + id % particles;
    const f = u * (samples - 1), col = Math.min(Math.floor(f), samples - 2);
    const ix = (row * samples + col) * 4;
    const a = pathComponent(bytes, ix, 2), b = pathComponent(bytes, ix + 4, 2);
    return a + (b - a) * (f - col);
}
export function decodeFieldPath(name, description, bytes) {
    const m = description;
    const valid = (n) => typeof n === 'number' && Number.isInteger(n) && n > 0 && n <= 2048;
    if (!FIELD_PATH_NAMES.includes(name) || m?.format !== 'openvfx-path-rgb10-v1' || m.name !== name
        || !valid(m.samples) || m.samples < 2 || !valid(m.particles) || !valid(m.takes) || m.particles * m.takes > 2048
        || bytes.length !== m.samples * m.particles * m.takes * 4)
        throw new Error(`Invalid field path: ${name}`);
    return { name, samples: m.samples, particles: m.particles, takes: m.takes, bytes };
}
/** Request only the named pairs, once per name. Pass the result as VfxOptions.fieldPaths. */
export async function loadFieldPaths(names, directory = 'paths') {
    const result = {};
    for (const name of new Set(names)) {
        if (!FIELD_PATH_NAMES.includes(name))
            throw new Error('Unknown field path');
        const base = `${directory.replace(/\/$/, '')}/${name}`;
        const [meta, data] = await Promise.all([fetch(`${base}.json`), fetch(`${base}.bin`)]);
        if (!meta.ok || !data.ok)
            throw new Error(`Cannot load field path: ${name}`);
        result[name] = decodeFieldPath(name, await meta.json(), new Uint8Array(await data.arrayBuffer()));
    }
    return result;
}
