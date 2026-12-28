/**
 * Wrap a player's add() so the definitions it installs are handed to `warm` (which builds their shader programs).
 * The player is changed in place and returned. A warm-up that fails is ignored: play still builds what it needs.
 */
export function warmAdded(vfx, warm) {
    const add = vfx.add;
    if (!add)
        return vfx;
    vfx.add = (effects) => {
        const added = add(effects);
        if (added.length > 0) {
            try {
                void Promise.resolve(warm(added)).catch(() => undefined);
            }
            catch {
                // A renderer that cannot warm now (lost context, disposed) builds on first draw instead.
            }
        }
        return added;
    };
    return vfx;
}
