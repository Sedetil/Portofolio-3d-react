import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { CAMP, COAST, LAMPS, LIGHTHOUSE, PIER } from "./layout";
import {
  buildBoat, buildCloud, buildGlow, buildGround, buildLava, buildScenery, buildVolcano, paintGround,
} from "./models";
import { glowMaterial, sceneryMaterial, solidMaterial, softDot } from "./materials";

export const HORIZON = "#ffcfa6";

const COAST_GLSL = `
  float coast(float a) {
    float c = cos(a) / ${COAST.a.toFixed(1)}, s = sin(a) / ${COAST.b.toFixed(1)};
    return (1.0 + 0.05 * sin(3.0 * a + 1.0) + 0.035 * sin(5.0 * a + 2.3)) / sqrt(c * c + s * s);
  }`;

const Sky = () => {
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        vertexShader: `varying vec3 vDir;
          void main() { vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
        fragmentShader: `varying vec3 vDir;
          uniform vec3 horizon, pink, violet, sun;
          void main() {
            vec3 d = normalize(vDir);
            vec3 color = mix(horizon, pink, smoothstep(0.0, 0.2, d.y));
            color = mix(color, violet, smoothstep(0.14, 0.62, d.y));
            float s = dot(d, normalize(vec3(-0.42, 0.13, -1.0)));
            color = mix(color, sun, smoothstep(0.86, 1.0, s) * 0.55);
            color = mix(color, vec3(1.0, 0.95, 0.8), smoothstep(0.9978, 0.9981, s));
            gl_FragColor = vec4(color, 1.0);
            #include <colorspace_fragment>
          }`,
        uniforms: {
          horizon: { value: new THREE.Color(HORIZON) },
          pink: { value: new THREE.Color("#f9aab4") },
          violet: { value: new THREE.Color("#a3a6f0") },
          sun: { value: new THREE.Color("#ffd98f") },
        },
      }),
    []
  );
  return (
    <mesh material={material} frustumCulled={false} renderOrder={-1}>
      <sphereGeometry args={[320, 32, 20]} />
    </mesh>
  );
};

const Sea = () => {
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: `varying vec3 vWorld;
          void main() { vec4 w = modelMatrix * vec4(position, 1.0); vWorld = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
        fragmentShader: `varying vec3 vWorld;
          uniform float time; uniform vec3 shallow, deep, horizon;
          ${COAST_GLSL}
          void main() {
            float a = atan(vWorld.z, vWorld.x);
            float d = length(vWorld.xz) - coast(a) * 0.985;
            vec3 color = mix(shallow, deep, smoothstep(0.0, 26.0, d));
            float wobble = sin(a * 40.0 + time) * 0.35 + sin(a * 23.0 - time * 0.7) * 0.4;
            float wave = sin((d + wobble) * 1.5 - time * 1.4);
            float foam = smoothstep(0.86, 0.95, wave) * exp(-max(d, 0.0) * 0.22) + smoothstep(0.9, 0.2, d + wobble * 0.8);
            color = mix(color, vec3(1.0, 0.97, 0.92), clamp(foam, 0.0, 1.0) * 0.85);
            float ripple = sin(vWorld.x * 0.9 + time * 0.8 + sin(vWorld.z * 0.5)) * sin(vWorld.z * 2.3 - time);
            color += vec3(1.0, 0.75, 0.55) * smoothstep(0.8, 1.0, ripple) * 0.22;
            color = mix(color, horizon, smoothstep(60.0, 230.0, distance(vWorld, cameraPosition)) * 0.92);
            gl_FragColor = vec4(color, 1.0);
            #include <colorspace_fragment>
          }`,
        uniforms: {
          time: { value: 0 },
          shallow: { value: new THREE.Color("#7fdcd0") },
          deep: { value: new THREE.Color("#5a8fd0") },
          horizon: { value: new THREE.Color(HORIZON) },
        },
      }),
    []
  );
  useFrame((_, delta) => {
    material.uniforms.time.value += Math.min(delta, 0.1);
  });
  return (
    <mesh material={material} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.5, 0]}>
      <circleGeometry args={[310, 48]} />
    </mesh>
  );
};

const Ground = () => {
  const geometry = useMemo(buildGround, []);
  const map = useMemo(() => paintGround(2048), []);
  return (
    <mesh geometry={geometry} receiveShadow>
      <meshStandardMaterial map={map} roughness={1} />
    </mesh>
  );
};

const Volcano = () => {
  const smoke = useRef();
  const mountain = useMemo(buildVolcano, []);
  const lava = useMemo(buildLava, []);
  useFrame(({ clock }) => {
    smoke.current.children.forEach((puff, i) => {
      const life = (clock.elapsedTime * 0.06 + i / 6) % 1;
      puff.position.set(life * life * 22, 32 + life * 26, 0);
      puff.scale.setScalar(9 + life * 26);
      puff.material.opacity = Math.sin(life * Math.PI) * 0.8;
    });
  });
  return (
    <group position={[70, -1, -175]} scale={0.8}>
      <mesh geometry={mountain} material={solidMaterial} />
      <mesh geometry={lava} material={glowMaterial} />
      <group ref={smoke}>
        {Array.from({ length: 6 }, (_, i) => (
          <sprite key={i}>
            <spriteMaterial map={softDot()} color="#fff1ec" transparent depthWrite={false} fog={false} />
          </sprite>
        ))}
      </group>
    </group>
  );
};

