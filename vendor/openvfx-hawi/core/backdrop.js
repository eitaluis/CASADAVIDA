export function automatic(game, style) {
    return (style ?? game.backdrop ?? game.profile?.backdrop) === 'auto';
}
/** A look is always concrete, even at build time, during warm-up and on hosts without a scene. */
export function backdropOf(game, style, measured) {
    if (style === 'dark' || style === 'light')
        return style;
    if (measured && automatic(game, style))
        return measured;
    if (game.backdrop === 'dark' || game.backdrop === 'light')
        return game.backdrop;
    return game.profile?.backdrop === 'light' ? 'light' : 'dark';
}
function quarter(time) {
    return Math.floor(time * 4 + 1e-9);
}
/** Sample one-shots only at their first draw. Long-lived plays can move, or the camera can move around them. */
export class AutoBackdrop {
    choice;
    last;
    due(now, cyclic) {
        // Use the player's clock, not the start of each play. Allow for accumulated fractional frame steps.
        return this.last === undefined || (cyclic && (now < this.last || quarter(now) > quarter(this.last)));
    }
    sample(now, brightness) {
        this.last = now;
        // Leave a band either side of the first decision so small changes in the picture don't flip the palette.
        if (brightness === null || !Number.isFinite(brightness))
            this.choice = undefined;
        else if (this.choice === undefined)
            this.choice = brightness >= 0.55 ? 'light' : 'dark';
        else if (brightness >= 0.62)
            this.choice = 'light';
        else if (brightness <= 0.48)
            this.choice = 'dark';
    }
}
