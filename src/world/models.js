import * as THREE from "three";
import Kit from "./Kit";
import {
  BOARD_OFFSET, BUSHES, CAMP, COFFEE, COOP, GATE, GROUND_SIZE, HOUSES, LAMPS, LANE, LIGHTHOUSE, PALMS,
  PIER, PITCH, RAMPS, ROADS, ROCKS, STALLS, STATIONS, STOPS, TREES, UMBRELLAS, coast, random,
} from "./layout";

const HALF_PI = Math.PI / 2;

const leafShape = (width, height) => {
  const s = new THREE.Shape();
  s.moveTo(-width * 0.3, 0);
  s.bezierCurveTo(-width * 0.75, height * 0.35, -width * 0.3, height * 0.7, 0, height);
  s.bezierCurveTo(width * 0.3, height * 0.7, width * 0.75, height * 0.35, width * 0.3, 0);
  return s;
};

const palm = () => {
  const k = new Kit();
  let x = 0;
  for (let i = 0; i < 7; i++) {
    x = 0.028 * i * i;
    k.cyl(0.2 - i * 0.008, 0.26 - i * 0.012, 0.78, i % 2 ? "#a8764f" : "#94653f", x, i * 0.72, 0, [0, 0, -0.05 * i], 9);
  }
  const top = [x + 0.2, 5.15, 0];
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2;
    // Each frond is a chain of flat pieces that bends down
    for (let j = 0; j < 4; j++) {
      const reach = 0.45 + j * 0.68;
      k.add(
        new THREE.SphereGeometry(0.5, 8, 5), j % 2 ? "#4fa86a" : "#3d9560",
        [top[0] + Math.cos(angle) * reach, top[1] + 0.28 - j * j * 0.13, Math.sin(angle) * reach],
        [0, -angle, -0.12 - j * 0.28], [0.95, 0.1, 0.52 - j * 0.09]
      );
    }
  }
  for (const [cx, cz] of [[0.25, 0.2], [-0.2, 0.22], [0, -0.28]]) k.ball(0.2, "#7a4a2b", top[0] + cx, 4.95, cz, undefined, 9);
  return k;
};

const lamp = () =>
  new Kit()
    .cyl(0.07, 0.1, 2.7, "#5b4a6b", 0, 0, 0, undefined, 8)
    .cyl(0.24, 0.3, 0.16, "#5b4a6b", 0, 0, 0, undefined, 10)
    .cyl(0.05, 0.3, 0.2, "#5b4a6b", 0, 3.12, 0, undefined, 10);

const roundTree = () =>
  new Kit()
    .cyl(0.22, 0.34, 2, "#94653f", 0, 0, 0, undefined, 9)
    .ball(1.35, "#5fae6b", 0, 2.9, 0, [1, 0.95, 1], 13)
    .ball(0.95, "#76bd6f", 0.75, 3.5, 0.3, undefined, 11)
    .ball(0.85, "#4b9d68", -0.75, 3.3, -0.2, undefined, 11);

// Wooden stilt house with a tall saddle roof, as in traditional Lampung villages
const stiltHouse = (color) => {
  const k = new Kit();
  for (const x of [-2, 0, 2]) for (const z of [-1.5, 1.5]) k.cyl(0.15, 0.18, 1.5, "#7c5436", x, 0, z, undefined, 8);
  k.box(5, 0.26, 4.2, "#a06f42", 0, 1.4, 0).box(4.4, 1.9, 2.9, "#c8935f", 0, 1.6, -0.4);
  for (let i = 0; i < 5; i++) k.box(0.07, 1.8, 0.06, "#a97549", -1.8 + i * 0.9, 1.65, 1.06, undefined, 0.02);
  k.box(0.85, 1.4, 0.1, "#7c5436", 0, 1.65, 1.08, undefined, 0.04);
  for (const x of [-1.35, 1.35]) k.box(0.85, 0.75, 0.1, "#ffe08a", x, 2.2, 1.08, undefined, 0.04);
  for (const s of [-1, 1]) {
    k.box(5.6, 0.2, 3.15, color, 0, 4.25, s * 1.15 - 0.1, [s * 0.82, 0, 0], 0.06);
    k.extrude(new THREE.Shape([new THREE.Vector2(-1.4, 0), new THREE.Vector2(1.4, 0), new THREE.Vector2(0, 1.75)]), 0.05, "#dca871", s * 2.18, 3.45, -0.1, [0, HALF_PI, 0]);
    // Golden horns at both ends of the ridge
    k.extrude(leafShape(0.45, 1.3), 0.1, "#f7b731", s * 2.75, 5.35, -0.1, [0, 0, -s * 0.35]);
  }
  k.box(5.7, 0.2, 0.3, "#f7b731", 0, 5.3, -0.1);
  for (let i = 0; i < 4; i++) k.box(1.2, 0.12, 0.4, "#a06f42", 0, 1.15 - i * 0.34, 2.2 + i * 0.36, undefined, 0.04);
  for (const x of [-2.35, 2.35]) k.box(0.1, 0.55, 1.5, "#a97549", x, 1.65, 1.35, undefined, 0.04);
  return k;
};

const stall = (color) => {
  const k = new Kit().box(2.9, 1.05, 1.1, "#c8935f", 0, 0, 0.3).box(3.1, 0.14, 1.35, "#fff6ea", 0, 1.05, 0.3, undefined, 0.05);
  for (const x of [-1.4, 1.4]) for (const z of [-0.8, 0.85]) k.cyl(0.07, 0.07, 2.7, "#7c5436", x, 0, z, undefined, 7);
  for (let i = 0; i < 6; i++) k.box(0.55, 0.1, 2.3, i % 2 ? "#fff6ea" : color, -1.375 + i * 0.55, 2.68, 0.1, [0.16, 0, 0], 0.03);
  return k;
};

