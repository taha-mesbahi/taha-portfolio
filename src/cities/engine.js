/*
  Panorama des cinq villes. Une seule image pour la carte graphique : à gauche de la vague, les couleurs de la scène 3D
  calculée dans Blender ; à droite, la gravure. Les deux ont le même cadrage au pixel près.
  Unités de la scène : 5160 de large, la ligne d'eau à 1180, le tablier du pont à 963.
*/
import { beside } from './layout';

export const W = 5160, WATER = 1180;
const TILES = 5, TILE = 1032, PAD = 24, SPAN = TILE + 2 * PAD, HEIGHT = 1500, DECK = 963;

/** Cadre de chaque ville : début, fin, sommet du plus haut monument. */
export const FRAMES = [
  { from: 0, to: 958, top: 76 },
  { from: 962, to: 1898, top: 330 },
  { from: 1902, to: 2790, top: 170 },
  { from: 3296, to: 4076, top: 232 },
  { from: 4084, to: 5160, top: 66 },
];

/* Le nœud de chaque ville dans le réseau : le sommet de son monument le plus haut, ou du pic Saint-Loup. */
const NODES = [[470, 74], [1415, 428], [2386, 186], [3730, 246], [4254, 82]];

/* Bateaux, puis tram : place sur la planche, place dans la scène, balancement (dérive, durée, décalage, houle, roulis), ligne de flottaison. */
const SHEET = { w: 1545, h: 644, boxes: [[0, 0, 450, 320], [454, 0, 360, 320], [818, 0, 592, 320], [0, 322, 165, 320], [169, 322, 250, 320], [423, 322, 210, 320], [637, 322, 580, 320], [1221, 322, 320, 96]] };
const DRIFT = [[26, 47, 0, 1.2, .001], [30, 39, 2, .8, .001], [44, 61, 1, 3.4, .007], [12, 29, 3, 5, .035], [10, 23, 5, 5, .03], [10, 27, 4, 5, .03], [34, 71, 2, 4.4, .008]];
const AT = [30, 2060, 2780, 3420, 3600, 3800, 4320], FLOAT = [1322, 1318, 1354, 1268, 1342, 1278, 1344];
const GHOST = [.36, .5, .2, .16, .16, .16, .12];
const TRAMS = [[1470, 46], [4420, -38], [3000, 41]];

/*
  Les eaux, dans l'ordre du panorama : la Seine, le Lez, l'Orb, le détroit, la baie de Tanger, l'Atlantique à Casablanca.
  Pour chacune : début du passage, couleur de jour, couleur de nuit, miroir (1 = lac), houle, écume.
*/
const WATERS = [
  [-9999, [.25, .34, .31], [.020, .045, .060], .62, .30, 0],
  [960, [.17, .35, .28], [.014, .050, .052], .74, .20, 0],
  [1900, [.13, .33, .26], [.012, .046, .050], .95, .08, 0],
  [2830, [.03, .33, .50], [.008, .050, .115], .34, .85, .45],
  [3330, [.05, .37, .47], [.008, .052, .098], .32, .80, .62],
  [4090, [.11, .37, .43], [.016, .052, .080], .20, 1.25, 1],
];
const water = (pick) => WATERS.slice(1).reduce((code, w) => `mix(${code}, ${pick(w)}, smoothstep(${w[0] - 90}., ${w[0] + 90}., x))`, pick(WATERS[0]));
const f = (v) => v.toFixed(3), vec = (c) => `vec3(${c.map(f).join()})`;

const COMMON = `#version 300 es
precision highp float;
uniform vec3 uCam; uniform vec2 uRes; uniform float uTime, uWave, uNight, uVeil, uEye; uniform vec2 uFocus; uniform vec3 uInk;
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f *= f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
/* Distance derrière le front de la vague : négative dans le croquis, positive dans la couleur. */
float behind(vec2 p){ float e = uWave - p.x + (1180. - p.y) * .1; if (e < -160. || e > 470.) return e; return uWave - p.x + (noise(p * .011) - .5) * 190. + (noise(p * .045) - .5) * 60. + (1180. - p.y) * .1; }
/* Les villes voisines s'effacent autour de celle que l'on regarde. */
float focus(float x){ return mix(1., smoothstep(uFocus.x - 170., uFocus.x + 30., x) * (1. - smoothstep(uFocus.y - 30., uFocus.y + 170., x)), uVeil); }
float foot(float sy, float y){ return (1. - smoothstep(uRes.y * .9, uRes.y * .995, sy)) * (1. - smoothstep(1500., 1660., y)); }
`;

