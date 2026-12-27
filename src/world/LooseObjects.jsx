import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { buildLoose } from "./models";
import { solidMaterial, textTexture } from "./materials";

const LETTER_COLORS = ["#ff5a4f", "#f7b731", "#22b573", "#3b82f6", "#8b5cf6"];

const LooseObjects = ({ game, isFontReady }) => {
  const refs = useRef([]);
  const geometries = useMemo(() => {
    const built = Object.fromEntries(Object.entries(buildLoose).map(([type, build]) => [type, build()]));
    built.letter = new RoundedBoxGeometry(1.9, 1.9, 1.9, 3, 0.2);
    return built;
  }, []);
  // Drawn again once the web font has arrived
  const letterMaterials = useMemo(
    () =>
      [..."ALWAN"].map((letter, i) =>
        new THREE.MeshStandardMaterial({
          roughness: 0.6,
          map: textTexture(letter, { width: 256, height: 256, size: 190, color: "#ffffff", background: LETTER_COLORS[i] }),
        })
      ),
    [isFontReady] // eslint-disable-line react-hooks/exhaustive-deps
  );
  useEffect(
    () => () => letterMaterials.forEach((m) => {
      m.map.dispose();
      m.dispose();
    }),
    [letterMaterials]
  );

  useFrame(() => {
    game.bodies.forEach((body, i) => {
      refs.current[i].position.copy(body.position);
      refs.current[i].quaternion.copy(body.rotation);
    });
  });

  return game.bodies.map((body, i) => (
    <mesh
      key={body.id}
      ref={(ref) => (refs.current[i] = ref ?? refs.current[i])}
      geometry={geometries[body.type]}
      material={body.type === "letter" ? letterMaterials[body.id] : solidMaterial}
      castShadow
      receiveShadow
    />
  ));
};

export default LooseObjects;
