let known: boolean | undefined;

/** Asked once, and the test context is handed back: phones allow only a few at a time. */
export function hasWebGL2() {
  if (known !== undefined) return known;
  try {
    const gl = document.createElement("canvas").getContext("webgl2");
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
    known = !!gl;
  } catch {
    known = false;
  }
  return known;
}
