const SOFTWARE_RENDERER = /swiftshader|llvmpipe|softpipe|software|basic render/i;

// False when WebGL is missing or drawn by the CPU. The scene would then run at
// a few frames per second and freeze the page, so a still image is used instead.
export const canRender3D = () => {
  try {
    const gl = document
      .createElement("canvas")
      .getContext("webgl2", { failIfMajorPerformanceCaveat: true });
    if (!gl) return false;

    const info = gl.getExtension("WEBGL_debug_renderer_info");
    const renderer = gl.getParameter(
      info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER
    );
    gl.getExtension("WEBGL_lose_context")?.loseContext();

    return !SOFTWARE_RENDERER.test(renderer);
  } catch {
    return false;
  }
};
