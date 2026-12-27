import * as THREE from "three";

// Everything about where things are. The island is flat, x is right and z is
// towards the visitor.
export const COAST = { a: 66, b: 56 };
export const GROUND_SIZE = 166;

// The same shape is repeated in the water shader in Nature.jsx
export const coast = (angle) => {
  const c = Math.cos(angle) / COAST.a;
  const s = Math.sin(angle) / COAST.b;
  return (
    (1 + 0.05 * Math.sin(3 * angle + 1) + 0.035 * Math.sin(5 * angle + 2.3)) /
    Math.sqrt(c * c + s * s)
  );
};

// 0 in the middle of the island, 1 at the coast
export const coastRatio = (x, z) => Math.hypot(x, z) / coast(Math.atan2(z, x));

export const SPAWN = { x: 0, z: 13, heading: Math.PI };

// (x, z) is the parking ring; the billboard stands behind it
export const STATIONS = [
  { slug: "barokah-optik", x: -30, z: 4, color: "#2bb3a8" },
  { slug: "aniwantv", x: -24, z: -21, color: "#8b5cf6" },
  { slug: "pt-fortis-fortuna-adiyat", x: 24, z: -21, color: "#3b82f6" },
  { slug: "egg-master", x: 30, z: 4, color: "#f59e0b" },
  { slug: "wanzzstore", x: 25, z: 31, color: "#ef5da8" },
  { slug: "task-master", x: -25, z: 31, color: "#22b573" },
];
// Smaller stops for the other pages
export const STOPS = [
  { slug: "about", x: -13, z: 20, color: "#246fdd" },
  { slug: "contact", x: 13, z: 20, color: "#e5533d" },
  { slug: "statistic", x: -11, z: -31, color: "#d9930d" },
];
export const PLACES = [...STATIONS, ...STOPS];
export const BOARD_OFFSET = -4.6;
export const RING_RADIUS = 3.6;
export const STOP_RADIUS = 2.6;

export const GATE = { x: 0, z: -11 };
export const LIGHTHOUSE = { x: 56, z: -10 };
export const PIER = { x: 0, z: 53 };
export const ELEPHANTS = [
  { x: 11, z: -32, size: 1, turn: -0.35 },
  { x: 14.6, z: -30.4, size: 0.55, turn: -0.7 },
];
export const HOUSES = [
  { x: -17, z: -41, turn: 0.3, color: "#c8323c" },
  { x: -6, z: -45, turn: 0.08, color: "#2f7f86" },
  { x: 6, z: -45, turn: -0.08, color: "#c8323c" },
  { x: 17.5, z: -41, turn: -0.3, color: "#2f7f86" },
];
export const STALLS = [
  { x: -12.5, z: -3.6, turn: 0.25, color: "#e5533d", sign: "KOPI" },
  { x: 12.5, z: -3.6, turn: -0.25, color: "#22b573", sign: "BUAH" },
];
export const PITCH = { x: -46, z: 13, width: 15, depth: 11 };
export const LANE = { x: 47, z: 15, width: 4.6, depth: 19 };
export const COFFEE = { x: -46, z: -17 };
export const CAMP = { x: 43, z: -28 };
export const COOP = { x: 41, z: -5 };
export const UMBRELLAS = [[-10, 46.5], [-15.5, 45.5], [10, 46.5], [15.5, 45.5]].map(([x, z], i) => ({
  x, z, color: ["#ff5a4f", "#3b82f6", "#22b573", "#f7b731"][i],
}));

// Wedges the car can jump from. turn is the direction the ramp rises to.
export const RAMPS = [
  { x: 0, z: 42.5, turn: 0 },
  { x: -39, z: -7, turn: Math.PI },
  { x: 36, z: 17, turn: 0 },
].map((ramp) => ({ ...ramp, width: 3.8, length: 5.4, height: 1.9 }));

