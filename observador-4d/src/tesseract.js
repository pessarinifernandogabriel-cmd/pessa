/** Construye la representación Three.js del grafo matemático del teseracto. */
export function createTesseractVisual(THREE, tesseract, project4DTo3D) {
  const group = new THREE.Group();
  const projectedVertices = tesseract.vertices.map((vertex) => project4DTo3D(vertex));

  // Las 24 aristas dentro de los dos cubos se distinguen de las 8 aristas W
  // que los conectan. Ambas colecciones salen del único grafo 4D generado.
  const regularEdgePositions = [];
  const wEdgePositions = [];
  for (const edge of tesseract.edges) {
    const positions = edge.axis === 3 ? wEdgePositions : regularEdgePositions;
    positions.push(...projectedVertices[edge.a], ...projectedVertices[edge.b]);
  }

  const regularEdges = makeLineSegments(THREE, regularEdgePositions, '#9385ff', 0.78);
  const wEdges = makeLineSegments(THREE, wEdgePositions, '#63e5dc', 1);
  group.add(regularEdges, wEdges);

  const vertexPositions = new Float32Array(projectedVertices.flat());
  const vertexGeometry = new THREE.BufferGeometry();
  vertexGeometry.setAttribute('position', new THREE.BufferAttribute(vertexPositions, 3));
  const vertexMaterial = new THREE.PointsMaterial({
    color: '#f2efff',
    size: 0.075,
    sizeAttenuation: true,
    transparent: true,
    opacity: 0.96,
  });
  const vertices = new THREE.Points(vertexGeometry, vertexMaterial);
  group.add(vertices);

  return {
    group,
    dispose() {
      regularEdges.geometry.dispose();
      regularEdges.material.dispose();
      wEdges.geometry.dispose();
      wEdges.material.dispose();
      vertexGeometry.dispose();
      vertexMaterial.dispose();
    },
  };
}

function makeLineSegments(THREE, positions, color, opacity) {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  const material = new THREE.LineBasicMaterial({ color, transparent: opacity < 1, opacity });
  return new THREE.LineSegments(geometry, material);
}
