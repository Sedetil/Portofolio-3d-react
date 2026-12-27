import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

// Collects shapes and merges them into one geometry with vertex colors, so a
// whole model costs one draw call and nothing has to be downloaded.
export default class Kit {
  parts = [];

  add(geometry, color, [x, y, z], rotation = [0, 0, 0], scale = [1, 1, 1]) {
    const g = geometry.index ? geometry.toNonIndexed() : geometry;
    g.deleteAttribute("uv");
    g.clearGroups();
    g.applyMatrix4(
      new THREE.Matrix4().compose(
        new THREE.Vector3(x, y, z),
        new THREE.Quaternion().setFromEuler(new THREE.Euler(...rotation)),
        new THREE.Vector3(...scale)
      )
    );
    const c = new THREE.Color(color);
    const colors = new Float32Array(g.attributes.position.count * 3);
    for (let i = 0; i < colors.length; i += 3) colors.set([c.r, c.g, c.b], i);
    g.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    this.parts.push(g);
    return this;
  }

  // Boxes and cylinders are placed by their bottom, balls by their center
  box(w, h, d, color, x, y, z, rotation, radius = 0.12) {
    const r = Math.min(radius, w / 2.1, h / 2.1, d / 2.1);
    return this.add(new RoundedBoxGeometry(w, h, d, 2, r), color, [x, y + h / 2, z], rotation);
  }

  cyl(top, bottom, h, color, x, y, z, rotation, segments = 18) {
    const g = new THREE.CylinderGeometry(top, bottom, h, segments);
    return this.add(g, color, [x, y + h / 2, z], rotation);
  }

  ball(r, color, x, y, z, scale, segments = 16) {
    const g = new THREE.SphereGeometry(r, segments, Math.ceil(segments * 0.7));
    return this.add(g, color, [x, y, z], undefined, scale);
  }

  torus(r, tube, color, x, y, z, rotation, arc) {
    return this.add(new THREE.TorusGeometry(r, tube, 10, 32, arc), color, [x, y, z], rotation);
  }

  extrude(shape, depth, color, x, y, z, rotation, scale) {
    const g = new THREE.ExtrudeGeometry(shape, {
      depth, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 2, curveSegments: 10,
    });
    return this.add(g, color, [x, y, z], rotation, scale);
  }

  // Adds every part of another kit at a new place
  stamp(kit, x, y, z, turn = 0, size = 1) {
    const matrix = new THREE.Matrix4().compose(
      new THREE.Vector3(x, y, z),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(0, turn, 0)),
      new THREE.Vector3(size, size, size)
    );
    kit.parts.forEach((part) => this.parts.push(part.clone().applyMatrix4(matrix)));
    return this;
  }

  build() {
    const geometry = mergeGeometries(this.parts);
    this.parts.forEach((part) => part.dispose());
    return geometry;
  }
}