export const rampHeight = (x, z) => {
  for (const r of RAMPS) {
    const dx = x - r.x;
    const dz = z - r.z;
    const along = dx * Math.sin(r.turn) + dz * Math.cos(r.turn);
    const across = dx * Math.cos(r.turn) - dz * Math.sin(r.turn);
    if (Math.abs(along) <= r.length / 2 && Math.abs(across) <= r.width / 2) {
      return (along / r.length + 0.5) * r.height;
    }
  }
  return 0;
};

const toCurve = (points, isClosed) =>
  new THREE.CatmullRomCurve3(points.map(([x, z]) => new THREE.Vector3(x, 0, z)), isClosed);

const LOOP = toCurve([[0, -32], [24, -22], [33, 4], [25, 31], [0, 34], [-25, 31], [-33, 4], [-24, -22]], true);
// Lists of points: the big loop first, then the roads that branch off it
export const ROADS = [
  LOOP.getPoints(160),
  toCurve([[0, 52], [0, 20], [0, -32]]).getPoints(40),
  toCurve([[-32, 4], [-16, 2.5], [0, 2], [16, 2.5], [32, 4]]).getPoints(40),
  toCurve([[-13, 20], [0, 22], [13, 20]]).getPoints(20),
  toCurve([[-32, 6], [-38, 11], [-46, 13]]).getPoints(16),
  toCurve([[32, 6], [38, 16], [47, 25]]).getPoints(16),
  toCurve([[24, -22], [34, -26], [40, -25]]).getPoints(16),
  toCurve([[-24, -22], [-34, -20], [-39, -17]]).getPoints(16),
  toCurve([[-16, -36], [0, -39.5], [16, -36]]).getPoints(20),
  toCurve([[0, -32], [0, -39.5]]).getPoints(4),
];

const roadPoints = ROADS.flat();
const isOffRoad = (x, z, margin) => roadPoints.every((p) => Math.hypot(p.x - x, p.z - z) > margin);

const TAKEN = [
  ...STATIONS.map(({ x, z }) => ({ x, z: z - 2, r: 7.5 })),
  ...STOPS.map(({ x, z }) => ({ x, z: z - 2, r: 5 })),
  ...HOUSES.map(({ x, z }) => ({ x, z, r: 5 })),
  ...STALLS.map(({ x, z }) => ({ x, z, r: 3.4 })),
  ...ELEPHANTS.map(({ x, z }) => ({ x, z, r: 4 })),
  ...RAMPS.map(({ x, z }) => ({ x, z, r: 9 })),
  { ...GATE, r: 7 }, { ...LIGHTHOUSE, r: 5 }, { ...PITCH, r: 11 }, { ...COFFEE, r: 9 },
  { ...CAMP, r: 7.5 }, { ...COOP, r: 6 }, { x: 0, z: 5, r: 13.5 },
  ...[-6, 0, 6].map((dz) => ({ x: LANE.x, z: LANE.z + dz, r: 5.5 })),
];

// The camera looks from the front, so nothing tall may stand there
const hidesPlace = (x, z) =>
  [...PLACES, PITCH, COFFEE, CAMP, COOP].some((s) => Math.abs(x - s.x) < 8 && z > s.z - 2 && z < s.z + 17) ||
  (Math.abs(x) < 9 && z > 10);

// Small seeded generator so the scenery is the same on every visit
const createRandom = (seed) => () => {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
};
export const random = createRandom(20251);

const planted = [];
const scatter = (count, [minRatio, maxRatio], { gap, road, isTall }) => {
  const spots = [];
  for (let tries = 0; spots.length < count && tries < 6000; tries++) {
    const angle = random() * Math.PI * 2;
    const r = coast(angle) * Math.sqrt(minRatio ** 2 + random() * (maxRatio ** 2 - minRatio ** 2));
    const x = Math.cos(angle) * r;
    const z = Math.sin(angle) * r;
    if (TAKEN.some((t) => Math.hypot(t.x - x, t.z - z) < t.r) || !isOffRoad(x, z, road)) continue;
    if (isTall && hidesPlace(x, z)) continue;
    if (planted.some((s) => Math.hypot(s.x - x, s.z - z) < Math.min(gap, s.gap + 1))) continue;
    const spot = { x, z, gap, size: 0.85 + random() * 0.4, turn: random() * Math.PI * 2 };
    spots.push(spot);
    planted.push(spot);
  }
  return spots;
};

