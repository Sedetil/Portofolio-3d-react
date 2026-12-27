import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { buildCarBody, buildCarLights, buildWheel } from "./models";
import { glowMaterial, softDot, solidMaterial, textTexture } from "./materials";

const WHEELS = [[-0.85, 1], [0.85, 1], [-0.85, -1], [0.85, -1]];
const DUST = 26;
const dummy = new THREE.Object3D();

const Dust = ({ game }) => {
  const ref = useRef();
  const puffs = useRef(Array.from({ length: DUST }, () => ({ life: 1, x: 0, y: 0, z: 0, size: 0 })));
  const wait = useRef(0);
  const cursor = useRef(0);
  useFrame((_, delta) => {
    const { car } = game;
    wait.current -= delta * Math.abs(car.speed);
    if (wait.current < 0 && Math.abs(car.speed) > 4 && car.y < game.ground + 0.1) {
      wait.current = 0.55;
      const side = cursor.current % 2 ? 0.7 : -0.7;
      Object.assign(puffs.current[cursor.current], {
        life: 0, y: car.y + 0.15, size: 0.16 + Math.random() * 0.14,
        x: car.x - Math.sin(car.heading) * 1.5 + Math.cos(car.heading) * side,
        z: car.z - Math.cos(car.heading) * 1.5 - Math.sin(car.heading) * side,
      });
      cursor.current = (cursor.current + 1) % DUST;
    }
    puffs.current.forEach((puff, i) => {
      puff.life = Math.min(1, puff.life + delta * 1.5);
      dummy.position.set(puff.x, puff.y + puff.life * 0.8, puff.z);
      dummy.scale.setScalar(Math.sin(puff.life * Math.PI) * puff.size * (1 + puff.life));
      dummy.updateMatrix();
      ref.current.setMatrixAt(i, dummy.matrix);
    });
    ref.current.instanceMatrix.needsUpdate = true;
  });
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, DUST]} frustumCulled={false}>
      <sphereGeometry args={[1, 8, 6]} />
      <meshStandardMaterial color="#ffe6c2" transparent opacity={0.5} />
    </instancedMesh>
  );
};

// Rings on the ground and a "Beep!" bubble, so every honk is visible
const HonkWave = ({ game }) => {
  const rings = useRef();
  const bubble = useRef();
  const label = useMemo(
    () => textTexture("Beep beep!", { width: 384, height: 112, size: 62, color: "#e5533d", background: "#ffffff", radius: 44 }),
    []
  );
  useFrame(() => {
    const since = game.time - game.honkedAt;
    rings.current.children.forEach((ring, i) => {
      const life = (since - i * 0.13) / 0.75;
      ring.visible = life > 0 && life < 1;
      ring.position.set(game.honkFrom.x, 0.12, game.honkFrom.z);
      ring.scale.setScalar(2 + life * 13);
      ring.material.opacity = (1 - life) * 0.8;
    });
    const { car } = game;
    const pop = Math.min(1, since / 0.12) * (since > 0.8 ? Math.max(0, 1 - (since - 0.8) / 0.2) : 1);
    bubble.current.visible = since < 1;
    bubble.current.position.set(car.x + 1.4, car.y + 3.5 + since * 0.5, car.z);
    bubble.current.scale.set(3.1 * pop, 0.9 * pop, 1);
  });
  return (
    <>
      <group ref={rings}>
        {[0, 1, 2].map((i) => (
          <mesh key={i} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.92, 1, 56]} />
            <meshBasicMaterial color="#ffffff" transparent depthWrite={false} toneMapped={false} />
          </mesh>
        ))}
      </group>
      <sprite ref={bubble}>
        <spriteMaterial map={label} depthTest={false} toneMapped={false} fog={false} />
      </sprite>
    </>
  );
};

const Car = ({ game }) => {
  const carRef = useRef();
  const bodyRef = useRef();
  const wheels = useRef([]);
  const turned = useRef(0);
  const [body, lights, wheel] = useMemo(() => [buildCarBody(), buildCarLights(), buildWheel()], []);

  useFrame((_, delta) => {
    const { car } = game;
    carRef.current.position.set(car.x, car.y, car.z);
    carRef.current.rotation.y = car.heading;
    const since = game.time - game.honkedAt;
    const squash = since < 0.4 ? Math.sin((since / 0.4) * Math.PI) * 0.1 : 0;
    const shake = Math.sin(game.time * 26) * 0.012 * Math.min(1, Math.abs(car.speed) / 8);
    bodyRef.current.position.y = 0.05 + shake;
    bodyRef.current.rotation.set(car.pitch, 0, car.roll);
    bodyRef.current.scale.set(1 + squash, 1 - squash, 1 + squash);
    turned.current += (car.speed / 0.42) * delta;
    wheels.current.forEach((ref, i) => {
      ref.rotation.set(turned.current, i < 2 ? car.steer * 0.5 : 0, 0, "YXZ");
    });
  });

  return (
    <>
      <group ref={carRef} scale={1.15}>
        <group ref={bodyRef}>
          <mesh geometry={body} material={solidMaterial} castShadow />
          <mesh geometry={lights} material={glowMaterial} />
        </group>
        {WHEELS.map(([x, z], i) => (
          <mesh
            key={i}
            ref={(ref) => (wheels.current[i] = ref ?? wheels.current[i])}
            geometry={wheel}
            material={solidMaterial}
            position={[x, 0.42, z]}
            castShadow
          />
        ))}
        {/* Headlight pool on the road */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.06, 4.4]} scale={[3.4, 6, 1]}>
          <planeGeometry />
          <meshBasicMaterial
            map={softDot()} color="#ffd890" transparent opacity={0.55} depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
      </group>
      <Dust game={game} />
      <HonkWave game={game} />
    </>
  );
};

export default Car;
