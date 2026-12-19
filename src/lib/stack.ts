/**
 * The opening scene: four stacked layers of a web application, drawn with plain WebGL.
 * A request drops through the hole in each layer. Without a login, the lid on Access stays shut.
 */

type Vec3 = [number, number, number];
export type Role = 'customer' | 'vendor' | 'admin' | 'guest';

export interface StackStatus {
  role: Role;
  /** Where the request is: 0 to 3 from the top layer down, or finished. */
  step: number;
  done: boolean;
}

const VERTEX = `
precision highp float;
attribute vec3 position, normal;
uniform vec3 offset, size;
uniform vec4 camera;
uniform vec4 lens;
varying vec3 vNormal, vWorld, vView;
vec3 look(vec3 p) {
  p = vec3(camera.x * p.x + camera.y * p.z, p.y, -camera.y * p.x + camera.x * p.z);
  return vec3(p.x, camera.z * p.y - camera.w * p.z, camera.w * p.y + camera.z * p.z);
}
void main() {
  vec3 world = position * size + offset;
  vec3 p = look(world);
  vWorld = world;
  vNormal = look(normal / size);
  p.z -= 16.;
  vView = -p;
  gl_Position = vec4((p.xy + lens.zw) * lens.xy, (-p.z - 16.) * .1 * -p.z, -p.z);
}`;

const FRAGMENT = `
precision highp float;
uniform vec3 color;
uniform float glow;
uniform vec4 shade;
uniform vec4 spot;
uniform vec3 items[9];
uniform float itemShade;
varying vec3 vNormal, vWorld, vView;

float squircle(vec2 p, float r) { p = abs(p / r); p *= p * p; return pow(dot(p, p), 1. / 6.) * r - r; }

vec3 studio(vec3 r) {
  vec3 c = mix(vec3(.01, .011, .014), vec3(.13, .14, .16), smoothstep(-.5, 1., r.y));
  c += vec3(.95, 1., .97) * 2.2 * smoothstep(.55, .8, r.y) * smoothstep(.8, .3, abs(r.x + .25));
  c += vec3(1., .8, .45) * 1. * smoothstep(.55, .95, r.x);
  c += vec3(.45, .7, 1.) * 1. * smoothstep(-.6, -.95, r.x);
  return c;
}

void main() {
  vec3 n = normalize(vNormal), v = normalize(vView);
  float fresnel = .04 + .96 * pow(1. - max(dot(n, v), 0.), 5.);
  float light = .13 + .66 * max(dot(n, normalize(vec3(-.35, .85, .45))), 0.) + .16 * max(dot(n, vec3(.8, 0., .6)), 0.);

  // Shadow of the layer above, with light falling through its hole
  vec2 q = vWorld.xz - shade.xy;
  float covered = smoothstep(.45, -.45, squircle(q, 1.7)) * smoothstep(.2, .75, length(q) / max(shade.w, .01));
  light *= 1. - shade.z * covered;
  for (int i = 0; i < 9; i++) {
    float d = squircle(vWorld.xz - items[i].xy - vec2(.1 + items[i].z * .25), .27);
    light *= 1. - itemShade * .55 * smoothstep(.16 + items[i].z * .2, -.1, d) / (1. + items[i].z * 2.);
  }

  vec3 c = color * light + studio(reflect(-v, n)) * mix(.012, .55, fresnel) * mix(1., .4, shade.z * covered);
  // Light given off by the request as it passes
  c += spot.rgb * spot.a * exp(-dot(vWorld.xz, vWorld.xz) * 1.1) * (.35 + color);
  c += color * glow;
  c = c * (2.51 * c + .03) / (c * (2.43 * c + .59) + .14);
  gl_FragColor = vec4(pow(clamp(c, 0., 1.), vec3(1. / 2.2)), 1.);
}`;

const AROUND = 144;
const BEVEL_STEPS = 6;

interface Ring {
  /** Outline: the hole's circle, the outer squircle, or the centre point. */
  edge: 'hole' | 'outer' | 'centre';
  inset: number;
  y: number;
  side: number;
  up: number;
}

interface Shape {
  radius: number;
  power: number;
  hole: number;
  height: number;
  bevel: number;
}