const addVillage = (k) => {
  HOUSES.forEach(({ x, z, turn, color }) => k.stamp(stiltHouse(color), x, 0, z, turn));
  STALLS.forEach(({ x, z, turn, color, sign }) => {
    const s = stall(color);
    for (let i = 0; i < 6; i++) {
      const sx = -1.1 + i * 0.44;
      if (sign === "KOPI") s.cyl(0.13, 0.1, 0.24, i % 2 ? "#ffffff" : "#e5533d", sx, 1.2, 0.35, undefined, 10).cyl(0.11, 0.11, 0.02, "#5a3620", sx, 1.43, 0.35, undefined, 10);
      else s.ball(0.19, ["#ff8a3c", "#ffd166", "#e5533d"][i % 3], sx, 1.36, 0.25, undefined, 9).ball(0.19, ["#22b573", "#ff8a3c"][i % 2], sx, 1.36, 0.62, undefined, 9);
    }
    k.stamp(s, x, 0, z, turn);
  });
  // Benches around the plaza
  for (const [x, z, turn] of [[-7.6, 7.5, 2.2], [7.6, 7.5, -2.2], [-8.4, -1.6, 0.9], [8.4, -1.6, -0.9]]) {
    k.stamp(new Kit().box(2, 0.14, 0.6, "#c8935f", 0, 0.5, 0).box(2, 0.5, 0.12, "#c8935f", 0, 0.75, -0.3).box(0.16, 0.5, 0.5, "#5b4a6b", -0.75, 0, 0).box(0.16, 0.5, 0.5, "#5b4a6b", 0.75, 0, 0), x, 0, z, turn);
  }
};

const addPlayAreas = (k) => {
  // Football goals
  for (const side of [-1, 1]) {
    const x = PITCH.x + side * (PITCH.width / 2);
    for (const dz of [-2, 2]) k.cyl(0.11, 0.11, 2.1, "#ffffff", x, 0, PITCH.z + dz, undefined, 9);
    k.cyl(0.11, 0.11, 4.2, "#ffffff", x, 0, PITCH.z, [HALF_PI, 0, 0], 9);
    for (let i = 0; i <= 8; i++) k.cyl(0.02, 0.02, 2.4, "#ffffff", x + side * 0.55, -0.1, PITCH.z - 2 + i * 0.5, [0, 0, side * 0.5], 4);
    for (let i = 1; i < 5; i++) k.box(0.04, 0.04, 4, "#ffffff", x + side * (1.1 - i * 0.22), i * 0.42, PITCH.z, undefined, 0.01);
  }
  // Bowling lane with gutters and a back wall
  const { x, z, width, depth } = LANE;
  k.box(width, 0.1, depth, "#e0a868", x, -0.03, z, undefined, 0.03);
  for (let i = -2; i <= 2; i++) k.box(0.05, 0.02, depth - 0.4, "#c08a45", x + i * 0.8, 0.065, z, undefined, 0.005);
  for (const s of [-1, 1]) k.box(0.4, 0.4, depth, "#8b5cf6", x + s * (width / 2 + 0.2), 0, z);
  k.box(width + 1.4, 2.4, 0.5, "#8b5cf6", x, 0, z - depth / 2 - 0.4).box(width + 1.8, 0.3, 0.8, "#ffc93c", x, 2.4, z - depth / 2 - 0.4);
  for (const s of [-1.5, 0, 1.5]) k.add(new THREE.OctahedronGeometry(0.42), "#ffc93c", [x + s, 1.3, z - depth / 2 - 0.12], undefined, [1, 1.2, 0.3]);
  // Ramps
  RAMPS.forEach((r) => {
    const wedge = new THREE.Shape([new THREE.Vector2(-r.length / 2, 0), new THREE.Vector2(r.length / 2, 0), new THREE.Vector2(r.length / 2, r.height)]);
    const kit = new Kit().extrude(wedge, r.width - 0.12, "#ffb03b", r.width / 2 - 0.06, -0.04, 0, [0, -HALF_PI, 0]);
    const slope = Math.atan2(r.height, r.length);
    for (let i = 0; i < 3; i++) {
      const t = 0.25 + i * 0.25;
      for (const s of [-1, 1]) kit.box(1.5, 0.05, 0.42, "#ffffff", s * 0.55, t * r.height + 0.03, (t - 0.5) * r.length, [-slope, s * 0.5, 0], 0.02);
    }
    k.stamp(kit, r.x, 0, r.z, r.turn);
  });
};

