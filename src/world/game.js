import * as THREE from "three";
import {
  BOARD_OFFSET, COINS, COOP, ELEPHANTS, LANE, OBSTACLES, PIER, PITCH, PLACES, RING_RADIUS, SPAWN, STATIONS, STOP_RADIUS,
  coastRatio, rampHeight,
} from "./layout";

const GRAVITY = 24;
const CAR_RADIUS = 1.15;
const HONK_RADIUS = 15;
const UP = new THREE.Vector3(0, 1, 0);
const axis = new THREE.Vector3();
const spin = new THREE.Quaternion();

const createBody = (id, type, x, z, options) => ({
  id, type,
  home: new THREE.Vector3(x, options.y ?? options.half[1], z),
  position: new THREE.Vector3(x, options.y ?? options.half[1], z),
  velocity: new THREE.Vector3(),
  angular: new THREE.Vector3(),
  rotation: new THREE.Quaternion(),
  isAwake: false,
  mass: 1,
  ...options,
});

// Letters, eggs, coconuts and other things the car can knock over
const createBodies = () => {
  const bodies = [];
  const put = (type, x, z, options) => bodies.push(createBody(bodies.length, type, x, z, options));
  const cube = { half: [0.95, 0.95, 0.95], r: 1.05 };
  [..."ALWAN"].forEach((letter, i) => put("letter", (i - 2) * 2.5, 3, { ...cube, letter }));

  const ball = { half: [0.42, 0.42, 0.42], r: 0.42, isBall: true };
  const at = (slug) => STATIONS.find((s) => s.slug === slug);
  const egg = at("egg-master");
  [[-4, 3.5], [-3, 4.6], [-4.6, 5], [4.2, 4.4], [5, 3.2]].forEach(([x, z]) => put("egg", egg.x + x, egg.z + z, ball));
  [[-8.5, 11], [-9.6, 11.8], [8.5, 11], [9.6, 11.8], [-7, -7.5], [7, -7.5], [-34.5, 9.5], [-21, -14], [-20, 25]].forEach(([x, z]) => put("coconut", x, z, ball));
  const crate = { half: [0.6, 0.6, 0.6], r: 0.7 };
  [[-3.8, 47.6], [-3.6, 49.2], [3.8, 48], [-28, -15], [36, -21]].forEach(([x, z]) => put("crate", x, z, crate));
  put("crate", -3.7, 48.4, { ...crate, y: 1.8 });
  const office = at("pt-fortis-fortuna-adiyat");
  [-4.2, -2.6, 2.6, 4.2].forEach((x) => put("cone", office.x + x, office.z + 5, { half: [0.42, 0.55, 0.42], r: 0.45 }));
  const store = at("wanzzstore");
  [[-4.4, -1], [-5, 0.4], [4.8, -1.5], [5.2, 0]].forEach(([x, z]) => put("coin", store.x + x, store.z + z, { half: [0.5, 0.09, 0.5], r: 0.5 }));

  put("football", PITCH.x, PITCH.z, { half: [0.75, 0.75, 0.75], r: 0.75, isBall: true });
  const pinZ = LANE.z - LANE.depth / 2 + 1.6;
  for (let row = 0; row < 4; row++) {
    for (let i = 0; i <= row; i++) {
      put("pin", LANE.x + (i - row / 2) * 1.02, pinZ + (3 - row) * 0.88, { half: [0.28, 0.8, 0.28], r: 0.32 });
    }
  }
  put("bowling", LANE.x, LANE.z + 4, { half: [0.75, 0.75, 0.75], r: 0.75, isBall: true, mass: 6 });
  return bodies;
};

export const createGame = () => ({
  car: {
    x: SPAWN.x, z: SPAWN.z, y: 0, vy: 0, vx: 0, vz: 0,
    heading: SPAWN.heading, speed: 0, steer: 0, roll: 0, pitch: 0,
  },
  bodies: createBodies(),
  keys: new Set(),
  stick: { x: 0, z: 0, power: 0 },
  near: null,
  hasStarted: false,
  honkedAt: -10,
  honkFrom: { x: 0, z: 0 },
  splashedAt: -10,
  bumpedAt: -10,
  coins: COINS.map((coin) => ({ ...coin, isTaken: false })),
  goals: 0,
  confetti: { at: -10, x: 0, y: 0, z: 0 },
  ground: 0,
  // Messages and sounds for the page to pick up
  events: [],
  time: 0,
});