/** A rounded tile, optionally with a round hole through the middle. Rings run from the hole, over the top, and back under. */
const buildTile = ({ radius, power, hole, height, bevel }: Shape) => {
  const half = height / 2;
  const rings: Ring[] = [];
  const corner = (edge: 'hole' | 'outer', from: number) => {
    for (let k = 0; k <= BEVEL_STEPS; k++) {
      const angle = ((from + k / BEVEL_STEPS) * Math.PI) / 2;
      const [side, up] = [Math.sin(angle), Math.cos(angle)];
      rings.push({ edge, inset: bevel * (1 - side), y: Math.sign(up || 1) * half - Math.sign(up || 1) * bevel + bevel * up, side, up });
    }
  };
  if (hole) corner('hole', -1);
  else rings.push({ edge: 'centre', inset: 0, y: half, side: 0, up: 1 });
  corner('outer', 0);
  corner('outer', 1);
  if (hole) corner('hole', 2);
  else rings.push({ edge: 'centre', inset: 0, y: -half, side: 0, up: -1 });
  // `side` is negative on the hole's wall, where normals face the middle
  if (hole) rings.push({ ...rings[0] });

  const vertices: number[] = [];
  const indices: number[] = [];
  for (const ring of rings) {
    for (let j = 0; j <= AROUND; j++) {
      const angle = (j / AROUND) * Math.PI * 2;
      const [c, s] = [Math.cos(angle), Math.sin(angle)];
      let [x, z, nx, nz] = [0, 0, c, s];
      if (ring.edge === 'hole') {
        const r = hole + bevel * (1 - Math.abs(ring.side));
        [x, z] = [c * r, s * r];
      } else if (ring.edge === 'outer') {
        const r = radius / (Math.abs(c) ** power + Math.abs(s) ** power) ** (1 / power);
        nx = Math.sign(c) * Math.abs(c) ** (power - 1);
        nz = Math.sign(s) * Math.abs(s) ** (power - 1);
        const length = Math.hypot(nx, nz);
        [nx, nz] = [nx / length, nz / length];
        [x, z] = [c * r - nx * ring.inset, s * r - nz * ring.inset];
      }
      vertices.push(x, ring.y, z, nx * ring.side, ring.up, nz * ring.side);
    }
  }
  const stride = AROUND + 1;
  for (let i = 0; i < rings.length - 1; i++) {
    for (let j = 0; j < AROUND; j++) {
      const [a, b] = [i * stride + j, (i + 1) * stride + j];
      indices.push(a, b, a + 1, a + 1, b, b + 1);
    }
  }
  return { vertices, indices };
};

const clamp = (value: number) => Math.min(1, Math.max(0, value));
const smooth = (from: number, to: number, value: number) => {
  const t = clamp((value - from) / (to - from));
  return t * t * (3 - 2 * t);
};
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

const MINT: Vec3 = [0.2, 0.86, 0.52];
const BUTTER: Vec3 = [1, 0.5, 0.07];
const SKY: Vec3 = [0.2, 0.42, 1];
const ORANGE: Vec3 = [1, 0.3, 0.02];
const GRAPHITE: Vec3 = [0.06, 0.066, 0.085];
const PAPER: Vec3 = [0.92, 0.96, 0.9];
const ITEM_COLORS = [SKY, MINT, BUTTER];
const LAYER_COLORS = [MINT, BUTTER, SKY, GRAPHITE];

/** Once there's an answer, the layers make room above Data. */
const OPEN_SHIFT = [0.14, 0.32, 0.5, -0.36];
const HEIGHT = 0.26;
const LAYER_Y = [2.05, 0.68, -0.69, -2.06];
/** Seconds after sending at which the request reaches each layer. */
const REACHES = [0.55, 1.15, 1.75, 2.35];
const DENIED_END = 2.2;
const ALLOWED_END = 2.9;

/** Items sit in a grid: each row is one customer's order, each column is one vendor's products. */
const isVisible = (role: Role, item: number) =>
  role === 'admin' || (role === 'customer' && Math.floor(item / 3) === 2) || (role === 'vendor' && item % 3 === 0);

