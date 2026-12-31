import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { paintSong, paintScreen, picture, tint } from "./screen";
import type { Channel, Presence } from "./presence";

// The 3D room. The desk top is at y = 0, the wall at z = WALL, and you sit at positive z.

const WALL = -3.4;
const PC = { x: -2.3, y: 2.5, z: -0.9 }; // the middle of the monitor

export type Spot = "screen" | "lamp" | "window" | "cat";
export type RoomEvents = {
  onHover: (spot: Spot | null, x: number, y: number) => void;
  onPick: (spot: Spot | null) => void;
  /** The device dropped the 3D picture and did not bring it back. */
  onLost: () => void;
};
export type Room = ReturnType<typeof createRoom>;

/** `lite` is the second try, for devices that could not manage the full room: no shadows, no smoothing, fewer pixels. */
export function createRoom(canvas: HTMLCanvasElement, fonts: { big: string; text: string }, still: boolean, lite: boolean, events: RoomEvents) {
  const phone = Math.min(screen.width, screen.height) < 700;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !lite, powerPreference: lite || phone ? "default" : "high-performance" });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.shadowMap.enabled = !lite;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#14060d");
  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 80);

  // ─── Helpers ───
  const trash: { dispose: () => void }[] = [];
  const keep = <T extends { dispose: () => void }>(x: T) => (trash.push(x), x);
  const mats = new Map<string, THREE.MeshStandardMaterial>();
  const paint = (color: string, rough = 0.85, metal = 0) => {
    const key = `${color}${rough}${metal}`;
    if (!mats.has(key)) mats.set(key, keep(new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal })));
    return mats.get(key)!;
  };
  const glow = (color: string, power = 1) => keep(new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power) }));
  const add = (parent: THREE.Object3D, geo: THREE.BufferGeometry, mat: THREE.Material, x = 0, y = 0, z = 0) => {
    const m = new THREE.Mesh(keep(geo), mat);
    m.position.set(x, y, z);
    m.castShadow = m.receiveShadow = true;
    parent.add(m);
    return m;
  };
  const box = (w: number, h: number, d: number, r = 0.06) => new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.01, h / 2.01, d / 2.01));
  const tube = (r1: number, r2: number, h: number, n = 32) => new THREE.CylinderGeometry(r1, r2, h, n);
  const group = (x: number, y: number, z: number, turn = 0, parent: THREE.Object3D = scene) => {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = turn;
    parent.add(g);
    return g;
  };
  const spots: THREE.Object3D[] = [];
  const spot = (g: THREE.Object3D, name: Spot) => {
    g.userData.spot = name;
    spots.push(g);
    return g;
  };
  const drawn = (w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) => {
    const el = document.createElement("canvas");
    el.width = w;
    el.height = h;
    draw(el.getContext("2d")!);
    const t = keep(new THREE.CanvasTexture(el));
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  };
  const loader = new THREE.TextureLoader();
  let seed = 11;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  // ─── Wall, desk ───
  // Most of the wall is one big window. Its top and right edges are out of view.
  const W = { left: -5.4, right: 21, low: 0.42, high: 16 };
  const wallShape = new THREE.Shape([new THREE.Vector2(-24, -9), new THREE.Vector2(24, -9), new THREE.Vector2(24, 18), new THREE.Vector2(-24, 18)]);
  wallShape.holes.push(new THREE.Path([
    new THREE.Vector2(W.left, W.low), new THREE.Vector2(W.left, W.high), new THREE.Vector2(W.right, W.high), new THREE.Vector2(W.right, W.low),
  ]));
  add(scene, new THREE.ShapeGeometry(wallShape), paint("#6b2a42", 1), 0, 0, WALL).castShadow = false;

  const wood = drawn(1024, 512, (c) => {
    c.fillStyle = "#6e3529";
    c.fillRect(0, 0, 1024, 512);
    for (let i = 0; i < 150; i++) {
      c.strokeStyle = ["#653026", "#783c2e", "#6a3328"][i % 3];
      c.lineWidth = 0.6 + rnd() * 2.2;
      const y = rnd() * 512;
      c.beginPath();
      c.moveTo(0, y);
      c.bezierCurveTo(300, y + rnd() * 26 - 13, 700, y + rnd() * 26 - 13, 1024, y + rnd() * 16 - 8);
      c.stroke();
    }
  });
  add(scene, box(34, 0.42, 6.6, 0.12), keep(new THREE.MeshStandardMaterial({ map: wood, roughness: 0.45 })), 0, -0.21, 0.1);
  add(scene, box(33, 6, 0.4, 0.05), paint("#3a1719"), 0, -3.4, 3);

  // ─── Window: the sky follows the real time in India ───
  // Two paintings at different distances, so the city slides past the moon when the view moves.
  const painting = (w: number, h: number) => {
    const t = keep(new THREE.CanvasTexture(Object.assign(document.createElement("canvas"), { width: w, height: h })));
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };
  const skyMap = painting(2048, 1280);
  const cityMap = painting(2048, 640);
  const flat = (w: number, h: number, map: THREE.Texture, x: number, y: number, z: number) =>
    (add(scene, new THREE.PlaneGeometry(w, h), keep(new THREE.MeshBasicMaterial({ map, transparent: true, toneMapped: false })), x, y, z).castShadow = false);
  flat(48, 30, skyMap, 4, 6, WALL - 8);
  flat(40, 12.5, cityMap, 4, -1.3, WALL - 3);
  let daylight = 0;
  const paintSky = (hour: number) => {
    const looks: [number, string[], number, string, [string, string, string]][] = [
      [5, ["#081226", "#142f52", "#3d5c86"], 0, "#e3d3b0", ["#24446b", "#132a48", "#0a1830"]],
      [7, ["#46718a", "#e6a19a", "#fbd3a8"], 0.55, "#fff1d6", ["#b98a92", "#7a5a72", "#4a3a56"]],
      [17, ["#4f9bab", "#9fcbc0", "#f5e1c1"], 1, "#fff8e2", ["#8fbab4", "#5f9496", "#3d6f78"]],
      [19.4, ["#33426f", "#c9627a", "#ffb86f"], 0.4, "#ffe3a8", ["#a35a78", "#663a60", "#3a2344"]],
      [25, ["#081226", "#142f52", "#3d5c86"], 0, "#e3d3b0", ["#24446b", "#132a48", "#0a1830"]],
    ];
    const [, sky, day, disc, city] = looks.find(([until]) => hour < until)!;
    const night = day === 0;
    daylight = day;
    const c = skyMap.image.getContext("2d")!;
    const g = c.createLinearGradient(0, 250, 0, 900);
    sky.forEach((k, i) => g.addColorStop(i / 2, k));
    c.fillStyle = g;
    c.fillRect(0, 0, 2048, 1280);
    if (night) {
      c.fillStyle = "#fff2dd";
      for (let i = 0; i < 170; i++) {
        c.globalAlpha = 0.35 + ((i * 7) % 10) / 15;
        c.beginPath();
        c.arc((i * 733) % 2048, (i * 389) % 760, 0.9 + (i % 4) * 0.45, 0, 7);
        c.fill();
      }
    }
    // the moon, or the sun, behind the cat
    const [mx, my, mr] = [870, 640, 142];
    const halo = c.createRadialGradient(mx, my, mr, mx, my, mr * 3.2);
    halo.addColorStop(0, `${disc}${night ? "38" : "55"}`);
    halo.addColorStop(1, `${disc}00`);
    c.globalAlpha = 1;
    c.fillStyle = halo;
    c.fillRect(0, 0, 2048, 1280);
    c.fillStyle = disc;
    c.beginPath();
    c.arc(mx, my, mr, 0, 7);
    c.fill();
    if (night) {
      c.fillStyle = "#cbb88f";
      c.globalAlpha = 0.45;
      for (const [x, y, r] of [[-60, -48, 30], [22, -84, 17], [74, -22, 24], [-84, 34, 15], [52, 58, 20]]) {
        c.beginPath();
        c.arc(mx + x, my + y, r, 0, 7);
        c.fill();
      }
    }
    // long thin clouds
    c.fillStyle = night ? "#5d7ba6" : "#fff4e2";
    c.globalAlpha = night ? 0.28 : 0.55;
    for (const [x, y, w, h] of [[470, 560, 300, 13], [740, 690, 390, 12], [1180, 470, 420, 14], [1330, 494, 260, 10], [1620, 620, 380, 13], [210, 520, 220, 11]]) {
      c.beginPath();
      c.roundRect(x, y, w, h, h / 2);
      c.fill();
    }
    c.globalAlpha = 1;
    skyMap.needsUpdate = true;

    const d = cityMap.image.getContext("2d")!;
    d.clearRect(0, 0, 2048, 640);
    const layer = (color: string, base: number, tall: number, step: number, lit: string, chance: number) => {
      for (let x = -20, i = 0; x < 2068; i++) {
        const w = step * (0.6 + ((i * 7) % 5) / 6);
        const h = tall * (0.35 + ((i * 13) % 7) / 9);
        d.fillStyle = color;
        d.fillRect(x, base - h, w + 1, 640);
        if (i % 4 === 1) d.fillRect(x + w / 2, base - h - 26, 3, 28);
        d.fillStyle = lit;
        for (let a = x + 12, k = 0; a < x + w - 14; a += 16, k++) for (let b = base - h + 16, n = 0; b < 640; b += 21, n++) if (((k * 73 + n * 151 + i * 47) ^ (k * n * 13)) % 23 < chance) d.fillRect(a, b, 6, 9);
        x += w;
      }
    };
    layer(city[0], 215, 150, 84, "#ffd98a55", night ? 2 : 0);
    layer(city[1], 290, 150, 118, night ? "#ffd08acc" : "#ffe9b066", night ? 6 : 1);
    layer(city[2], 375, 130, 170, night ? "#ffb95e" : "#ffe08a88", night ? 7 : 2);
    cityMap.needsUpdate = true;
  };
  const win = spot(group(0, 0, WALL + 0.06), "window");
  const frame = paint("#2a1220", 0.6);
  const wide = W.right - W.left;
  add(win, box(wide + 0.5, 0.24, 1.6), frame, (W.left + W.right) / 2, W.low - 0.06, 0.6);
  add(win, box(0.26, W.high - W.low, 0.34), frame, W.left, (W.low + W.high) / 2);
  for (const x of [3.75, 11.6]) add(win, box(0.13, W.high - W.low, 0.22), frame, x, (W.low + W.high) / 2);
  const glass = add(win, new THREE.PlaneGeometry(wide, W.high - W.low), keep(new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })), (W.left + W.right) / 2, (W.low + W.high) / 2, -0.05);
  glass.castShadow = glass.receiveShadow = false;

  // rain or snow behind the glass
  const DROPS = 420;
  const dropGeo = keep(new THREE.BufferGeometry());
  const dropPos = new Float32Array(DROPS * 6);
  const drops = Array.from({ length: DROPS }, () => ({ x: rnd() * 20 - 7, y: rnd() * 12, z: WALL - 0.3 - rnd() * 1.1, v: 0.7 + rnd() * 0.6 }));
  dropGeo.setAttribute("position", new THREE.BufferAttribute(dropPos, 3));
  const rainMat = keep(new THREE.LineBasicMaterial({ color: "#cfe6f2", transparent: true, opacity: 0.34 }));
  const rain = new THREE.LineSegments(dropGeo, rainMat);
  rain.frustumCulled = false;
  rain.visible = false;
  scene.add(rain);
  const snowGeo = keep(new THREE.BufferGeometry());
  const snowPos = new Float32Array(DROPS * 3);
  snowGeo.setAttribute("position", new THREE.BufferAttribute(snowPos, 3));
  const snow = new THREE.Points(snowGeo, keep(new THREE.PointsMaterial({ color: "#ffffff", size: 0.07 })));
  snow.frustumCulled = false;
  snow.visible = false;
  scene.add(snow);
  const weathers = ["clear", "rain", "snow"] as const;
  let weather = 0;

  // ─── Monitor: 5 by 2.8, a thin black edge and a V foot ───
  const pc = spot(group(PC.x, 0, PC.z, 0.06), "screen");
  const black = paint("#17111a", 0.45);
  add(pc, box(5.16, 3.04, 0.14, 0.05), black, 0, PC.y, 0);
  add(pc, box(2.6, 1.7, 0.24, 0.1), black, 0, PC.y - 0.1, -0.16);
  add(pc, box(0.42, 1.7, 0.16, 0.05), black, 0, 0.95, -0.24).rotation.x = -0.06;
  for (const side of [-1, 1]) {
    const foot = add(pc, box(1.75, 0.09, 0.24, 0.04), black, side * 0.66, 0.06, 0.2);
    foot.rotation.y = side * -0.62;
  }
  // Sized before the first upload: a texture can't change size on the graphics card later.
  const pcCanvas = Object.assign(document.createElement("canvas"), { width: 1024, height: 576 });
  const pcMap = keep(new THREE.CanvasTexture(pcCanvas));
  pcMap.colorSpace = THREE.SRGBColorSpace;
  pcMap.generateMipmaps = false;
  pcMap.minFilter = THREE.LinearFilter;
  const screenMat = keep(
    new THREE.ShaderMaterial({
      uniforms: { map: { value: pcMap }, power: { value: 0 }, flip: { value: 0 } },
      vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: `
        uniform sampler2D map; uniform float power, flip; varying vec2 vUv;
        void main(){
          // a new thing slides in from the side
          vec3 col = texture2D(map, vec2(vUv.x + flip * flip * 0.12, vUv.y)).rgb * (1.0 - flip * 0.85);
          col = mix(vec3(0.012, 0.01, 0.018), col, smoothstep(0.15, 1.0, power));
          // a faint reflection across the glass
          col += vec3(0.010, 0.012, 0.016) * smoothstep(0.02, 0.0, vUv.x * 0.8 + (1.0 - vUv.y) * 0.45 - 0.42);
          gl_FragColor = vec4(col, 1.0);
          #include <colorspace_fragment>
        }`,
    })
  );
  add(pc, new THREE.PlaneGeometry(4.98, 2.8), screenMat, 0, PC.y + 0.04, 0.075).castShadow = false;
  add(pc, box(0.12, 0.025, 0.02, 0.005), glow("#8fe0d0", 1.2), 2.3, PC.y - 1.45, 0.075).castShadow = false;

  // ─── The cat: sits on the window ledge and watches the moon. It nods to the music,
  // looks back over its shoulder now and then, and has opinions when poked ───
  const cat = spot(group(1.35, 0.48, -2.65, 0.2), "cat");
  cat.scale.setScalar(1.3);
  const fur = paint("#0b070c", 0.9);
  const sit = [[0, 0], [0.62, 0], [0.8, 0.16], [0.82, 0.46], [0.66, 0.9], [0.42, 1.24], [0.28, 1.45], [0, 1.6]].map(([x, y]) => new THREE.Vector2(x, y));
  const body = add(cat, new THREE.LatheGeometry(new THREE.SplineCurve(sit.slice(1)).getPoints(30), 36), fur);
  body.scale.z = 0.9;
  const head = group(0, 1.6, 0, Math.PI, cat);
  add(head, new THREE.SphereGeometry(0.4, 28, 22), fur).scale.set(1.08, 0.88, 0.95);
  for (const x of [-0.24, 0.24]) add(head, new THREE.ConeGeometry(0.16, 0.36, 4), fur, x, 0.37, 0).rotation.z = -x * 0.9;
  add(head, new THREE.SphereGeometry(0.04, 10, 8), paint("#d98a90"), 0, -0.04, 0.39);
  for (const x of [-0.16, 0.16]) {
    add(head, new THREE.SphereGeometry(0.1, 16, 12), glow("#ffe08a", 1.3), x, 0.09, 0.32).scale.set(1, 1.05, 0.5);
    add(head, new THREE.SphereGeometry(0.045, 10, 8), fur, x, 0.09, 0.37).scale.set(0.7, 1.4, 0.4);
  }
  // sunglasses: they slide up when it is poked
  const shades = group(0, 0.08, 0.36, 0, head);
  const rim = glow("#e0b04a", 0.75);
  const lens = paint("#0e0a14", 0.1);
  for (const x of [-0.19, 0.19]) {
    add(shades, box(0.35, 0.25, 0.05, 0.05), rim, x, 0, 0);
    add(shades, box(0.28, 0.18, 0.06, 0.04), lens, x, 0, 0.01);
    add(shades, box(0.03, 0.15, 0.01, 0.004), glow("#ffffff", 1), x - 0.05, 0.01, 0.045).rotation.z = -0.5;
    add(shades, box(0.035, 0.05, 0.42, 0.015), rim, x * 2.1, 0.03, -0.2);
  }
  add(shades, box(0.1, 0.05, 0.05, 0.02), rim, 0, 0.04, 0);
  // a red bandana, knotted at the back
  const red = paint("#d8433f", 0.8);
  const scarf = add(cat, new THREE.TorusGeometry(0.33, 0.085, 12, 36), red, 0, 1.27, 0);
  scarf.rotation.x = Math.PI / 2;
  add(cat, new THREE.SphereGeometry(0.1, 14, 10), red, 0, 1.24, 0.4);
  for (const side of [-1, 1]) {
    const end = add(cat, new THREE.ConeGeometry(0.12, 0.42, 3), red, side * 0.13, 1.03, 0.47);
    end.rotation.set(-0.35, 0, side * 0.45);
  }
  const lines = ["meow?", "bro.", "feed me", "no autographs", "he's busy", "nice cursor", "zzz... what?"];
  const sayings = lines.map((text) =>
    drawn(512, 230, (c) => {
      c.fillStyle = "#fff2dd";
      c.beginPath();
      c.roundRect(8, 8, 496, 156, 70);
      c.fill();
      c.beginPath();
      c.moveTo(110, 150);
      c.lineTo(92, 224);
      c.lineTo(190, 150);
      c.fill();
      c.fillStyle = "#2a1408";
      c.textAlign = "center";
      c.font = `400 68px ${fonts.big}`;
      c.fillText(text, 256, 108, 440);
    })
  );
  const bubbleMat = keep(new THREE.SpriteMaterial({ map: sayings[0], transparent: true, depthTest: false, toneMapped: false }));
  const bubble = new THREE.Sprite(bubbleMat);
  bubble.visible = false;
  scene.add(bubble);
  let said = 0;
  let poked = -9; // when it was last poked
  const tail = group(0.4, 0.12, 0.3, 0, cat);
  const curl = [[0, 0, 0], [0.3, -0.02, 0.18], [0.42, -0.1, 0.36], [0.36, -0.28, 0.46], [0.12, -0.36, 0.56], [-0.2, -0.36, 0.6]].map(([x, y, z]) => new THREE.Vector3(x, y, z));
  add(tail, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(curl), 36, 0.085, 12), fur);
  add(tail, new THREE.SphereGeometry(0.085, 14, 10), fur, -0.2, -0.36, 0.6);

  // ─── Record player: spins only for Spotify, not for the room's own music ───
  const deck = group(3.7, 0, 0.1, -0.15);
  deck.scale.setScalar(0.82);
  add(deck, box(3.5, 0.6, 2.8, 0.14), paint("#1f5a5a", 0.5), 0, 0.42);
  for (const x of [-1.4, 1.4]) for (const z of [-1.05, 1.05]) add(deck, tube(0.16, 0.16, 0.16, 16), paint("#1c0d12"), x, 0.06, z);
  const plate = group(-0.38, 0.76, 0, 0, deck);
  add(plate, tube(1.24, 1.24, 0.08, 56), paint("#c9b79a", 0.3, 0.7));
  const vinyl = drawn(512, 512, (c) => {
    c.fillStyle = "#120a0d";
    c.fillRect(0, 0, 512, 512);
    for (let r = 100; r < 252; r += 4) {
      c.strokeStyle = r % 28 < 5 ? "#3a2a30" : "#22161b";
      c.lineWidth = 1.4;
      c.beginPath();
      c.arc(256, 256, r, 0, 7);
      c.stroke();
    }
    c.fillStyle = "#ffffff12";
    for (const a of [0.5, 3.64]) {
      c.beginPath();
      c.moveTo(256, 256);
      c.arc(256, 256, 252, a, a + 0.4);
      c.fill();
    }
  });
  add(plate, new THREE.CircleGeometry(1.19, 56), keep(new THREE.MeshStandardMaterial({ map: vinyl, roughness: 0.3 })), 0, 0.055).rotation.x = -Math.PI / 2;
  const plainLabel = drawn(128, 128, (c) => {
    c.fillStyle = "#e8737c";
    c.fillRect(0, 0, 128, 128);
    c.fillStyle = "#ffe08a";
    c.fillRect(0, 0, 128, 52);
    c.fillStyle = "#2a1216";
    c.beginPath();
    c.arc(64, 64, 7, 0, 7);
    c.fill();
  });
  const labelMat = keep(new THREE.MeshStandardMaterial({ map: plainLabel, roughness: 0.7 }));
  add(plate, new THREE.CircleGeometry(0.44, 40), labelMat, 0, 0.065).rotation.x = -Math.PI / 2;
  const needle = group(1.3, 0.86, -0.92, 0, deck);
  add(needle, tube(0.17, 0.2, 0.3, 20), paint("#d9d2c5", 0.3, 0.7));
  add(needle, box(0.07, 0.07, 1.75, 0.03), paint("#d9d2c5", 0.3, 0.7), 0, 0.14, 0.85);
  add(needle, box(0.19, 0.13, 0.34, 0.04), paint("#2a1216", 0.4), 0, 0.09, 1.76);
  // the song frame beside it: cover, name and moving sound bars
  const songCanvas = Object.assign(document.createElement("canvas"), { width: 512, height: 640 });
  const songMap = keep(new THREE.CanvasTexture(songCanvas));
  songMap.colorSpace = THREE.SRGBColorSpace;
  songMap.generateMipmaps = false;
  songMap.minFilter = THREE.LinearFilter;
  const songFrame = group(7, 0, -1.4, -0.2);
  const songTilt = group(0, 1.82, 0, 0, songFrame);
  songTilt.rotation.x = -0.1;
  add(songTilt, box(2.88, 3.56, 0.16, 0.08), paint("#2a1220", 0.5));
  add(songTilt, new THREE.PlaneGeometry(2.64, 3.3), keep(new THREE.MeshBasicMaterial({ map: songMap, toneMapped: false })), 0, 0, 0.085).castShadow = false;
  const covers = new Map<string, THREE.Texture>();

  // ─── Lamp ───
  const lamp = spot(group(-8.1, 0, -1.3), "lamp");
  const brass = paint("#d99a4e", 0.35, 0.6);
  add(lamp, tube(0.75, 0.85, 0.16, 36), brass, 0, 0.08);
  const rod1 = add(lamp, tube(0.07, 0.07, 3.6, 12), brass, 0.12, 1.85, 0);
  rod1.rotation.z = -0.07;
  const rod2 = add(lamp, tube(0.06, 0.06, 2.6, 12), brass, 1.25, 4.35, 0.15);
  rod2.rotation.z = -1.02;
  add(lamp, new THREE.SphereGeometry(0.14, 16, 12), brass, 0.2, 3.7, 0);
  const shade = group(2.5, 4.9, 0.3, 0, lamp);
  shade.rotation.z = 0.32;
  add(shade, new THREE.ConeGeometry(0.95, 1.15, 40, 1, true), keep(new THREE.MeshStandardMaterial({ color: "#ffe08a", roughness: 0.5, side: THREE.DoubleSide })), 0, 0, 0);
  const bulbMat = glow("#ffd9a0", 2.2);
  const bulb = add(shade, new THREE.SphereGeometry(0.27, 20, 14), bulbMat, 0, -0.38);
  bulb.castShadow = false;

  // ─── One framed picture on the wall ───
  const picFrame = group(-8.6, 6.5, WALL + 0.08);
  // ignores the lights: the moon lit only its right edge, which looked like a stray line
  add(picFrame, box(2.76, 3.86, 0.14, 0.03), keep(new THREE.MeshBasicMaterial({ color: "#2b1a24" })));
  const art = keep(loader.load("/story/nindo.webp", (t) => {
    const img = t.image as HTMLImageElement;
    const [want, has] = [2.5 / 3.6, img.width / img.height];
    if (has > want) t.repeat.set(want / has, 1);
    else t.repeat.set(1, has / want);
    t.offset.set((1 - t.repeat.x) / 2, (1 - t.repeat.y) * 0.85);
    t.needsUpdate = true;
  }));
  art.colorSpace = THREE.SRGBColorSpace;
  art.anisotropy = 4;
  add(picFrame, new THREE.PlaneGeometry(2.5, 3.6), keep(new THREE.MeshStandardMaterial({ color: "#cfe6da", roughness: 0.9, emissive: "#cfe6da", emissiveIntensity: 0.14 })), 0, 0, 0.075).castShadow = false;
  add(picFrame, new THREE.PlaneGeometry(2.5, 3.6), keep(new THREE.MeshStandardMaterial({ map: art, transparent: true, roughness: 0.85, emissive: "#ffffff", emissiveMap: art, emissiveIntensity: 0.3 })), 0, 0, 0.085).castShadow = false;

  // A small plain note on the window, above the record player. It has its own light, so it can be read in the dark.
  const noteMap = drawn(1024, 296, (c) => {
    c.fillStyle = "#e9dcc4";
    c.fillRect(0, 0, 1024, 296);
    c.fillStyle = "#3a2226";
    c.textAlign = "center";
    c.font = `700 76px ${fonts.text}`;
    c.fillText("don't let their immaturity", 512, 128, 930);
    c.fillText("define your worth.", 512, 222, 930);
  });
  const note = add(scene, new THREE.PlaneGeometry(2.6, 0.75), keep(new THREE.MeshBasicMaterial({ map: noteMap, color: "#c9bfb4", toneMapped: false })), 5.45, 5.15, WALL + 0.14);
  note.rotation.z = -0.025;
  note.castShadow = false;

  // ─── Light ───
  const ambient = new THREE.HemisphereLight("#8fb0d0", "#5a2030", 0.55);
  // Moonlight comes in through the window and lays long shadows over the desk
  const moon = new THREE.SpotLight("#8fb8f0", 0, 60, 0.62, 0.5, 1);
  moon.position.set(-4.6, 13, -17);
  moon.target.position.set(0.6, 0, 1);
  moon.castShadow = true;
  moon.shadow.mapSize.set(phone ? 1024 : 2048, 1024);
  moon.shadow.bias = -0.0005;
  moon.shadow.normalBias = 0.03;
  moon.shadow.radius = 4;
  const lampLight = new THREE.SpotLight("#ffb873", 0, 40, 1.12, 0.75, 1.35);
  lampLight.position.set(-5.4, 6.3, 1.6);
  lampLight.target.position.set(-0.6, 0.4, -0.6);
  lampLight.castShadow = true;
  lampLight.shadow.mapSize.set(1024, 1024);
  lampLight.shadow.bias = -0.0006;
  lampLight.shadow.normalBias = 0.03;
  lampLight.shadow.radius = 5;
  const warm = new THREE.PointLight("#ffa860", 0, 15, 1.5);
  warm.position.set(-5.5, 4.4, 0.2);
  const pcLight = new THREE.PointLight("#6fb0c0", 0, 11, 1.5);
  pcLight.position.set(PC.x, 1.7, 1.6);
  scene.add(ambient, moon, moon.target, lampLight, lampLight.target, warm, pcLight);
  const pcColor = new THREE.Color("#6fb0c0");

  // ─── What is on ───
  let presence: Presence | null = null;
  let channel: Channel | undefined;
  let screenDirty = true;
  let lastPaint = 0;
  let on = false; // the visitor has come in
  let lampOn = false; // the room starts dark; the lamp is there to click
  let playing = false;
  let lastSong = -1;
  let burst = 0;
  let shadowsLeft = 4;
  const redraw = () => (screenDirty = true);
  const indiaTime = () => new Date(Date.now() + 5.5 * 3600000);
  let skyHour = -1;

  const showCover = (src: string | null) => {
    if (!src) {
      labelMat.map = plainLabel;
      return;
    }
    const img = picture(src, () => showCover(channelCover()));
    if (!img) return;
    if (!covers.has(src)) {
      const t = keep(new THREE.Texture(img));
      t.colorSpace = THREE.SRGBColorSpace;
      t.needsUpdate = true;
      covers.set(src, t);
    }
    labelMat.map = covers.get(src)!;
  };
  const channelCover = () => presence?.channels.find((c) => c.kind === "spotify")?.image ?? null;

  // ─── Camera ───
  let focus: "room" | "screen" = "room";
  const eye = new THREE.Vector3(0, 4.6, 24);
  const look = new THREE.Vector3(0, 3.4, 0);
  const goalEye = new THREE.Vector3();
  const goalLook = new THREE.Vector3();
  const mouse = { x: 0, y: 0 };
  let pan = 0;
  // Phones can't fit the whole desk: they look at the music while a song is on, and at the monitor otherwise.
  let songOn = false;
  const home = () => (!narrow ? 0 : songOn ? 4.85 : -1.3);
  const keepIn = (p: number) => (narrow ? THREE.MathUtils.clamp(p, -7.5 - home(), 6 - home()) : THREE.MathUtils.clamp(p, -2, 2));
  let narrow = false;
  const aim = () => {
    const half = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    if (focus === "screen") {
      const d = Math.max(2.3 / half, 2.72 / (half * camera.aspect));
      goalEye.set(PC.x + 0.5 + mouse.x * 0.25, 2.5, PC.z + d);
      goalLook.set(PC.x, PC.y + 0.05, PC.z);
      return;
    }
    const span = narrow ? 3.7 : 9.1;
    const d = Math.max(12.4, span / (half * camera.aspect));
    const x = pan + home();
    goalEye.set(x + mouse.x * 1.1, 3.7 - mouse.y * 0.4, d + (on ? 0 : 5));
    goalLook.set(x + mouse.x * 0.25, narrow ? 4.5 : 3.85, -0.5);
  };

  // ─── Pointer ───
  const ray = new THREE.Raycaster();
  let hovered: THREE.Object3D | null = null;
  const find = (x: number, y: number) => {
    const r = canvas.getBoundingClientRect();
    ray.setFromCamera(new THREE.Vector2(((x - r.left) / r.width) * 2 - 1, 1 - ((y - r.top) / r.height) * 2), camera);
    // the nearest named thing: look upwards from the part that was hit
    let o: THREE.Object3D | null = ray.intersectObjects(spots, true)[0]?.object ?? null;
    while (o && !o.userData.spot) o = o.parent;
    return o;
  };
  let press: { x: number; y: number; pan: number; moved: boolean } | null = null;
  const down = (e: PointerEvent) => (press = { x: e.clientX, y: e.clientY, pan, moved: false });
  const move = (e: PointerEvent) => {
    if (e.pointerType === "mouse" && !still) {
      mouse.x = (e.clientX / innerWidth) * 2 - 1;
      mouse.y = (e.clientY / innerHeight) * 2 - 1;
    }
    if (press) {
      const dx = e.clientX - press.x;
      if (Math.abs(dx) + Math.abs(e.clientY - press.y) > 8) press.moved = true;
      if (press.moved && focus === "room") pan = keepIn(press.pan - dx * (narrow ? 0.026 : 0.012));
      return;
    }
    if (e.pointerType !== "mouse") return;
    const o = on ? find(e.clientX, e.clientY) : null;
    hovered = o;
    canvas.style.cursor = o ? "pointer" : "";
    events.onHover(o?.userData.spot ?? null, e.clientX, e.clientY);
  };
  const up = (e: PointerEvent) => {
    const tap = press && !press.moved;
    press = null;
    if (!tap || !on) return;
    events.onPick(find(e.clientX, e.clientY)?.userData.spot ?? null);
  };
  const leave = () => {
    press = null;
    hovered = null;
    events.onHover(null, 0, 0);
  };
  canvas.addEventListener("pointerdown", down);
  canvas.addEventListener("pointermove", move);
  canvas.addEventListener("pointerup", up);
  canvas.addEventListener("pointerleave", leave);
  canvas.addEventListener("pointercancel", leave);

  const resize = () => {
    const w = canvas.clientWidth || 1;
    const h = canvas.clientHeight || 1;
    renderer.setPixelRatio(Math.min(devicePixelRatio, lite ? 1.25 : w < 800 ? 1.75 : 1.5));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    narrow = camera.aspect < 0.95;
    camera.updateProjectionMatrix();
    aim();
  };
  const watcher = new ResizeObserver(resize);
  watcher.observe(canvas);
  resize();

  // ─── Every frame ───
  const timer = new THREE.Timer();
  let light = 0; // how far the lamp has warmed up
  let first = true;
  const frameLoop = () => {
    timer.update();
    const dt = Math.min(timer.getDelta(), 0.05);
    const t = timer.getElapsed();
    const ease = (speed: number) => (still ? 1 : 1 - Math.exp(-dt * speed));

    aim();
    const k = first ? 1 : ease(on ? 2.6 : 1);
    eye.lerp(goalEye, k);
    look.lerp(goalLook, k);
    first = false;
    camera.position.copy(eye);
    camera.lookAt(look);

    // lights: the lamp warms up, the screen fades in
    light += ((on && lampOn ? 1 : 0) - light) * ease(7);
    lampLight.intensity = 210 * light;
    warm.intensity = 16 * light;
    bulbMat.color.set("#ffd9a0").multiplyScalar(0.25 + 1.9 * light);
    ambient.intensity = 0.42 + 0.5 * light + daylight * 0.9;
    moon.intensity = 190 + daylight * 120;
    const power = screenMat.uniforms.power;
    power.value += ((on ? 1 : 0) - power.value) * (still ? 1 : 1 - Math.exp(-dt * 3.2));
    burst = Math.max(0, burst - dt * 2.4);
    screenMat.uniforms.flip.value = still ? 0 : burst;
    pcLight.color.lerp(pcColor, ease(3));
    pcLight.intensity = power.value * 13;

    // sky
    const now = indiaTime();
    const h = now.getUTCHours();
    if (h !== skyHour) {
      skyHour = h;
      paintSky(h + now.getUTCMinutes() / 60);
    }

    // repaint the screen when something changed, and once a second for the running time
    if (screenDirty || t - lastPaint > 1) {
      screenDirty = false;
      lastPaint = t;
      if (presence) {
        paintScreen(pcCanvas, presence, channel, fonts, redraw);
        pcMap.needsUpdate = true;
      }
    }

    // the song frame moves about 15 times a second while a song is on
    const song = presence?.channels.find((c) => c.kind === "spotify");
    if (lastSong < 0 || t - lastSong > (still || !song ? 1 : 0.066)) {
      lastSong = t;
      paintSong(songCanvas, song, still ? 0 : t, fonts, () => (lastSong = -1));
      songMap.needsUpdate = true;
    }

    // record and needle
    const spinning = !!song;
    const nodding = playing || spinning;
    needle.rotation.y += ((spinning ? -0.5 : 0.1) - needle.rotation.y) * ease(3);
    if (!still) {
      if (spinning) plate.rotation.y -= dt * 3.4;
      tail.rotation.y = Math.sin(t * 0.8) * 0.08;
      if (rain.visible) {
        drops.forEach((d, i) => {
          d.y -= dt * 11 * d.v;
          if (d.y < 0) d.y += 12;
          dropPos.set([d.x, d.y, d.z, d.x + 0.03, d.y + 0.36 * d.v, d.z], i * 6);
        });
        dropGeo.attributes.position.needsUpdate = true;
      } else if (snow.visible) {
        drops.forEach((d, i) => {
          d.y -= dt * 0.9 * d.v;
          if (d.y < 0) d.y += 12;
          snowPos.set([d.x + Math.sin(t + i) * 0.12, d.y, d.z], i * 3);
        });
        snowGeo.attributes.position.needsUpdate = true;
      }
    }
    // the thing under the mouse lifts a little, and the cat turns its head
    for (const g of spots) {
      if (g === pc || g === win || g === cat) continue;
      const to = g === hovered ? 1.05 : 1;
      if (Math.abs(g.scale.x - to) > 0.0005) g.scale.setScalar(g.scale.x + (to - g.scale.x) * ease(14));
    }
    const since = t - poked;
    const talking = since < 2.4;
    const glance = !still && t % 11 > 8.6; // looks back over its shoulder
    const facing = talking || hovered === cat || glance ? 0.1 : Math.PI + (still ? 0 : Math.sin(t * 0.4) * 0.25);
    head.rotation.y += (facing - head.rotation.y) * ease(7);
    shades.position.y += ((talking ? 0.33 : 0.08) - shades.position.y) * ease(12);
    if (!still) {
      const hop = since < 0.45 ? Math.sin((since / 0.45) * Math.PI) : 0;
      cat.position.y = 0.48 + hop * 0.5;
      const squash = since >= 0.45 && since < 0.8 ? Math.sin(((since - 0.45) / 0.35) * Math.PI) * 0.14 : 0;
      cat.scale.set(1.3 * (1 + squash), 1.3 * (1 - squash), 1.3 * (1 + squash));
      const beat = nodding ? Math.abs(Math.sin(t * 3.9)) : 0;
      head.position.y = 1.6 - beat * 0.09;
      head.rotation.z = nodding ? Math.sin(t * 3.9) * 0.1 : 0;
    }
    bubble.visible = talking;
    if (talking) {
      const size = still ? 1 : Math.min(1, since * 7) + (since < 0.3 ? Math.sin(since * 10.5) * 0.12 : 0);
      bubble.scale.set(2.15 * size, 0.97 * size, 1);
      bubble.position.set(narrow && !songOn ? 1.45 : 2.15, 4.05, -1.9);
    }

    if (shadowsLeft > 0) {
      shadowsLeft--;
      renderer.shadowMap.needsUpdate = true;
    }
    renderer.render(scene, camera);
  };
  renderer.setAnimationLoop(frameLoop);
  const visible = () => renderer.setAnimationLoop(document.hidden ? null : frameLoop);
  document.addEventListener("visibilitychange", visible);

  // Phones may drop the 3D picture to save memory, and usually give it back by themselves.
  let waiting = 0;
  const lost = () => {
    window.clearTimeout(waiting);
    waiting = window.setTimeout(() => {
      if (!renderer.getContext().isContextLost()) return;
      if (document.hidden) lost();
      else events.onLost();
    }, 2500);
  };
  canvas.addEventListener("webglcontextlost", lost);

  return {
    enter() {
      on = true;
      shadowsLeft = 4;
      redraw();
    },
    show(p: Presence, c: Channel | undefined) {
      if (presence && c?.key !== channel?.key) {
        burst = 1;
      }
      presence = p;
      lastSong = -1;
      channel = c;
      const song = p.channels.some((x) => x.kind === "spotify");
      if (song !== songOn) {
        songOn = song;
        pan = 0;
      }
      pcColor.set(c ? tint[c.kind] : p.status === "offline" && p.state === "ready" ? "#3a5a86" : "#e0a070").lerp(new THREE.Color("#ffffff"), 0.25);
      showCover(channelCover());
      redraw();
    },
    /** The room's own music: only the cat nods to it. */
    playing(v: boolean) {
      playing = v;
    },
    /** The cat hops, lifts its sunglasses and says something. */
    poke() {
      poked = timer.getElapsed();
      bubbleMat.map = sayings[said++ % sayings.length];
    },
    toggleLamp() {
      lampOn = !lampOn;
      return lampOn;
    },
    nextWeather() {
      weather = (weather + 1) % weathers.length;
      rain.visible = weathers[weather] === "rain";
      snow.visible = weathers[weather] === "snow";
      return weathers[weather];
    },
    focusScreen(v: boolean) {
      focus = v ? "screen" : "room";
    },
    get focused() {
      return focus === "screen";
    },
    /** Moves the view sideways (arrow keys). */
    nudge(by: number) {
      pan = keepIn(pan + by);
    },
    dispose() {
      renderer.setAnimationLoop(null);
      window.clearTimeout(waiting);
      canvas.removeEventListener("webglcontextlost", lost);
      document.removeEventListener("visibilitychange", visible);
      watcher.disconnect();
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerup", up);
      canvas.removeEventListener("pointerleave", leave);
      canvas.removeEventListener("pointercancel", leave);
      trash.forEach((x) => x.dispose());
      renderer.dispose();
    },
  };
}
