import * as THREE from 'three';
import { ParametricGeometry } from 'three/addons/geometries/ParametricGeometry.js';

const createPetalTorus = () =>
  new ParametricGeometry(
    (u, v, target) => {
      const angle = u * Math.PI * 2;
      const around = v * Math.PI * 2;
      const majorRadius = 0.58 + Math.cos(angle * 5) * 0.12;
      const tubeRadius = 0.2 + Math.sin(angle * 5 + around * 2) * 0.05;
      const radius = majorRadius + tubeRadius * Math.cos(around);

      target.set(
        radius * Math.cos(angle),
        radius * Math.sin(angle),
        tubeRadius * Math.sin(around) + Math.sin(angle * 3) * 0.08
      );
    },
    128,
    48
  );

const sculptSurface = (
  geometry: THREE.BufferGeometry,
  frequency: number,
  strength: number,
  verticalFrequency: number
) => {
  const positions = geometry.getAttribute('position');

  for (let index = 0; index < positions.count; index += 1) {
    const x = positions.getX(index);
    const y = positions.getY(index);
    const z = positions.getZ(index);
    const angle = Math.atan2(z, x);
    const variation =
      Math.sin(angle * frequency + y * verticalFrequency) +
      Math.cos(angle * (frequency * 0.5) - y * verticalFrequency * 1.35) * 0.45;
    const radius = 1 + variation * strength;

    positions.setXYZ(index, x * radius, y, z * radius);
  }

  positions.needsUpdate = true;
  geometry.computeVertexNormals();

  return geometry;
};

export const createMorphModels = () => {
  const geometries = [
    sculptSurface(new THREE.SphereGeometry(0.9, 96, 72), 6, 0.055, 2.8),
    new THREE.TorusGeometry(0.62, 0.26, 48, 112),
    sculptSurface(new THREE.IcosahedronGeometry(0.92, 3), 7, 0.045, 3.2),
    createPetalTorus(),
    sculptSurface(new THREE.ConeGeometry(0.82, 1.5, 96, 48), 9, 0.07, 3.6),
    sculptSurface(new THREE.CylinderGeometry(0.68, 0.68, 1.35, 96, 48, true), 10, 0.065, 4.2)
  ];
  const material = new THREE.MeshBasicMaterial();

  return geometries.map(geometry => {
    geometry.computeVertexNormals();
    geometry.computeBoundingBox();

    const bounds = geometry.boundingBox;

    if (bounds) {
      const center = bounds.getCenter(new THREE.Vector3());
      geometry.translate(-center.x, -center.y, -center.z);
    }

    geometry.computeBoundingSphere();
    const radius = geometry.boundingSphere?.radius ?? 1;

    geometry.scale(1.05 / radius, 1.05 / radius, 1.05 / radius);

    return new THREE.Mesh(geometry, material);
  });
};