export const createStack = (canvas: HTMLCanvasElement, labels: HTMLElement[], onStatus: (status: StackStatus) => void) => {
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const gl = canvas.getContext('webgl', { alpha: true, antialias: true });
  const program = gl?.createProgram();
  const finish = (role: Role) => onStatus({ role, step: role === 'guest' ? 1 : 3, done: true });
  // Without WebGL the labels have nothing to point at, but the answers still work
  if (!gl || !program) return { send: finish, destroy: () => {} };

  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(type);
    if (!shader) return { send: finish, destroy: () => {} };
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.error('Stack shader failed:', gl.getProgramInfoLog(program));
    return { send: finish, destroy: () => {} };
  }
  gl.useProgram(program);
  gl.enable(gl.DEPTH_TEST);

  const mesh = (shape: Shape) => {
    const { vertices, indices } = buildTile(shape);
    const [vertexBuffer, indexBuffer] = [gl.createBuffer(), gl.createBuffer()];
    gl.bindBuffer(gl.ARRAY_BUFFER, vertexBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vertices), gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indexBuffer);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(indices), gl.STATIC_DRAW);
    return { vertexBuffer, indexBuffer, count: indices.length };
  };
  const meshes = {
    layer: mesh({ radius: 1.7, power: 6, hole: 0.5, height: HEIGHT, bevel: 0.07 }),
    base: mesh({ radius: 1.7, power: 6, hole: 0, height: HEIGHT, bevel: 0.07 }),
    lid: mesh({ radius: 0.66, power: 2, hole: 0, height: 0.14, bevel: 0.05 }),
    item: mesh({ radius: 0.3, power: 6, hole: 0, height: 0.34, bevel: 0.08 }),
    bar: mesh({ radius: 0.5, power: 6, hole: 0, height: 0.5, bevel: 0.1 }),
    ball: mesh({ radius: 0.32, power: 2, hole: 0, height: 0.64, bevel: 0.319 }),
  };
  const attributes = { position: gl.getAttribLocation(program, 'position'), normal: gl.getAttribLocation(program, 'normal') };
  gl.enableVertexAttribArray(attributes.position);
  gl.enableVertexAttribArray(attributes.normal);
  const uniform = (name: string) => gl.getUniformLocation(program, name);
  const uniforms = {
    offset: uniform('offset'), size: uniform('size'), camera: uniform('camera'), lens: uniform('lens'), color: uniform('color'),
    glow: uniform('glow'), shade: uniform('shade'), spot: uniform('spot'), items: uniform('items'), itemShade: uniform('itemShade'),
  };

  const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };
  let time = still ? 10 : 0;
  let last = 0;
  let frame = 0;
  let role: Role | undefined;
  let sentAt = 0;
  let reported = '';
  // How far each item is lifted and lit, easing towards where the current answer puts it
  const lift = Array<number>(9).fill(0);
  const lit = Array<number>(9).fill(1);
  let opened = 0;

  const report = () => {
    if (!role) return;
    const since = time - sentAt;
    const denied = role === 'guest';
    const step = Math.min(denied ? 1 : 3, REACHES.filter((reach) => since >= reach - 0.15).length - 1);
    const done = since >= (denied ? REACHES[1] + 0.15 : REACHES[3] + 0.1);
    const key = `${role}${sentAt}${step}${done}`;
    if (key === reported) return;
    reported = key;
    onStatus({ role, step, done });
  };

  const ballAt = (since: number): { at: Vec3; size: number } | undefined => {
    if (!role || since < 0) return;
    if (role === 'guest' && since > REACHES[1]) {
      // Bounces off the lid and falls over the front edge
      const t = since - REACHES[1];
      if (since > DENIED_END) return;
      const y = LAYER_Y[1] + 0.62 + 4.2 * t - 8.5 * t * t;
      return { at: [-1.3 * t, y, 3.6 * t], size: 1 - smooth(0.75, 1.05, t) };
    }
    if (since > ALLOWED_END) return;
    const stops = [3.3, LAYER_Y[0], role === 'guest' ? LAYER_Y[1] + 0.62 : LAYER_Y[1], LAYER_Y[2], LAYER_Y[3] + 0.85];
    const times = [0, ...REACHES];
    let y = stops[4];
    for (let i = 0; i < 4; i++) {
      if (since > times[i + 1]) continue;
      const t = (since - times[i]) / (times[i + 1] - times[i]);
      y = mix(stops[i], stops[i + 1], t * t * 0.7 + t * 0.3);
      break;
    }
    return { at: [0, y, 0], size: smooth(0, 0.2, since) * (1 - smooth(REACHES[3], REACHES[3] + 0.18, since)) };
  };

  const draw = () => {
    if (!canvas.width || !canvas.height) return;
    const since = role ? time - sentAt : -1;
    const ball = ballAt(since);
    const allowed = role !== undefined && role !== 'guest';

    const arrival = still ? 0 : Math.exp(-time * 2.4);
    const yaw = Math.PI / 4 + Math.sin(time * 0.4) * 0.09 + pointer.x * 0.16 + arrival * 1.6;
    const pitch = 0.5 + Math.sin(time * 0.3) * 0.02 + pointer.y * 0.07 + opened * 0.06;
    const [cy, sy, cp, sp] = [Math.cos(yaw), Math.sin(yaw), Math.cos(pitch), Math.sin(pitch)];
    const aspect = canvas.width / canvas.height;
    // Room for the labels on the right, so the stack sits left of the middle
    const scale = Math.min(16 / 3.75, (16 / 3.15) * aspect);
    const lens = [scale / aspect, scale, -0.62, 0.1];

    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniform4f(uniforms.camera, cy, sy, cp, sp);
    gl.uniform4fv(uniforms.lens, lens);

    const layerY = LAYER_Y.map((y, i) => {
      const passed = role === 'guest' && i > 1 ? -1 : since - REACHES[i];
      const dip = passed > 0 && since > 0 ? Math.exp(-passed * 5) * Math.sin(passed * 15) * 0.16 : 0;
      // The layers start close together and spread apart, which keeps them inside the canvas
      const entrance = still ? 0 : Math.exp(-time * 2.6) * (1.5 - i) * 0.85;
      const float = still ? 0 : Math.sin(time * 1.1 - i * 0.7) * 0.035;
      return y + float - dip - entrance + opened * OPEN_SHIFT[i];
    });
    const flash = (i: number) => {
      const passed = since - REACHES[i];
      if (!role || passed < 0 || (role === 'guest' && i > 1)) return 0;
      return Math.exp(-passed * 3.5);
    };

    const items = lift.map((height, i): Vec3 => [((i % 3) - 1) * 0.94, (Math.floor(i / 3) - 1) * 0.94, height]);
    gl.uniform3fv(uniforms.items, items.flat());

    const part = (
      { vertexBuffer, indexBuffer, count }: (typeof meshes)[keyof typeof meshes],
      at: Vec3,
      color: Vec3,
      { size = [1, 1, 1], glow = 0, shade = [0, 0, 0, 0], spot = 0, itemShade = 0 }: {
        size?: Vec3; glow?: number; shade?: number[]; spot?: number; itemShade?: number;
      } = {},
    ) => {
      gl.bindBuffer(gl.ARRAY_BUFFER, vertexBuffer);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indexBuffer);
      gl.vertexAttribPointer(attributes.position, 3, gl.FLOAT, false, 24, 0);
      gl.vertexAttribPointer(attributes.normal, 3, gl.FLOAT, false, 24, 12);
      gl.uniform3fv(uniforms.offset, at);
      gl.uniform3fv(uniforms.size, size);
      gl.uniform3fv(uniforms.color, color);
      gl.uniform1f(uniforms.glow, glow);
      gl.uniform4fv(uniforms.shade, shade);
      gl.uniform4f(uniforms.spot, 1, 0.95, 0.75, spot);
      gl.uniform1f(uniforms.itemShade, itemShade);
      gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_SHORT, 0);
    };
    const under = (i: number, strength = 0.62) => {
      const gap = layerY[i - 1] - layerY[i];
      return [gap * 0.16, gap * 0.16, strength, 0.75];
    };
    const spotOn = (y: number) => (ball ? Math.exp(-((ball.at[1] - y) ** 2) * 2.2) * 1.1 * ball.size : 0);

    LAYER_COLORS.forEach((color, i) => {
      part(i === 3 ? meshes.base : meshes.layer, [0, layerY[i], 0], color, {
        glow: flash(i) * (role === 'guest' && i === 1 ? 0.1 : 0.4),
        shade: i ? under(i, i === 3 ? 0.35 : 0.62) : undefined,
        spot: spotOn(layerY[i]),
        itemShade: i === 3 ? 1 : 0,
      });
    });

    // Page: a header and two cards, like a small screen lying flat
    const top = layerY[0] + HEIGHT / 2;
    part(meshes.bar, [0, top + 0.05, -1.12], PAPER, { size: [2.3, 0.3, 0.42] });
    part(meshes.bar, [-1.08, top + 0.04, 0.32], PAPER, { size: [0.5, 0.24, 1.5] });
    part(meshes.bar, [1.08, top + 0.04, -0.16], SKY, { size: [0.5, 0.24, 0.54] });
    part(meshes.bar, [1.08, top + 0.04, 0.76], PAPER, { size: [0.5, 0.24, 0.62] });

    // Access: the lid slides aside only for someone who is logged in
    const open = allowed ? smooth(0.55, 0.95, since) * (1 - smooth(2.1, 2.7, since)) : 0;
    const refused = role === 'guest' && since > REACHES[1] ? Math.exp(-(since - REACHES[1]) * 1.4) : 0;
    part(meshes.lid, [0, layerY[1] + HEIGHT / 2 + 0.07, -open * 1.12], refused > 0.02 ? ORANGE : PAPER, {
      glow: refused * 0.9,
      shade: under(1),
    });

    // Rules: a short row of checks on two sides
    for (let k = 0; k < 3; k++) {
      const at = (k - 1) * 0.82;
      part(meshes.bar, [at, layerY[2] + HEIGHT / 2 + 0.06, 1.14], PAPER, { size: [0.52, 0.34, 0.4], shade: under(2), glow: flash(2) * 0.5 });
      part(meshes.bar, [1.14, layerY[2] + HEIGHT / 2 + 0.06, -at], k === 2 ? PAPER : BUTTER, { size: [0.4, 0.34, 0.52], shade: under(2), glow: flash(2) * 0.5 });
    }

    // Data: nine order items
    items.forEach(([x, z, height], i) => {
      const color = ITEM_COLORS[i % 3].map((value) => value * mix(0.1, 1, lit[i])) as Vec3;
      part(meshes.item, [x, layerY[3] + HEIGHT / 2 + 0.17 + height, z], color, {
        glow: height * 0.35,
        shade: under(3, 0.35 * (1 - clamp(height * 2))),
        spot: spotOn(layerY[3]) * 0.6,
      });
    });

    if (ball && ball.size > 0.01) part(meshes.ball, ball.at, PAPER, { size: [ball.size, ball.size, ball.size], glow: 0.7 });

    // Each label sits by the layer's rightmost corner
    const [x, z] = [1.5, -1.5];
    labels.forEach((label, i) => {
      const [rx, rz] = [cy * x + sy * z, -sy * x + cy * z];
      const side = Math.abs(rx) > Math.abs(rz) ? rx : Math.hypot(x, z);
      const depth = 16 - (sp * layerY[i]);
      const px = ((Math.abs(side) + 0.14 + lens[2]) * lens[0]) / depth;
      const py = ((cp * layerY[i] + lens[3]) * lens[1]) / depth;
      label.style.transform = `translate(${((px + 1) / 2) * canvas.clientWidth}px, ${((1 - py) / 2) * canvas.clientHeight}px) translateY(-50%)`;
      label.style.opacity = String(1 - arrival);
    });
  };

  const settle = (ease: number) => {
    const since = time - sentAt;
    const answered = role && role !== 'guest' && since > REACHES[3];
    for (let i = 0; i < 9; i++) {
      const chosen = answered && isVisible(role!, i);
      lift[i] += ((chosen ? 0.42 : 0) - lift[i]) * ease;
      lit[i] += ((!answered || chosen ? 1 : 0) - lit[i]) * ease;
    }
    opened += ((answered ? 1 : 0) - opened) * ease;
  };

  const loop = (now: number) => {
    frame = requestAnimationFrame(loop);
    const step = last ? Math.min((now - last) / 1000, 0.05) : 0;
    last = now;
    time += step;
    const ease = 1 - Math.exp(-step * 5);
    pointer.x += (pointer.targetX - pointer.x) * ease;
    pointer.y += (pointer.targetY - pointer.y) * ease;
    settle(1 - Math.exp(-step * 7));
    report();
    draw();
  };

  const onMove = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse') return;
    pointer.targetX = (event.clientX / window.innerWidth) * 2 - 1;
    pointer.targetY = (event.clientY / window.innerHeight) * 2 - 1;
  };
  const resize = new ResizeObserver(() => {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = canvas.clientWidth * ratio;
    canvas.height = canvas.clientHeight * ratio;
    draw();
  });
  resize.observe(canvas);
  const visibility = new IntersectionObserver(([entry]) => {
    cancelAnimationFrame(frame);
    last = 0;
    if (entry.isIntersecting && !still) frame = requestAnimationFrame(loop);
  });
  visibility.observe(canvas);
  if (!still) window.addEventListener('pointermove', onMove, { passive: true });

  return {
    /** Drops a request from this person through the stack. */
    send: (next: Role) => {
      role = next;
      sentAt = still ? time - 10 : time;
      if (!still) return;
      settle(1);
      finish(next);
      draw();
    },
    destroy: () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      visibility.disconnect();
      window.removeEventListener('pointermove', onMove);
    },
  };
};