// Tells the page to play a sound; louder when it is hard and close to the car
export const emitSound = (game, name, strength, x = game.car.x, z = game.car.z) => {
  const dx = x - game.car.x;
  const volume = Math.min(1, strength) * Math.max(0, 1 - Math.hypot(dx, z - game.car.z) / 32);
  if (volume > 0.04) game.events.push({ type: "sound", name, volume, pan: dx / 16 });
};

const HIT_SOUNDS = { coin: "metal" };
const emitHit = (game, body, speed) =>
  emitSound(game, HIT_SOUNDS[body.type] ?? body.type, 0.25 + speed / 14, body.position.x, body.position.z);

const readInput = ({ keys, stick, car }) => {
  let throttle = 0;
  let steer = 0;
  if (keys.has("ArrowUp") || keys.has("KeyW")) throttle += 1;
  if (keys.has("ArrowDown") || keys.has("KeyS")) throttle -= 1;
  if (keys.has("ArrowLeft") || keys.has("KeyA")) steer += 1;
  if (keys.has("ArrowRight") || keys.has("KeyD")) steer -= 1;
  if (stick.power > 0) {
    // Push the stick where the car should go on screen
    const diff = Math.atan2(stick.x, stick.z) - car.heading;
    const turn = Math.atan2(Math.sin(diff), Math.cos(diff));
    steer = THREE.MathUtils.clamp(turn * 1.8, -1, 1);
    throttle = stick.power * (Math.abs(turn) > 1.6 ? 0.55 : 1);
  }
  return { throttle, steer, isBoosting: keys.has("ShiftLeft") || keys.has("ShiftRight") };
};

const canDriveAt = (x, z, y) =>
  (coastRatio(x, z) < 0.955 || (Math.abs(x - PIER.x) < 1.5 && z > 0 && z < PIER.z + 7)) &&
  // The high end of a ramp is a wall unless the car is up in the air
  rampHeight(x, z) < y + 0.6;

const stepCar = (game, dt) => {
  const { car } = game;
  const { throttle, steer, isBoosting } = readInput(game);
  const topSpeed = isBoosting ? 25 : 17;

  if (throttle > 0) car.speed += (car.speed < 0 ? 38 : 20) * throttle * dt;
  else if (throttle < 0) car.speed += (car.speed > 0 ? 34 : 11) * throttle * dt;
  else car.speed *= Math.exp(-1.9 * dt);
  car.speed = THREE.MathUtils.clamp(car.speed, -7, topSpeed * (game.stick.power || 1));
  if (!throttle && Math.abs(car.speed) < 0.05) car.speed = 0;

  car.steer = THREE.MathUtils.damp(car.steer, steer, 9, dt);
  const grip = Math.min(1, Math.abs(car.speed) / 5) * Math.sign(car.speed);
  car.heading += car.steer * 2.7 * grip * dt;

  // The body keeps sliding a little before it follows the wheels
  const blend = 1 - Math.exp(-7 * dt);
  car.vx += (Math.sin(car.heading) * car.speed - car.vx) * blend;
  car.vz += (Math.cos(car.heading) * car.speed - car.vz) * blend;

  const nx = car.x + car.vx * dt;
  const nz = car.z + car.vz * dt;
  if (canDriveAt(nx, nz, car.y)) {
    car.x = nx;
    car.z = nz;
  } else {
    // Slide along the water's edge
    if (Math.abs(car.speed) > 5 && coastRatio(nx, nz) > 0.95 && game.time - game.splashedAt > 0.8) {
      game.splashedAt = game.time;
      emitSound(game, "splash", Math.abs(car.speed) / 14);
    }
    if (canDriveAt(nx, car.z, car.y)) car.x = nx;
    else if (canDriveAt(car.x, nz, car.y)) car.z = nz;
    car.speed *= Math.exp(-6 * dt);
  }

  for (const o of OBSTACLES) {
    const dx = car.x - o.x;
    const dz = car.z - o.z;
    const min = o.r + CAR_RADIUS;
    const d2 = dx * dx + dz * dz;
    if (d2 >= min * min || d2 === 0) continue;
    const d = Math.sqrt(d2);
    car.x = o.x + (dx / d) * min;
    car.z = o.z + (dz / d) * min;
    const hit = -(car.vx * dx + car.vz * dz) / d;
    if (hit > 0) {
      if (hit > 2.5 && game.time - game.bumpedAt > 0.25) {
        game.bumpedAt = game.time;
        emitSound(game, "bump", hit / 12);
      }
      car.vx += (dx / d) * hit;
      car.vz += (dz / d) * hit;
      car.speed *= Math.max(0.2, 1 - hit * 0.12);
    }
  }

  car.vy -= GRAVITY * dt;
  car.y += car.vy * dt;
  const ground = rampHeight(car.x, car.z);
  const rise = (ground - game.ground) / dt;
  if (car.y <= ground) {
    if (car.vy < -5) emitSound(game, "land", -car.vy / 11);
    car.y = ground;
    // Climbing speed is kept, so the car takes off at the end of a ramp
    if (rise > 0) car.vy = Math.min(rise, 9);
    else car.vy = car.vy < -4 ? -car.vy * 0.3 : 0;
  }
  game.ground = ground;
  car.roll = THREE.MathUtils.damp(car.roll, car.steer * grip * 0.13, 8, dt);
  car.pitch = THREE.MathUtils.damp(car.pitch, -throttle * 0.06 - THREE.MathUtils.clamp(car.vy * 0.05, -0.3, 0.34), 8, dt);
};

