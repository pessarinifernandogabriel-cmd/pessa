import './style.css';
import * as THREE from 'three';
import { createTesseract4D, project4DTo3D } from './geometry4d.js';
import { createTesseractVisual } from './tesseract.js';

const mount = document.querySelector('#scene');
const vertexCount = document.querySelector('#vertex-count');
const edgeCount = document.querySelector('#edge-count');

const tesseract = createTesseract4D();

// Verificación explícita de los invariantes combinatorios del teseracto.
if (tesseract.vertices.length !== 16 || tesseract.edges.length !== 32) {
  throw new Error(`Teseracto inválido: se obtuvieron ${tesseract.vertices.length} vértices y ${tesseract.edges.length} aristas.`);
}
vertexCount.textContent = String(tesseract.vertices.length).padStart(2, '0');
edgeCount.textContent = String(tesseract.edges.length).padStart(2, '0');

const scene = new THREE.Scene();
scene.background = new THREE.Color('#080b14');

const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
camera.position.set(0, 0, 7.4);
camera.lookAt(0, 0, 0);

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.setClearColor('#080b14', 1);
mount.appendChild(renderer.domElement);

const visual = createTesseractVisual(THREE, tesseract, project4DTo3D);
scene.add(visual.group);

// Estrellas ambientales: decoración de la escena, sin significado físico.
const starPositions = new Float32Array(420 * 3);
for (let i = 0; i < starPositions.length; i += 3) {
  starPositions[i] = (Math.random() - 0.5) * 20;
  starPositions[i + 1] = (Math.random() - 0.5) * 13;
  starPositions[i + 2] = (Math.random() - 0.5) * 12 - 2;
}
const starGeometry = new THREE.BufferGeometry();
starGeometry.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
const stars = new THREE.Points(
  starGeometry,
  new THREE.PointsMaterial({ color: '#7885ad', size: 0.018, transparent: true, opacity: 0.58 }),
);
scene.add(stars);

function resize() {
  const { width, height } = mount.getBoundingClientRect();
  if (width <= 0 || height <= 0) return;
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  renderer.setSize(width, height, false);
}
const resizeObserver = new ResizeObserver(resize);
resizeObserver.observe(mount);
resize();

renderer.setAnimationLoop(() => {
  renderer.render(scene, camera);
});

window.addEventListener('beforeunload', () => {
  renderer.setAnimationLoop(null);
  resizeObserver.disconnect();
  visual.dispose();
  starGeometry.dispose();
  stars.material.dispose();
  renderer.dispose();
});
