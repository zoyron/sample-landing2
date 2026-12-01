import { createHash } from "node:crypto";
import { mkdir, readdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS } from "@gltf-transform/extensions";
import * as THREE from "three";
import { MeshSurfaceSampler } from "three/examples/jsm/math/MeshSurfaceSampler.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

const SHAPES = [
  { id: "orb", src: "assets/models/orb.glb" },
  { id: "neuron", src: "assets/models/neuron.glb" },
  { id: "helix", src: "assets/models/helix.glb" },
  { id: "brain", src: "assets/models/brain/model3.gltf" },
  { id: "figure", src: "assets/models/figure.glb" },
];
const POINT_COUNT = 50_000;
const SEED = 1337;
const TRIANGLES = 4;

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outDir = path.join(root, "public/shapes");
const manifestPath = path.join(root, "src/content/shapes.generated.ts");

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Collects every triangle primitive of the default scene as one world-space, non-indexed geometry. */
async function readGeometry(io, file) {
  const doc = await io.read(file);
  const gltfRoot = doc.getRoot();
  const scene = gltfRoot.getDefaultScene() ?? gltfRoot.listScenes()[0];
  const geometries = [];
  const element = [0, 0, 0];
  const vertex = new THREE.Vector3();

  scene.traverse((node) => {
    const mesh = node.getMesh();
    if (!mesh) return;
    const matrix = new THREE.Matrix4().fromArray(node.getWorldMatrix());
    for (const primitive of mesh.listPrimitives()) {
      if (primitive.getMode() !== TRIANGLES) continue;
      const positions = primitive.getAttribute("POSITION");
      if (!positions) continue;
      const indices = primitive.getIndices();
      const indexCount = indices ? indices.getCount() : positions.getCount();
      const out = new Float32Array(indexCount * 3);
      for (let i = 0; i < indexCount; i++) {
        const vertexIndex = indices ? indices.getScalar(i) : i;
        positions.getElement(vertexIndex, element);
        vertex.fromArray(element).applyMatrix4(matrix);
        vertex.toArray(out, i * 3);
      }
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute("position", new THREE.BufferAttribute(out, 3));
      geometries.push(geometry);
    }
  });

  if (geometries.length === 0) throw new Error(`No triangle geometry found in ${file}`);
  return mergeGeometries(geometries);
}

function samplePoints(geometry) {
  const sampler = new MeshSurfaceSampler(new THREE.Mesh(geometry, new THREE.MeshBasicMaterial()));
  sampler.setRandomGenerator(mulberry32(SEED));
  sampler.build();
  const points = [];
  const target = new THREE.Vector3();
  while (points.length < POINT_COUNT) {
    sampler.sample(target);
    if (Number.isNaN(target.x) || Number.isNaN(target.y) || Number.isNaN(target.z)) continue;
    points.push(target.clone());
  }
  return points;
}

function normalise(points) {
  const box = new THREE.Box3().setFromPoints(points);
  const centre = box.getCenter(new THREE.Vector3());
  let radius = 0;
  for (const p of points) {
    p.sub(centre);
    radius = Math.max(radius, p.length());
  }
  for (const p of points) p.divideScalar(radius);
}

function shufflePermutation(length, seed) {
  const random = mulberry32(seed);
  const permutation = Array.from({ length }, (_, i) => i);
  for (let i = length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [permutation[i], permutation[j]] = [permutation[j], permutation[i]];
  }
  return permutation;
}

/** Sorted by height, then scattered by a fixed permutation: equal rank across shapes, any prefix is a uniform subset. */
function orderPoints(points, permutation) {
  const sorted = [...points].sort((a, b) => a.y - b.y || a.x - b.x || a.z - b.z);
  return permutation.map((index) => sorted[index]);
}

function quantise(points) {
  const data = new Int16Array(points.length * 3);
  points.forEach((p, i) => {
    data[i * 3] = Math.round(Math.max(-1, Math.min(1, p.x)) * 32767);
    data[i * 3 + 1] = Math.round(Math.max(-1, Math.min(1, p.y)) * 32767);
    data[i * 3 + 2] = Math.round(Math.max(-1, Math.min(1, p.z)) * 32767);
  });
  return Buffer.from(data.buffer);
}

async function writeShape(id, bytes) {
  const hash = createHash("sha256").update(bytes).digest("hex").slice(0, 8);
  for (const file of await readdir(outDir)) {
    if (file.startsWith(`${id}.`) && file.endsWith(".bin")) await rm(path.join(outDir, file));
  }
  await writeFile(path.join(outDir, `${id}.${hash}.bin`), bytes);
  return `/shapes/${id}.${hash}.bin`;
}

async function main() {
  const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
  const permutation = shufflePermutation(POINT_COUNT, SEED + 1);
  await mkdir(outDir, { recursive: true });

  const urls = {};
  for (const { id, src } of SHAPES) {
    const geometry = await readGeometry(io, path.join(root, src));
    const triangles = geometry.getAttribute("position").count / 3;
    const points = samplePoints(geometry);
    normalise(points);
    const bytes = quantise(orderPoints(points, permutation));
    urls[id] = await writeShape(id, bytes);
    console.log(`${id.padEnd(7)} ${String(triangles).padStart(8)} triangles -> ${bytes.length} bytes  ${urls[id]}`);
  }

  const entries = Object.entries(urls)
    .map(([id, url]) => `  ${id}: "${url}",`)
    .join("\n");
  await writeFile(
    manifestPath,
    `// AUTO-GENERATED by scripts/bake-shapes.mjs — do not edit.\nexport const SHAPE_POINT_COUNT = ${POINT_COUNT};\nexport const SHAPE_URLS = {\n${entries}\n} as const;\nexport type ShapeId = keyof typeof SHAPE_URLS;\n`,
  );
}

await main();
