import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import { Viewer } from '@photo-sphere-viewer/core';
import { MarkersPlugin } from '@photo-sphere-viewer/markers-plugin';
import { AutorotatePlugin } from '@photo-sphere-viewer/autorotate-plugin';
import '@photo-sphere-viewer/core/index.css';
import '@photo-sphere-viewer/markers-plugin/index.css';
import { AlertCircle, Maximize2, Minimize2, RotateCcw } from 'lucide-react';
import SceneNavigation from './SceneNavigation';
import ViewerControls from './ViewerControls';

function getHotspotIconSvg(iconType) {
  switch (iconType) {
    case 'diamond':
      return `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><polygon points="6 3 18 3 22 9 12 21 2 9"/><path d="M2 9h20M12 21L8 9l4-6 4 6-4 12"/></svg>`;
    case 'gold':
      return `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M6 19h12l-1.5-5h-9z"/><path d="M3 19h18"/><path d="M8.5 11h7L14 6h-4z"/></svg>`;
    case 'bridal':
      return `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="14" r="6"/><path d="M9 5l3 3 3-3"/></svg>`;
    case 'ring':
      return `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="14" r="6"/><polygon points="10 4 14 4 15 7 12 9 9 7"/></svg>`;
    case 'lounge':
      return `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 11V7a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v4"/><path d="M2 12a2 2 0 0 1 2 2v3h16v-3a2 2 0 0 1 2-2"/><path d="M5 17v2M19 17v2"/></svg>`;
    default:
      return '';
  }
}

function buildMarkerHtml(hotspot) {
  if (hotspot.icon === 'arrow') {
    return `
      <div class="psv-hotspot-arrow" title="${hotspot.label}">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
          <polyline points="6 15 12 9 18 15"></polyline>
        </svg>
      </div>
    `;
  }

  return `
    <div class="psv-hotspot-badge">
      <div class="psv-hotspot-circle">
        ${getHotspotIconSvg(hotspot.icon)}
      </div>
      <div class="psv-hotspot-pill">
        <span class="psv-hotspot-label">${hotspot.label}</span>
        ${hotspot.sublabel ? `<span class="psv-hotspot-sub">${hotspot.sublabel}</span>` : ''}
      </div>
    </div>
  `;
}

function buildMarkers(hotspots = []) {
  return hotspots.map((hotspot) => ({
    id: hotspot.id,
    position: { yaw: hotspot.yaw, pitch: hotspot.pitch },
    html: buildMarkerHtml(hotspot),
    anchor: hotspot.icon === 'arrow' ? 'center center' : 'bottom center',
    data: { targetSceneId: hotspot.targetSceneId },
    tooltip: hotspot.icon === 'arrow' ? hotspot.label : undefined,
  }));
}

