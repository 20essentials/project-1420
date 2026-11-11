import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

type ShapeParts = {
  core: THREE.BufferGeometry[];
  detail: THREE.BufferGeometry[];
};

export type ColorParticleModels = {
  core: THREE.Mesh[];
  detail: THREE.Mesh[];
};

const makeRocketFin = (side: -1 | 1) => {
  const shape = new THREE.Shape();
  shape.moveTo(side * 0.2, -0.14);
  shape.lineTo(side * 0.56, -0.56);
  shape.lineTo(side * 0.53, -0.86);
  shape.lineTo(side * 0.16, -0.61);
  shape.closePath();

  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: 0.12,
    bevelEnabled: false,
    steps: 1
  });
  geometry.translate(0, 0, -0.06);

  return geometry;
};

const makeRocket = (): ShapeParts => {
  const body = new THREE.CapsuleGeometry(0.27, 0.82, 10, 24);
  const nozzle = new THREE.CylinderGeometry(0.15, 0.19, 0.24, 24);
  nozzle.translate(0, -0.52, 0);

  const nose = new THREE.ConeGeometry(0.27, 0.5, 24);
  nose.translate(0, 0.63, 0);

  return {
    core: [body, nozzle],
    detail: [nose, makeRocketFin(-1), makeRocketFin(1)]
  };
};

const makeSatellite = (): ShapeParts => {
  const body = new THREE.BoxGeometry(0.42, 0.48, 0.34);
  const antenna = new THREE.CylinderGeometry(0.025, 0.025, 0.46, 8);
  antenna.translate(0, 0.46, 0);

  const panels = [-1, 1].map(side => {
    const panel = new THREE.BoxGeometry(0.7, 0.1, 0.06);
    panel.translate(side * 0.68, 0, 0);
    return panel;
  });

  return {
    core: [body, antenna],
    detail: panels
  };
};

const makePlanet = (): ShapeParts => {
  const planet = new THREE.SphereGeometry(0.62, 40, 32);
  const ring = new THREE.TorusGeometry(0.88, 0.075, 16, 96);
  ring.rotateX(Math.PI / 2.35);
  ring.rotateZ(-0.16);

  return {
    core: [planet],
    detail: [ring]
  };
};

const makeStar = (): ShapeParts => {
  const shape = new THREE.Shape();

  for (let point = 0; point < 10; point += 1) {
    const radius = point % 2 === 0 ? 0.76 : 0.34;
    const angle = -Math.PI / 2 + (point * Math.PI) / 5;
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius;

    if (point === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }

  shape.closePath();
  const star = new THREE.ExtrudeGeometry(shape, {
    depth: 0.16,
    bevelEnabled: false,
    steps: 1
  });
  star.translate(0, 0, -0.08);

  const center = new THREE.SphereGeometry(0.19, 20, 16);
  center.translate(0, 0, 0.12);

  return {
    core: [star],
    detail: [center]
  };
};

const makeCrystal = (): ShapeParts => {
  const crystal = new THREE.DodecahedronGeometry(0.76, 0);
  const orbit = new THREE.TorusKnotGeometry(0.48, 0.055, 112, 8, 2, 3);
  orbit.rotateX(0.48);
  orbit.rotateY(0.26);
  orbit.rotateZ(0.1);

  return {
    core: [crystal],
    detail: [orbit]
  };
};

const normalizeShape = (parts: ShapeParts) => {
  const geometries = [...parts.core, ...parts.detail];
  const bounds = new THREE.Box3();

  geometries.forEach(geometry => {
    geometry.computeBoundingBox();
    if (geometry.boundingBox) bounds.union(geometry.boundingBox);
  });

  const center = bounds.getCenter(new THREE.Vector3());
  const radius = bounds.getSize(new THREE.Vector3()).length() / 2;
  const scale = 1.05 / Math.max(radius, 0.001);

  geometries.forEach(geometry => {
    geometry.translate(-center.x, -center.y, -center.z);
    geometry.scale(scale, scale, scale);
  });

  return parts;
};

const mergeParts = (
  geometries: THREE.BufferGeometry[],
  material: THREE.MeshBasicMaterial
) => {
  const mergeableGeometries = geometries.map(part => {
    const expanded = part.index ? part.toNonIndexed() : part;

    Object.keys(expanded.attributes).forEach(attribute => {
      if (attribute !== 'position') expanded.deleteAttribute(attribute);
    });

    return expanded;
  });
  const geometry = mergeGeometries(mergeableGeometries, false);

  if (!geometry) {
    mergeableGeometries.forEach((part, index) => {
      if (part !== geometries[index]) part.dispose();
    });
    geometries.forEach(part => part.dispose());
    throw new Error('Could not combine color particle model parts.');
  }

  geometry.computeBoundingSphere();
  mergeableGeometries.forEach((part, index) => {
    if (part !== geometries[index]) part.dispose();
  });
  geometries.forEach(part => part.dispose());

  return new THREE.Mesh(geometry, material);
};

export const createColorParticleModels = (): ColorParticleModels => {
  const shapes = [
    makeRocket(),
    makeSatellite(),
    makePlanet(),
    makeStar(),
    makeCrystal()
  ].map(normalizeShape);
  const coreMaterial = new THREE.MeshBasicMaterial();
  const detailMaterial = new THREE.MeshBasicMaterial();

  return {
    core: shapes.map(shape => mergeParts(shape.core, coreMaterial)),
    detail: shapes.map(shape => mergeParts(shape.detail, detailMaterial))
  };
};
