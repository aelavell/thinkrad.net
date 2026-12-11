/**
 * The hero headline's shader layer (loaded on demand by hero-headline.tsx). It draws the
 * headline's own words into a texture, exactly where the browser laid them out, and renders
 * only the glitch on top of the real text: magenta and cyan channel fringes, bands that slip
 * sideways (datamosh) and a blocky pixel-sort smear near the cursor. Energy comes from an
 * intro burst, cursor speed and scrolling, and decays to zero; at zero the canvas is cleared and
 * the animation loop stops, so a still page costs nothing.
 *
 * Cost caps: the canvas covers only the headline (plus a margin), at most 1.5 device pixels per
 * CSS pixel; no loop while idle or off screen; it gives up quietly without WebGL.
 */

const VERT = `
attribute vec2 p;
varying vec2 v;
void main() {
  v = vec2((p.x + 1.0) * 0.5, (1.0 - p.y) * 0.5);
  gl_Position = vec4(p, 0.0, 1.0);
}`;

const FRAG = `
precision mediump float;
varying vec2 v;
uniform sampler2D t;
uniform float e;
uniform float time;
uniform vec2 m;
uniform vec2 res;
uniform vec3 cA;
uniform vec3 cB;
float h(float n) { return fract(sin(n * 12.9898) * 43758.5453); }
void main() {
  vec2 uv = v;
  float bandH = 5.0 + 22.0 * h(floor(time * 7.0));
  float band = floor(uv.y * res.y / bandH);
  float r = h(band + floor(time * 13.0));
  float slip = step(1.0 - 0.4 * e, r) * (r - 0.5) * 0.1 * e;
  float near = 1.0 - smoothstep(0.0, 0.3, abs(uv.y - m.y) + 0.3 * abs(uv.x - m.x));
  float smear = near * e * 0.05;
  vec2 q = vec2(uv.x + slip, uv.y);
  float block = mix(1.0, 7.0, clamp(e * near + 0.5 * e * step(0.82, r), 0.0, 1.0));
  q = (floor(q * res / block) + 0.5) * block / res;
  float k = 0.003 + 0.011 * e;
  float moved = texture2D(t, q).a;
  float aR = texture2D(t, q + vec2(k + smear, 0.0)).a;
  float aB = texture2D(t, q - vec2(k + smear * 0.5, 0.0)).a;
  float here = texture2D(t, uv).a;
  float fr = aR * (1.0 - here) * e;
  float fb = aB * (1.0 - here) * e;
  float mv = moved * (1.0 - here) * e * step(0.001, abs(slip) + smear);
  vec3 col = cA * fr + cB * fb + vec3(mv);
  float a = clamp(max(max(fr, fb), mv), 0.0, 1.0);
  gl_FragColor = vec4(min(col, vec3(a)), a);
}`;

const PAD = 48;

