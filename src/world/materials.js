import * as THREE from "three";

export const solidMaterial = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75 });
// Scenery between the camera and the car dissolves, so the car is never hidden
export const carPosition = { value: new THREE.Vector3() };
export const sceneryMaterial = solidMaterial.clone();
sceneryMaterial.onBeforeCompile = (shader) => {
  shader.uniforms.carPosition = carPosition;
  shader.vertexShader = shader.vertexShader
    .replace("#include <common>", "#include <common>\nvarying vec3 vScenery;")
    .replace("#include <begin_vertex>", "#include <begin_vertex>\nvScenery = (modelMatrix * vec4(position, 1.0)).xyz;");
  shader.fragmentShader = shader.fragmentShader
    .replace("#include <common>", "#include <common>\nvarying vec3 vScenery;\nuniform vec3 carPosition;")
    .replace(
      "#include <clipping_planes_fragment>",
      `#include <clipping_planes_fragment>
      vec3 toCar = carPosition - cameraPosition;
      float along = dot(vScenery - cameraPosition, toCar) / dot(toCar, toCar);
      if (along < 0.87) {
        float away = distance(vScenery, cameraPosition + toCar * along);
        float keep = smoothstep(2.2, 3.6, away) * 1.02;
        float grain = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
        if (grain > keep) discard;
      }`
    );
};

export const glowMaterial = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false });

let dot;
export const softDot = () => {
  if (dot) return dot;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d");
  const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  gradient.addColorStop(0, "rgba(255,255,255,1)");
  gradient.addColorStop(0.25, "rgba(255,255,255,0.45)");
  gradient.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 64, 64);
  dot = new THREE.CanvasTexture(canvas);
  return dot;
};

// Text on a rounded card or on the side of a letter cube
export const textTexture = (text, { width, height, size, color, background, radius = 0 }) => {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = background;
  ctx.beginPath();
  ctx.roundRect(0, 0, width, height, radius);
  ctx.fill();
  ctx.fillStyle = color;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = `700 ${size}px 'Work Sans', sans-serif`;
  ctx.fillText(text, width / 2, height / 2 + size * 0.06, width * 0.92);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
};