const CLOUDS = [[-70, 30, -130, 2.2], [-20, 42, -150, 1.6], [85, 36, -120, 2.4], [-110, 22, -90, 2], [120, 24, -70, 1.8]];

const Clouds = () => {
  const ref = useRef();
  const geometry = useMemo(buildCloud, []);
  useFrame((_, delta) => {
    ref.current.children.forEach((cloud, i) => {
      cloud.position.x += delta * (0.5 + i * 0.12);
      if (cloud.position.x > 150) cloud.position.x = -150;
    });
  });
  return (
    <group ref={ref}>
      {CLOUDS.map(([x, y, z, size], i) => (
        <mesh key={i} geometry={geometry} position={[x, y, z]} scale={size}>
          <meshBasicMaterial color="#fff0ea" toneMapped={false} fog={false} />
        </mesh>
      ))}
    </group>
  );
};

const Boat = () => {
  const ref = useRef();
  const geometry = useMemo(buildBoat, []);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    ref.current.position.y = -0.55 + Math.sin(t * 1.1) * 0.12;
    ref.current.rotation.set(Math.sin(t * 0.8) * 0.05, 0.5, Math.sin(t) * 0.07);
  });
  return <mesh ref={ref} geometry={geometry} material={solidMaterial} position={[PIER.x + 5.2, -0.5, PIER.z + 4]} castShadow />;
};

const LighthouseBeam = () => {
  const ref = useRef();
  const geometry = useMemo(() => {
    const cone = new THREE.ConeGeometry(1.7, 16, 24, 8, true).translate(0, -8, 0);
    // Fades to black, which is invisible with additive blending
    const colors = [];
    for (let i = 0; i < cone.attributes.position.count; i++) {
      const strength = (1 + cone.attributes.position.getY(i) / 16) ** 1.6;
      colors.push(strength, strength * 0.85, strength * 0.55);
    }
    cone.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
    return cone.rotateZ(Math.PI / 2);
  }, []);
  useFrame((_, delta) => {
    ref.current.rotation.y += delta * 0.6;
  });
  return (
    <group ref={ref} position={[LIGHTHOUSE.x, 10.5, LIGHTHOUSE.z]}>
      {[0, Math.PI].map((turn) => (
        <mesh key={turn} geometry={geometry} rotation={[0, turn, 0]}>
          <meshBasicMaterial
            vertexColors transparent opacity={0.16} depthWrite={false} fog={false}
            side={THREE.DoubleSide} blending={THREE.AdditiveBlending}
          />
        </mesh>
      ))}
    </group>
  );
};

const Campfire = () => {
  const ref = useRef();
  useFrame(({ clock }) => {
    ref.current.children.forEach((flame, i) => {
      const t = clock.elapsedTime * (7 + i) + i * 2;
      flame.scale.set(1 + Math.sin(t) * 0.12, 1 + Math.sin(t * 1.3) * 0.22, 1);
    });
  });
  return (
    <group ref={ref} position={[CAMP.x, 0.2, CAMP.z]}>
      {[["#ff7a3c", 0.5, 1.5, 0], ["#ffc93c", 0.33, 1.05, 0.12], ["#fff3c4", 0.17, 0.6, 0.22]].map(([color, r, h, z]) => (
        <mesh key={color} position={[0, h / 2, z]}>
          <coneGeometry args={[r, h, 9]} />
          <meshBasicMaterial color={color} toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
};

// Soft light around the lamps plus fireflies, in two draw calls
const Lights = () => {
  const flies = useRef();
  const [halos, points] = useMemo(() => {
    const make = (list) => new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(list, 3));
    return [
      make([...LAMPS.flatMap(({ x, z }) => [x, 2.92, z]), LIGHTHOUSE.x, 10.5, LIGHTHOUSE.z, CAMP.x, 0.9, CAMP.z]),
      make(Array.from({ length: 90 }, (_, i) => [Math.sin(i * 7.3) * 50, 0.8 + (i % 5) * 0.6, Math.cos(i * 4.1) * 40]).flat()),
    ];
  }, []);
  useFrame(({ clock }) => {
    flies.current.position.set(Math.sin(clock.elapsedTime * 0.4) * 1.2, Math.sin(clock.elapsedTime * 0.9) * 0.4, Math.cos(clock.elapsedTime * 0.3));
    flies.current.material.opacity = 0.65 + Math.sin(clock.elapsedTime * 2) * 0.25;
  });
  const shared = { map: softDot(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false };
  return (
    <>
      <points geometry={halos}>
        <pointsMaterial {...shared} color="#ffc46b" size={4.2} opacity={0.75} />
      </points>
      <points ref={flies} geometry={points}>
        <pointsMaterial {...shared} color="#fff2a8" size={0.42} />
      </points>
    </>
  );
};

const Nature = () => {
  const scenery = useMemo(buildScenery, []);
  const glow = useMemo(buildGlow, []);
  return (
    <>
      <Sky />
      <Sea />
      <Ground />
      <mesh geometry={scenery} material={sceneryMaterial} castShadow receiveShadow />
      <mesh geometry={glow} material={glowMaterial} />
      <Volcano />
      <Clouds />
      <Boat />
      <LighthouseBeam />
      <Campfire />
      <Lights />
    </>
  );
};

export default Nature;