const PanoramaViewer = forwardRef(function PanoramaViewer(
  {
    showroom,
    activeScene,
    allScenes,
    onSelectScene,
    onPrevScene,
    onNextScene,
  },
  ref
) {
  const stageWrapRef = useRef(null);
  const viewerContainerRef = useRef(null);
  const viewerRef = useRef(null);
  const markersPluginRef = useRef(null);
  const autorotatePluginRef = useRef(null);
  const preloadedUrlsRef = useRef(new Set());
  const onSelectSceneRef = useRef(onSelectScene);
  onSelectSceneRef.current = onSelectScene;

  const activeSceneRef = useRef(activeScene);
  activeSceneRef.current = activeScene;
  const loadedSceneIdRef = useRef(null);

  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [isAutoRotating, setIsAutoRotating] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const preloadNearbyScenes = (scene) => {
    if (!scene?.hotspots?.length) return;
    scene.hotspots.forEach((hs) => {
      const target = allScenes.find((s) => s.id === hs.targetSceneId);
      if (target && !preloadedUrlsRef.current.has(target.panorama)) {
        preloadedUrlsRef.current.add(target.panorama);
        const img = new Image();
        img.src = target.panorama;
      }
    });
  };

  useEffect(() => {
    const container = viewerContainerRef.current;
    if (!container) return;

    let disposed = false;
    let cleanupViewer = null;
    loadedSceneIdRef.current = null;
    setIsLoading(true);
    setLoadError('');

    // Defer Viewer creation by one animation frame so React StrictMode's
    // synchronous mount->unmount->remount cycle does not tear down WebGL mid-init.
    const rafId = requestAnimationFrame(() => {
      if (disposed) return;

      const initialScene = activeSceneRef.current;
      loadedSceneIdRef.current = initialScene.id;

      const viewer = new Viewer({
        container,
        panorama: initialScene.panorama,
        defaultYaw: initialScene.initialCamera?.yaw ?? 0,
        defaultPitch: initialScene.initialCamera?.pitch ?? -0.04,
        defaultZoomLvl: initialScene.initialCamera?.zoom ?? 32,
        minFov: 32,
        maxFov: 88,
        navbar: false,
        mousewheel: true,
        mousewheelCtrlKey: false,
        touchmoveTwoFingers: false,
        loadingTxt: '',
        plugins: [
          [
            AutorotatePlugin,
            {
              autostartDelay: 400,
              autorotateSpeed: '0.45rpm',
              autostartOnIdle: false,
            },
          ],
          [
            MarkersPlugin,
            {
              markers: buildMarkers(initialScene.hotspots),
            },
          ],
        ],
      });

      viewerRef.current = viewer;
      markersPluginRef.current = viewer.getPlugin(MarkersPlugin);
      autorotatePluginRef.current = viewer.getPlugin(AutorotatePlugin);

      const handleInitialReady = () => {
        if (disposed) return;
        setIsLoading(false);
        setLoadError('');
        preloadedUrlsRef.current.add(initialScene.panorama);
        preloadNearbyScenes(initialScene);
        autorotatePluginRef.current?.start();
        setIsAutoRotating(true);
      };

      const handlePanoramaError = () => {
        if (disposed) return;
        setIsLoading(false);
        setLoadError('Unable to load this 360° panorama image.');
      };

      const handleSelectMarker = ({ marker }) => {
        const targetSceneId = marker?.data?.targetSceneId;
        if (targetSceneId) {
          onSelectSceneRef.current(targetSceneId);
        }
      };

      const handleAutorotateChange = ({ autorotate }) => {
        if (!disposed) setIsAutoRotating(Boolean(autorotate));
      };

      // Double-click anywhere on the panorama sphere to smoothly zoom in
      const handleDoubleClick = ({ data }) => {
        if (disposed || !data) return;
        const targetEl = data.originalEvent?.target;
        if (
          targetEl?.closest?.(
            '.psv-marker, .viewer-floating-controls, .viewer-top-right-hud, .viewer-scene-hud'
          )
        ) {
          return;
        }
        const nextZoom = Math.min(100, viewer.getZoomLevel() + 24);
        viewer.animate({
          yaw: data.yaw,
          pitch: data.pitch,
          zoom: nextZoom,
          speed: 340,
        });
      };

      viewer.addEventListener('ready', handleInitialReady, { once: true });
      viewer.addEventListener('panorama-loaded', handleInitialReady);
      viewer.addEventListener('panorama-error', handlePanoramaError);
      viewer.addEventListener('dblclick', handleDoubleClick);
      markersPluginRef.current?.addEventListener('select-marker', handleSelectMarker);
      autorotatePluginRef.current?.addEventListener('autorotate', handleAutorotateChange);

      if (viewer.state?.ready) {
        handleInitialReady();
      }

      const handleFullscreenChange = () => {
        const active = document.fullscreenElement === stageWrapRef.current;
        setIsFullscreen(active);
        setTimeout(() => viewerRef.current?.autoSize(), 80);
      };
      document.addEventListener('fullscreenchange', handleFullscreenChange);

      cleanupViewer = () => {
        document.removeEventListener('fullscreenchange', handleFullscreenChange);
        viewer.removeEventListener('ready', handleInitialReady);
        viewer.removeEventListener('panorama-loaded', handleInitialReady);
        viewer.removeEventListener('panorama-error', handlePanoramaError);
        viewer.removeEventListener('dblclick', handleDoubleClick);
        markersPluginRef.current?.removeEventListener('select-marker', handleSelectMarker);
        autorotatePluginRef.current?.removeEventListener('autorotate', handleAutorotateChange);
        viewer.destroy();
        viewerRef.current = null;
        markersPluginRef.current = null;
        autorotatePluginRef.current = null;
        loadedSceneIdRef.current = null;
      };
    });

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      cleanupViewer?.();
    };
  }, []);

  // Switch scene smoothly when activeScene changes
  useEffect(() => {
    const viewer = viewerRef.current;
    if (!viewer || loadedSceneIdRef.current === activeScene.id) return;

    loadedSceneIdRef.current = activeScene.id;
    let cancelled = false;

    setIsLoading(true);
    setLoadError('');

    viewer
      .setPanorama(activeScene.panorama, {
        transition: { speed: 800, effect: 'fade' },
        position: {
          yaw: activeScene.initialCamera?.yaw ?? 0,
          pitch: activeScene.initialCamera?.pitch ?? -0.04,
        },
        zoom: activeScene.initialCamera?.zoom ?? 32,
        showLoader: false,
      })
      .then(() => {
        if (cancelled) return;
        markersPluginRef.current?.setMarkers(buildMarkers(activeScene.hotspots));
        setIsLoading(false);
        preloadedUrlsRef.current.add(activeScene.panorama);
        preloadNearbyScenes(activeScene);
      })
      .catch(() => {
        if (cancelled) return;
        setIsLoading(false);
        setLoadError('Unable to load this 360° panorama image.');
      });

    return () => {
      cancelled = true;
    };
  }, [activeScene]);

  const handleZoomIn = () => {
    const viewer = viewerRef.current;
    if (!viewer) return;
    const next = Math.min(100, viewer.getZoomLevel() + 18);
    viewer.zoom(next);
  };

  const handleZoomOut = () => {
    const viewer = viewerRef.current;
    if (!viewer) return;
    const next = Math.max(0, viewer.getZoomLevel() - 18);
    viewer.zoom(next);
  };

  const handleResetView = () => {
    const viewer = viewerRef.current;
    if (!viewer) return;
    viewer.animate({
      yaw: activeScene.initialCamera?.yaw ?? 0,
      pitch: activeScene.initialCamera?.pitch ?? -0.04,
      zoom: activeScene.initialCamera?.zoom ?? 32,
      speed: 550,
    });
  };

  const handleToggleAutorotate = () => {
    autorotatePluginRef.current?.toggle();
  };

  const handleToggleFullscreen = async () => {
    const el = stageWrapRef.current;
    if (!el) return;
    try {
      if (document.fullscreenElement === el) {
        await document.exitFullscreen();
      } else if (el.requestFullscreen) {
        await el.requestFullscreen();
      }
    } catch {
      viewerRef.current?.toggleFullscreen();
    }
  };

  const handleRetryScene = () => {
    const viewer = viewerRef.current;
    if (!viewer) return;
    setIsLoading(true);
    setLoadError('');
    viewer
      .setPanorama(activeScene.panorama, { showLoader: false })
      .then(() => {
        markersPluginRef.current?.setMarkers(buildMarkers(activeScene.hotspots));
        setIsLoading(false);
      })
      .catch(() => {
        setIsLoading(false);
        setLoadError('Unable to load this 360° panorama image.');
      });
  };

  useImperativeHandle(ref, () => ({
    resetView: handleResetView,
    zoomIn: handleZoomIn,
    zoomOut: handleZoomOut,
    toggleAutorotate: handleToggleAutorotate,
    toggleFullscreen: handleToggleFullscreen,
  }));

  return (
    <div ref={stageWrapRef} className="panorama-stage-frame">
      <div
        ref={viewerContainerRef}
        className="panorama-canvas-host"
        aria-label={`360 degree view of ${activeScene.title}`}
      />

      {/* Top-Left Scene & Demo HUD */}
      <SceneNavigation
        showroomName={showroom.shortName || showroom.name}
        activeScene={activeScene}
        isDemo={showroom.isDemo}
        demoBadge={showroom.demoBadge}
      />

      {/* Top-Right 360° Indicator & Fullscreen */}
      <div className="viewer-top-right-hud">
        <div className="viewer-360-badge" aria-hidden="true">
          <span className="viewer-360-num">360°</span>
          <span className="viewer-360-sub">Virtual Tour</span>
        </div>
        <button
          type="button"
          className="viewer-fullscreen-btn"
          aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
          title={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
          onClick={handleToggleFullscreen}
        >
          {isFullscreen ? (
            <Minimize2 size={16} strokeWidth={1.6} />
          ) : (
            <Maximize2 size={16} strokeWidth={1.6} />
          )}
        </button>
      </div>

      {/* Bottom Floating Controls */}
      <ViewerControls
        isAutoRotating={isAutoRotating}
        onPrevScene={onPrevScene}
        onNextScene={onNextScene}
        onToggleAutorotate={handleToggleAutorotate}
        onResetView={handleResetView}
        onZoomOut={handleZoomOut}
        onZoomIn={handleZoomIn}
      />

      {/* Loading Indicator */}
      {isLoading && !loadError && (
        <div className="viewer-state-overlay" role="status" aria-live="polite">
          <div className="viewer-spinner" aria-hidden="true" />
          <span className="viewer-loading-text">
            Entering {activeScene.title}…
          </span>
        </div>
      )}

      {/* Missing / Failed Image Fallback */}
      {loadError && (
        <div className="viewer-state-overlay is-error" role="alert">
          <AlertCircle size={26} strokeWidth={1.5} />
          <p className="viewer-error-text">{loadError}</p>
          <button
            type="button"
            className="viewer-retry-btn"
            onClick={handleRetryScene}
          >
            <RotateCcw size={14} />
            <span>Retry Scene</span>
          </button>
        </div>
      )}
    </div>
  );
});

export default PanoramaViewer;