const addNatureAreas = (k) => {
  // Lampung coffee: rows of shrubs with red cherries
  for (let row = 0; row < 4; row++) for (let i = 0; i < 6; i++) {
    const x = COFFEE.x - 5 + i * 2;
    const z = COFFEE.z - 4 + row * 2.6;
    k.ball(0.72, i % 2 ? "#3f8f5c" : "#4b9d68", x, 0.55, z, [1, 0.95, 1], 10);
    for (let j = 0; j < 6; j++) {
      const a = j * 1.05 + row;
      k.ball(0.1, "#e02f3c", x + Math.cos(a) * 0.62, 0.62 + (j % 3) * 0.17, z + Math.sin(a) * 0.62, undefined, 6);
    }
  }
  k.box(2.6, 1, 0.16, "#c8935f", COFFEE.x + 7.2, 1, COFFEE.z + 5, undefined, 0.06).box(0.16, 1.1, 0.16, "#7c5436", COFFEE.x + 7.2, 0, COFFEE.z + 5);
  for (let i = 0; i < 3; i++) k.cyl(0.38, 0.42, 0.7, "#d9b98a", COFFEE.x + 6.5 + i * 0.85, 0, COFFEE.z + 3.8, undefined, 12).cyl(0.33, 0.33, 0.06, "#6b3f22", COFFEE.x + 6.5 + i * 0.85, 0.68, COFFEE.z + 3.8, undefined, 12);

  // Camp: two tents, logs and a fire pit
  for (const [dx, turn, color] of [[-3.8, 0.7, "#ff8a3c"], [3.8, -0.7, "#3b82f6"]]) {
    const tent = new THREE.Shape([new THREE.Vector2(-1.7, 0), new THREE.Vector2(1.7, 0), new THREE.Vector2(0, 2.3)]);
    const door = new THREE.Shape([new THREE.Vector2(-0.6, 0), new THREE.Vector2(0.6, 0), new THREE.Vector2(0, 1.6)]);
    k.stamp(new Kit().extrude(tent, 2.8, color, 0, 0, -1.4).extrude(door, 0.04, "#4b4058", 0, 0.02, 1.45), CAMP.x + dx, 0, CAMP.z - 2.4, turn);
  }
  for (let i = 0; i < 8; i++) k.ball(0.26, "#a392a8", CAMP.x + Math.cos(i * 0.785) * 0.9, 0.12, CAMP.z + Math.sin(i * 0.785) * 0.9, undefined, 8);
  for (const a of [0.4, 1.5, 2.6]) k.cyl(0.11, 0.11, 1.3, "#7c5436", CAMP.x, -0.35, CAMP.z, [HALF_PI, a, 0], 7);
  for (const [dx, dz, turn] of [[-2.2, 1.6, 0.8], [2.2, 1.6, -0.8]]) k.cyl(0.3, 0.3, 2, "#94653f", CAMP.x + dx, -0.7, CAMP.z + dz, [HALF_PI, 0, turn], 10);

  // Chicken coop with a fence
  k.stamp(new Kit().box(2.4, 1.5, 1.8, "#e5533d", 0, 0.5, 0).box(2.8, 0.18, 1.5, "#fff6ea", 0, 2.35, 0.6, [0.6, 0, 0], 0.05).box(2.8, 0.18, 1.5, "#fff6ea", 0, 2.35, -0.6, [-0.6, 0, 0], 0.05)
    .box(0.7, 0.8, 0.08, "#4b4058", 0, 0.6, 0.9, undefined, 0.04).box(0.6, 0.08, 1.3, "#a06f42", 0, 0.25, 1.4, [0.4, 0, 0], 0.03), COOP.x, 0, COOP.z - 3.4);
  for (let i = 0; i < 9; i++) k.box(0.14, 0.9, 0.14, "#fff6ea", COOP.x - 4.8 + i * 1.2, 0, COOP.z - 4.9, undefined, 0.04);
  for (const y of [0.3, 0.62]) k.box(9.8, 0.1, 0.08, "#fff6ea", COOP.x, y, COOP.z - 4.9, undefined, 0.02);

  // Beach umbrellas with loungers and a sandcastle
  UMBRELLAS.forEach(({ x, z, color }) => {
    k.cyl(0.06, 0.06, 2.5, "#fff6ea", x, -0.1, z, undefined, 7);
    for (let i = 0; i < 8; i++) {
      const g = new THREE.ConeGeometry(1.7, 0.75, 3, 1, true, (i / 8) * Math.PI * 2, Math.PI / 4);
      k.add(g, i % 2 ? "#ffffff" : color, [x, 2.6, z]);
    }
    k.box(0.9, 0.16, 2, "#ffffff", x + 1.3, 0.2, z + 0.4, undefined, 0.06).box(0.9, 0.14, 0.9, color, x + 1.3, 0.42, z - 0.75, [0.7, 0, 0], 0.05);
  });
  for (const [dx, dz, h] of [[0, 0, 1], [-0.7, 0.5, 0.7], [0.7, 0.5, 0.7]]) k.cyl(0.3, 0.38, h, "#e6bf8c", 6 + dx, -0.05, 48 + dz, undefined, 10).add(new THREE.ConeGeometry(0.36, 0.5, 10), "#dcaa6c", [6 + dx, h + 0.18, 48 + dz]);
};

// Trees, rocks, lamps, pier, gate and billboard frames never move: one mesh
export const buildScenery = () => {
  const k = new Kit();
  const tree = palm();
  const post = lamp();
  const round = roundTree();
  TREES.forEach(({ x, z, size, turn }) => k.stamp(round, x, 0, z, turn, size));
  addVillage(k);
  addPlayAreas(k);
  addNatureAreas(k);
  STOPS.forEach(({ x, z, color }) => {
    k.cyl(1.8, 2, 0.5, "#fff6ea", x, 0, z + BOARD_OFFSET, undefined, 28).cyl(1.82, 1.82, 0.14, color, x, 0.28, z + BOARD_OFFSET, undefined, 28);
  });
  PALMS.forEach(({ x, z, size, turn }) => k.stamp(tree, x, 0, z, turn, size));
  LAMPS.forEach(({ x, z }) => k.stamp(post, x, 0, z));

  const greens = ["#5fae6b", "#76bd6f", "#4b9d68"];
  const petals = ["#ff7d9c", "#ffd166", "#ffffff", "#c58bff"];
  BUSHES.forEach(({ x, z, size }, i) => {
    if (i % 3) {
      for (let j = 0; j < 5; j++) {
        const fx = x + (random() - 0.5) * 2;
        const fz = z + (random() - 0.5) * 2;
        k.cyl(0.025, 0.035, 0.4, "#4b9d68", fx, 0, fz, undefined, 5);
        k.ball(0.13, petals[(i + j) % 4], fx, 0.44, fz, [1, 0.6, 1], 7);
      }
    } else {
      k.ball(0.75 * size, greens[i % 3], x, 0.3, z, [1, 0.75, 1], 12);
      k.ball(0.5 * size, greens[(i + 1) % 3], x + 0.6, 0.22, z + 0.25, [1, 0.75, 1], 10);
    }
  });
  ROCKS.forEach(({ x, z, size }) => {
    k.add(new THREE.DodecahedronGeometry(size), "#a392a8", [x, 0.1, z], [size, size * 3, 0], [1.1, 0.7, 1]);
    k.add(new THREE.DodecahedronGeometry(size * 0.5), "#b8a7b8", [x + size, 0, z + 0.4], [0, size, 1]);
  });

  // Wooden pier
  for (let i = 0; i < 11; i++) {
    k.box(4, 0.2, 0.85, i % 2 ? "#b98457" : "#a97549", PIER.x, 0.02, PIER.z - 2 + i, undefined, 0.05);
    if (i % 3 === 0) for (const side of [-1.9, 1.9]) k.cyl(0.16, 0.16, 2.8, "#7c5436", side, -1.8, PIER.z - 2 + i, undefined, 8);
  }

  // Gate topped with a Siger, the golden crown of Lampung
  for (const side of [-4.2, 4.2]) {
    k.box(1.9, 0.6, 1.9, "#f6e7cf", GATE.x + side, 0, GATE.z);
    k.box(1.2, 4.6, 1.2, "#c8323c", GATE.x + side, 0.5, GATE.z);
    for (const y of [1.3, 2.6, 3.9]) k.box(1.36, 0.22, 1.36, "#f7b731", GATE.x + side, y, GATE.z);
  }
  k.box(11, 0.7, 1.7, "#f7b731", GATE.x, 5, GATE.z).box(11.6, 0.35, 2, "#c8323c", GATE.x, 5.65, GATE.z);
  for (let i = -4; i <= 4; i++) {
    const height = 4.3 - Math.abs(i) * 0.42;
    const tilt = -i * 0.13;
    k.extrude(leafShape(1.5, height), 0.3, i % 2 ? "#ffc93c" : "#f7b731", GATE.x + i * 1.08, 5.9, GATE.z - 0.15, [0, 0, tilt]);
    k.extrude(leafShape(0.7, height * 0.6), 0.12, "#e5533d", GATE.x + i * 1.08, 6.2, GATE.z + 0.2, [0, 0, tilt]);
    k.ball(0.19, "#fff3c4", GATE.x + i * 1.08 + Math.sin(-tilt) * (height + 0.15), 5.95 + Math.cos(tilt) * (height + 0.12), GATE.z, undefined, 10);
    k.ball(0.17, "#fff3c4", GATE.x + i * 1.15, 5.35, GATE.z + 0.86, undefined, 8);
  }

  // Lighthouse
  const { x: lx, z: lz } = LIGHTHOUSE;
  k.cyl(2.3, 2.7, 0.7, "#cbb7b7", lx, 0, lz);
  for (let i = 0; i < 6; i++) {
    k.cyl(1.55 - i * 0.12, 1.67 - i * 0.12, 1.5, i % 2 ? "#e5533d" : "#fff6ea", lx, 0.7 + i * 1.5, lz, undefined, 24);
  }
  k.cyl(1.35, 1.35, 0.22, "#5b4a6b", lx, 9.7, lz).cyl(0.1, 1.15, 0.9, "#e5533d", lx, 11.2, lz);

  // Billboard frames
  STATIONS.forEach(({ x, z, color }) => {
    const bz = z + BOARD_OFFSET;
    for (const side of [-2.6, 2.6]) k.cyl(0.16, 0.2, 2, "#7c5436", x - 0.9 + side, 0, bz, undefined, 10);
    k.box(6.9, 4.3, 0.42, "#fff6ea", x - 0.9, 1.5, bz, undefined, 0.2);
    k.box(7.1, 0.3, 0.6, color, x - 0.9, 1.35, bz);
    k.cyl(1.55, 1.75, 0.5, "#fff6ea", x + 4.2, 0, bz + 0.3, undefined, 28);
    k.cyl(1.57, 1.57, 0.14, color, x + 4.2, 0.28, bz + 0.3, undefined, 28);
  });
  [...tree.parts, ...post.parts, ...round.parts].forEach((part) => part.dispose());
  return k.build();
};

