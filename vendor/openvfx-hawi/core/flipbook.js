const count = (n, fallback) => n !== undefined && Number.isSafeInteger(n) && n > 0 ? n : fallback;
export function sheetOf(pic, look) {
    if (!pic || (!pic.grid && !pic.matter))
        return null;
    const columns = count(pic.grid?.columns, 1), rows = count(pic.grid?.rows, 1);
    const frames = Math.min(columns * rows, count(pic.frames, columns * rows));
    return { ...pic, image: pic.image, columns, rows, frames, palette: look.rgb };
}
/** Fractional cell in mark float 7 (edge softness, unused by picture marks). No extra random draws. */
export function sheetTime(sheet, age, u, random) {
    const { frames, fps, loop } = sheet;
    const offset = sheet.randomStart ? Math.floor((random - Math.floor(random)) * frames) : 0;
    const t = offset + (typeof fps === 'number' && Number.isFinite(fps) && fps > 0
        ? age * fps : u * (loop ? frames : frames - 1));
    return loop ? t % frames : Math.min(t, frames - 1);
}
