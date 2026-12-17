import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';

const loader = new GLTFLoader();
loader.setMeshoptDecoder(MeshoptDecoder);
const scenePromiseCache = new Map();
const snapshotCache = new Map();
const holeMetricsCache = new Map();

/**
 * Measures the inner finger-hole center Y and inner radius of a normalized ring group
 * (assumes the ring hole axis runs along Z and gemstone crown points toward +Y).
 */
export function getRingHoleMetrics(url, normalizedGroup) {
  if (url && holeMetricsCache.has(url)) {
    return holeMetricsCache.get(url);
  }

  let maxInnerBottomY = -Infinity;
  let innerLeftX = -Infinity;
  let innerRightX = Infinity;
  const v = new THREE.Vector3();

  normalizedGroup.updateMatrixWorld(true);
  const invRoot = new THREE.Matrix4().copy(normalizedGroup.matrixWorld).invert();

  const collectPoints = [];
  normalizedGroup.traverse((child) => {
    if (!child.isMesh || !child.geometry?.attributes?.position) return;
    const pos = child.geometry.attributes.position;
    const toGroup = new THREE.Matrix4().multiplyMatrices(invRoot, child.matrixWorld);
    const step = Math.max(1, Math.floor(pos.count / 12000));
    for (let i = 0; i < pos.count; i += step) {
      v.fromBufferAttribute(pos, i).applyMatrix4(toGroup);
      collectPoints.push(v.x, v.y);
      if (Math.abs(v.x) < 0.08 && v.y < -0.22 && v.y > maxInnerBottomY) {
        maxInnerBottomY = v.y;
      }
    }
  });

  if (!Number.isFinite(maxInnerBottomY)) {
    const fallback = { holeCenterY: -0.22, innerRadius: 0.54 };
    if (url) holeMetricsCache.set(url, fallback);
    return fallback;
  }

  const estCenterY = maxInnerBottomY + 0.5;
  for (let i = 0; i < collectPoints.length; i += 2) {
    const x = collectPoints[i];
    const y = collectPoints[i + 1];
    if (Math.abs(y - estCenterY) < 0.09) {
      if (x < -0.05 && x > innerLeftX) innerLeftX = x;
      if (x > 0.05 && x < innerRightX) innerRightX = x;
    }
  }

  const innerRadius =
    Number.isFinite(innerLeftX) && Number.isFinite(innerRightX) && innerRightX > innerLeftX
      ? (innerRightX - innerLeftX) / 2
      : 0.54;
  const holeCenterY = maxInnerBottomY + innerRadius;
  const metrics = { holeCenterY, innerRadius };
  if (url) holeMetricsCache.set(url, metrics);
  return metrics;
}

/**
 * Wraps a normalized ring group so its local origin (0, 0, 0) sits at the
 * geometric center of the ring's finger hole.
 */
export function centerGroupOnRingHole(normalizedGroup, url) {
  const metrics = getRingHoleMetrics(url, normalizedGroup);
  const pivot = new THREE.Group();
  normalizedGroup.position.set(0, -metrics.holeCenterY, 0);
  pivot.add(normalizedGroup);
  return { pivot, ...metrics };
}

/**
 * Normalizes a loaded GLTF scene into a centered wrapper group
 * whose largest bounding dimension matches `targetSize`.
 */
function normalizeModelGroup(rawScene, targetSize = 1.72) {
  const wrapper = new THREE.Group();
  const root = rawScene.clone(true);

  root.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(root);
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  box.getSize(size);
  box.getCenter(center);

  const maxDim = Math.max(size.x, size.y, size.z) || 1;
  const scale = targetSize / maxDim;

  root.scale.setScalar(scale);
  root.position.set(
    -center.x * scale,
    -center.y * scale,
    -center.z * scale
  );

  wrapper.add(root);
  wrapper.updateMatrixWorld(true);
  return wrapper;
}

/**
 * Loads and caches a GLB model once per URL, reporting byte progress to subscribers.
 * Returns a fresh normalized THREE.Group clone that shares geometry/texture data.
 */
export function loadCachedGlb(url, onProgress) {
  if (!url) {
    return Promise.reject(new Error('Missing GLB URL'));
  }

  let entry = scenePromiseCache.get(url);
  if (!entry) {
    const listeners = new Set();
    let lastProgress = 0;

    const promise = new Promise((resolve, reject) => {
      loader.load(
        url,
        (gltf) => {
          lastProgress = 100;
          listeners.forEach((cb) => cb(100));
          listeners.clear();
          resolve(gltf.scene);
        },
        (evt) => {
          if (evt.lengthComputable && evt.total > 0) {
            const pct = Math.min(99, Math.round((evt.loaded / evt.total) * 100));
            lastProgress = pct;
            listeners.forEach((cb) => cb(pct));
          } else if (evt.loaded > 0) {
            // Fallback estimate if Content-Length header is absent
            const approxPct = Math.min(95, Math.round((evt.loaded / (4 * 1024 * 1024)) * 100));
            if (approxPct > lastProgress) {
              lastProgress = approxPct;
              listeners.forEach((cb) => cb(approxPct));
            }
          }
        },
        (err) => {
          listeners.clear();
          scenePromiseCache.delete(url);
          reject(err);
        }
      );
    });

    entry = {
      promise,
      listeners,
      getLastProgress: () => lastProgress,
    };
    scenePromiseCache.set(url, entry);
  }

  if (typeof onProgress === 'function') {
    const current = entry.getLastProgress();
    if (current > 0) onProgress(current);
    if (current < 100) {
      entry.listeners.add(onProgress);
    }
  }

  return entry.promise.then((templateScene) => ({
    group: normalizeModelGroup(templateScene),
    cleanupProgressListener: () => {
      if (typeof onProgress === 'function') {
        entry.listeners.delete(onProgress);
      }
    },
  }));
}

export function getCachedSnapshot(url) {
  return url ? snapshotCache.get(url) || null : null;
}

export function setCachedSnapshot(url, dataUrl) {
  if (url && dataUrl) {
    snapshotCache.set(url, dataUrl);
  }
}