// How far the turned box reaches down from its center
const reachDown = (body) => {
  if (body.isBall) return body.r;
  let reach = 0;
  for (let i = 0; i < 3; i++) {
    axis.set(i === 0 ? 1 : 0, i === 1 ? 1 : 0, i === 2 ? 1 : 0).applyQuaternion(body.rotation);
    reach += Math.abs(axis.y) * body.half[i];
  }
  return reach;
};

// Turns a slow box so that its nearest face lies flat on the ground
const layFlat = (body, dt) => {
  let best = null;
  for (let i = 0; i < 3; i++) {
    axis.set(i === 0 ? 1 : 0, i === 1 ? 1 : 0, i === 2 ? 1 : 0).applyQuaternion(body.rotation);
    if (!best || Math.abs(axis.y) > Math.abs(best.y)) best = axis.clone();
  }
  if (best.y < 0) best.negate();
  spin.setFromUnitVectors(best, UP);
  const isFlat = best.y > 0.9999;
  body.rotation.premultiply(new THREE.Quaternion().slerp(spin, isFlat ? 1 : 1 - Math.exp(-9 * dt)));
  return isFlat;
};

const stepBody = (body, game, dt) => {
  const { car } = game;
  const { position: p, velocity: v, angular: w } = body;

  // Pushed by the front and back of the car
  for (const offset of [0.8, -0.8]) {
    const dx = p.x - (car.x + Math.sin(car.heading) * offset);
    const dz = p.z - (car.z + Math.cos(car.heading) * offset);
    const min = body.r + 0.95;
    const d2 = dx * dx + dz * dz;
    if (d2 >= min * min || p.y - body.r > car.y + 1.9) continue;
    const d = Math.sqrt(d2) || 1;
    const nx = dx / d;
    const nz = dz / d;
    p.x += nx * (min - d);
    p.z += nz * (min - d);
    const push = (car.vx - v.x) * nx + (car.vz - v.z) * nz;
    if (push > 0) {
      v.x += nx * push * 1.25;
      v.z += nz * push * 1.25;
      if (push > 2) {
        v.y += push * 0.38;
        emitHit(game, body, push);
      }
      w.set(nz * push * 0.7, (nx - nz) * push * 0.25, -nx * push * 0.7);
      car.speed *= 0.97;
    }
    body.isAwake = true;
  }
  if (!body.isAwake) return;

  v.y -= GRAVITY * dt;
  p.addScaledVector(v, dt);
  const turn = w.length();
  if (turn > 0.001) body.rotation.premultiply(spin.setFromAxisAngle(axis.copy(w).divideScalar(turn), turn * dt)).normalize();

  if (coastRatio(p.x, p.z) > 1.01) {
    // Lost at sea: drops back in at its old place
    if (p.y < -0.6 && !body.isSunk) {
      body.isSunk = true;
      emitSound(game, "splash", 0.7, p.x, p.z);
    }
    if (p.y < -4) {
      body.isSunk = false;
      p.copy(body.home);
      p.y += 7;
      v.set(0, 0, 0);
      w.set(0, 0, 0);
      body.rotation.identity();
    }
    return;
  }

  for (const o of OBSTACLES) {
    const dx = p.x - o.x;
    const dz = p.z - o.z;
    const min = o.r + body.r;
    const d2 = dx * dx + dz * dz;
    if (d2 >= min * min || d2 === 0) continue;
    const d = Math.sqrt(d2);
    p.x = o.x + (dx / d) * min;
    p.z = o.z + (dz / d) * min;
    const hit = (v.x * dx + v.z * dz) / d;
    if (hit < 0) {
      v.x -= (dx / d) * hit * 1.5;
      v.z -= (dz / d) * hit * 1.5;
    }
  }

  const reach = reachDown(body) + rampHeight(p.x, p.z);
  if (p.y > reach + 0.02) return;
  p.y = reach;
  if (v.y < -2) {
    if (v.y < -3.5) emitHit(game, body, -v.y * 0.45);
    v.y *= -0.35;
  }
  else v.y = 0;
  const friction = Math.exp(-(body.isBall ? 0.8 : 2.6) * dt);
  v.x *= friction;
  v.z *= friction;
  const speed = Math.hypot(v.x, v.z);
  if (body.isBall) {
    w.set(v.z / body.r, 0, -v.x / body.r);
    if (speed < 0.08 && v.y === 0) body.isAwake = false;
  } else {
    w.multiplyScalar(Math.exp(-3.5 * dt));
    if (speed < 2.5) {
      w.multiplyScalar(Math.exp(-10 * dt));
      if (layFlat(body, dt) && speed < 0.08 && v.y === 0) body.isAwake = false;
    }
  }
};