const SCENE = COMMON + `
precision highp sampler2DArray;
uniform sampler2DArray uLines, uPaint; uniform sampler2D uDepth; uniform float uPainted, uMove;
out vec4 o;
vec4 pick(sampler2DArray t, vec2 p, float h, float soft){
  float x = abs(p.x); x = x > ${W}. ? ${2 * W}. - x : x; float i = clamp(floor(x / ${TILE}.), 0., ${TILES - 1}.), s = .72 * soft / uCam.z;
  return textureGrad(t, vec3((x - i * ${TILE}. + ${PAD}.) / ${SPAN}., p.y / h, i), vec2(s / ${SPAN}., 0), vec2(0, s / h));
}
vec3 bodyDay(float x){ return ${water((w) => vec(w[1]))}; }
vec3 bodyNight(float x){ return ${water((w) => vec(w[2]))}; }
vec3 temper(float x){ return ${water((w) => vec(w.slice(3)))}; }
float deep(vec2 p){ return p.y >= 1176. ? 1. : texture(uDepth, vec2(p.x / ${W}., p.y / 1180.)).r; }
vec3 sky(vec2 p){
  float t = clamp((p.y + 120.) / 1200., 0., 1.); vec2 q = p - vec2(3040, 690); float d = length(q);
  vec3 day = mix(vec3(.50, .73, .95), vec3(.93, .95, .95), t * t); day = mix(day, vec3(1., .9, .76), smoothstep(.62, 1., t) * .55);
  float c = noise(vec2(p.x * .0042 - uTime * .012, p.y * .011)) * .55 + noise(vec2(p.x * .011 - uTime * .02, p.y * .027)) * .3 + noise(vec2(p.x * .03 - uTime * .03, p.y * .06)) * .15;
  day = mix(day, vec3(1), smoothstep(.52, .8, c) * .8 * (1. - t * .5)); day += vec3(1., .62, .25) * exp(-d * .0042) * .5; day = mix(day, mix(vec3(1., .84, .5), vec3(1., .56, .3), clamp(q.y / 264. + .5, 0., 1.)), 1. - smoothstep(131., 134., d));
  vec3 dark = mix(vec3(.006, .014, .05), vec3(.075, .15, .34), t * t); dark = mix(dark, vec3(.17, .16, .33), smoothstep(.5, .85, c) * .5 * t); dark += vec3(.5, .56, .75) * exp(-d * .009) * .32;
  dark += vec3(.62, .36, .12) * exp(-pow((p.x - 4640.) / 720., 2.)) * smoothstep(.35, 1.05, t) * .55 + vec3(.5, .33, .1) * exp(-pow((p.x - 2350.) / 480., 2.)) * smoothstep(.45, 1.05, t) * .28;
  vec2 g = floor(p / 26.); float h = hash(g); vec2 at = (g + .2 + .6 * vec2(hash(g + 3.), hash(g + 7.))) * 26.;
  dark += step(.93, h) * (1. - smoothstep(.3, 1.7, length(p - at))) * (.55 + .45 * sin(uTime * (1. + h * 2.) + h * 90.)) * (1. - t); dark = mix(dark, vec3(.97, .95, .87) * (.86 + .14 * noise(p * .03)), 1. - smoothstep(103., 106., d));
  return mix(day, dark, uNight);
}
/* Lumières de la nuit : le rayon vert du minaret, tourné vers La Mecque, et le feu tournant du cap Spartel. */
vec3 beams(vec2 p){
  vec2 m = p - vec2(4254., 100.); float dust = .7 + .3 * noise(vec2(p.x * .02 - uTime * .7, p.y * .09)), ray = m.x > 0. ? exp(-pow((m.y + m.x * .035) / (1.3 + m.x * .0016), 2.)) * exp(-m.x / 1300.) * dust : 0.;
  vec3 c = vec3(.16, 1., .42) * ray * .95 + vec3(1., .88, .62) * exp(-length((p - vec2(4250., 170.)) * vec2(1., .7)) * .012) * .34;
  float turn = uTime * .9, aim = cos(turn), flash = pow(max(0., sin(turn)), 24.); vec2 q = p - vec2(3417., 496.); float along = q.x * sign(aim), wide = 4. + along * .085 * abs(aim);
  float sweep = along > 0. ? exp(-pow((q.y + along * .02) / wide, 2.)) * exp(-along / (90. + 620. * abs(aim))) * (.25 + .75 * abs(aim)) : 0.; return c + vec3(1., .93, .74) * (sweep * .42 + exp(-length(q) * .03) * (.25 + 1.1 * flash));
}
/* Embruns : l'eau saute sur les rochers, par paquets, puis retombe. */
float spray(vec2 p, float foam){
  float up = 1186. - p.y, all = 0.; for (int k = 0; k < 2; k++) { float w = k == 0 ? 74. : 118., i = floor(p.x / w + float(k) * .5), h = hash(vec2(i, float(k) + 4.)), t = fract(uTime * (.15 + .07 * h) + h * 7.), high = (34. + 84. * h) * 4. * t * (1. - t), x = (p.x / w + float(k) * .5 - i - .5) * 2.;
    all += (1. - smoothstep(high * .1, high + .01, up + x * x * high * .7)) * smoothstep(.20 + .34 * t, .44 + .36 * t, noise(vec2(p.x * .11, p.y * .13 + uTime * 5. * (1. - t * 1.6))) * .62 + noise(vec2(p.x * .33, p.y * .36 + uTime * 9.)) * .38) * step(.25, h) * (1. - t * .7); }
  /* La nappe qui remonte entre les pierres, puis se retire. */
  float wash = 8. + 10. * sin(uTime * .75 + noise(vec2(p.x * .006, 1.)) * 9.) + 10. * noise(vec2(p.x * .05, uTime * .3)); all += (1. - smoothstep(wash - 5., wash + 4., up)) * smoothstep(.35, .62, noise(vec2(p.x * .12, p.y * .3 - uTime * .9))) * .9;
  return clamp(all, 0., 1.) * foam * step(-6., up);
}
/* L'eau vue depuis la rive d'en face : t va de 0, au pied du pont, à 320, devant nous. */
vec3 sea(vec2 p, vec2 q, float t){
  vec3 k = temper(p.x); float calm = k.x, swell = k.y, foam = k.z, z = log(1. + t / 34.), near = clamp(t / 320., 0., 1.);
  /* Houle : des lignes de crêtes qui avancent vers la rive, plus serrées au loin, brisées en segments. */
  float bend = noise(vec2(p.x * .0045, uTime * .05)) * 5. + noise(vec2(p.x * .017 + 9., z * 1.4 - uTime * .12)) * 1.7, phase = z * 13. + bend + uTime * (.75 + .25 * swell), row = floor(phase / 6.2832);
  float crest = pow(.5 + .5 * sin(phase), 3.), back = pow(.5 + .5 * sin(phase - 1.1), 2.), part = smoothstep(.28, .72, noise(vec2(p.x * .009 + row * 3.7, row * 1.9 + uTime * .06)));
  float chop = noise(vec2(p.x * .034 + uTime * .35, z * 26. + uTime * .5)) * .6 + noise(vec2(p.x * .09 - uTime * .5, z * 52. + uTime * .8)) * .4;
  /* Courant : sur les fleuves, de longues rides glissent vers la droite. */
  float drift = noise(vec2(p.x * .010 - uTime * .22, z * 15.)) * .6 + noise(vec2(p.x * .028 - uTime * .4, z * 34. + uTime * .1)) * .4;
  float wob = mix((sin(z * 38. + uTime * 1.1) + .6 * sin(z * 71. - uTime * 1.6 + p.x * .01)) * (.5 + near * 4.) * (1.3 - calm), ((chop - .5) * 46. + (crest * part - .3) * 22.) * (.18 + near), smoothstep(.1, .6, swell));
  vec2 m = vec2(q.x + wob, 1180. - t * mix(1.5, 1.12, calm) - 1.5 - crest * part * swell * 26. * near);
  vec4 r = pick(uPaint, m, 1180., mix(2.6, 1.05, calm) + t * .012 * (1.2 - calm));
  if (uNight > .5) { vec4 l = vec4(0); for (int i = 1; i < 4; i++) l = max(l, pick(uPaint, vec2(m.x + wob * .4 * float(i), m.y - float(i * i) * 13. * (1.15 - calm * .55)), 1180., 3.)); r.rgb = max(r.rgb, l.rgb * mix(.75, .5, calm)); r.a = max(r.a, l.a * .6); }
  vec3 air = sky(vec2(m.x, mix(700., 260., near))), mirror = r.rgb + air * (1. - r.a), day = bodyDay(p.x), deepc = mix(day, bodyNight(p.x), uNight);
  float shine = mix(.36, .8, calm) * (1. - near * mix(.86, .32, calm)); vec3 c = mix(deepc, mirror * mix(vec3(.90, .98, .93), vec3(1), .5), shine);
  c *= 1. + (drift - .5) * .34 * (1. - smoothstep(.1, .6, swell)) * (1.2 - calm);
  /* Creux sombre, crête claire et translucide. */
  float w = swell * (.35 + .65 * near); c *= 1. - back * part * w * .34; c += (mix(vec3(.10, .34, .33), vec3(.03, .07, .10), uNight) * crest * part + (chop - .5) * mix(.20, .06, uNight)) * w;
  float lace = smoothstep(.55, .74, noise(vec2(p.x * .05, z * 30. + uTime * .3)) * .5 + noise(vec2(p.x * .16, z * 78. + uTime * .5)) * .5);
  float surge = 7. + 9. * sin(uTime * .75 + noise(vec2(p.x * .006, 1.)) * 9.) + 12. * noise(vec2(p.x * .03, uTime * .22)), shore = (1. - smoothstep(min(surge * .3, surge + 4.), surge + 5., t)) * (.45 + .55 * lace) + (1. - smoothstep(0., 3., abs(t - surge - 9. - 5. * chop))) * .6 * lace;
  float grain = noise(vec2(p.x * .045, z * 34. + uTime * .25)) * .46 + noise(vec2(p.x * .13 + uTime * .1, z * 88. + uTime * .4)) * .32 + noise(vec2(p.x * .33, z * 210. + uTime * .7)) * .22, cap = smoothstep(.45, .95, crest) * smoothstep(.38, .75, part), veil = smoothstep(.55, 1., back) * part;
  float white = clamp((smoothstep(.70 - .22 * cap, .80 - .16 * cap, grain) * cap + smoothstep(.60, .74, grain) * veil * .34) * min(1., swell) + shore, 0., 1.) * foam; c = mix(c, mix(vec3(.95, .98, .98), vec3(.42, .43, .44) + mirror * .35, uNight), white * .9);
  /* Éclats du soleil ou de la lune, et liseré du bord. */
  float glint = exp(-abs(p.x - 3040.) / (70. + t * .6)) * smoothstep(.55, .8, chop); c += mix(vec3(1., .74, .42), vec3(.7, .75, .9), uNight) * glint * .8; c += mix(vec3(.30, .32, .28), vec3(.05), uNight) * smoothstep(.74, .9, chop * .6 + drift * .45) * .55 * (1. - uNight * .5);
  c *= 1. - .40 * exp(-t * .2) * (1. - foam * .8); return min(c, 1.);
}
void main(){
  vec2 s = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y), p = uCam.xy + vec2(s.x - uRes.x * .5, s.y) / uCam.z;
  /* Ce qui est caché par le texte, déjà peint ou pas encore atteint n'est pas calculé : la moitié de l'écran, souvent. */
  float shown = focus(p.x) * foot(s.y, p.y); if (shown < .004) { o = vec4(0); return; }
  float e = behind(p), full = smoothstep(0., 170., e) * uPainted, edge = smoothstep(-20., 60., e) * (1. - smoothstep(90., 330., e)) * uPainted * uMove;
  /* Relief : le premier plan bouge plus vite que le fond, et tout se soulève au passage de la vague. */
  float slide = uEye * (.4 + .6 * full); vec2 q = p; float d = deep(p); q.x = p.x + slide * (d - .5); d = deep(q); q.x = p.x + slide * (d - .5); if (p.y < 1150.) q.y += edge * d * 13.;
  vec4 paint = vec4(0), lines = vec4(0); bool drawn = full < 1., coloured = full > 0.;
  if (p.y < 1180.) {
    if (drawn) lines = vec4(pick(uLines, q, ${HEIGHT}., 1.).r);
    if (coloured) { paint = pick(uPaint, q, 1180., 1.);
    float haze = (1. - deep(q)) * .22 * (1. - uNight); paint.rgb = mix(paint.rgb, vec3(.8, .87, .95) * paint.a, haze);
    float a = smoothstep(0., uRes.y * .3, s.y); if (paint.a < .996) { paint.rgb += sky(p) * (1. - paint.a) * a; paint.a += (1. - paint.a) * a; }
    if (uNight > .5) { vec3 b = beams(p) * a; paint.rgb += b * (1. - .75 * smoothstep(.0, .3, deep(q))); }
    vec3 k = temper(p.x); if (k.z > .05 && p.y > 1100.) { float w = spray(q, k.z); paint = mix(paint, vec4(mix(vec3(.96, .98, 1.), vec3(.62, .60, .55), uNight), 1.), w * .85); paint.rgb *= 1. - .28 * smoothstep(1160., 1180., p.y); } }
  } else {
    float t = p.y - 1180., far = 1. + t * .011, sway = sin(p.y * .21 / far + uTime * 1.15) * (1.4 + t * .022);
    if (drawn) lines = vec4(pick(uLines, vec2(q.x + sway, p.y > 1498. ? 2996. - p.y : p.y), ${HEIGHT}., 1.).r); if (coloured) paint = vec4(sea(p, q, t), 1);
  }
  vec4 draw = vec4(uInk, 1) * smoothstep(.04, .9, lines.r); vec4 wet = paint + draw * (1. - full) * (1. - .55 * full) * .7; wet = mix(wet, vec4(mix(wet.rgb, vec3(1., .86, .56), .5), wet.a), edge * .34 * (1. - uNight * .4));
  o = mix(draw, min(wet, 1.), full) * shown;
}`;

