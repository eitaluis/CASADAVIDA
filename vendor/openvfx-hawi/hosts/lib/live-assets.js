import { FIELD_PATH_NAMES, loadFieldPaths } from "../../core/field-paths.js";
import { asSheet } from "../../core/sheet-uniforms.js";
import { installedPaths } from "./path-data.js";
import { companions, loadThemeSheets } from "./theme-sheets.js";
// Requests and decoded CPU data are page-wide. GPU handles remain local to each renderer.
// Transient fetch failures back off briefly before retrying instead of caching null forever.
const RETRY_MS = 5000;
const retryAt = new Map();
const paths = new Map();
const panels = new Map();
const bases = new Map();
function deferRetry(cache, key) {
    cache.delete(key);
    retryAt.set(key, Date.now() + RETRY_MS);
}
function canFetch(cache, key) {
    return !cache.has(key) && Date.now() >= (retryAt.get(key) ?? 0);
}
export function matterPicture(name, directory = './vfx/sheets') {
    const key = directory + '/' + name;
    if (canFetch(bases, key)) {
        bases.set(key, null);
        let failed;
        void loadThemeSheets({ sheets: { [name]: name } }, directory, (_n, error) => { failed = error; })
            .then(data => {
            const loaded = data[name];
            if (loaded) {
                bases.set(key, loaded);
                retryAt.delete(key);
            }
            else if (failed instanceof Error && /HTTP 404\b/.test(failed.message))
                bases.set(key, null);
            else
                deferRetry(bases, key);
        })
            .catch(() => deferRetry(bases, key));
    }
    return bases.get(key) ?? undefined;
}
export function livePath(name, directory) {
    if (!directory)
        return;
    const root = typeof directory === 'string' ? directory : './vfx/paths';
    const key = root + '/' + name;
    if (canFetch(paths, key)) {
        paths.set(key, null);
        void loadFieldPaths([name], root)
            .then(data => {
            const loaded = data[name];
            if (loaded) {
                paths.set(key, loaded);
                retryAt.delete(key);
            }
            else
                deferRetry(paths, key);
        })
            .catch(() => deferRetry(paths, key));
    }
    return paths.get(key) ?? undefined;
}
/** Fetch a field path only when explicitly configured or present in the installed path manifest. */
export function installedLivePath(explicit, name, directory) {
    return explicit || installedPaths.includes(name) ? livePath(name, directory) : undefined;
}
/** Resolve the effective field-path directory setting for a host frame without fetching missing defaults. */
export function resolvePathDir(explicit, qualityPaths, fallbackDir) {
    if (explicit !== undefined)
        return qualityPaths;
    return fallbackDir ?? (installedPaths.length > 0 && qualityPaths);
}
async function panel(url, columns, rows) {
    const response = await fetch(url);
    if (!response.ok) {
        if (response.status !== 404)
            deferRetry(panels, url);
        return;
    }
    const blob = await response.blob();
    let image;
    if (typeof createImageBitmap === 'function')
        image = await createImageBitmap(blob, { premultiplyAlpha: 'premultiply' });
    else {
        image = new Image();
        image.src = URL.createObjectURL(blob);
        try {
            await image.decode();
        }
        finally {
            URL.revokeObjectURL(image.src);
        }
    }
    if (image.width === columns * 64 && image.height === rows * 128) {
        panels.set(url, { image });
        retryAt.delete(url);
    }
    else if ('close' in image)
        image.close();
}
export function liveAssets(warm, pathFor = livePath) {
    let ready = !warm, warming = false;
    const resident = new WeakSet();
    let spent = false;
    const admit = (data, upload) => {
        if (resident.has(data))
            return true;
        if (spent || !upload())
            return false;
        spent = true;
        resident.add(data);
        return true;
    };
    function prepare(frame, sixWay, directory, upload) {
        spent = false;
        if (frame.needsSpatial && warm && !warming && upload()) {
            warming = true;
            void warm().then(report => {
                ready = !report.failed.length && !report.lost;
                if (report.lost)
                    warming = false;
            }, () => {
                warming = false;
            });
        }
        let lit = false;
        for (const item of frame.items) {
            if (item.kind === 'field' && directory && !item.path) {
                const name = FIELD_PATH_NAMES[item.data[90] - 2];
                if (!name)
                    continue;
                const path = pathFor(name, directory);
                if (path && admit(path, upload)) {
                    item.path = path;
                    item.data[63] = path.particles;
                    item.data[67] = path.takes;
                }
            }
            const mark = item.kind === 'volume' ? item.sheet : item;
            if (mark?.kind !== 'marks' || !mark.tex)
                continue;
            const sheet = asSheet(mark.tex);
            if (!sheet?.matter)
                continue;
            lit = true;
            if (!sixWay || frame.sheetLightLimit === 0)
                continue;
            const url = companions.get(sheet.image);
            if (!url || sheet.sixWay)
                continue;
            if (canFetch(panels, url)) {
                panels.set(url, null);
                void panel(url, sheet.columns, sheet.rows).catch(() => deferRetry(panels, url));
            }
            const loaded = panels.get(url);
            if (loaded && admit(loaded, upload))
                sheet.sixWay = loaded;
        }
        if (!sixWay)
            frame.sheetLightLimit = 0;
        return lit ? Math.min(frame.sheetLightLimit ?? 4, frame.lights.length + (frame.sheetLights?.length ?? 0)) : 0;
    }
    return { prepare, get pending() { return !ready; } };
}
