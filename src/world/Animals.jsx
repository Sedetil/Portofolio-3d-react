import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { COOP, ELEPHANTS } from "./layout";
import { emitSound, honkStrength } from "./game";
import {
  buildBalloon, buildBird, buildBoat, buildChicken, buildDolphin, buildEar, buildElephant, buildIslet,
} from "./models";
import { solidMaterial } from "./materials";

// Jumps and flaps its ears when the car honks
const Elephant = ({ game, spot }) => {
  const ref = useRef();
  const leftEar = useRef();
  const rightEar = useRef();
  const body = useMemo(buildElephant, []);
  const ear = useMemo(buildEar, []);
  useFrame(() => {
    const since = game.time - game.honkedAt;
    const strength = honkStrength(game, spot.x, spot.z, 26);
    const isExcited = since < 1.5 && strength > 0;
    ref.current.position.y = isExcited ? Math.abs(Math.sin(since * 6.3)) * 1.6 * (1 - since / 1.5) : 0;
    ref.current.rotation.y = spot.turn + Math.sin(game.time * 0.7 + spot.x) * 0.08;
    const flap = 0.45 + Math.sin(game.time * (isExcited ? 18 : 2.2)) * 0.25;
    leftEar.current.rotation.y = flap;
    rightEar.current.rotation.y = Math.PI - flap;
  });
  return (
    <group ref={ref} position={[spot.x, 0, spot.z]} scale={spot.size}>
      <mesh geometry={body} material={solidMaterial} castShadow />
      <mesh ref={leftEar} geometry={ear} material={solidMaterial} position={[0.62, 2.5, 1.45]} castShadow />
      <mesh ref={rightEar} geometry={ear} material={solidMaterial} position={[-0.62, 2.5, 1.45]} castShadow />
    </group>
  );
};

const wrapAngle = (angle) => Math.atan2(Math.sin(angle), Math.cos(angle));

// Wander around the coop and run from the car
const Chickens = ({ game }) => {
  const ref = useRef();
  const geometry = useMemo(buildChicken, []);
  const flock = useMemo(
    () =>
      Array.from({ length: 6 }, (_, i) => ({
        x: COOP.x + Math.cos(i) * 2.6, z: COOP.z + 0.6 + Math.sin(i * 2) * 2, turn: i, goal: i, wait: i * 0.6,
      })),
    []
  );
  const cluckedAt = useRef(-10);
  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    flock.forEach((hen, i) => {
      const dx = hen.x - game.car.x;
      const dz = hen.z - game.car.z;
      const isScared = Math.hypot(dx, dz) < 5;
      if (isScared && Math.abs(game.car.speed) > 1 && game.time - cluckedAt.current > 1.1) {
        cluckedAt.current = game.time;
        emitSound(game, "chicken", 0.9, hen.x, hen.z);
      }
      hen.wait -= dt;
      const homeX = COOP.x - hen.x;
      const homeZ = COOP.z + 0.6 - hen.z;
      if (isScared) hen.goal = Math.atan2(dx, dz) + Math.sin(i * 3) * 0.5;
      else if (Math.hypot(homeX, homeZ) > 3.8) hen.goal = Math.atan2(homeX, homeZ);
      else if (hen.wait < 0) {
        hen.goal = Math.random() * Math.PI * 2;
        hen.wait = 1.5 + Math.random() * 2.5;
      }
      hen.turn += wrapAngle(hen.goal - hen.turn) * (1 - Math.exp(-8 * dt));
      const speed = isScared ? 7 : hen.wait > 1.5 ? 1 : 0;
      hen.x += Math.sin(hen.turn) * speed * dt;
      hen.z += Math.cos(hen.turn) * speed * dt;

      const since = game.time - game.honkedAt;
      const honkHop = since < 0.7 ? Math.sin((since / 0.7) * Math.PI) * 2.4 * honkStrength(game, hen.x, hen.z, 18) : 0;
      const mesh = ref.current.children[i];
      mesh.position.set(hen.x, honkHop + Math.abs(Math.sin(game.time * (isScared ? 20 : 9) + i)) * 0.12 * Math.min(speed, 2), hen.z);
      mesh.rotation.y = hen.turn;
    });
  });
  return (
    <group ref={ref}>
      {flock.map((_, i) => <mesh key={i} geometry={geometry} material={solidMaterial} castShadow />)}
    </group>
  );
};

const Dolphins = () => {
  const ref = useRef();
  const geometry = useMemo(buildDolphin, []);
  useFrame(({ clock }) => {
    ref.current.children.forEach((dolphin, i) => {
      const t = (clock.elapsedTime * 0.32 + i * 0.17) % 1.6;
      const angle = Math.min(t, 1) * Math.PI;
      dolphin.visible = t < 1;
      dolphin.position.set(-26 + i * 24 + t * 10, -1.6 + Math.sin(angle) * 5, -74 - i * 5);
      dolphin.rotation.set(-Math.cos(angle) * 1.1, Math.PI / 2, 0, "YXZ");
    });
  });
  return (
    <group ref={ref}>
      {[0, 1, 2].map((i) => <mesh key={i} geometry={geometry} material={solidMaterial} scale={1.3} />)}
    </group>
  );
};

const Birds = () => {
  const ref = useRef();
  const geometry = useMemo(buildBird, []);
  useFrame(({ clock }) => {
    ref.current.children.forEach((bird, i) => {
      const angle = clock.elapsedTime * 0.22 + i * 0.28 + (i > 3 ? 3 : 0);
      bird.position.set(Math.cos(angle) * (30 + i), 15 + (i % 3) + Math.sin(angle * 3), Math.sin(angle) * 20 - 48);
      bird.rotation.set(0, -angle, Math.sin(clock.elapsedTime * 7 + i) * 0.25);
      bird.scale.set(1, 1 + Math.sin(clock.elapsedTime * 7 + i), 1);
    });
  });
  return (
    <group ref={ref}>
      {Array.from({ length: 8 }, (_, i) => <mesh key={i} geometry={geometry} material={solidMaterial} />)}
    </group>
  );
};

const Horizon = () => {
  const balloon = useRef();
  const boats = useRef();
  const balloonGeometry = useMemo(buildBalloon, []);
  const boat = useMemo(buildBoat, []);
  const islet = useMemo(buildIslet, []);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    balloon.current.position.set(Math.sin(t * 0.05) * 45 - 12, 15 + Math.sin(t * 0.4) * 1.4, -52 + Math.cos(t * 0.05) * 12);
    boats.current.children.forEach((ref, i) => {
      ref.position.set(((t * (1.2 + i * 0.5) + i * 70) % 220) - 110, -0.5 + Math.sin(t + i) * 0.15, -82 - i * 16);
      ref.rotation.z = Math.sin(t * 0.9 + i) * 0.06;
    });
  });
  return (
    <>
      <mesh ref={balloon} geometry={balloonGeometry} material={solidMaterial} />
      <group ref={boats}>
        {[0, 1, 2].map((i) => <mesh key={i} geometry={boat} material={solidMaterial} scale={2.2} />)}
      </group>
      {[[-62, -88, 1.5], [-104, -40, 1.7], [98, -62, 1.6]].map(([x, z, size]) => (
        <mesh key={x} geometry={islet} material={solidMaterial} position={[x, -0.3, z]} scale={size} rotation={[0, x, 0]} />
      ))}
    </>
  );
};

const Animals = ({ game }) => (
  <>
    {ELEPHANTS.map((spot) => <Elephant key={spot.x} game={game} spot={spot} />)}
    <Chickens game={game} />
    <Dolphins />
    <Birds />
    <Horizon />
  </>
);

export default Animals;