/** A CSS colour (from the design tokens) as 0-1 RGB. */
function rgb(css: string, ctx: CanvasRenderingContext2D): [number, number, number] {
  ctx.fillStyle = "black";
  ctx.fillStyle = css;
  const hex = ctx.fillStyle; // the browser normalises to #rrggbb
  const n = parseInt(hex.slice(1), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

export function startHeroShader(wrap: HTMLElement): () => void {
  const h1 = wrap.querySelector("h1");
  if (!h1) return () => {};
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  canvas.className = "attract-hero-shader";
  const gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: "low-power" });
  if (!gl) return () => {};
  // A software renderer (no real graphics chip) would do this work on the CPU: skip it.
  const info = gl.getExtension("WEBGL_debug_renderer_info");
  const renderer = info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : "";
  if (/swiftshader|llvmpipe|software/i.test(renderer)) {
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return () => {};
  }
  wrap.appendChild(canvas);

  const text = document.createElement("canvas");
  const tctx = text.getContext("2d")!;
  const style = getComputedStyle(wrap);
  const cA = rgb(style.getPropertyValue("--neon-magenta").trim(), tctx);
  const cB = rgb(style.getPropertyValue("--neon-cyan").trim(), tctx);

  const compile = (type: number, src: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return s;
  };
  const prog = gl.createProgram()!;
  gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
  gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    canvas.remove();
    return () => {};
  }
  gl.useProgram(prog);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, "p");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const u = (n: string) => gl.getUniformLocation(prog, n);
  const uE = u("e"), uTime = u("time"), uM = u("m"), uRes = u("res");
  gl.uniform3fv(u("cA"), cA);
  gl.uniform3fv(u("cB"), cB);
  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  let box = wrap.getBoundingClientRect();
  /** Draw the headline's words into the texture, word by word, where the browser put them. */
  const rasterize = () => {
    box = wrap.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const w = Math.round((box.width + PAD * 2) * dpr);
    const h = Math.round((box.height + PAD * 2) * dpr);
    canvas.width = text.width = w;
    canvas.height = text.height = h;
    canvas.style.width = `${box.width + PAD * 2}px`;
    canvas.style.height = `${box.height + PAD * 2}px`;
    const cs = getComputedStyle(h1);
    tctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    tctx.clearRect(0, 0, w, h);
    tctx.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    if ("letterSpacing" in tctx) tctx.letterSpacing = cs.letterSpacing === "normal" ? "0px" : cs.letterSpacing;
    tctx.fillStyle = "white";
    tctx.textBaseline = "alphabetic";
    const metrics = tctx.measureText("Hg");
    const asc = metrics.fontBoundingBoxAscent ?? metrics.actualBoundingBoxAscent;
    const desc = metrics.fontBoundingBoxDescent ?? metrics.actualBoundingBoxDescent;
    const range = document.createRange();
    const walker = document.createTreeWalker(h1, NodeFilter.SHOW_TEXT);
    // The pixel face is set in capitals by CSS (text-transform): draw the words the way they show.
    const upper = cs.textTransform === "uppercase";
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const str = node.textContent ?? "";
      const re = /\S+/g;
      for (let m = re.exec(str); m; m = re.exec(str)) {
        range.setStart(node, m.index);
        range.setEnd(node, m.index + m[0].length);
        const r = range.getClientRects()[0];
        if (!r) continue;
        const x = r.left - box.left + PAD;
        const y = r.top - box.top + PAD + (r.height - (asc + desc)) / 2 + asc;
        tctx.fillText(upper ? m[0].toUpperCase() : m[0], x, y);
      }
    }
    gl.viewport(0, 0, w, h);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, text);
    gl.uniform2f(uRes, w, h);
  };

  let energy = 1; // the intro burst: it settles to crisp text in about a second
  let mouse = [0.5, 0.5];
  let raf = 0;
  let visible = true;
  const t0 = performance.now();
  const frame = () => {
    raf = 0;
    energy *= 0.94;
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    if (energy < 0.01) {
      energy = 0;
      return; // settled: cleared canvas, no loop
    }
    gl.uniform1f(uE, Math.min(energy, 1));
    gl.uniform1f(uTime, (performance.now() - t0) / 1000);
    gl.uniform2f(uM, mouse[0], mouse[1]);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    raf = requestAnimationFrame(frame);
  };
  const kick = (amount: number) => {
    if (!visible) return;
    energy = Math.min(1, energy + amount);
    if (!raf) raf = requestAnimationFrame(frame);
  };

  const section = wrap.closest("section") ?? wrap;
  let last: { x: number; y: number; t: number } | null = null;
  const onMove = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    const r = canvas.getBoundingClientRect();
    mouse = [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height];
    const now = performance.now();
    if (last) {
      const speed = Math.hypot(e.clientX - last.x, e.clientY - last.y) / Math.max(now - last.t, 8);
      kick(Math.min(0.25, speed * 0.06));
    }
    last = { x: e.clientX, y: e.clientY, t: now };
  };
  const onLeave = () => (last = null);
  let lastY = window.scrollY;
  const onScroll = () => {
    const dy = Math.abs(window.scrollY - lastY);
    lastY = window.scrollY;
    kick(Math.min(0.3, dy / 500));
  };
  const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
  io.observe(wrap);
  let resizeTimer = 0;
  const ro = new ResizeObserver(() => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(rasterize, 120);
  });
  ro.observe(wrap);

  rasterize();
  section.addEventListener("pointermove", onMove as EventListener, { passive: true });
  section.addEventListener("pointerleave", onLeave, { passive: true });
  window.addEventListener("scroll", onScroll, { passive: true });
  raf = requestAnimationFrame(frame);

  return () => {
    cancelAnimationFrame(raf);
    window.clearTimeout(resizeTimer);
    io.disconnect();
    ro.disconnect();
    section.removeEventListener("pointermove", onMove as EventListener);
    section.removeEventListener("pointerleave", onLeave);
    window.removeEventListener("scroll", onScroll);
    canvas.remove();
    gl.getExtension("WEBGL_lose_context")?.loseContext();
  };
}