// Parts that glow at dusk, drawn without lighting
export const buildGlow = () => {
  const k = new Kit();
  LAMPS.forEach(({ x, z }) => k.ball(0.24, "#fff0b8", x, 2.92, z, undefined, 10));
  k.cyl(0.75, 0.75, 1.1, "#fff0b8", LIGHTHOUSE.x, 9.95, LIGHTHOUSE.z);
  return k.build();
};

// Krakatau on the horizon
export const buildVolcano = () => {
  const k = new Kit();
  const profile = [[46, -2], [34, 5], [22, 15], [13, 25], [7.5, 32], [5.5, 31], [0.1, 29]];
  k.add(new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(r, y)), 26), "#b98bab", [0, 0, 0]);
  k.add(new THREE.LatheGeometry([[22, -2], [13, 5], [5, 10], [0.1, 11]].map(([r, y]) => new THREE.Vector2(r, y)), 20), "#c79bb5", [-48, 0, 16]);
  k.add(new THREE.LatheGeometry([[17, -2], [9, 4], [0.1, 8]].map(([r, y]) => new THREE.Vector2(r, y)), 18), "#cfa5ba", [52, 0, 22]);
  return k.build();
};

export const buildLava = () => {
  const k = new Kit().cyl(6, 5, 0.6, "#ff7a3c", 0, 30.6, 0);
  for (const [a, h] of [[1.2, 9], [1.75, 13], [2.1, 7]]) {
    for (let i = 0; i < h; i++) {
      const y = 31.5 - i * 1.15;
      const r = y > 25 ? 13 - ((y - 25) * 5.5) / 7 : 22 - ((y - 15) * 9) / 10;
      k.ball(0.95 - i * 0.05, "#ff8f4a", Math.cos(a + Math.sin(i) * 0.04) * r, y, Math.sin(a + Math.sin(i) * 0.04) * r, [1, 1.3, 0.5], 7);
    }
  }
  return k.build();
};

export const buildCloud = () =>
  new Kit()
    .ball(3, "#ffffff", 0, 0, 0, [1.4, 0.7, 0.8]).ball(2.4, "#ffffff", 3.4, -0.3, 0, [1.3, 0.65, 0.8])
    .ball(2.2, "#ffffff", -3.5, -0.4, 0.2, [1.3, 0.6, 0.8]).ball(1.9, "#ffffff", 1.3, 1.3, 0)
    .build();

export const buildBoat = () => {
  const hull = new THREE.Shape();
  hull.moveTo(-1.9, 0.7);
  hull.quadraticCurveTo(-1.5, -0.1, 0, -0.1);
  hull.quadraticCurveTo(1.5, -0.1, 2.3, 0.9);
  return new Kit()
    .extrude(hull, 1.2, "#e5533d", 0, 0, -0.6).box(3.4, 0.14, 1.4, "#fff6ea", 0, 0.62, 0)
    .cyl(0.06, 0.08, 3.4, "#7c5436", 0.2, 0.6, 0, undefined, 8)
    .extrude(new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(1.7, 0), new THREE.Vector2(0, 2.7)]), 0.03, "#fff6ea", 0.32, 1.1, 0)
    .build();
};