// A pin that is lying down sweeps a wider circle
const widthOf = (body) => {
  if (body.type !== "pin" || !body.isAwake) return body.r;
  axis.set(0, 1, 0).applyQuaternion(body.rotation);
  return axis.y < 0.8 ? 0.62 : body.r;
};

const separateBodies = (game) => {
  const { bodies } = game;
  for (let i = 0; i < bodies.length; i++) {
    for (let j = i + 1; j < bodies.length; j++) {
      const a = bodies[i];
      const b = bodies[j];
      if (!a.isAwake && !b.isAwake) continue;
      const dx = b.position.x - a.position.x;
      const dz = b.position.z - a.position.z;
      const min = (widthOf(a) + widthOf(b)) * 0.93;
      const d2 = dx * dx + dz * dz;
      if (d2 >= min * min || d2 === 0) continue;
      const dy = b.position.y - a.position.y;
      if (Math.abs(dy) > min * 0.9) continue;
      const d = Math.sqrt(d2);
      const nx = dx / d;
      const nz = dz / d;
      const gap = (min - d) / 2;
      a.position.x -= nx * gap;
      a.position.z -= nz * gap;
      b.position.x += nx * gap;
      b.position.z += nz * gap;
      const push = (a.velocity.x - b.velocity.x) * nx + (a.velocity.z - b.velocity.z) * nz;
      if (push > 0) {
        const share = (push * 1.6) / (a.mass + b.mass);
        a.velocity.x -= nx * share * b.mass;
        a.velocity.z -= nz * share * b.mass;
        b.velocity.x += nx * share * a.mass;
        b.velocity.z += nz * share * a.mass;
        // A solid hit knocks things over
        if (push > 1.5) {
          emitHit(game, b, push);
          if (!a.isBall) a.angular.set(-nz * push, 0, nx * push);
          if (!b.isBall) b.angular.set(nz * push, 0, -nx * push);
        }
      }
      // Tiny overlaps must not keep two resting objects awake forever
      if (push > 0.3 || gap > 0.02) a.isAwake = b.isAwake = true;
    }
  }
};

const celebrate = (game, x, y, z, text) => {
  game.confetti = { at: game.time, x, y, z };
  game.events.push({ type: "win", text });
};

const sendHome = (body) => {
  body.position.copy(body.home);
  body.velocity.set(0, 0, 0);
  body.angular.set(0, 0, 0);
  body.rotation.identity();
  body.isAwake = false;
};

const checkFootball = (game) => {
  const ball = game.bodies.find((body) => body.type === "football");
  const dx = Math.abs(ball.position.x - PITCH.x) - PITCH.width / 2;
  if (dx > 0.3 && dx < 2.4 && Math.abs(ball.position.z - PITCH.z) < 2 && ball.position.y < 2.2) {
    game.goals += 1;
    celebrate(game, ball.position.x, 2, ball.position.z, `Goal! ${game.goals} so far`);
    sendHome(ball);
  }
};

