/** Find the enclosing THREE.Scene of `group`, if it is attached to one. */
export function hostSceneOf(group) {
    let root = group;
    while (root.parent)
        root = root.parent;
    return root !== group && root.isScene === true ? root : null;
}
/** Run `fn` with `target` bound on `gl`, restoring the previous render target, cube face and mip level. */
export function withRenderTarget(gl, target, fn) {
    const previous = gl.getRenderTarget();
    const face = gl.getActiveCubeFace();
    const mip = gl.getActiveMipmapLevel();
    try {
        if (target !== previous)
            gl.setRenderTarget(target);
        return fn();
    }
    finally {
        if (gl.getRenderTarget() !== previous
            || gl.getActiveCubeFace() !== face
            || gl.getActiveMipmapLevel() !== mip) {
            gl.setRenderTarget(previous, face, mip);
        }
    }
}
export function errorMessage(error) {
    return error instanceof Error ? error.message : String(error);
}