export const buildElephant = () => {
  const skin = "#9d93b5";
  const k = new Kit();
  k.ball(1.25, skin, 0, 1.75, 0, [1, 0.95, 1.3], 22).ball(0.85, skin, 0, 2.35, 1.6, undefined, 20);
  for (const x of [-0.65, 0.65]) for (const z of [-0.85, 0.8]) {
    k.cyl(0.33, 0.36, 1.2, "#8f85a8", x, 0, z, undefined, 12).cyl(0.37, 0.37, 0.14, "#efe4ee", x, 0, z, undefined, 12);
  }
  for (let i = 0; i < 7; i++) k.ball(0.29 - i * 0.022, skin, 0, 2.15 - i * 0.24, 2.4 + Math.sin(i * 0.5) * 0.24, undefined, 10);
  for (const x of [-0.42, 0.42]) {
    k.cyl(0.03, 0.09, 0.65, "#fffaf0", x, 1.6, 2.35, [-0.7, 0, 0], 8).ball(0.1, "#2b2238", x * 1.25, 2.6, 2.27, undefined, 8);
  }
  // Red and gold cloth
  k.ball(1.3, "#c8323c", 0, 1.86, -0.05, [0.98, 0.93, 0.72], 22).torus(1.18, 0.07, "#f7b731", 0, 1.84, 0.82, undefined);
  return k.cyl(0.04, 0.05, 0.9, "#8f85a8", 0, 1.4, -1.65, [0.35, 0, 0], 6).build();
};

export const buildEar = () => new Kit().ball(0.75, "#a99fc0", 0.6, 0, 0, [0.95, 1.1, 0.16], 14).build();

export const buildCarBody = () => {
  const red = "#ff5a4f";
  const k = new Kit();
  k.box(1.75, 0.6, 3.1, red, 0, 0.45, 0, undefined, 0.22).box(1.62, 0.3, 1, red, 0, 0.93, 1, undefined, 0.14);
  k.box(1.5, 0.75, 1.6, "#fff6ea", 0, 1, -0.4, undefined, 0.2).box(1.6, 0.14, 1.72, red, 0, 1.72, -0.4, undefined, 0.07);
  k.box(1.3, 0.48, 0.08, "#51688f", 0, 1.13, 0.4, [-0.08, 0, 0], 0.04).box(1.54, 0.42, 1.15, "#51688f", 0, 1.17, -0.42, undefined, 0.05);
  k.box(1.8, 0.24, 0.24, "#4b4058", 0, 0.42, 1.6).box(1.8, 0.24, 0.24, "#4b4058", 0, 0.42, -1.6);
  for (const x of [-0.8, 0.8]) for (const z of [-1, 1]) k.torus(0.5, 0.1, "#4b4058", x, 0.42, z, [0, HALF_PI, 0], Math.PI);
  // Roof rack with luggage and a surfboard, spare wheel at the back
  k.box(0.85, 0.32, 0.65, "#b98457", -0.22, 1.86, -0.7).box(0.12, 0.34, 0.67, "#7c5436", -0.22, 1.86, -0.7);
  k.ball(1, "#ffd166", 0.5, 1.98, -0.3, [0.22, 0.06, 1.25], 14);
  k.cyl(0.42, 0.42, 0.24, "#3b3246", 0, 0.62, -1.72, [HALF_PI, 0, 0]).cyl(0.2, 0.2, 0.26, "#fff6ea", 0, 0.62, -1.73, [HALF_PI, 0, 0]);
  return k.build();
};

export const buildCarLights = () => {
  const k = new Kit();
  for (const x of [-0.56, 0.56]) {
    k.cyl(0.17, 0.17, 0.1, "#fff3c4", x, 0.75, 1.55, [HALF_PI, 0, 0]).box(0.28, 0.14, 0.08, "#ff3b3b", x * 1.2, 0.8, -1.55);
  }
  return k.build();
};

export const buildWheel = () =>
  new Kit()
    .cyl(0.42, 0.42, 0.34, "#3b3246", 0, -0.17, 0).cyl(0.22, 0.22, 0.37, "#fff6ea", 0, -0.185, 0)
    .box(0.1, 0.39, 0.34, "#b9aebf", 0, -0.195, 0).box(0.34, 0.39, 0.1, "#b9aebf", 0, -0.195, 0)
    .build()
    .rotateZ(HALF_PI);

export const buildLoose = {
  egg: () => new Kit().ball(0.42, "#fff3df", 0, 0, 0, [1, 1.25, 1]).build(),
  coconut: () => new Kit().ball(0.42, "#8a5a35", 0, 0, 0).ball(0.07, "#4a2d18", 0.1, 0.39, 0.1).ball(0.07, "#4a2d18", -0.1, 0.39, 0.1).build(),
  crate: () => {
    const k = new Kit().box(1.1, 1.1, 1.1, "#c8935f", 0, -0.55, 0);
    for (const s of [-0.5, 0.5]) k.box(1.2, 0.16, 1.2, "#a06f42", 0, s - 0.08, 0);
    return k.build();
  },
  cone: () =>
    new Kit().box(0.9, 0.12, 0.9, "#ff7a3c", 0, -0.55, 0).cyl(0.06, 0.34, 1, "#ff7a3c", 0, -0.45, 0)
      .cyl(0.17, 0.235, 0.24, "#ffffff", 0, -0.05, 0).build(),
  football: () => {
    const k = new Kit().ball(0.75, "#ffffff", 0, 0, 0, undefined, 18);
    for (const v of new THREE.IcosahedronGeometry(1).attributes.position.array.reduce((list, n, i) => (i % 3 ? list.at(-1).push(n) : list.push([n]), list), [])) {
      k.ball(0.2, "#2b2238", v[0] * 0.6, v[1] * 0.6, v[2] * 0.6, undefined, 7);
    }
    return k.build();
  },
  bowling: () => new Kit().ball(0.75, "#3b82f6", 0, 0, 0, undefined, 18).ball(0.1, "#2b2238", 0.12, 0.7, 0.1, undefined, 7).ball(0.1, "#2b2238", -0.14, 0.7, 0.1, undefined, 7).ball(0.1, "#2b2238", 0, 0.69, -0.16, undefined, 7).build(),
  pin: () => {
    const profile = [[0, -0.8], [0.2, -0.8], [0.3, -0.35], [0.24, 0.05], [0.12, 0.35], [0.12, 0.45], [0.18, 0.62], [0.13, 0.78], [0, 0.82]];
    const g = new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(r, y)), 14);
    return new Kit().add(g, "#ffffff", [0, 0, 0]).cyl(0.145, 0.165, 0.09, "#e5533d", 0, 0.28, 0, undefined, 14).build();
  },
  coin: () => new Kit().cyl(0.5, 0.5, 0.18, "#ffc93c", 0, -0.09, 0, undefined, 24).cyl(0.34, 0.34, 0.22, "#ffe08a", 0, -0.11, 0, undefined, 24).build(),
};

