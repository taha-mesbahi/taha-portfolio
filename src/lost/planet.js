/*
  La planète de la page 404 : une sphère calculée dans un shader, sans bibliothèque.
  Huit époques, de la lave au Soleil géant. On passe de l'une à l'autre par une frontière irrégulière qui balaie le globe.
  Images de la Terre : NASA, Blue Marble et Black Marble (domaine public).
*/
const VERT = 'attribute vec2 p; void main() { gl_Position = vec4(p, 0., 1.); }';
const FRAG = `precision highp float;
uniform vec2 size; uniform float spin, time, mixing, dark, blur; uniform vec2 eras, tilt; uniform sampler2D day, night;
const float PI = 3.14159265;
float hash(vec3 p) { p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float noise(vec3 x) { vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f);
  return mix(mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y), mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z); }
float fbm(vec3 p) { float a = .5, s = 0.; for (int i = 0; i < 5; i++) { s += a * noise(p); p = p * 2.03 + 7.1; a *= .5; } return s; }
vec2 map(vec3 q) { return vec2(atan(q.x, q.z) / (2. * PI) + .5, .5 - asin(clamp(q.y, -1., 1.)) / PI); }
vec4 at(sampler2D t, vec2 uv) { return texture2D(t, vec2(fract(uv.x), clamp(uv.y, .002, .998))); }
// Couleur d'une époque. a : part de lumière propre (lave, villes)
vec4 ground(float era, vec3 q, float lit) {
  if (era < .5) { float n = fbm(q * 3.1 + vec3(0., time * .03, 0.)), c = smoothstep(.36, .56, n + .22 * fbm(q * 9.)); vec3 hot = mix(vec3(1., .82, .28), vec3(.98, .3, .05), smoothstep(.2, .5, n)); return vec4(mix(hot, vec3(.15, .05, .05), c), .9 * (1. - c)); }
  if (era < 1.5) { float n = fbm(q * 2.4 + 3.); vec3 sea = mix(vec3(.03, .2, .3), vec3(.1, .42, .46), fbm(q * 5.)); float isle = smoothstep(.62, .66, n); float cloud = smoothstep(.42, .72, fbm(q * vec3(2.6, 5.2, 2.6) + vec3(time * .03, 0., 1.))); return vec4(mix(mix(sea, vec3(.3, .22, .19), isle), vec3(.86, .84, .8), cloud * .92), 0.); }
  if (era < 2.5) { float n = fbm(q * 4.), crack = smoothstep(.03, .0, abs(fbm(q * 3. + 9.) - .48)); return vec4(mix(mix(vec3(.74, .87, .96), vec3(.98, 1., 1.), n * 1.5), vec3(.36, .62, .8), crack * .75), 0.); }
  if (era < 3.5) { vec3 w = q + .28 * vec3(noise(q * 6.), noise(q * 6. + 5.), noise(q * 6. + 9.)); float land = smoothstep(.5, .525, fbm(w * 1.55 + 4.2)); vec3 green = mix(vec3(.13, .33, .12), vec3(.62, .5, .26), smoothstep(.4, .65, fbm(q * 5. + 2.))); vec3 c = mix(vec3(.04, .2, .42) + .05 * fbm(q * 8.), green, land); float cloud = smoothstep(.52, .8, fbm(q * vec3(3., 6., 3.) + vec3(time * .02, 0., 0.))); return vec4(mix(c, vec3(1.), cloud * .9), 0.); }
  if (era > 6.5) { float n = fbm(q * 4.2); float crack = smoothstep(.035, .0, abs(fbm(q * 4. + 5.) - .47)); return vec4(mix(mix(vec3(.3, .16, .1), vec3(.72, .42, .24), n * 1.4), vec3(1., .45, .1), crack), crack * .8); }
  vec2 uv = map(q); vec3 c = pow(at(day, uv).rgb, vec3(.86)) * 1.22; float cloud = smoothstep(.5, .82, fbm(q * vec3(3.2, 6.4, 3.2) + vec3(time * .012, 0., 4.))); c = mix(c, vec3(1.), cloud * .88);
  vec3 city = at(night, uv).rgb; float glow = city.r * (era < 4.5 ? .45 : era < 5.5 ? .75 : 1.); float shadow = 1. - smoothstep(-.12, .22, lit); return vec4(mix(c, vec3(1., .78, .42) * glow * 1.9 + vec3(.012, .022, .05), shadow * dark), glow * shadow * dark);
}
void main() {
  vec2 p = (gl_FragCoord.xy * 2. - size) / min(size.x, size.y) * 1.16; float r = length(p);
  vec3 sun = normalize(mix(vec3(-.45, .55, .85), vec3(-.78, .42, .42), dark)); bool lava = eras.y < .5, burnt = eras.y > 6.5; vec3 air = lava ? vec3(1., .42, .12) : burnt ? vec3(1., .38, .14) : vec3(.35, .64, 1.);
  float halo = exp(-max(0., r - 1.) * 20.) * smoothstep(1.16, 1.02, r) * (.35 + .65 * smoothstep(-.6, .8, dot(normalize(p), sun.xy))); halo *= mix(.5, .8, dark);
  if (r > 1.) { gl_FragColor = vec4(air * halo, halo); return; }
  vec3 n = vec3(p, sqrt(1. - r * r)); float ct = cos(tilt.y), st = sin(tilt.y); vec3 v = vec3(n.x, n.y * ct - n.z * st, n.y * st + n.z * ct); v.xy = mat2(cos(.32), sin(.32), -sin(.32), cos(.32)) * v.xy;
  float lit = dot(n, sun); vec4 sum = vec4(0.);
  // Flou de rotation : plusieurs lectures le long du mouvement quand le globe file
  for (int i = 0; i < 4; i++) {
    float a = spin + blur * (float(i) / 3. - .5), c = cos(a), s = sin(a); vec3 q = vec3(v.x * c - v.z * s, v.y, v.x * s + v.z * c);
    vec4 col; if (mixing <= 0.) col = ground(eras.x, q, lit); else if (mixing >= 1.) col = ground(eras.y, q, lit); else {
      float edge = fbm(q * 3.5) * .55 + (n.x * .5 + .5) * .45, k = smoothstep(mixing * 1.25 - .14, mixing * 1.25 - .1, edge); col = mix(ground(eras.y, q, lit), ground(eras.x, q, lit), k); float rim = smoothstep(.05, .0, abs(edge - (mixing * 1.25 - .12))); col = mix(col, vec4(air * 1.1 + .15, 1.), rim * .7); }
    sum += col; if (blur == 0.) { sum = col * 4.; break; }
  }
  sum *= .25; float light = mix(mix(.42, .05, dark), 1.08, smoothstep(-.3, .85, lit)); vec3 c = sum.rgb * mix(light, 1.05, sum.a);
  float fresnel = pow(1. - n.z, 2.6); c += air * fresnel * mix(.55, .85, dark) * smoothstep(-.5, .7, lit); c += vec3(1., .97, .9) * pow(max(dot(reflect(-sun, n), vec3(0., 0., 1.)), 0.), 34.) * (lava || burnt ? .0 : .16);
  float edge = smoothstep(1., 1. - 2.6 / min(size.x, size.y), r); gl_FragColor = mix(vec4(air * halo, halo), vec4(c, 1.), edge);
}`;

