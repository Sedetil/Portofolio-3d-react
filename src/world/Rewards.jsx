import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { buildLoose } from "./models";
import { solidMaterial } from "./materials";

const PIECES = 90;
const COLORS = ["#ff5a4f", "#f7b731", "#22b573", "#3b82f6", "#ef5da8", "#ffffff"].map((c) => new THREE.Color(c));
const dummy = new THREE.Object3D();

const Coins = ({ game }) => {
  const ref = useRef();
  const geometry = useMemo(() => buildLoose.coin().rotateX(Math.PI / 2).scale(1.35, 1.35, 1.35), []);
  const sizes = useRef(game.coins.map(({ isTaken }) => (isTaken ? 0 : 1)));
  useFrame((_, delta) => {
    game.coins.forEach((coin, i) => {
      const size = THREE.MathUtils.damp(sizes.current[i], coin.isTaken ? 0 : 1, 9, delta);
      sizes.current[i] = size;
      dummy.position.set(coin.x, coin.y + 1.15 + Math.sin(game.time * 2 + i) * 0.12 + (1 - size) * 2.5, coin.z);
      dummy.rotation.set(0, game.time * 2.2 + i + (1 - size) * 12, 0);
      dummy.scale.setScalar(size < 0.02 ? 0 : size);
      dummy.updateMatrix();
      ref.current.setMatrixAt(i, dummy.matrix);
    });
    ref.current.instanceMatrix.needsUpdate = true;
  });
  return <instancedMesh ref={ref} args={[geometry, solidMaterial, game.coins.length]} frustumCulled={false} castShadow />;
};

const Confetti = ({ game }) => {
  const ref = useRef();
  const pieces = useMemo(
    () =>
      Array.from({ length: PIECES }, () => ({
        x: (Math.random() - 0.5) * 11, y: 7 + Math.random() * 8, z: (Math.random() - 0.5) * 11, spin: Math.random() * 9,
      })),
    []
  );
  useFrame(() => {
    const { at, x, y, z } = game.confetti;
    const t = game.time - at;
    ref.current.visible = t < 2.6;
    if (!ref.current.visible) return;
    pieces.forEach((piece, i) => {
      const slow = (1 - Math.exp(-1.6 * t)) / 1.6;
      dummy.position.set(x + piece.x * slow, Math.max(0.05, y + piece.y * slow - 2.6 * t * t), z + piece.z * slow);
      dummy.rotation.set(t * piece.spin, t * 5 + i, t * 3);
      dummy.scale.setScalar(Math.min(1, (2.6 - t) * 2));
      dummy.updateMatrix();
      ref.current.setMatrixAt(i, dummy.matrix);
      ref.current.setColorAt(i, COLORS[i % COLORS.length]);
    });
    ref.current.instanceMatrix.needsUpdate = true;
    ref.current.instanceColor.needsUpdate = true;
  });
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, PIECES]} frustumCulled={false}>
      <planeGeometry args={[0.32, 0.2]} />
      <meshBasicMaterial side={THREE.DoubleSide} toneMapped={false} />
    </instancedMesh>
  );
};

const Rewards = ({ game }) => (
  <>
    <Coins game={game} />
    <Confetti game={game} />
  </>
);

export default Rewards;