const MOVING = { vertex: `#version 300 es
in vec2 a; uniform vec4 uBox, uPlace; uniform vec3 uCam; uniform vec2 uRes, uSize; uniform float uFlip, uRoll; out vec2 uv, p;
void main(){ p = uPlace.xy + a * uPlace.zw; vec2 o = uPlace.xy + uPlace.zw * vec2(.5, uFlip > .5 ? .2 : .78), d = p - o; p = o + d + vec2(-d.y, d.x) * uRoll; uv = (uBox.xy + vec2(a.x, uFlip > .5 ? 1. - a.y : a.y) * uBox.zw) / uSize; vec2 s = (p - uCam.xy) * uCam.z; gl_Position = vec4(s.x / uRes.x * 2., 1. - s.y / uRes.y * 2., 0, 1); }`,
fragment: COMMON + `
in vec2 uv, p; uniform sampler2D uLine, uPic; uniform vec3 uPage; uniform float uGhost, uPainted; out vec4 o;
void main(){ vec2 u = uv; if (uGhost > 0.) u.x += sin(p.y * .5 + uTime * 2.) * .0016; vec4 l = texture(uLine, u), c = texture(uPic, u); float full = smoothstep(0., 170., behind(p)) * uPainted; vec4 s = vec4(mix(uPage, uInk, l.r / max(l.a, .001)) * l.a, l.a);
  o = mix(s, c, full) * focus(p.x) * foot(uRes.y - gl_FragCoord.y, p.y); if (uGhost > 0.) o *= uGhost * full; }` };

