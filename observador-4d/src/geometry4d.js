/**
 * Crea el grafo del hipercubo unitario en cuatro dimensiones.
 * El índice binario de cada vértice selecciona −1/+1 en x, y, z y w.
 * Cada arista une exactamente dos vértices que difieren en un bit.
 */
export function createTesseract4D() {
  const dimension = 4;
  const vertexCount = 2 ** dimension;
  const vertices = Array.from({ length: vertexCount }, (_, index) =>
    Array.from({ length: dimension }, (_, axis) => ((index >> axis) & 1) === 0 ? -1 : 1),
  );

  const edges = [];
  for (let vertexIndex = 0; vertexIndex < vertexCount; vertexIndex += 1) {
    for (let axis = 0; axis < dimension; axis += 1) {
      // Crear cada arista una sola vez: el vecino se obtiene invirtiendo un bit.
      if (((vertexIndex >> axis) & 1) === 0) {
        edges.push({ a: vertexIndex, b: vertexIndex | (1 << axis), axis });
      }
    }
  }

  return { dimension, vertices, edges };
}

/**
 * Proyección perspectiva de un punto (x,y,z,w) a (x',y',z').
 * Se proyecta desde un punto situado a `distance` sobre el eje W.
 * Esta es una elección matemática de visualización, no una afirmación física.
 */
export function project4DTo3D(point, distance = 4) {
  const [x, y, z, w] = point;
  if (!Number.isFinite(distance) || distance <= 1) {
    throw new RangeError('La distancia de proyección debe ser un número mayor que 1.');
  }
  const denominator = distance - w;
  if (denominator <= 0) {
    throw new RangeError('El punto está en el plano singular de la proyección 4D→3D.');
  }
  const scale = distance / denominator;
  return [x * scale, y * scale, z * scale];
}