// Giant object next to each billboard. Every entry is a separate moving part.
export const buildProp = {
  "barokah-optik": () => {
    const k = new Kit();
    for (const x of [-0.95, 0.95]) {
      k.torus(0.78, 0.15, "#2f2a4a", x, 0, 0).cyl(0.74, 0.74, 0.06, "#a9ecf2", x, -0.03, 0, [HALF_PI, 0, 0], 28);
      k.box(0.13, 0.15, 1.9, "#2f2a4a", x * 1.86, 0.1, -0.95).box(0.32, 0.09, 0.03, "#ffffff", x - 0.22, 0.28, 0.06, [0, 0, 0.7], 0.01);
    }
    return { glasses: k.torus(0.24, 0.09, "#2f2a4a", 0, 0.1, 0, undefined, Math.PI).build() };
  },
  "egg-master": () => {
    const half = (from) => new THREE.SphereGeometry(1.05, 24, 10, 0, Math.PI * 2, from, HALF_PI);
    const nest = new Kit();
    for (let i = 0; i < 4; i++) nest.torus(1.05 + (i % 2) * 0.13, 0.17, i % 2 ? "#d9a45b" : "#c08a45", 0, 0.12 + i * 0.16, 0, [HALF_PI, 0, i]);
    nest.add(half(HALF_PI), "#fff3df", [0, 1.15, 0]);
    const chick = new Kit().ball(0.62, "#ffd84d", 0, 0, 0).ball(0.46, "#ffd84d", 0, 0.68, 0.05);
    for (const x of [-0.18, 0.18]) chick.ball(0.065, "#2b2238", x, 0.8, 0.46, undefined, 8);
    chick.add(new THREE.ConeGeometry(0.11, 0.26, 8), "#ff8a3c", [0, 0.66, 0.58], [HALF_PI, 0, 0]);
    return {
      nest: nest.build(),
      chick: chick.build(),
      shell: new Kit().add(half(0), "#fff3df", [0, 0, 0], undefined, [1, 1.4, 1]).build(),
    };
  },
  aniwantv: () => {
    const k = new Kit().box(2.9, 2.1, 1.3, "#7c4ddb", 0, 0, 0, undefined, 0.3).box(2.05, 1.55, 0.12, "#2b2238", -0.25, 0.27, 0.62, undefined, 0.06);
    k.cyl(0.15, 0.15, 0.12, "#ffd166", 1.08, 1.4, 0.68, [HALF_PI, 0, 0]).cyl(0.15, 0.15, 0.12, "#ff7d9c", 1.08, 0.95, 0.68, [HALF_PI, 0, 0]);
    for (const s of [-1, 1]) k.cyl(0.035, 0.035, 1.2, "#5b4a6b", s * 0.4, 2, 0, [0, 0, -s * 0.5], 6).ball(0.12, "#ff7d9c", s * 0.72, 3.15, 0, undefined, 10);
    for (const s of [-0.95, 0.95]) k.cyl(0.09, 0.06, 0.3, "#5b4a6b", s, -0.25, 0, undefined, 8);
    const play = new THREE.Shape([new THREE.Vector2(-0.28, -0.38), new THREE.Vector2(0.42, 0), new THREE.Vector2(-0.28, 0.38)]);
    return {
      tv: k.build(),
      screen: new Kit().box(1.85, 1.36, 0.05, "#ffffff", 0, 0, 0, undefined, 0.02).build(),
      play: new Kit().extrude(play, 0.05, "#ffffff", 0, 0, 0).build(),
    };
  },
  "pt-fortis-fortuna-adiyat": () => {
    const k = new Kit().box(1.7, 4, 1.5, "#eaf0fb", -0.3, 0, 0, undefined, 0.14).box(1.1, 2.5, 1.3, "#c7d6f0", 0.85, 0, 0.05, undefined, 0.14);
    k.box(1.85, 0.16, 1.65, "#3b6fc4", -0.3, 3.95, 0).box(1.2, 0.16, 1.4, "#3b6fc4", 0.87, 2.45, 0.05).cyl(0.03, 0.05, 0.9, "#5b4a6b", -0.3, 4.1, 0, undefined, 6);
    const rows = {};
    for (let i = 0; i < 5; i++) {
      const w = new Kit();
      for (const x of [-0.8, -0.3, 0.2]) w.box(0.34, 0.42, 0.08, "#ffffff", x, 0.35 + i * 0.7, 0.74, undefined, 0.03);
      if (i < 3) w.box(0.6, 0.42, 0.08, "#ffffff", 0.95, 0.35 + i * 0.7, 0.69, undefined, 0.03);
      rows[`row${i}`] = w.build();
    }
    return { tower: k.build(), ...rows };
  },
  "task-master": () => {
    const k = new Kit().box(2.3, 3.1, 0.3, "#b98457", 0, 0, 0, undefined, 0.16).box(1.95, 2.6, 0.1, "#ffffff", 0, 0.2, 0.16, undefined, 0.05);
    k.box(0.9, 0.34, 0.3, "#8c96ad", 0, 2.85, 0.1);
    for (let i = 0; i < 3; i++) {
      k.box(0.46, 0.46, 0.06, "#d8e0ec", -0.6, 0.45 + i * 0.75, 0.2, undefined, 0.03).box(0.95, 0.15, 0.06, "#b4c0d4", 0.35, 0.6 + i * 0.75, 0.2, undefined, 0.03);
    }
    const check = () => new Kit().box(0.13, 0.34, 0.12, "#22b573", -0.13, -0.17, 0, [0, 0, 0.75], 0.05).box(0.13, 0.66, 0.12, "#22b573", 0.14, -0.24, 0, [0, 0, -0.6], 0.05).build();
    return { board: k.build(), check0: check(), check1: check(), check2: check() };
  },
  wanzzstore: () => {
    const k = new Kit().box(2.1, 1.2, 0.6, "#fff6ea", 0, -0.45, 0, undefined, 0.28);
    for (const s of [-1, 1]) k.ball(0.72, "#fff6ea", s * 1.02, 0.1, 0, [1, 1, 0.46], 18).ball(0.5, "#fff6ea", s * 1.35, -0.5, 0, [0.85, 1.35, 0.6], 14);
    k.box(0.66, 0.2, 0.16, "#3b3246", -1, 0.02, 0.3).box(0.2, 0.66, 0.16, "#3b3246", -1, -0.21, 0.3);
    [["#ff5a5f", 0.25, 0], ["#22b573", -0.25, 0], ["#ffc93c", 0, 0.25], ["#3b82f6", 0, -0.25]].forEach(([c, x, y]) => k.ball(0.14, c, 1 + x, 0.12 + y, 0.33, undefined, 10));
    for (const s of [-0.38, 0.38]) k.cyl(0.21, 0.17, 0.2, "#5b4a6b", s, -0.38, 0.36, [HALF_PI, 0, 0]);
    return { pad: k.build() };
  },
};

