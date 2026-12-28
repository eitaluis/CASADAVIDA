import { warmList } from "../core/describe.js";
import { projectedPlayer } from "../core/player.js";
import { flatWarm, hostQuality, visibility } from "./lib/quality.js";
import { groundPlane } from "../core/ground.js";
import { createCssSizeCache } from "./lib/canvas-util.js";
import { installedLivePath, liveAssets, matterPicture, resolvePathDir } from "./lib/live-assets.js";
import { billow } from "../shapes/matter.js";
import { warmAdded } from "./lib/warm.js";
import { objectDepth, withObjects } from "./lib/three-object.js";
export { loadThemeSheets } from "./lib/theme-sheets.js";
import { worldProjection, worldWarmShapes } from "../render/three/world.js";
import { createThreeRenderer } from "../render/three/renderer.js";
import { hasVolumeLib } from "../render/three/volume.js";
const unit = (out, x, y, z) => {
    const len = Math.hypot(x, y, z) || 1;
    out[0] = x / len;
    out[1] = y / len;
    out[2] = z / len;
};
/**
 * The camera frame of a three.js camera: right and up from its world matrix, normal toward the viewer (three
 * cameras look down their local -Z). The ground is three's floor (x = +X, y = -Z, normal = +Y), or with
 * `ground` 'screen' the plane the camera looks at, flattened by `squash`.
 */
