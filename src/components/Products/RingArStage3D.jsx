import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { centerGroupOnRingHole, loadCachedGlb } from '../../utils/glbLoaderCache';

const CAMERA_FOV = 35;

function createJewelleryStudioEnv(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const roomEnv = new RoomEnvironment();
  // Dark-walled RoomEnvironment preserves metallic specular shadows & deep gem contrast on live skin
  const envRT = pmrem.fromScene(roomEnv, 0.04);
  roomEnv.dispose();
  pmrem.dispose();
  return envRT;
}

function RingArStage3D({
  glbUrl,
  poses = [],
  tryOnScale = 1,
  tryOnOffset = { x: 0, y: 0 },
  wrapAround = true,
  ambientLuma = 0.45,
  onPointerDown,
  canvasRef,
}) {
  const hostRef = useRef(null);
  const stateRef = useRef({
    poses,
    tryOnScale,
    tryOnOffset,
    wrapAround,
    ambientLuma,
  });
  stateRef.current = { poses, tryOnScale, tryOnOffset, wrapAround, ambientLuma };

  const [modelReady, setModelReady] = useState(false);

  useEffect(() => {
    const host = hostRef.current;
    if (!host || !glbUrl) return undefined;

    let cancelled = false;
    let rafId = null;
    let resizeObserver = null;
    let renderer = null;
    let envRT = null;
    let clonedMaterials = [];
    let progressUnsub = () => {};

    setModelReady(false);

    const getSize = () => ({
      w: Math.max(host.clientWidth || 640, 64),
      h: Math.max(host.clientHeight || 640, 64),
    });

    const { w: initW, h: initH } = getSize();
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(CAMERA_FOV, initW / initH, 10, 6000);

    const updateCameraToPixels = (w, h) => {
      const fovRad = THREE.MathUtils.degToRad(CAMERA_FOV);
      const camZ = h / (2 * Math.tan(fovRad / 2));
      camera.aspect = w / h;
      camera.position.set(0, 0, camZ);
      camera.far = camZ * 4;
      camera.updateProjectionMatrix();
    };
    updateCameraToPixels(initW, initH);

    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        preserveDrawingBuffer: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return undefined;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(initW, initH, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.74;
    renderer.setClearColor(0x000000, 0);

    renderer.domElement.className = 'detail-tryon-canvas';
    host.innerHTML = '';
    host.appendChild(renderer.domElement);
    if (canvasRef) {
      canvasRef.current = renderer.domElement;
    }

    envRT = createJewelleryStudioEnv(renderer);
    scene.environment = envRT.texture;
    if ('environmentIntensity' in scene) {
      scene.environmentIntensity = 0.86;
    }

    // High-contrast 3-point jewellery studio lighting tuned for natural webcam skin tones
    scene.add(new THREE.AmbientLight(0xffeed8, 0.07));
    const keyLight = new THREE.DirectionalLight(0xfff1dc, 1.25);
    keyLight.position.set(320, 520, 460);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xdcebff, 0.88);
    rimLight.position.set(-420, 280, -280);
    scene.add(rimLight);

    const fillLight = new THREE.DirectionalLight(0xdcb082, 0.34);
    fillLight.position.set(40, -340, 260);
    scene.add(fillLight);

    const glintLight = new THREE.DirectionalLight(0xffffff, 0.52);
    glintLight.position.set(-140, 320, 580);
    scene.add(glintLight);

    // Rig holds both the finger-hole-centered ring AND the invisible 3D finger cylinder occluder
    const rigGroup = new THREE.Group();
    rigGroup.visible = false;
    scene.add(rigGroup);

    const cylGeo = new THREE.CylinderGeometry(1, 1, 1, 48, 1, false);
    cylGeo.rotateX(Math.PI / 2); // Align cylinder along Z (ring hole axis)
    const cylMat = new THREE.MeshBasicMaterial({
      colorWrite: false,
      depthWrite: true,
    });
    const occluderMesh = new THREE.Mesh(cylGeo, cylMat);
    occluderMesh.renderOrder = 1;
    rigGroup.add(occluderMesh);

    let ringPivot = null;
    let holeInnerRadius = 0.54;

    const zAxis = new THREE.Vector3();
    const rawY = new THREE.Vector3();
    const yAxis = new THREE.Vector3();
    const xAxis = new THREE.Vector3();
    const basisMatrix = new THREE.Matrix4();

    resizeObserver = new ResizeObserver(() => {
      if (!host || !renderer) return;
      const { w, h } = getSize();
      updateCameraToPixels(w, h);
      renderer.setSize(w, h, false);
    });
    resizeObserver.observe(host);

    loadCachedGlb(glbUrl)
      .then(({ group, cleanupProgressListener }) => {
        progressUnsub = cleanupProgressListener;
        if (cancelled) return;

        const centered = centerGroupOnRingHole(group, glbUrl);
        ringPivot = centered.pivot;
        holeInnerRadius = centered.innerRadius || 0.54;

        ringPivot.traverse((child) => {
          if (child.isMesh) {
            child.renderOrder = 2;
            if (child.material) {
              const enhanceMaterial = (m) => {
                const cloned = m.clone();
                if (cloned.color) cloned.color.multiplyScalar(0.92);
                if ('envMapIntensity' in cloned) cloned.envMapIntensity = 0.9;
                if ('roughness' in cloned) cloned.roughness = Math.max(0.14, cloned.roughness * 0.84);
                clonedMaterials.push(cloned);
                return cloned;
              };
              child.material = Array.isArray(child.material)
                ? child.material.map(enhanceMaterial)
                : enhanceMaterial(child.material);
            }
          }
        });

        rigGroup.add(ringPivot);
        setModelReady(true);

        const renderFrame = () => {
          if (cancelled) return;
          rafId = requestAnimationFrame(renderFrame);

          const {
            poses: curPoses,
            tryOnScale: s,
            tryOnOffset: off,
            wrapAround: wrap,
            ambientLuma: luma,
          } = stateRef.current;
          const { w, h } = getSize();

          if (!curPoses || curPoses.length === 0 || !ringPivot) {
            rigGroup.visible = false;
            renderer.clear();
            return;
          }

          // Adapt exposure smoothly to actual skin brightness so rings blend realistically without blowing out
          const targetExposure = Math.max(0.58, Math.min(0.88, 0.5 + luma * 0.56));
          renderer.toneMappingExposure +=
            (targetExposure - renderer.toneMappingExposure) * 0.12;

          const pose = curPoses[0];
          const fingerWidth = (pose.fingerWidth || 42) * s;

          rigGroup.visible = true;
          rigGroup.position.set(
            pose.x + off.x - w / 2,
            -(pose.y + off.y - h / 2),
            0
          );

          // Build exact 3D orientation from finger direction (+Z) and dorsal hand normal (+Y)
          if (pose.fingerVec3D && pose.dorsalNormal3D) {
            zAxis
              .set(pose.fingerVec3D[0], pose.fingerVec3D[1], pose.fingerVec3D[2])
              .normalize();
            rawY.set(
              pose.dorsalNormal3D[0],
              pose.dorsalNormal3D[1],
              pose.dorsalNormal3D[2]
            );
            yAxis.copy(rawY).addScaledVector(zAxis, -rawY.dot(zAxis));
            if (yAxis.lengthSq() < 1e-4) {
              yAxis.set(0, 0, 1).cross(zAxis);
            }
            yAxis.normalize();
            xAxis.crossVectors(yAxis, zAxis).normalize();
            basisMatrix.makeBasis(xAxis, yAxis, zAxis);
            rigGroup.quaternion.setFromRotationMatrix(basisMatrix);
          } else {
            rigGroup.rotation.set(0, 0, -(pose.angleRad || 0));
          }

          // Snug physical ring inner diameter matching finger width
          const ringScale = (fingerWidth * 1.02) / (holeInnerRadius * 2);
          ringPivot.scale.setScalar(ringScale);

          // Invisible 3D finger cylinder matching finger shaft thickness for clean front/back cut
          occluderMesh.visible = Boolean(wrap);
          occluderMesh.scale.set(
            fingerWidth * 0.5,
            fingerWidth * 0.5,
            fingerWidth * 3.2
          );

          renderer.render(scene, camera);
        };

        renderFrame();
      })
      .catch(() => {});

    return () => {
      cancelled = true;
      progressUnsub();
      if (rafId !== null) cancelAnimationFrame(rafId);
      if (resizeObserver) resizeObserver.disconnect();
      if (canvasRef) canvasRef.current = null;
      cylGeo.dispose();
      cylMat.dispose();
      clonedMaterials.forEach((m) => m.dispose());
      clonedMaterials = [];
      if (envRT) envRT.dispose();
      if (renderer) renderer.dispose();
      if (host) host.innerHTML = '';
    };
  }, [glbUrl, canvasRef]);

  return (
    <div className="detail-tryon-3d-host" onPointerDown={onPointerDown}>
      <div
        ref={hostRef}
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
      />
      {!modelReady && poses.length > 0 && (
        <span className="tryon-3d-loading-pill">Loading 3D Ring…</span>
      )}
    </div>
  );
}

export default RingArStage3D;