Object.assign(buildProp, {
  about: () => {
    const books = new Kit().box(2.2, 0.42, 1.6, "#e5533d", 0, 0, 0, undefined, 0.08).box(2, 0.4, 1.5, "#ffc93c", 0.06, 0.42, 0, [0, 0.2, 0], 0.08).box(1.9, 0.4, 1.4, "#22b573", -0.04, 0.82, 0, [0, -0.15, 0], 0.08);
    const cap = new Kit().cyl(0.62, 0.68, 0.45, "#2f2a4a", 0, 0, 0).box(2, 0.12, 2, "#2f2a4a", 0, 0.45, 0, [0, HALF_PI / 2, 0], 0.05);
    cap.ball(0.1, "#ffc93c", 0, 0.6, 0, undefined, 8).cyl(0.03, 0.03, 0.95, "#ffc93c", 0.72, -0.3, 0.72, undefined, 6).ball(0.13, "#ffc93c", 0.72, -0.32, 0.72, [1, 1.7, 1], 8);
    return { books: books.build(), cap: cap.build() };
  },
  contact: () => {
    const box = new Kit().box(0.3, 1.3, 0.3, "#7c5436", 0, 0, 0).box(1.4, 0.85, 1.9, "#e5533d", 0, 1.2, 0, undefined, 0.1);
    box.cyl(0.7, 0.7, 1.9, "#e5533d", 0, 1.1, 0, [HALF_PI, 0, 0], 26).box(1, 0.1, 0.06, "#4b4058", 0, 1.95, 0.95, undefined, 0.02);
    const flap = new THREE.Shape([new THREE.Vector2(-0.6, 0.4), new THREE.Vector2(0, -0.08), new THREE.Vector2(0.6, 0.4)]);
    return {
      box: box.build(),
      flag: new Kit().box(0.08, 0.85, 0.12, "#ffc93c", 0, 0, 0, undefined, 0.03).box(0.08, 0.34, 0.5, "#ffc93c", 0, 0.6, 0.2, undefined, 0.03).build(),
      letter: new Kit().box(1.25, 0.85, 0.08, "#ffffff", 0, -0.42, 0, undefined, 0.03).extrude(flap, 0.02, "#d2e4ff", 0, 0, 0.05).build(),
    };
  },
  statistic: () => {
    const cup = new Kit().cyl(0.85, 0.35, 1.15, "#ffc93c", 0, 0.75, 0, undefined, 26).cyl(0.13, 0.13, 0.5, "#ffc93c", 0, 0.3, 0).cyl(0.4, 0.55, 0.34, "#7c5436", 0, 0, 0);
    for (const s of [-1, 1]) cup.torus(0.36, 0.08, "#ffc93c", s * 0.8, 1.35, 0);
    const bar = (color, h) => new Kit().box(0.55, h, 0.55, color, 0, 0, 0, undefined, 0.08).build();
    return { cup: cup.build(), bar0: bar("#3b82f6", 1), bar1: bar("#22b573", 1.5), bar2: bar("#ff5a4f", 1.2) };
  },
});

export const buildChicken = () => {
  const k = new Kit().ball(0.42, "#fff6ea", 0, 0.55, 0, [0.85, 0.9, 1.15], 12).ball(0.25, "#fff6ea", 0, 1.02, 0.35, undefined, 10);
  k.ball(0.09, "#e02f3c", 0, 1.28, 0.33, [0.6, 1, 1.5], 7).ball(0.25, "#ece0d2", 0, 0.78, -0.48, [0.5, 1, 0.6], 8);
  k.add(new THREE.ConeGeometry(0.07, 0.2, 6), "#ff8a3c", [0, 1, 0.64], [HALF_PI, 0, 0]);
  for (const x of [-0.12, 0.12]) k.cyl(0.03, 0.03, 0.25, "#ff8a3c", x, 0, 0, undefined, 5).ball(0.035, "#2b2238", x * 1.1, 1.08, 0.56, undefined, 6);
  return k.build();
};

export const buildBalloon = () => {
  const k = new Kit();
  for (let i = 0; i < 12; i++) {
    const g = new THREE.SphereGeometry(4, 5, 16, (i / 12) * Math.PI * 2, Math.PI / 6);
    k.add(g, ["#ff5a4f", "#fff6ea", "#f7b731"][i % 3], [0, 6, 0], undefined, [1, 1.15, 1]);
  }
  for (const x of [-0.8, 0.8]) for (const z of [-0.8, 0.8]) k.cyl(0.03, 0.03, 2.6, "#7c5436", x, 0.6, z, undefined, 5);
  return k.box(2, 1.2, 2, "#c8935f", 0, -0.6, 0).box(2.2, 0.2, 2.2, "#a06f42", 0, 0.5, 0).build();
};

export const buildDolphin = () => {
  const fin = leafShape(0.6, 0.8);
  return new Kit()
    .ball(0.8, "#7c9cc9", 0, 0, 0, [0.8, 0.85, 2.3], 16).ball(0.7, "#e6eef9", 0, -0.18, 0.15, [0.75, 0.75, 2.1], 14)
    .ball(0.3, "#7c9cc9", 0, -0.08, 1.95, [0.6, 0.5, 1.4], 10)
    .extrude(fin, 0.08, "#6b8bb8", 0.04, 0.5, -0.1, [0, HALF_PI, 0]).extrude(fin, 0.06, "#6b8bb8", 0, 0, -1.7, [-HALF_PI, 0, 0.7]).extrude(fin, 0.06, "#6b8bb8", 0, 0, -1.7, [-HALF_PI, 0, -0.7])
    .build();
};