const program = (gl, v, f) => {
  const p = gl.createProgram();
  for (const [kind, text] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const s = gl.createShader(kind); gl.shaderSource(s, text); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); gl.attachShader(p, s); }
  gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  const at = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const { name } = gl.getActiveUniform(p, i); at[name] = gl.getUniformLocation(p, name); } return { p, at };
};
/* L'image est décodée hors du fil principal, prête à être envoyée à la carte graphique. */
const picture = async (src) => {
  if (typeof createImageBitmap === 'function') try { const r = await fetch(src); if (r.ok) return await createImageBitmap(await r.blob(), { premultiplyAlpha: 'premultiply', colorSpaceConversion: 'none' }); } catch { /* navigateur sans ces options : image ordinaire */ }
  const i = new Image(); i.src = src; await i.decode(); return i;
};
const across = (i) => i.naturalWidth || i.width, down = (i) => i.naturalHeight || i.height;
const breath = () => new Promise((r) => setTimeout(r, 30));
const mix = (a, b, t) => a + (b - a) * t, ease = (t) => t * t * t * (t * (t * 6 - 15) + 10), clamp = (v, a, b) => Math.min(b, Math.max(a, v));

const BIRDS = [[1010, 330, 1], [1070, 290, .8], [1130, 352, .7], [1945, 250, .7], [2010, 290, .9], [2560, 350, .8], [2640, 300, 1], [2720, 372, .8], [2850, 330, 1.2], [2932, 392, .9], [3010, 300, 1], [3115, 366, 1.25], [3205, 296, .85], [3265, 424, .8], [3530, 392, .8], [3470, 344, 1], [4400, 400, .9], [4466, 352, .75], [4540, 310, 1]];