export const PALMS = scatter(38, [0.8, 0.93], { gap: 4.2, road: 4, isTall: true });
export const TREES = scatter(30, [0.15, 0.8], { gap: 4.5, road: 4.2, isTall: true });
export const ROCKS = scatter(18, [0.88, 0.97], { gap: 5, road: 5 });
export const BUSHES = scatter(75, [0.12, 0.86], { gap: 2.4, road: 3.4 });
export const LAMPS = STATIONS.flatMap(({ x, z }) => [
  { x: x - 4.6, z: z + 1.4 },
  { x: x + 4.6, z: z + 1.4 },
]);

// Golden coins to collect, most of them along the road
export const COINS = [
  ...[0.04, 0.065, 0.19, 0.31, 0.44, 0.56, 0.69, 0.81, 0.94, 0.97].map((t) => LOOP.getPointAt(t)),
  { x: 0, z: 58 }, { x: 0, z: 30 }, { x: -15.5, z: 2.5 }, { x: 15.5, z: 2.5 },
  { x: 0, z: -40 }, { x: 11, z: -38.5 }, { x: -11, z: -38.5 }, { x: 51, z: -14 }, { x: 39, z: -23 },
  { x: -46, z: 21.5 }, { x: -37.5, z: -17 }, { x: 47, z: 28 }, { x: -39, z: -11.5, y: 2.6 }, { x: 36, z: 22, y: 2.6 },
].map(({ x, z, y = 0 }) => ({ x, z, y }));

// Circles the car and loose objects cannot pass through
export const OBSTACLES = [
  ...PALMS.map(({ x, z }) => ({ x, z, r: 0.45 })),
  ...TREES.map(({ x, z }) => ({ x, z, r: 0.5 })),
  ...ROCKS.map(({ x, z, size }) => ({ x, z, r: size })),
  ...LAMPS.map(({ x, z }) => ({ x, z, r: 0.25 })),
  ...STATIONS.flatMap(({ x, z }) =>
    [-3, -1.5, 0, 1.5, 3, 4.8].map((dx) => ({ x: x + dx - 0.6, z: z + BOARD_OFFSET, r: 0.9 }))
  ),
  ...STOPS.map(({ x, z }) => ({ x, z: z + BOARD_OFFSET, r: 1.8 })),
  ...HOUSES.map(({ x, z }) => ({ x, z, r: 3.1 })),
  ...STALLS.map(({ x, z }) => ({ x, z, r: 1.7 })),
  ...ELEPHANTS.map(({ x, z, size }) => ({ x, z, r: 1.7 * size })),
  ...UMBRELLAS.map(({ x, z }) => ({ x, z, r: 0.3 })),
  ...[-1, 1].flatMap((side) =>
    [-2, 2].map((dz) => ({ x: PITCH.x + side * (PITCH.width / 2), z: PITCH.z + dz, r: 0.15 }))
  ),
  { x: GATE.x - 4.2, z: GATE.z, r: 1.1 },
  { x: GATE.x + 4.2, z: GATE.z, r: 1.1 },
  { x: LIGHTHOUSE.x, z: LIGHTHOUSE.z, r: 2.3 },
  { x: CAMP.x, z: CAMP.z, r: 0.9 },
  { x: CAMP.x - 3.8, z: CAMP.z - 2.4, r: 1.7 },
  { x: CAMP.x + 3.8, z: CAMP.z - 2.4, r: 1.7 },
  { x: COOP.x, z: COOP.z - 3.4, r: 1.6 },
];