export function viewFromCamera(camera, out, ground = 'floor', squash = 1) {
    camera.updateWorldMatrix(true, false);
    const e = camera.matrixWorld.elements;
    const v = out
        ?? { right: [1, 0, 0], up: [0, 1, 0], normal: [0, 0, 1], groundX: [1, 0, 0], groundY: [0, 0, -1], groundN: [0, 1, 0] };
    unit(v.right, e[0], e[1], e[2]);
    unit(v.up, e[4], e[5], e[6]);
    unit(v.normal, e[8], e[9], e[10]);
    const set = (a, b) => {
        a[0] = b[0];
        a[1] = b[1];
        a[2] = b[2];
    };
    if (ground === 'screen') {
        set(v.groundX, v.right);
        v.groundY[0] = v.up[0] * squash;
        v.groundY[1] = v.up[1] * squash;
        v.groundY[2] = v.up[2] * squash;
        set(v.groundN, v.normal);
    }
    else {
        set(v.groundX, [1, 0, 0]);
        set(v.groundY, [0, 0, -1]);
        set(v.groundN, [0, 1, 0]);
    }
    return v;
}
export function mountThree(THREE, options) {
    const { scene, camera, size, ground, renderOrder, depthTest, depthBias, maxLights, lightScale, toneMapped, volumes, softParticles, sceneColor, emissiveGain, webgl, warmTarget, warm, ...vfxOptions } = options;
    const plane = groundPlane(options.groundPlane);
    const quality = hostQuality(options), visible = visibility(webgl?.domElement);
    const reach = {
        fallback: billow,
        picture: name => typeof options.matterSheets === 'string' ? matterPicture(name, options.matterSheets) : undefined,
        // Both inferred flights and fields use this lookup. Explicit paths can point outside the install.
        path: name => installedLivePath(options.paths !== undefined, name, quality.paths),
    };
    const capable = hasVolumeLib(THREE) && webgl?.capabilities?.isWebGL2 !== false;
    const forced = volumes === true || typeof volumes === 'object';
    const copyHeat = !!THREE.FramebufferTexture && !sceneColor && options.heatHaze !== false && ground !== 'screen';
    const surface = ground === 'screen' ? undefined : worldProjection(THREE, scene, plane, quality, !!sceneColor || copyHeat);
    const depthEnabled = depthTest !== false && depthBias !== 0;
    const depth = objectDepth();
    const hasExplicitVolume = options.effects.some((d) => typeof d.build === 'function' && d.build.toString().includes('.volume('));
    const warmVolumes = capable && volumes !== false && (forced || (quality.preset !== 'lite' && (hasExplicitVolume
        || (typeof options.matterSheets === 'string' && ground !== 'screen'))));
    const renderer = createThreeRenderer(THREE, {
        copyHeat, brightestLights: () => ground !== 'screen' && quality.world,
        renderOrder, depthTest, depthBias, maxLights, lightScale, toneMapped, lights: options.lights === true,
        volumes, warmVolumes, softParticles, sceneColor, emissiveGain, progressive: { webgl, admit: quality.upload },
    }, depthEnabled ? depth.pulls : undefined);
    const assets = liveAssets(() => renderer.warm([{ kind: 'field', spatial: true }], webgl ? { webgl, camera: host.camera, target: warmTarget } : undefined), reach.path);
    const game = { ...vfxOptions, sceneImage: !!sceneColor, lights: options.lights || options.sixWay === true || options.quality === 'best',
        budget: { ...options.budget, volumes: Math.min(16, options.budget?.volumes ?? 16), frameMs: undefined } };
    // Effects added later (vfx.add) are warmed as they are added, with the renderer handed over at mount if any.
    const vfx = warmAdded(projectedPlayer({ unit: 1, ...game, yDown: false }, surface?.projection), (added) => renderer.warm(flatWarm(warmList({ ...game, effects: added }, warm)), webgl ? { webgl, camera: host.camera, target: warmTarget } : undefined));
    // profile.maxCover: how many world units span the screen's shorter side at a point, from the camera's own
    // projection, so it holds for perspective and orthographic cameras and follows their zoom.
    vfx.measureScreen?.((x, y, z) => {
        const cam = host.camera;
        cam.updateMatrixWorld();
        const v = cam.matrixWorldInverse.elements;
        const p = cam.projectionMatrix.elements;
        const at = (row) => v[row] * x + v[row + 4] * y + v[row + 8] * z + v[row + 12];
        const w = p[3] * at(0) + p[7] * at(1) + p[11] * at(2) + p[15];
        return 2 * w / Math.max(Math.abs(p[0]), Math.abs(p[5]));
    });
    const squash = vfx.options.groundSquash ?? 1;
    scene.add(renderer.object);
    const view = { right: [1, 0, 0], up: [0, 1, 0], normal: [0, 0, 1], groundX: [1, 0, 0], groundY: [0, 0, -1], groundN: [0, 1, 0] };
    function* programs(how) {
        yield* warmList(game, how);
        if (how !== false && surface && quality.preset !== 'lite') {
            const wantDecals = options.decals !== false;
            const wantShadows = options.contactShadows !== false;
            const wantHeat = (!!sceneColor || copyHeat) && options.heatHaze !== false;
            if (wantDecals || wantShadows || wantHeat) {
                yield* worldWarmShapes(options.effects, {
                    decals: wantDecals, contactShadows: wantShadows, heatHaze: wantHeat,
                    canWarp: !!sceneColor || copyHeat, element: options.element,
                });
            }
        }
    }
    const warmed = renderer.warm(flatWarm(programs(warm)), webgl ? { webgl, camera, target: warmTarget } : undefined);
    const domCanvas = webgl?.domElement;
    const cssSize = createCssSizeCache(domCanvas);
    const readShort = () => {
        if (!domCanvas)
            return Infinity;
        const { width, height } = cssSize.read(domCanvas);
        return Math.min(width || domCanvas.width, height || domCanvas.height);
    };
    let paused = false;
    let disposed = false;
    const host = {
        vfx: withObjects(THREE, vfx, depth, webgl, () => host.camera), renderer, camera, warmed,
        get paused() { return paused; },
        set paused(value) { paused = Boolean(value); renderer.object.visible = visible.visible; },
        get quality() { return quality.preset; },
        set quality(value) {
            quality.preset = value;
            vfx.options.lights = options.lights || options.sixWay === true || value === 'best';
        },
        get qualityLevel() { return quality.level; },
        // Asked for by name, so it is done even where the warm-up at mount was switched off.
        warm: (gl, target, cam) => renderer.warm(programs(warm === false ? true : warm), { webgl: gl, camera: cam ?? host.camera, target }),
        update(dt) {
            if (disposed)
                return;
            renderer.object.visible = visible.visible;
            if (!renderer.object.visible)
                return;
            if (!host.paused)
                vfx.update(dt);
            host.sync();
        },
        seek(t) {
            if (disposed)
                return;
            vfx.setTime(t);
            host.sync();
        },
        sync() {
            if (disposed)
                return;
            renderer.object.visible = visible.visible;
            if (!renderer.object.visible)
                return;
            const short = readShort();
            quality.sample(short);
            const [steps, divisor, boxes, , fieldScale] = quality.limits;
            const count = forced ? options.budget?.volumes ?? 3 : quality.preset === 'auto' && options.profile?.quality === 'mid' ? Math.min(2, boxes) : boxes;
            const [remaining, lamps] = quality.grant(quality.adaptive ? 3 : count, quality.lights);
            const volumeCap = Math.min(remaining, count);
            const enabled = !quality.initial && capable && volumes !== false && (forced || options.profile?.quality !== 'low' || quality.preset !== 'auto');
            // Local shadow rays use the effect's lights even if no scene PointLights were requested.
            vfx.options.lights = options.lights || options.sixWay === true || quality.preset === 'best'
                || (options.lights !== false && enabled && volumeCap > 0);
            viewFromCamera(host.camera, view, ground, squash);
            const world = ground !== 'screen' && quality.world;
            if (world && options.groundPlane?.normal) {
                const [x, y, z] = plane.normal;
                unit(view.groundN, x, y, z);
                unit(view.groundX, y, -x, 0);
                unit(view.groundY, z * x, z * y, -x * x - y * y);
            }
            const pathDir = resolvePathDir(options.paths, quality.paths);
            const paths = !!THREE.DataTexture && pathDir;
            const layout = ground !== 'screen' && quality.preset !== 'lite' && quality.level >= 4 && !quality.initial;
            const projection = surface?.begin();
            const frame = vfx.frame(view, false, {
                reach: layout ? reach : undefined,
                projection: depth.begin(projection, depthEnabled && quality.preset !== 'lite') ?? projection,
                contact: world && quality.groundContact ? plane : undefined,
                volumes: enabled && remaining > 0 && (volumeCap > 0 || (quality.adaptive && short >= 200)),
                volumeCeiling: remaining, volumeCap, volumeQuality: [steps, divisor], fieldScale, flatParticles: quality.initial || !quality.spatial,
                flatSolids: quality.preset === 'lite',
                spatialRibbons: quality.preset !== 'lite',
                deferSpatial: assets.pending && (quality.spatial || !!paths), lazyPaths: !!paths, skipPaths: !THREE.DataTexture || !quality.paths, sheetLightLimit: lamps
            });
            const used = assets.prepare(frame, quality.sixWay || (layout && options.sixWay !== false && options.lights !== false), paths, quality.upload);
            let drawn = 0;
            for (const item of frame.items)
                if (item.kind === 'volume') {
                    drawn++;
                    // The march reads its paint from the shape. Never change the layer's reusable fallback.
                    if (quality.preset !== 'lite' && item.smokePaint) {
                        const pull = depth.pulls.get(item.fallback);
                        item.fallback = { ...item.fallback, c: item.smokePaint };
                        if (pull !== undefined)
                            depth.pulls.set(item.fallback, pull);
                    }
                }
            quality.spend(drawn, used);
            if (projection)
                surface?.finish(frame);
            renderer.update(frame, host.camera, size?.());
        },
        dispose() {
            if (disposed)
                return;
            disposed = true;
            cssSize.disconnect();
            visible.dispose();
            vfx.clear();
            renderer.dispose();
        },
    };
    return host;
}