const checkBowling = (game) => {
  const pins = game.bodies.filter((body) => body.type === "pin");
  const fallen = pins.filter((pin) => {
    axis.set(0, 1, 0).applyQuaternion(pin.rotation);
    return axis.y < 0.7 || pin.position.distanceTo(pin.home) > 1.2;
  }).length;
  if (!fallen) return;
  game.bowledAt ??= game.time;
  if (game.time - game.bowledAt < 3.5) return;
  if (!game.isPinCounted) {
    game.isPinCounted = true;
    if (fallen === pins.length) celebrate(game, LANE.x, 2, LANE.z - 6, "Strike! All 10 pins down");
    else game.events.push({ type: "note", text: `${fallen} of ${pins.length} pins down` });
  }
  // Set up again once the car is out of the way
  const isClear = Math.hypot(game.car.x - LANE.x, game.car.z - (LANE.z - 7)) > 6;
  if (game.time - game.bowledAt < 6 || !isClear) return;
  pins.forEach(sendHome);
  sendHome(game.bodies.find((body) => body.type === "bowling"));
  game.bowledAt = undefined;
  game.isPinCounted = false;
};

const checkCoins = (game) => {
  const { car } = game;
  for (const coin of game.coins) {
    if (coin.isTaken || Math.hypot(coin.x - car.x, coin.z - car.z) > 2.1 || Math.abs(coin.y - car.y) > 2.6) continue;
    coin.isTaken = true;
    const count = game.coins.filter(({ isTaken }) => isTaken).length;
    game.events.push({ type: "coin", count });
    if (count === game.coins.length) celebrate(game, car.x, 3, car.z, "You found every coin!");
  }
};

export const stepGame = (game, delta) => {
  const dt = Math.min(delta, 0.05) / 2;
  game.time += dt * 2;
  for (let i = 0; i < 2; i++) {
    stepCar(game, dt);
    game.bodies.forEach((body) => stepBody(body, game, dt));
    separateBodies(game);
  }
  const { car } = game;
  const wasNear = game.near;
  game.near =
    PLACES.find((s) => {
      const radius = STATIONS.includes(s) ? RING_RADIUS : STOP_RADIUS;
      return Math.hypot(car.x - s.x, car.z - s.z) < radius + 0.6;
    }) ?? null;
  if (game.near && game.near !== wasNear) emitSound(game, "arrive", 1);
  checkCoins(game);
  checkFootball(game);
  checkBowling(game);
};

// Drops the car at a station, for visitors who would rather not drive
export const jumpTo = (game, station) => {
  Object.assign(game.car, {
    x: station.x, z: station.z + 0.6, y: 4, vy: 0, vx: 0, vz: 0, speed: 0, steer: 0, heading: Math.PI,
  });
  game.hasStarted = true;
};

export const nextStation = (game) => {
  const index = STATIONS.indexOf(STATIONS.includes(game.near) ? game.near : game.lastStation);
  game.lastStation = STATIONS[(index + 1) % STATIONS.length];
  jumpTo(game, game.lastStation);
};

// How strongly something at (x, z) feels the last honk, from 0 to 1
export const honkStrength = (game, x, z, radius = HONK_RADIUS) =>
  Math.max(0, 1 - Math.hypot(x - game.honkFrom.x, z - game.honkFrom.z) / radius);

export const honk = (game) => {
  const { car } = game;
  game.honkedAt = game.time;
  game.honkFrom = { x: car.x, z: car.z };
  if (car.y <= game.ground + 0.01) car.vy = 3.2;
  emitSound(game, "horn", 1);
  const [elephant] = ELEPHANTS;
  if (honkStrength(game, elephant.x, elephant.z, 24)) emitSound(game, "elephant", 1, elephant.x, elephant.z);
  if (honkStrength(game, COOP.x, COOP.z, 18)) emitSound(game, "chicken", 1, COOP.x, COOP.z);
  game.bodies.forEach((body) => {
    const strength = honkStrength(game, body.position.x, body.position.z);
    // Only from the ground, so pressing quickly does not lift things into the sky
    const isGrounded = body.position.y < reachDown(body) + rampHeight(body.position.x, body.position.z) + 0.15;
    if (!strength || !isGrounded || body.type === "pin") return;
    body.velocity.y = 5 + strength * 5;
    // Tips over and lands flat again without turning away from the visitor
    body.angular.set((Math.random() - 0.5) * 5 * strength, 0, (Math.random() - 0.5) * 5 * strength);
    body.isAwake = true;
  });
};

export const boardPosition = ({ x, z }) => [x - 0.9, 3.65, z + BOARD_OFFSET + 0.24];