export const buildIslet = () => {
  const tree = palm();
  const k = new Kit().ball(7, "#f7d9a8", 0, -1.4, 0, [1.3, 0.28, 1], 20).ball(5, "#8fd873", 0, -0.7, 0, [1.25, 0.3, 0.95], 18);
  k.stamp(tree, -2, 0.5, 0, 0.5, 1.1).stamp(tree, 1.6, 0.6, 0.8, 2.6, 0.9).stamp(tree, 0.4, 0.6, -1.6, 4, 1);
  tree.parts.forEach((part) => part.dispose());
  return k.build();
};

export const buildBird = () =>
  new Kit().ball(0.22, "#ffffff", 0, 0, 0, [0.7, 0.6, 1.8], 8).box(0.9, 0.05, 0.32, "#ffffff", 0.5, 0, 0, [0, 0, 0.35], 0.02).box(0.9, 0.05, 0.32, "#ffffff", -0.5, 0, 0, [0, 0, -0.35], 0.02).build();

// Island surface: flat, then sloping into the sea near the coast
export const buildGround = () => {
  const rings = [0, 0.25, 0.5, 0.75, 0.9, 0.94, 0.98, 1.03, 1.12];
  const heights = [0, 0, 0, 0, 0, -0.12, -0.42, -0.95, -2.2];
  const segments = 96;
  const positions = [];
  const uvs = [];
  const index = [];
  rings.forEach((ratio, i) => {
    for (let j = 0; j <= segments; j++) {
      const angle = (j / segments) * Math.PI * 2;
      const x = Math.cos(angle) * coast(angle) * ratio;
      const z = Math.sin(angle) * coast(angle) * ratio;
      positions.push(x, heights[i], z);
      uvs.push(x / GROUND_SIZE + 0.5, 0.5 - z / GROUND_SIZE);
      if (i && j) {
        const a = i * (segments + 1) + j;
        const b = a - segments - 1;
        index.push(a, a - 1, b, b, a - 1, b - 1);
      }
    }
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  g.setIndex(index);
  g.computeVertexNormals();
  return g;
};

// Sand, grass, paths and parking spots are painted on a canvas
export const paintGround = (size) => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const unit = size / GROUND_SIZE;
  ctx.fillStyle = "#f7d9a8";
  ctx.fillRect(0, 0, size, size);
  ctx.setTransform(unit, 0, 0, unit, size / 2, size / 2);
  const outline = (ratio, wobble) => {
    ctx.beginPath();
    for (let j = 0; j <= 160; j++) {
      const angle = (j / 160) * Math.PI * 2;
      const r = coast(angle) * (ratio + wobble * Math.sin(angle * 13) + wobble * Math.sin(angle * 7 + 1));
      ctx.lineTo(Math.cos(angle) * r, Math.sin(angle) * r);
    }
    ctx.closePath();
  };
  outline(1, 0);
  ctx.lineWidth = 4;
  ctx.strokeStyle = "#e6bf8c";
  ctx.stroke();
  outline(0.875, 0.008);
  ctx.fillStyle = "#c2e07e";
  ctx.fill();
  outline(0.85, 0.01);
  ctx.fillStyle = "#8fd873";
  ctx.fill();
  ctx.save();
  ctx.clip();
  for (let i = 0; i < 480; i++) {
    ctx.fillStyle = i % 2 ? "rgba(108,196,98,0.35)" : "rgba(176,230,130,0.35)";
    ctx.beginPath();
    ctx.ellipse((random() - 0.5) * 130, (random() - 0.5) * 110, 1 + random() * 3.5, 0.6 + random() * 2, random() * 3, 0, 7);
    ctx.fill();
  }
  ctx.restore();

  // Football pitch
  const { x: px, z: pz, width: pw, depth: pd } = PITCH;
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = i % 2 ? "#7bcb64" : "#8bd873";
    ctx.fillRect(px - pw / 2 + (i * pw) / 6, pz - pd / 2, pw / 6, pd);
  }
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 0.22;
  ctx.strokeRect(px - pw / 2, pz - pd / 2, pw, pd);
  ctx.beginPath();
  ctx.moveTo(px, pz - pd / 2);
  ctx.lineTo(px, pz + pd / 2);
  ctx.moveTo(px + 1.8, pz);
  ctx.arc(px, pz, 1.8, 0, 7);
  ctx.stroke();
  for (const side of [-1, 1]) ctx.strokeRect(px + side * (pw / 2 - 1.1) - 1.1, pz - 2.8, 2.2, 5.6);

  // Bare soil below the coffee, the camp and the chickens
  ctx.fillStyle = "#c79a68";
  for (let row = 0; row < 4; row++) ctx.fillRect(COFFEE.x - 6.2, COFFEE.z - 4.8 + row * 2.6, 12.4, 1.6);
  for (const [spot, r] of [[CAMP, 5], [{ x: COOP.x, z: COOP.z }, 4.6]]) {
    ctx.beginPath();
    ctx.ellipse(spot.x, spot.z, r, r * 0.85, 0, 0, 7);
    ctx.fillStyle = "#eecb95";
    ctx.fill();
  }

  const trace = (points) => points.forEach((p, i) => (i ? ctx.lineTo(p.x, p.z) : ctx.moveTo(p.x, p.z)));
  const drawPaths = (width, color) => {
    ctx.strokeStyle = ctx.fillStyle = color;
    ctx.lineCap = ctx.lineJoin = "round";
    ROADS.forEach((road, i) => {
      ctx.lineWidth = i < 3 ? width : width * 0.7;
      ctx.beginPath();
      trace(road);
      ctx.stroke();
    });
    ctx.beginPath();
    ctx.arc(0, 3, 6 + width / 2, 0, 7);
    ctx.fill();
    [...STATIONS.map((s) => [s, 3]), ...STOPS.map((s) => [s, 1.6])].forEach(([{ x, z }, r]) => {
      ctx.beginPath();
      ctx.arc(x, z, r + width / 2, 0, 7);
      ctx.fill();
    });
  };
  drawPaths(5.4, "#eebb78");
  drawPaths(4.7, "#ffe0a8");
  ctx.setLineDash([1.2, 1.8]);
  ctx.lineWidth = 0.22;
  ctx.strokeStyle = "#fff3dc";
  ctx.beginPath();
  trace(ROADS[0]);
  ctx.stroke();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
};
