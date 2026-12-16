import * as THREE from 'three';

const createGrid = (
  columns: number,
  rows: number,
  twist: number
) => {
  const count = columns * rows;
  const positions = new Float32Array(count * 3);
  const coords = new Float32Array(count * 2);
  const indices: number[] = [];

  for (let row = 0; row < rows; row += 1) {
    for (let column = 0; column < columns; column += 1) {
      const index = row * columns + column;
      const u = column / (columns - 1);
      const v = row / (rows - 1);

      positions[index * 3] = (u - 0.5) * 3.2;
      positions[index * 3 + 1] = (v - 0.5) * 3.2;
      positions[index * 3 + 2] = Math.sin(u * Math.PI * 2) * twist * Math.cos(v * Math.PI);
      coords[index * 2] = u;
      coords[index * 2 + 1] = v;
    }
  }

  for (let row = 0; row < rows - 1; row += 1) {
    for (let column = 0; column < columns - 1; column += 1) {
      const index = row * columns + column;
      indices.push(index, index + 1, index + columns);
      indices.push(index + 1, index + columns + 1, index + columns);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('aCoord', new THREE.BufferAttribute(coords, 2));
  geometry.setIndex(indices);
  geometry.computeBoundingSphere();

  return geometry;
};

export const createGridModels = (count: number) => {
  const columns = Math.ceil(Math.sqrt(count));
  const rows = Math.ceil(count / columns);
  const material = new THREE.MeshBasicMaterial();
  const geometries = [createGrid(columns, rows, 0.1), createGrid(columns, rows, 0.28), createGrid(columns, rows, 0.5)];
  const models = geometries.map(geometry => new THREE.Mesh(geometry, material));
  const coords = geometries[0].getAttribute('aCoord').array as Float32Array;

  return { models, coords };
};
