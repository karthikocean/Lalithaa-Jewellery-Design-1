import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  getCachedSnapshot,
  loadCachedGlb,
  setCachedSnapshot,
} from '../../utils/glbLoaderCache';
import './GlbViewer.css';

function GlbViewer({
  glbUrl,
  posterImage = '',
  alt = '3D Jewellery Piece',
  className = '',
  autoRotate = true,
  autoRotateSpeed = 1.65,
  enableZoom = true,
  enablePan = false,
  cameraPosition = [1.45, 1.95, 3.25],
  fov = 34,
  minDistance = 2.1,
  maxDistance = 6.2,
  initialRotationY = 0.2,
  exposure = 1.02,
  showControlsHint = false,
  hintText = 'Drag to rotate · Scroll to zoom',
  paused = false,
  onReady,
  onSnapshot,
  onInteractStart,
  onInteractEnd,
  onClick,
}) {
  const containerRef = useRef(null);
  const canvasHostRef = useRef(null);
  const pointerDownPosRef = useRef({ x: 0, y: 0 });
  const pausedRef = useRef(paused);
  pausedRef.current = paused;
  const callbacksRef = useRef({
    onReady,
    onSnapshot,
    onInteractStart,
    onInteractEnd,
    onClick,
  });
  callbacksRef.current = {
    onReady,
    onSnapshot,
    onInteractStart,
    onInteractEnd,
    onClick,
  };

  const [loadProgress, setLoadProgress] = useState(0);
  const [isModelReady, setIsModelReady] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [fallbackPoster, setFallbackPoster] = useState(
    () => posterImage || getCachedSnapshot(glbUrl) || ''
  );

  useEffect(() => {
    setFallbackPoster(posterImage || getCachedSnapshot(glbUrl) || '');
  }, [posterImage, glbUrl]);

  useEffect(() => {
    const container = containerRef.current;
    const host = canvasHostRef.current;
    if (!container || !host || !glbUrl) return undefined;

    let cancelled = false;
    let rafId = null;
    let resizeObserver = null;
    let renderer = null;
    let controls = null;
    let envRT = null;
    let clonedMaterials = [];
    let progressUnsub = () => {};

    setIsModelReady(false);
    setHasError(false);
    setLoadProgress(0);

    const width = Math.max(container.clientWidth || 320, 64);
    const height = Math.max(container.clientHeight || 320, 64);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(fov, width / height, 0.1, 100);
    camera.position.set(cameraPosition[0], cameraPosition[1], cameraPosition[2]);

    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setHasError(true);
      return undefined;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = exposure;
    renderer.setClearColor(0x000000, 0);

    host.innerHTML = '';
    host.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    envRT = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    if ('environmentIntensity' in scene) {
      scene.environmentIntensity = 1.05;
    }
    roomEnv.dispose();
    pmrem.dispose();

    // Luxury 3-point jewellery studio lighting
    const ambient = new THREE.AmbientLight(0xfff9ef, 0.18);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xfff4df, 1.45);
    keyLight.position.set(3.2, 5.2, 3.8);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xeef5ff, 1.15);
    rimLight.position.set(-3.8, 2.8, -3.2);
    scene.add(rimLight);

    const fillLight = new THREE.DirectionalLight(0xf6e6c4, 0.45);
    fillLight.position.set(0.2, -2.5, 2.4);
    scene.add(fillLight);

    const sparkleLight = new THREE.PointLight(0xffffff, 1.0, 12);
    sparkleLight.position.set(1.2, 2.6, 2.6);
    scene.add(sparkleLight);

    controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.065;
    controls.enablePan = enablePan;
    controls.enableZoom = enableZoom;
    controls.minDistance = minDistance;
    controls.maxDistance = maxDistance;
    controls.autoRotate = autoRotate;
    controls.autoRotateSpeed = autoRotateSpeed;
    controls.target.set(0, 0, 0);
    controls.update();

    const handleControlStart = () => {
      callbacksRef.current.onInteractStart?.();
    };
    const handleControlEnd = () => {
      callbacksRef.current.onInteractEnd?.();
    };
    controls.addEventListener('start', handleControlStart);
    controls.addEventListener('end', handleControlEnd);

    const handleResize = () => {
      if (!container || !renderer) return;
      const nextW = Math.max(container.clientWidth, 64);
      const nextH = Math.max(container.clientHeight, 64);
      camera.aspect = nextW / nextH;
      camera.updateProjectionMatrix();
      renderer.setSize(nextW, nextH, false);
    };

    resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    const handleProgress = (pct) => {
      if (!cancelled) {
        setLoadProgress(pct);
      }
    };

    let activeModel = null;

    loadCachedGlb(glbUrl, handleProgress)
      .then(({ group, cleanupProgressListener }) => {
        progressUnsub = cleanupProgressListener;
        if (cancelled) return;

        group.rotation.y = initialRotationY;

        // Clone material references per instance so envMapIntensity tuning is local & safely disposable
        group.traverse((child) => {
          if (child.isMesh && child.material) {
            if (Array.isArray(child.material)) {
              child.material = child.material.map((m) => {
                const cloned = m.clone();
                if ('envMapIntensity' in cloned) cloned.envMapIntensity = 1.15;
                clonedMaterials.push(cloned);
                return cloned;
              });
            } else {
              const cloned = child.material.clone();
              if ('envMapIntensity' in cloned) cloned.envMapIntensity = 1.15;
              clonedMaterials.push(cloned);
              child.material = cloned;
            }
          }
        });

        activeModel = group;
        scene.add(group);
        renderer.render(scene, camera);

        // Auto-capture snapshot once on load if not yet cached
        if (!getCachedSnapshot(glbUrl) || callbacksRef.current.onSnapshot) {
          try {
            const dataUrl = renderer.domElement.toDataURL('image/png');
            if (dataUrl && dataUrl.length > 64) {
              setCachedSnapshot(glbUrl, dataUrl);
              if (!posterImage) {
                setFallbackPoster(dataUrl);
              }
              callbacksRef.current.onSnapshot?.(dataUrl);
            }
          } catch {
            // Ignore tainted canvas errors if any
          }
        }

        setLoadProgress(100);
        setIsModelReady(true);
        callbacksRef.current.onReady?.();

        const animate = () => {
          if (cancelled) return;
          rafId = requestAnimationFrame(animate);
          if (pausedRef.current) return;
          controls.update();
          renderer.render(scene, camera);
        };
        animate();
      })
      .catch(() => {
        if (!cancelled) {
          setHasError(true);
        }
      });

    return () => {
      cancelled = true;
      progressUnsub();
      if (rafId !== null) cancelAnimationFrame(rafId);
      if (resizeObserver) resizeObserver.disconnect();
      if (controls) {
        controls.removeEventListener('start', handleControlStart);
        controls.removeEventListener('end', handleControlEnd);
        controls.dispose();
      }
      if (activeModel) {
        scene.remove(activeModel);
      }
      clonedMaterials.forEach((mat) => mat.dispose());
      clonedMaterials = [];
      if (envRT) envRT.dispose();
      if (renderer) {
        renderer.dispose();
      }
      if (host) {
        host.innerHTML = '';
      }
    };
  }, [
    glbUrl,
    autoRotate,
    autoRotateSpeed,
    enableZoom,
    enablePan,
    fov,
    minDistance,
    maxDistance,
    initialRotationY,
    exposure,
    cameraPosition[0],
    cameraPosition[1],
    cameraPosition[2],
    posterImage,
  ]);

  return (
    <div
      ref={containerRef}
      className={`glb-viewer ${isModelReady ? 'is-ready' : ''} ${className}`.trim()}
      role="img"
      aria-label={alt}
      onPointerDown={(e) => {
        pointerDownPosRef.current = { x: e.clientX, y: e.clientY };
      }}
      onClick={(e) => {
        if (!callbacksRef.current.onClick) return;
        const dx = e.clientX - pointerDownPosRef.current.x;
        const dy = e.clientY - pointerDownPosRef.current.y;
        if (Math.hypot(dx, dy) < 6) {
          callbacksRef.current.onClick(e);
        }
      }}
    >
      {fallbackPoster && (
        <img
          src={fallbackPoster}
          alt=""
          aria-hidden="true"
          className={`glb-poster-img ${isModelReady ? 'is-hidden' : ''}`}
          draggable={false}
        />
      )}

      <div ref={canvasHostRef} className="glb-canvas-host" />

      {!isModelReady && !hasError && (
        <div className="glb-loading-pill" aria-live="polite">
          <span className="glb-loading-spinner" aria-hidden="true" />
          <span>
            {loadProgress > 0 ? `Loading 3D · ${loadProgress}%` : 'Preparing 3D…'}
          </span>
        </div>
      )}

      {isModelReady && showControlsHint && (
        <span className="glb-controls-hint" aria-hidden="true">
          {hintText}
        </span>
      )}
    </div>
  );
}

export default GlbViewer;