/** Démarre le panorama. `progress()` rend la position dans le récit : 0 vue d'ensemble, 1 à 5 les villes, 6 vue d'ensemble en couleurs. */
export function panorama({ canvas, sky, base, dark, still, progress, onWave, links, room }) {
  const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'high-performance' }); if (!gl) throw new Error('WebGL2 absent');
  const ctx = sky.getContext('2d'), small = Math.min(innerWidth, screen.width) <= 820 || gl.getParameter(gl.MAX_TEXTURE_SIZE) < 4096 ? '-s' : '';
  const scene = program(gl, `#version 300 es\nin vec2 a; void main(){ gl_Position = vec4(a * 2. - 1., 0, 1); }`, SCENE), moving = program(gl, MOVING.vertex, MOVING.fragment);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);

  let alive = true, w = 0, h = 0, dpr = 1, sharp = 1, tall = false, rooms = [], frame = 0, seen = false, before = 0, at = null, wave = -300, night = dark ? 1 : 0, painted = 0, eye = 0, last = null, pointer = 0, sent = '', time = 0;
  const kept = {};
  const smooth = (target, mip) => { gl.texParameteri(target, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.texParameteri(target, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(target, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(target, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); };
  async function tiles(name) {
    let tex = null, format, inner;
    for (let i = 0; i < TILES; i++) {
      const im = await picture(`${base}${name}-${i}${small}.webp`); if (!alive) return null;
      if (!tex) { const one = name.startsWith('trait'); inner = one ? gl.R8 : gl.RGBA8; format = one ? gl.RED : gl.RGBA; tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D_ARRAY, tex); gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 6, inner, across(im), down(im), TILES); }
      gl.bindTexture(gl.TEXTURE_2D_ARRAY, tex); gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, across(im), down(im), 1, format, gl.UNSIGNED_BYTE, im); im.close?.(); await breath(); if (!alive) return null;
    }
    gl.bindTexture(gl.TEXTURE_2D_ARRAY, tex); gl.generateMipmap(gl.TEXTURE_2D_ARRAY); smooth(gl.TEXTURE_2D_ARRAY, true); return tex;
  }
  async function flat(name, mip = true) { const im = await picture(`${base}${name}.webp`); if (!alive) return null; const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); im.close?.(); if (mip) gl.generateMipmap(gl.TEXTURE_2D); smooth(gl.TEXTURE_2D, mip); return tex; }

  let lines = null, paint = null, boats = null, wanted = dark;
  async function dress(on) {
    wanted = on; const n = on ? 'nuit' : 'jour', ink = `trait${on ? '-nuit' : ''}`;
    /* La gravure d'abord : elle s'affiche seule, et la couleur la rejoint dès qu'elle est prête. */
    kept[ink] ??= tiles(ink); const l = await kept[ink]; if (!alive || wanted !== on) return;
    if (lines !== l) { lines = l; night = on ? 1 : 0; paint = boats = null; painted = 0; next(); }
    kept[n] ??= Promise.all([tiles(n), flat(`mobiles-${n}${small}`)]); const [a, b] = await kept[n]; if (!alive || wanted !== on) return; paint = a; boats = b;
  }
  const ready = Promise.all([flat('relief', false), flat(`mobiles-trait${small}`), kept[dark ? 'trait-nuit' : 'trait'] = tiles(dark ? 'trait-nuit' : 'trait')]).then(([b, c, l]) => {
    if (!alive) return; kept.depth = b; kept.sheet = c; lines ??= l; canvas.dataset.ready = ''; next(); dress(wanted).then(next).catch(() => {});
  });

  /* Cadre d'une étape : la ville à droite du texte sur un grand écran, sous le texte sur un téléphone. */
  function stop(i) {
    const f = FRAMES[i - 1];
    if (!f) { const k = tall ? Math.max(w / W, (h * .8 - 380) / 1110) : w / W; return { k, x: W / 2, y: WATER - h * (tall ? .8 : h < 560 ? .9 : clamp((290 + 1110 * k) / h, .74, .86)) / k, from: 0, to: W, veil: 0, wide: tall }; }
    if (tall) { /* Le sommet du monument, donc le nœud du réseau, reste sous le texte. */
      const k = Math.max(.16, Math.min(w / (f.to - f.from + 10), (h * .82 - (rooms[i - 1] ?? 312) - 26) / (WATER - f.top + 6))); return { k, x: (f.from + f.to) / 2, y: WATER - h * .82 / k, from: f.from, to: f.to, veil: 1 }; }
    const k = Math.min((h * .765 - Math.max(h * .1, 82)) / (WATER - f.top + 6), w * .55 / (f.to - f.from)); return { k, x: (f.from + f.to) / 2 - w * .21 / k, y: WATER - h * .765 / k, from: f.from, to: f.to, veil: 1 };
  }
  function camera(s, t) {
    const i = clamp(Math.floor(s), 0, 5), a = stop(i), b = stop(i + 1), g = ease(clamp((s - i - .27) / .46, 0, 1)), out = {};
    if (a.wide) a.x = mix(FRAMES[0].from + w / 2 / a.k, W - w / 2 / a.k, .5 + .5 * Math.sin(t * .05 - 1.4)); if (b.wide) b.x = i === 5 ? mix(W - w / 2 / b.k, w / 2 / b.k, .5 - .5 * Math.cos(Math.max(0, s - 5.5) * 4)) : b.x;
    for (const q of ['x', 'y', 'from', 'to', 'veil']) out[q] = mix(a[q], b[q], g);
    const dip = a.veil && b.veil ? Math.sin(Math.PI * g) : 0; out.k = Math.exp(mix(Math.log(a.k), Math.log(b.k), g)) * (1 - .2 * dip); out.y = WATER - (WATER - out.y) * mix(a.k, b.k, g) / out.k; out.veil *= 1 - .55 * dip; return out;
  }
  /* La couleur arrive seule, dès que la ville est devant nous. */
  const goal = (s) => { const i = Math.floor(s + .24); return i <= 0 ? -300 : i >= 6 ? W + 700 : FRAMES[i - 1].to + (i === 5 ? 700 : 150); };

  function size() { const r = canvas.getBoundingClientRect(); w = r.width; h = r.height; tall = !beside(); rooms = tall && room ? FRAMES.map((_, i) => room(i)) : []; dpr = Math.max(.75, sharp * Math.min(devicePixelRatio || 1, 2, Math.sqrt(3.2e6 / Math.max(1, w * h)))); for (const c of [canvas, sky]) { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); } next(); }

  /*
    Un appareil qui peine reçoit une image un peu moins fine, plutôt qu'un mouvement saccadé. Si cela ne change rien, c'est que
    l'appareil limite lui-même sa cadence (économie d'énergie) : on lui rend sa finesse. Un onglet mis en pause ne compte pas.
  */
  const pace = { sum: 0, n: 0, was: 0, sharp: 1, trying: false, done: false };
  function watchPace(ms) {
    if (!seen || painted < 1 || ms > 200 || pace.done) return; pace.sum += ms; if (++pace.n < 50) return; const mean = pace.sum / pace.n; pace.sum = pace.n = 0;
    if (pace.trying) { pace.trying = false; if (mean > pace.was * .88) { sharp = pace.sharp; pace.done = true; size(); return; } }
    if (mean > 21 && sharp > .55) { pace.was = mean; pace.sharp = sharp; sharp *= .8; pace.trying = true; size(); }
  }

  function over(cam, t) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h); const X = (x) => (x - cam.x) * cam.k + w / 2, Y = (y) => (y - cam.y) * cam.k, ink = night ? '142,197,255' : '10,91,184'; ctx.lineCap = 'round';
    const shade = (x) => { const l = clamp((x - cam.from + 60) / 160, 0, 1) * clamp((cam.to + 60 - x) / 160, 0, 1); return mix(1, l, cam.veil); };
    BIRDS.forEach(([bx, by, s], i) => {
      const q = still ? bx : (bx + t * (5 + i % 3 * 2)) % (W + 200), y0 = by + (still ? 0 : Math.sin(t * .4 + i * 1.7) * 10), f = still ? 0 : Math.sin(t * (3.2 + s) + i * 1.7) * 9, z = s * cam.k, x = X(q), y = Y(y0), a = shade(q); if (x < -60 || x > w + 60 || a < .02 || covered(q, y0)) return;
      ctx.strokeStyle = ctx.fillStyle = `rgba(${q < wave && painted > .5 ? (night ? '150,170,205' : '52,62,78') : ink},${a})`; ctx.beginPath(); ctx.moveTo(x - 26 * z, y - (9 - f) * z); ctx.bezierCurveTo(x - 14 * z, y - (16 - f * .5) * z, x - 6 * z, y - 6 * z, x, y); ctx.bezierCurveTo(x + 6 * z, y - 7 * z, x + 14 * z, y - (18 - f * .5) * z, x + 27 * z, y - (12 - f) * z); ctx.lineWidth = Math.max(1, 3 * z); ctx.stroke(); ctx.beginPath(); ctx.ellipse(x + 2 * z, y + 1.5 * z, 7 * z, 3 * z, .15, 0, 7); ctx.fill();
    });
    const r = Math.max(2, 5.4 * cam.k ** .8), glow = night ? '255,214,120' : '255,112,28';
    for (let i = 0; i < 9; i++) {
      const back = i % 3 === 2, p = ((still ? i / 9 : t / (back ? 46 : 34) + i / 9) % 1), q = back ? W * (1 - p) : W * p, a = shade(q) * (q < wave && painted > .5 && !night ? .0 : 1), x = X(q), y = Y(DECK), tail = (back ? 1 : -1) * 170 * cam.k; if (x < -200 || x > w + 200 || a < .02) continue;
      const g = ctx.createLinearGradient(x, 0, x + tail, 0); g.addColorStop(0, `rgba(${glow},${.9 * a})`); g.addColorStop(1, `rgba(${glow},0)`); ctx.strokeStyle = g; ctx.lineWidth = r * .8; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + tail, y); ctx.stroke(); ctx.fillStyle = `rgba(${glow},${a})`; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
    }
  }
  /*
    Le réseau. Trois sortes de traits, de la même lumière : d'une entreprise à sa ville, d'une ville à la suivante,
    et, à la fin, de chaque ville à toutes les autres. Des points circulent dessus.
  */
  const grown = new Map(), grow = (key, on, dt, speed = 1.1) => { const v = clamp((grown.get(key) ?? 0) + (on ? dt * speed : -dt * 2.6), 0, 1); grown.set(key, v); return ease(v); };
  function thread(a, c1, c2, b, part, alpha, t, seed, width) {
    if (part <= .002 || alpha <= .01) return; const at = (u) => { const v = 1 - u; return [0, 1].map((k) => v * v * v * a[k] + 3 * v * v * u * c1[k] + 3 * v * u * u * c2[k] + u * u * u * b[k]); };
    const blue = night ? '120,190,255' : '0,102,204', hot = night ? '255,220,140' : '255,138,36', n = 40; ctx.beginPath(); for (let i = 0; i <= n; i++) { const q = at(i / n * part); i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); }
    ctx.lineJoin = 'round'; ctx.strokeStyle = night ? `rgba(${blue},${.2 * alpha})` : `rgba(255,255,255,${.75 * alpha})`; ctx.lineWidth = width * 3.2; ctx.stroke(); ctx.strokeStyle = `rgba(${blue},${.95 * alpha})`; ctx.lineWidth = width; ctx.stroke();
    for (let i = 0; i < 2; i++) { const u = (still ? .35 : (t * .24 + seed * .37 + i * .5) % 1), q = at(u); if (u > part) continue; ctx.fillStyle = `rgba(${hot},${.28 * alpha})`; ctx.beginPath(); ctx.arc(q[0], q[1], width * 3.4, 0, 7); ctx.fill(); ctx.fillStyle = `rgba(${hot},${alpha})`; ctx.beginPath(); ctx.arc(q[0], q[1], width * 1.7, 0, 7); ctx.fill(); }
  }
  /* Place des étiquettes, lue pendant 1,4 s à chaque arrivée, puis gardée : lire la page à chaque image la ralentirait. */
  const places = new Map();
  function measure(i, t, on) {
    const old = places.get(i), same = old && old.w === w && old.h === h; if (same && (!on || (old.on && t - old.since > 1.4))) return old.list;
    const c = canvas.getBoundingClientRect(), list = [...(links?.(i) ?? [])].map((el) => { const r = el.getBoundingClientRect(), box = el.closest('ul').parentElement.getBoundingClientRect(); return { right: r.right - c.left, middle: r.top - c.top + r.height / 2, centre: r.left - c.left + r.width / 2, bottom: r.bottom - c.top, edge: box.right - c.left }; });
    places.set(i, { w, h, list, on, since: same && old.on ? old.since : t }); return list;
  }
  function network(cam, s, t, dt) {
    const X = (x) => (x - cam.x) * cam.k + w / 2, Y = (y) => (y - cam.y) * cam.k, near = (x) => mix(1, clamp((x - cam.from + 220) / 260, 0, 1) * clamp((cam.to + 220 - x) / 260, 0, 1), cam.veil);
    const spots = NODES.map(([x, y]) => [X(x), Y(y)]), here = Math.round(s), settled = Math.abs(s - here) < .3, all = s > 5.55, wide = clamp(w / 900, .75, 1.25);
    /* D'une ville à l'autre. Le trait avance avec la caméra. */
    for (let i = 0; i < 5; i++) for (let j = i + 1; j < 5; j++) {
      const next = j === i + 1, part = next ? ease(clamp((s - i - 1.18) / .62, 0, 1)) : grow(`${i}${j}`, all, dt, .55 + .12 * (4 - (j - i))), a = spots[i], b = spots[j], d = b[0] - a[0], up = mix(Math.min(tall ? 34 : h < 560 ? 10 : h < 760 ? 26 : h * .16, Math.abs(d) * (next ? .11 : .035) + 18), 24, cam.veil);
      if (part <= 0 || Math.max(a[0], b[0]) < -40 || Math.min(a[0], b[0]) > w + 40) continue; const top = Math.min(a[1], b[1]) - up;
      const alpha = Math.max(near(NODES[i][0]) * (1 - clamp((-a[0]) / w, 0, 1)), near(NODES[j][0])) * mix(1, all ? 1 : .55, cam.veil); ctx.save(); if (cam.veil > .02) { const g = clamp(X(cam.from) - 170 * cam.k, 0, w); ctx.beginPath(); ctx.rect(mix(0, g, cam.veil), 0, w, h); ctx.clip(); }
      thread(a, [a[0] + d * .28, top], [b[0] - d * .28, top], b, part, alpha * (next ? 1 : .7), t * (j % 2 ? 1 : .8), i * 3 + j, (next ? 2 : 1.35) * wide); ctx.restore();
    }
    /* Des entreprises vers la ville, une fois qu'elle est en couleurs. Le trait contourne le texte par la droite. */
    for (let i = 0; i < 5; i++) {
      const on = here === i + 1 && settled && wave > (FRAMES[i].from + FRAMES[i].to) / 2, chips = (on || (grown.get(`v${i}0`) ?? 0) > 0) ? measure(i, t, on) : []; if (!on && places.has(i)) places.get(i).on = false;
      chips.forEach((r, q) => {
        const wait = grow(`w${i}${q}`, on, dt, 3 / (q + 1)) >= 1 || (grown.get(`v${i}${q}`) ?? 0) > 0, part = grow(`v${i}${q}`, on && wait, dt, 1.2); if (part <= 0) return;
        const side = !tall, a = side ? [r.right - 6, r.middle] : [r.centre, r.bottom - 4], b = spots[i], dx = b[0] - a[0], out = side ? Math.max(dx * .55, (r.edge - a[0]) * 1.6 + 40) : 0;
        thread(a, side ? [Math.min(b[0], a[0] + out), a[1]] : [a[0], a[1] + (b[1] - a[1]) * .5], side ? [b[0] - dx * .14, b[1] - 20] : [b[0], b[1] - 34], b, part, 1, t, q + i, 1.8 * wide);
      });
    }
    /* Le nœud lui-même : un point clair, et une onde quand la ville s'anime. */
    spots.forEach(([x, y], i) => {
      const lit = grow(`n${i}`, wave > (FRAMES[i].from + FRAMES[i].to) / 2, dt, 1.6), a = near(NODES[i][0]) * lit; if (a < .02 || x < -40 || x > w + 40) return; const r = 4.4 * wide, ring = still ? .4 : (t * .55 + i * .23) % 1, hot = night ? '255,220,140' : '255,138,36';
      ctx.strokeStyle = `rgba(${hot},${(1 - ring) * .75 * a})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, r + ring * 22 * wide, 0, 7); ctx.stroke(); ctx.fillStyle = `rgba(255,255,255,${a})`; ctx.beginPath(); ctx.arc(x, y, r + 2, 0, 7); ctx.fill(); ctx.fillStyle = `rgba(${hot},${a})`; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
    });
  }
  const SKYLINE = [757,729,727,720,695,695,685,683,682,684,706,701,459,407,371,387,371,432,556,547,359,273,193,77,193,273,360,550,547,379,327,327,327,327,327,413,673,647,639,639,632,639,639,580,489,511,587,720,720,712,519,511,495,495,495,495,495,503,511,535,592,579,569,562,555,535,515,486,457,438,435,435,456,491,519,539,545,552,558,545,524,427,417,417,417,417,490,490,490,490,490,490,402,402,402,402,413,687,678,622,602,602,572,572,379,379,379,421,355,355,351,335,365,349,351,341,297,273,199,188,232,274,495,495,495,495,495,495,495,495,495,450,442,442,442,451,467,786,802,826,836,851,879,882,871,633,602,584,571,563,558,557,557,558,563,571,584,602,633,861,872,882,892,897,901,841,792,761,630,505,445,464,505,630,635,722,706,682,625,507,507,507,546,546,351,289,249,289,351,546,546,546,546,546,513,513,513,485,452,502,549,697,723,722,697,652,622,685,695,720,217,140,82,135,217,226,680,675,675,675,675,675,675,697,740,773,767,765,575,567,560,559,566,574,381,381,381,380,376,381,381,378,333,298,270,290,299,509,509,509,351,351,297,351,364,549,549,547], covered = (x, y) => (SKYLINE[Math.floor(x / 20)] ?? 1500) < y + 14;

  function paintFrame(now) {
    frame = 0; if (!alive || !lines || !kept.sheet || !w) return; const dt = Math.min(.05, (now - before) / 1000 || .016); watchPace(now - before);
    before = now; time += still ? 0 : dt; const t = time;
    const s = progress(); at = at === null ? s : at + (s - at) * (1 - Math.exp(-dt * 9)); if (Math.abs(s - at) < 5e-4) at = s;
    if (paint) painted = Math.min(1, painted + dt / .7);
    const to = goal(at), gap = to - wave; if (painted > .2) wave += Math.sign(gap) * Math.min(Math.abs(gap), dt * Math.max(260, Math.abs(gap) * 1.5));
    const cam = camera(at, t), pan = last === null ? 0 : clamp((cam.x - last) / Math.max(dt, .008) * .012, -14, 14), lean = still ? 0 : Math.sin(t * .42) * 3.2 + pointer * 15 - pan; last = cam.x; eye += (lean - eye) * (1 - Math.exp(-dt * 4));
    const step = [Math.round(at), wave].map((v, i) => i ? FRAMES.reduce((n, f) => n + (wave > f.from + (f.to - f.from) * .45), 0) : v); if (step.join() !== sent) { sent = step.join(); onWave?.(step[0], step[1]); }
    const ink = night ? [.557, .773, 1] : [.039, .357, .722], page = night ? [0, 0, 0] : [1, 1, 1];
    gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    const common = ({ p, at: u }) => { gl.useProgram(p); gl.uniform3f(u.uCam, cam.x, cam.y, cam.k * dpr); gl.uniform2f(u.uRes, canvas.width, canvas.height); gl.uniform1f(u.uTime, t); gl.uniform1f(u.uWave, wave); if (u.uNight) gl.uniform1f(u.uNight, night); gl.uniform1f(u.uVeil, cam.veil); gl.uniform2f(u.uFocus, cam.from, cam.to); gl.uniform3fv(u.uInk, ink); if (u.uPainted) gl.uniform1f(u.uPainted, paint ? painted : 0); };
    const bind = (unit, target, tex) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(target, tex); };
    common(scene); gl.uniform1f(scene.at.uEye, eye); gl.uniform1f(scene.at.uMove, clamp(Math.abs(goal(at) - wave) / 260, 0, 1)); gl.uniform1i(scene.at.uLines, 0); gl.uniform1i(scene.at.uPaint, 1); gl.uniform1i(scene.at.uDepth, 2); bind(0, gl.TEXTURE_2D_ARRAY, lines); bind(1, gl.TEXTURE_2D_ARRAY, paint || lines); bind(2, gl.TEXTURE_2D, kept.depth); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    common(moving); const u = moving.at; gl.uniform2f(u.uSize, SHEET.w, SHEET.h); gl.uniform3fv(u.uPage, page); gl.uniform1i(u.uLine, 0); gl.uniform1i(u.uPic, 1); bind(0, gl.TEXTURE_2D, kept.sheet); bind(1, gl.TEXTURE_2D, boats || kept.sheet);
    const show = (box, x, y, flip, roll = 0) => { gl.uniform1f(u.uRoll, flip ? -roll : roll); gl.uniform4f(u.uBox, ...box); gl.uniform4f(u.uPlace, x, y, box[2], box[3] * (flip ? .8 : 1)); gl.uniform1f(u.uFlip, flip ? 1 : 0); gl.uniform1f(u.uGhost, flip || 0); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); };
    const shift = () => -eye * .5, run = W + 900;
    for (const [start, v] of TRAMS) { const x = still ? start : ((start + t * v) % run + run) % run - 400; show(SHEET.boxes[7], x + shift(), DECK - 88); }
    DRIFT.forEach(([far, slow, phase, heave, roll], i) => { const x = AT[i] + (still ? 0 : Math.sin(t * 6.283 / slow + phase) * far), y = 1080 + (still ? 0 : Math.sin(t * .9 + phase * 2) * heave), lean = still ? 0 : Math.sin(t * .9 + phase * 2 + 1.1) * roll, box = SHEET.boxes[i]; if (paint) show(box, x, FLOAT[i] - (1400 - FLOAT[i]) * .8, GHOST[i], lean); show(box, x, y, false, lean); });
    over(cam, t); network(cam, at, t, dt); if (seen && (!still || at !== s || Math.abs(goal(at) - wave) > 1 || painted < 1)) next();
  }
  const next = () => { if (!frame && alive) frame = requestAnimationFrame(paintFrame); };
  const watch = new ResizeObserver(size), eyes = new IntersectionObserver(([v]) => { seen = v.isIntersecting; if (seen) { before = performance.now(); next(); } }), move = (e) => { pointer = e.pointerType === 'mouse' ? e.clientX / innerWidth - .5 : 0; }, scroll = () => { if (seen) next(); };
  size(); watch.observe(canvas); eyes.observe(canvas); addEventListener('pointermove', move, { passive: true }); addEventListener('scroll', scroll, { passive: true });
  const lost = (e) => { e.preventDefault(); alive = false; canvas.dispatchEvent(new Event('gone')); }; canvas.addEventListener('webglcontextlost', lost);
  return {
    ready, forget: () => { places.clear(); size(); }, dress: (on) => dress(on).then(next).catch(() => {}),
    /** Place d'une ville à l'écran dans les vues d'ensemble, en part de la largeur. */
    middle: (i) => { const c = stop(0); return .5 + ((FRAMES[i].from + FRAMES[i].to) / 2 - c.x) * c.k / w; },
    stop() { alive = false; cancelAnimationFrame(frame); watch.disconnect(); eyes.disconnect(); removeEventListener('pointermove', move); removeEventListener('scroll', scroll); canvas.removeEventListener('webglcontextlost', lost); },
  };
}
