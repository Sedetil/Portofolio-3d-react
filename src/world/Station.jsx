import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { useFrame, useLoader, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { BOARD_OFFSET, RING_RADIUS, STOP_RADIUS } from "./layout";
import { boardPosition, honkStrength } from "./game";
import { buildProp } from "./models";
import { solidMaterial, textTexture } from "./materials";

// A press that moves further than this (in pixels) is steering, not a click
const CLICK_TOLERANCE = 8;
const SCREEN = [6.2, 3.7];
const { lerp, smoothstep } = THREE.MathUtils;

// near goes from 0 to 1 as the car parks, t is the time in seconds
const ANIMATE = {
  "barokah-optik": ({ glasses }, near, t, turn) => {
    glasses.position.set(0, 1.75 + Math.sin(t * 1.5) * 0.08 + near * 0.35, 0.3);
    glasses.rotation.y = Math.sin(t * 0.8) * 0.3 * (1 - near) + turn * 1.6;
  },
  "egg-master": ({ nest, chick, shell }, near, t) => {
    nest.rotation.z = shell.rotation.z = Math.sin(t * 9) * 0.05 * smoothstep(Math.sin(t * 0.9), 0.4, 1) * (1 - near);
    shell.position.set(near * 0.35, 1.15 + near * 1.75, 0);
    shell.rotation.z -= near * 0.45;
    chick.position.y = 0.75 + near * 0.9 + Math.abs(Math.sin(t * 5)) * 0.16 * near;
    chick.rotation.y = Math.sin(t * 2.4) * 0.5 * near;
  },
  aniwantv: ({ tv, screen, play }, near, t) => {
    const hop = Math.abs(Math.sin(t * 4)) * 0.18 * near;
    tv.position.y = 0.3 + hop;
    screen.position.set(-0.25, 0.67 + hop, 0.69);
    screen.material.color.setHSL((t * 0.12) % 1, 0.75, lerp(0.22, 0.62, near));
    play.position.set(-0.25, 1.35 + hop, 0.72);
    play.scale.setScalar(0.8 + near * (0.25 + Math.sin(t * 5) * 0.1));
  },
  "pt-fortis-fortuna-adiyat": (parts, near, t) => {
    for (let i = 0; i < 5; i++) {
      const isLit = near * 6 - i > 0.8;
      parts[`row${i}`].material.color.set(isLit ? "#ffd976" : i % 2 ? "#6f95d8" : "#5f86cc");
    }
    parts.tower.scale.y = 1 + Math.sin(t * 6) * 0.012 * near;
  },
  "task-master": ({ board, check0, check1, check2 }, near, t) => {
    board.rotation.z = Math.sin(t * 1.2) * 0.02;
    [check2, check1, check0].forEach((check, i) => {
      const shown = smoothstep(near * 1.6 - i * 0.3, 0, 0.5);
      check.position.set(-0.56, 0.75 + (2 - i) * 0.75, 0.3);
      check.scale.setScalar(Math.max(0.001, shown * (1 + Math.sin(shown * Math.PI) * 0.5)));
    });
  },
  wanzzstore: ({ pad }, near, t) => {
    pad.position.y = 1.6 + Math.sin(t * 1.6) * 0.1 + near * Math.abs(Math.sin(t * 5)) * 0.4;
    pad.rotation.set(-0.15, Math.sin(t * 0.7) * 0.35, Math.sin(t * 10) * 0.08 * near);
  },
  about: ({ cap }, near, t, turn) => {
    cap.position.y = 1.35 + near * (0.9 + Math.sin(t * 3) * 0.25);
    cap.rotation.set(near * 0.2, turn * 2.5, Math.sin(t * 2) * 0.1 * near);
  },
  contact: ({ flag, letter }, near, t) => {
    flag.position.set(0.78, 1.5, 0.3);
    flag.rotation.x = lerp(1.5, 0, near);
    letter.position.set(0, 1.7 + near * 1.75, near * 0.9 - 0.1);
    letter.rotation.z = Math.sin(t * 3) * 0.12 * near;
    letter.scale.setScalar(0.4 + near * 0.6);
  },
  statistic: ({ cup, bar0, bar1, bar2 }, near, t, turn) => {
    cup.position.set(0, near * 0.35, -0.35);
    cup.rotation.y = turn * 1.8;
    [bar0, bar1, bar2].forEach((bar, i) => {
      bar.position.set((i - 1) * 0.8, 0, 0.95);
      bar.scale.y = 0.35 + near * (0.55 + Math.sin(t * 4 + i * 1.6) * 0.3);
    });
  },
};

const Screenshot = ({ url }) => {
  const source = useLoader(THREE.TextureLoader, url);
  const map = useMemo(() => {
    const texture = source.clone();
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 8;
    // Fill the screen like CSS object-cover, keeping the top of the page
    const ratio = source.image.width / source.image.height / (SCREEN[0] / SCREEN[1]);
    if (ratio > 1) {
      texture.repeat.x = 1 / ratio;
      texture.offset.x = (1 - 1 / ratio) / 2;
    } else {
      texture.repeat.y = ratio;
      texture.offset.y = 1 - ratio;
    }
    return texture;
  }, [source]);
  return <meshBasicMaterial map={map} toneMapped={false} fog={false} />;
};

// project is only there for the six billboards; the other stops have just a sign
const Station = ({ station, title, project, game, isFontReady, onSelect }) => {
  const { slug, x, z, color } = station;
  const canvas = useThree((state) => state.gl.domElement);
  const radius = project ? RING_RADIUS : STOP_RADIUS;
  const parts = useRef({});
  const propRef = useRef();
  const ring = useRef();
  const near = useRef(0);
  const turn = useRef(0);
  const [isHovered, setIsHovered] = useState(false);
  const prop = useMemo(() => Object.entries(buildProp[slug]()), [slug]);
  const sign = useMemo(
    () => textTexture(title, { width: 640, height: 104, size: 58, color: "#ffffff", background: color, radius: 30 }),
    [title, color, isFontReady] // eslint-disable-line react-hooks/exhaustive-deps
  );
  useEffect(() => () => sign.dispose(), [sign]);
  useEffect(() => {
    if (!isHovered) return;
    canvas.style.cursor = "pointer";
    return () => {
      canvas.style.cursor = "";
    };
  }, [canvas, isHovered]);

  useFrame((_, delta) => {
    const isNear = game.near === station;
    near.current = THREE.MathUtils.damp(near.current, isNear || isHovered ? 1 : 0, 3.5, delta);
    turn.current += delta * near.current;
    ANIMATE[slug](parts.current, near.current, game.time, turn.current);
    const since = game.time - game.honkedAt;
    const hop = since < 0.8 ? Math.abs(Math.sin((since / 0.8) * Math.PI * 2)) * honkStrength(game, x, z) : 0;
    propRef.current.position.y = 0.5 + hop * 1.3;
    const pulse = isNear ? 1.06 : 1 + Math.sin(game.time * 2.5) * 0.03;
    ring.current.scale.setScalar(pulse);
    ring.current.material.opacity = lerp(0.65, 1, near.current);
  });

  return (
    <>
      <mesh ref={ring} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.05, z]}>
        <ringGeometry args={[radius - 0.35, radius, 56]} />
        <meshBasicMaterial color={color} transparent toneMapped={false} />
      </mesh>
      <group
        onClick={(e) => {
          e.stopPropagation();
          if (e.delta <= CLICK_TOLERANCE) onSelect(station);
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          if (e.pointerType === "mouse") setIsHovered(true);
        }}
        onPointerOut={() => setIsHovered(false)}
      >
        {project && (
          <mesh position={boardPosition(station)}>
            <planeGeometry args={SCREEN} />
            <Suspense fallback={<meshBasicMaterial color="#51688f" />}>
              <Screenshot url={project.images[0]} />
            </Suspense>
          </mesh>
        )}
        <mesh position={project ? [x - 0.9, 6.45, z + BOARD_OFFSET + 0.1] : [x, 5.1, z + BOARD_OFFSET]}>
          <planeGeometry args={project ? [5.2, 0.845] : [3.7, 0.6]} />
          <meshBasicMaterial key={sign.uuid} map={sign} transparent toneMapped={false} />
        </mesh>
        <group ref={propRef} position={project ? [x + 4.2, 0.5, z + BOARD_OFFSET + 0.3] : [x, 0.5, z + BOARD_OFFSET]}>
          {prop.map(([name, geometry]) => (
            <mesh
              key={name}
              ref={(ref) => (parts.current[name] = ref ?? parts.current[name])}
              geometry={geometry}
              material={/^(screen|row)/.test(name) ? undefined : solidMaterial}
              castShadow
            >
              {/^(screen|row)/.test(name) && <meshBasicMaterial toneMapped={false} />}
            </mesh>
          ))}
        </group>
      </group>
    </>
  );
};

export default Station;