export function createPlanet(canvas, base) {
  const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false }); if (!gl) return null;
  const shader = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
  const program = gl.createProgram(); gl.attachShader(program, shader(gl.VERTEX_SHADER, VERT)); gl.attachShader(program, shader(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(program); if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program)); gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const p = gl.getAttribLocation(program, 'p'); gl.enableVertexAttribArray(p); gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
  const u = Object.fromEntries(['size', 'spin', 'time', 'mixing', 'dark', 'blur', 'eras', 'tilt', 'day', 'night'].map((n) => [n, gl.getUniformLocation(program, n)]));
  const load = (unit, name) => new Promise((done) => {
    const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, 1, 1, 0, gl.RGB, gl.UNSIGNED_BYTE, new Uint8Array(unit ? [0, 0, 0] : [20, 60, 120]));
    const img = new Image(); img.onload = () => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); done(); }; img.onerror = done; img.src = `${base}earth/${name}.webp`;
  });
  const ready = Promise.all([load(0, 'day'), load(1, 'night')]);
  let quality = 1;
  const resize = () => { const k = Math.min(2, window.devicePixelRatio || 1), s = Math.min(1100, Math.round(canvas.clientWidth * k * quality)); if (canvas.width !== s) { canvas.width = s; canvas.height = s; } };
  return {
    ready,
    /** Appareil trop lent : on calcule moins de points. */
    lighten() { quality = Math.max(0.45, quality * 0.8); },
    draw({ spin, time, from, to, mixing, dark, blur, tilt }) {
      resize(); gl.viewport(0, 0, canvas.width, canvas.height); gl.uniform2f(u.size, canvas.width, canvas.height); gl.uniform1f(u.spin, spin); gl.uniform1f(u.time, time); gl.uniform1f(u.mixing, mixing); gl.uniform1f(u.dark, dark); gl.uniform1f(u.blur, blur);
      gl.uniform2f(u.eras, from, to); gl.uniform2f(u.tilt, 0, tilt); gl.uniform1i(u.day, 0); gl.uniform1i(u.night, 1); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
}
