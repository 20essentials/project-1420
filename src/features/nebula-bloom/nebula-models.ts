import * as THREE from 'three';

const createCloud = (arms: number, spread: number, thickness: number) => {
  const count = 3600;
  const positions = new Float32Array(count * 3);

  for (let index = 0; index < count; index += 1) {
    const radius = Math.pow(Math.random(), 0.62) * spread;
    const arm = Math.floor(Math.random() * arms) * ((Math.PI * 2) / arms);
    const angle = arm + radius * 1.7 + (Math.random() - 0.5) * 0.7;
    const height = (Math.random() - 0.5) * thickness * (1 - radius * 0.4);

    positions[index * 3] = Math.cos(angle) * radius;
    positions[index * 3 + 1] = height;
    positions[index * 3 + 2] = Math.sin(angle) * radius;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.computeBoundingSphere();

  return geometry;
};

export const createNebulaModels = () => {
  const material = new THREE.MeshBasicMaterial();

  return [createCloud(3, 1.05, 0.42), createCloud(5, 1.15, 0.3), createCloud(2, 0.95, 0.55)].map(
    geometry => new THREE.Mesh(geometry, material)
  );
};
