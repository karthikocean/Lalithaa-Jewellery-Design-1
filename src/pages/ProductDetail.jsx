import { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import {
  ArrowLeft,
  Award,
  Camera,
  Check,
  Heart,
  MessageSquareText,
  Minus,
  Plus,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  UserCheck,
  VideoOff,
  ZoomIn,
} from 'lucide-react';
import Header from '../components/Header/Header';
import Footer from '../components/Footer/Footer';
import ProductCard from '../components/Products/ProductCard';
import EnquiryModal from '../components/Products/EnquiryModal';
import RingArStage3D from '../components/Products/RingArStage3D';
import GlbViewer from '../components/shared/GlbViewer';
import productsBg from '../assets/products/products-bg.jpg';
import modelNecklaces from '../assets/models/model-necklaces.jpg';
import modelEarrings from '../assets/models/model-earrings.jpg';
import modelRings from '../assets/models/model-rings.jpg';
import modelSets from '../assets/models/model-sets.jpg';
import modelBangles from '../assets/models/model-bangles.jpg';
import { PRODUCTS, formatINR } from '../data/productsData';
import { navigateToProductDetail, navigateToProducts } from '../utils/navigation';
import {
  computeCategoryPoses,
  drawWrappedJewellery,
  getFaceLandmarker,
  getHandLandmarker,
  sampleHandBrightness,
  smoothPose,
} from '../utils/mirrorArTracker';
import './ProductDetail.css';

// Category-specific studio model portraits; categories with hasEmbeddedProduct already depict the model wearing the category's signature first piece seamlessly
const CATEGORY_MODEL_CONFIG = {
  necklaces: {
    modelImage: modelNecklaces,
    label: 'Collarbone Fit',
    hasEmbeddedProduct: true,
  },
  earrings: {
    modelImage: modelEarrings,
    label: 'Ear Profile Fit',
    hasEmbeddedProduct: true,
  },
  rings: {
    modelImage: modelRings,
    label: 'Ring Finger Fit',
    hasEmbeddedProduct: true,
  },
  sets: {
    modelImage: modelSets,
    label: 'Bridal Suite Fit',
    hasEmbeddedProduct: true,
  },
  bangles: {
    modelImage: modelBangles,
    label: 'Wrist Fit',
    hasEmbeddedProduct: true,
  },
};

function ProductDetail({ productId }) {
  const stageRef = useRef(null);
  const videoRef = useRef(null);
  const streamRef = useRef(null);

  const [wishlisted, setWishlisted] = useState(false);
  const [addedToBag, setAddedToBag] = useState(false);
  const [enquiryOpen, setEnquiryOpen] = useState(false);

  // Visual stage mode: '3d' | 'model' | 'camera'
  const [viewMode, setViewMode] = useState('3d');
  const [modelZoom, setModelZoom] = useState(1.2);
  const [modelPan, setModelPan] = useState({ x: 0, y: 0 });
  const [isDraggingPan, setIsDraggingPan] = useState(false);
  const panStartRef = useRef({ x: 0, y: 0 });

  // Mirror AI / Live Camera Try-On state
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const [tryOnScale, setTryOnScale] = useState(1);
  const [tryOnOffset, setTryOnOffset] = useState({ x: 0, y: 0 });
  const [snapshotUrl, setSnapshotUrl] = useState('');
  const [arStatus, setArStatus] = useState('idle'); // 'idle' | 'loading' | 'locked' | 'searching' | 'fallback'
  const [trackedPoses, setTrackedPoses] = useState([]);
  const [wrapAround, setWrapAround] = useState(true);
  const [ambientLuma, setAmbientLuma] = useState(0.45);
  const cameraStageRef = useRef(null);
  const arCanvasRef = useRef(null);
  const ar3dCanvasRef = useRef(null);
  const productImgRef = useRef(null);
  const smoothedPosesRef = useRef([]);
  const dragTryOnRef = useRef({ active: false, startX: 0, startY: 0 });

  const product = useMemo(
    () => PRODUCTS.find((item) => item.id === productId) || PRODUCTS[0],
    [productId]
  );

  const relatedProducts = useMemo(
    () =>
      PRODUCTS.filter(
        (item) => item.category === product.category && item.id !== product.id
      ).slice(0, 3),
    [product]
  );

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
    setArStatus('idle');
    setTrackedPoses([]);
    smoothedPosesRef.current = [];
  };

  const startCamera = async () => {
    setCameraError('');
    setSnapshotUrl('');
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError(
        'Camera API is unavailable in this browser. Connect Mirror AI or use HTTPS/localhost.'
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 960 }, height: { ideal: 960 } },
        audio: false,
      });
      streamRef.current = stream;
      setCameraActive(true);
      requestAnimationFrame(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
      });
    } catch {
      setCameraError(
        'Camera permission was declined or no webcam was detected. Allow camera access or connect Mirror AI SDK.'
      );
      setCameraActive(false);
    }
  };

  useEffect(() => {
    if (viewMode !== 'camera') {
      stopCamera();
    }
  }, [viewMode]);

  // Real-time MediaPipe AR hand/face tracking loop
  useEffect(() => {
    if (viewMode !== 'camera' || !cameraActive) return;

    let cancelled = false;
    let rafId = null;
    let lastVideoTime = -1;
    let frameCounter = 0;
    const needsHand = product.category === 'bangles' || product.category === 'rings';

    const runTracker = async () => {
      setArStatus('loading');
      let landmarker;
      try {
        landmarker = needsHand
          ? await getHandLandmarker()
          : await getFaceLandmarker();
      } catch {
        if (!cancelled) setArStatus('fallback');
        return;
      }
      if (cancelled) return;
      setArStatus('searching');

      const tick = () => {
        if (cancelled) return;
        const video = videoRef.current;
        const stage = cameraStageRef.current;

        if (video && stage && video.readyState >= 2 && video.videoWidth > 0) {
          if (video.currentTime !== lastVideoTime) {
            lastVideoTime = video.currentTime;
            const result = landmarker.detectForVideo(video, performance.now());
            const landmarksList = needsHand
              ? result?.landmarks
              : result?.faceLandmarks;

            const rawPoses = computeCategoryPoses(
              product.category,
              landmarksList,
              video.videoWidth,
              video.videoHeight,
              stage.clientWidth,
              stage.clientHeight,
              needsHand
                ? {
                    worldLandmarksList: result?.worldLandmarks,
                    handednesses: result?.handednesses,
                  }
                : undefined
            );

            if (rawPoses.length > 0) {
              const nextSmoothed = rawPoses.map((pose, idx) =>
                smoothPose(smoothedPosesRef.current[idx], pose, 0.32)
              );
              smoothedPosesRef.current = nextSmoothed;
              setTrackedPoses(nextSmoothed);
              setArStatus('locked');
              if (product.category === 'rings' && frameCounter % 12 === 0) {
                setAmbientLuma(sampleHandBrightness(video, landmarksList?.[0]));
              }
              frameCounter += 1;
            } else {
              smoothedPosesRef.current = [];
              setTrackedPoses([]);
              setArStatus('searching');
            }
          }
        }
        rafId = requestAnimationFrame(tick);
      };

      rafId = requestAnimationFrame(tick);
    };

    runTracker();

    return () => {
      cancelled = true;
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [viewMode, cameraActive, product.category]);

  // Preload product image for wrap-around canvas compositing
  useEffect(() => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = product.image;
    productImgRef.current = img;
  }, [product.image]);

  // Draw wrap-around occluded 2D ring / bangle on canvas over live camera
  useEffect(() => {
    const is3dRing = product.category === 'rings' && Boolean(product.glbUrl);
    const isWrapCategory =
      (product.category === 'bangles' || product.category === 'rings') && !is3dRing;
    if (viewMode !== 'camera' || !cameraActive || !isWrapCategory) return;

    const canvas = arCanvasRef.current;
    const stage = cameraStageRef.current;
    const img = productImgRef.current;
    if (!canvas || !stage) return;

    const sw = stage.clientWidth || 640;
    const sh = stage.clientHeight || 640;
    if (canvas.width !== sw || canvas.height !== sh) {
      canvas.width = sw;
      canvas.height = sh;
    }

    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, sw, sh);

    // Never draw rings when no finger is detected
    if (product.category === 'rings' && trackedPoses.length === 0) {
      return;
    }

    if (!img || !img.complete) return;

    const posesToDraw =
      trackedPoses.length > 0
        ? trackedPoses
        : [{ x: sw * 0.5, y: sh * 0.52, size: 175, angleRad: 0 }];

    posesToDraw.forEach((pose) => {
      drawWrappedJewellery(ctx, img, pose, product.category, {
        scale: tryOnScale,
        offsetX: tryOnOffset.x,
        offsetY: tryOnOffset.y,
        wrapAround,
      });
    });
  }, [
    viewMode,
    cameraActive,
    product.category,
    product.glbUrl,
    product.image,
    trackedPoses,
    tryOnScale,
    tryOnOffset,
    wrapAround,
  ]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    setViewMode('3d');
    setModelZoom(1.2);
    setModelPan({ x: 0, y: 0 });
    setTryOnScale(1);
    setTryOnOffset({ x: 0, y: 0 });
    setSnapshotUrl('');
    stopCamera();
    return () => stopCamera();
  }, [product.id]);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (prefersReducedMotion || !stageRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.detail-piece-wrap',
        { opacity: 0, scale: 0.86, y: 20 },
        { opacity: 1, scale: 1, y: 0, duration: 0.75, ease: 'power3.out' }
      );
      gsap.fromTo(
        '.detail-info-col > *',
        { opacity: 0, y: 18 },
        {
          opacity: 1,
          y: 0,
          duration: 0.6,
          stagger: 0.06,
          ease: 'power2.out',
        }
      );
    }, stageRef);

    return () => ctx.revert();
  }, [product.id]);

  const handleAddToBag = () => {
    setAddedToBag(true);
    setTimeout(() => setAddedToBag(false), 1800);
  };

  const handleModelMouseDown = (e) => {
    setIsDraggingPan(true);
    panStartRef.current = { x: e.clientX - modelPan.x, y: e.clientY - modelPan.y };
  };

  const handleModelMouseMove = (e) => {
    if (!isDraggingPan) return;
    const nextX = Math.max(-90, Math.min(90, e.clientX - panStartRef.current.x));
    const nextY = Math.max(-90, Math.min(90, e.clientY - panStartRef.current.y));
    setModelPan({ x: nextX, y: nextY });
  };

  const handleModelMouseUp = () => setIsDraggingPan(false);

  const handleTryOnPointerDown = (e) => {
    dragTryOnRef.current = {
      active: true,
      startX: e.clientX - tryOnOffset.x,
      startY: e.clientY - tryOnOffset.y,
    };
  };

  const handleTryOnPointerMove = (e) => {
    if (!dragTryOnRef.current.active) return;
    setTryOnOffset({
      x: e.clientX - dragTryOnRef.current.startX,
      y: e.clientY - dragTryOnRef.current.startY,
    });
  };

  const handleTryOnPointerUp = () => {
    dragTryOnRef.current.active = false;
  };

  const handleCaptureSnapshot = () => {
    if (!videoRef.current || !cameraStageRef.current) return;
    const video = videoRef.current;
    const stage = cameraStageRef.current;
    const sw = stage.clientWidth || 640;
    const sh = stage.clientHeight || 640;
    const vw = video.videoWidth || sw;
    const vh = video.videoHeight || sh;

    const canvas = document.createElement('canvas');
    canvas.width = sw;
    canvas.height = sh;
    const ctx = canvas.getContext('2d');

    // Mirror and cover-crop video identically to .detail-camera-video
    const scale = Math.max(sw / vw, sh / vh);
    const dw = vw * scale;
    const dh = vh * scale;
    const dx = (sw - dw) / 2;
    const dy = (sh - dh) / 2;

    ctx.save();
    ctx.translate(sw, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(video, sw - dx - dw, dy, dw, dh);
    ctx.restore();

    if (product.category === 'rings' && product.glbUrl) {
      if (trackedPoses.length > 0 && ar3dCanvasRef.current) {
        ctx.drawImage(ar3dCanvasRef.current, 0, 0, sw, sh);
      }
      setSnapshotUrl(canvas.toDataURL('image/png'));
      return;
    }

    if (product.category === 'rings' && trackedPoses.length === 0) {
      setSnapshotUrl(canvas.toDataURL('image/png'));
      return;
    }

    const pieceImg = new Image();
    pieceImg.crossOrigin = 'anonymous';
    pieceImg.onload = () => {
      const posesToDraw =
        trackedPoses.length > 0
          ? trackedPoses
          : [{ x: sw * 0.5, y: sh * 0.52, size: 185, angleRad: 0 }];

      posesToDraw.forEach((pose) => {
        drawWrappedJewellery(ctx, pieceImg, pose, product.category, {
          scale: tryOnScale,
          offsetX: tryOnOffset.x,
          offsetY: tryOnOffset.y,
          wrapAround,
        });
      });
      setSnapshotUrl(canvas.toDataURL('image/png'));
    };
    pieceImg.src = product.image;
  };

  const modelConfig =
    CATEGORY_MODEL_CONFIG[product.category] || CATEGORY_MODEL_CONFIG.necklaces;

  return (
    <div ref={stageRef} className="product-detail-page">
      <div className="detail-bg-layer" aria-hidden="true">
        <img src={productsBg} alt="" className="detail-bg-img" />
        <div className="detail-bg-vignette" />
      </div>

      <Header activePage="products" />

      <main className="detail-main">
        <div className="detail-container">
          <button
            type="button"
            className="detail-back-btn"
            onClick={() => navigateToProducts(product.category)}
          >
            <ArrowLeft size={15} strokeWidth={1.6} />
            <span>Back to {product.category}</span>
          </button>

          <section className="detail-showcase-grid">
            {/* Left: Interactive 3-Mode Stage (3D Studio / Model Zoom / Mirror AI Camera) */}
            <div className="detail-stage-wrapper">
              <div className="detail-visual-col">
                {viewMode === '3d' && (
                  <>
                    <div className="detail-crescent-halo" aria-hidden="true" />
                    <div className="detail-pedestal-base" aria-hidden="true">
                      <span className="detail-pedestal-top" />
                      <span className="detail-pedestal-body" />
                    </div>
                    <div className={`detail-piece-wrap ${product.glbUrl ? 'is-glb' : ''}`}>
                      {product.glbUrl ? (
                        <GlbViewer
                          key={product.id}
                          glbUrl={product.glbUrl}
                          posterImage={product.image}
                          alt={product.name}
                          autoRotate
                          autoRotateSpeed={1.65}
                          enableZoom
                          showControlsHint
                          hintText="Drag to rotate 360° · Scroll to zoom"
                        />
                      ) : (
                        <img
                          src={product.image}
                          alt={product.name}
                          className="detail-piece-img"
                        />
                      )}
                    </div>
                  </>
                )}

                {viewMode === 'model' && (
                  <div
                    className={`detail-model-stage ${isDraggingPan ? 'is-dragging' : ''}`}
                    onMouseDown={handleModelMouseDown}
                    onMouseMove={handleModelMouseMove}
                    onMouseUp={handleModelMouseUp}
                    onMouseLeave={handleModelMouseUp}
                  >
                    <div className="detail-stage-pill">
                      <ZoomIn size={12} strokeWidth={1.6} />
                      <span>
                        {modelConfig.label} · {modelZoom.toFixed(1)}× Zoom (Drag to Inspect)
                      </span>
                    </div>

                    <div
                      className="detail-model-canvas"
                      style={{
                        transform: `translate(${modelPan.x}px, ${modelPan.y}px) scale(${modelZoom})`,
                      }}
                    >
                      <img
                        src={product.modelImage || modelConfig.modelImage}
                        alt={`${product.category} model wearing ${product.name}`}
                        className="detail-model-portrait"
                        draggable={false}
                      />
                      {!modelConfig.hasEmbeddedProduct && !product.modelImage && (
                        <>
                          <span
                            className="detail-model-spotlight"
                            style={{
                              top: modelConfig.top,
                              left: modelConfig.left,
                            }}
                            aria-hidden="true"
                          />
                          <img
                            src={product.image}
                            alt={product.name}
                            className="detail-model-overlay-piece"
                            style={{
                              top: modelConfig.top,
                              left: modelConfig.left,
                              width: modelConfig.width,
                              transform: `translate(-50%, -50%) rotate(${modelConfig.rotate})`,
                            }}
                            draggable={false}
                          />
                        </>
                      )}
                    </div>

                    <div className="detail-zoom-controls">
                      <button
                        type="button"
                        className="zoom-ctrl-btn"
                        aria-label="Zoom out"
                        onClick={() => setModelZoom((z) => Math.max(1, +(z - 0.25).toFixed(2)))}
                      >
                        <Minus size={14} />
                      </button>
                      <input
                        type="range"
                        min="1"
                        max="2.5"
                        step="0.05"
                        value={modelZoom}
                        onChange={(e) => setModelZoom(parseFloat(e.target.value))}
                        className="zoom-range-slider"
                        aria-label="Model zoom level"
                      />
                      <button
                        type="button"
                        className="zoom-ctrl-btn"
                        aria-label="Zoom in"
                        onClick={() => setModelZoom((z) => Math.min(2.5, +(z + 0.25).toFixed(2)))}
                      >
                        <Plus size={14} />
                      </button>
                      <button
                        type="button"
                        className="zoom-ctrl-btn"
                        aria-label="Reset zoom"
                        onClick={() => {
                          setModelZoom(1.2);
                          setModelPan({ x: 0, y: 0 });
                        }}
                      >
                        <RotateCcw size={13} />
                      </button>
                    </div>
                  </div>
                )}

                {viewMode === 'camera' && (
                  <div
                    ref={cameraStageRef}
                    className="detail-camera-stage"
                    onPointerMove={handleTryOnPointerMove}
                    onPointerUp={handleTryOnPointerUp}
                    onPointerLeave={handleTryOnPointerUp}
                  >
                    <div
                      className={`detail-stage-pill detail-mirror-badge ${
                        arStatus === 'locked' ? 'is-ar-locked' : ''
                      }`}
                    >
                      <Sparkles size={12} strokeWidth={1.6} />
                      <span>
                        {arStatus === 'loading' && 'Mirror AI · Loading Tracker…'}
                        {arStatus === 'locked' &&
                          `Mirror AI · ${
                            product.category === 'bangles'
                              ? 'Wrist Locked'
                              : product.category === 'rings'
                              ? `Finger Locked (${(trackedPoses[0]?.dorsalFacing ?? 1) >= -0.22 ? 'Top' : 'Palm'})`
                              : product.category === 'earrings'
                              ? 'Ear Fit Locked'
                              : 'Collarbone Locked'
                          }`}
                        {arStatus === 'searching' &&
                          (product.category === 'bangles' || product.category === 'rings'
                            ? 'Mirror AI · Show Hand in Frame'
                            : 'Mirror AI · Face Camera')}
                        {(arStatus === 'idle' || arStatus === 'fallback') &&
                          'Mirror AI · Virtual Try-On'}
                      </span>
                    </div>

                    {cameraActive ? (
                      <>
                        <video
                          ref={videoRef}
                          autoPlay
                          muted
                          playsInline
                          className="detail-camera-video"
                        />
                        {product.category === 'rings' && product.glbUrl ? (
                          <RingArStage3D
                            glbUrl={product.glbUrl}
                            poses={trackedPoses}
                            tryOnScale={tryOnScale}
                            tryOnOffset={tryOnOffset}
                            wrapAround={wrapAround}
                            ambientLuma={ambientLuma}
                            onPointerDown={handleTryOnPointerDown}
                            canvasRef={ar3dCanvasRef}
                          />
                        ) : product.category === 'bangles' || product.category === 'rings' ? (
                          <canvas
                            ref={arCanvasRef}
                            onPointerDown={handleTryOnPointerDown}
                            className="detail-tryon-canvas"
                          />
                        ) : (
                          (trackedPoses.length > 0
                            ? trackedPoses
                            : [{ x: null, y: null, size: 185, angleRad: 0 }]
                          ).map((pose, idx) => (
                            <img
                              key={idx}
                              src={product.image}
                              alt={product.name}
                              onPointerDown={handleTryOnPointerDown}
                              className="detail-tryon-overlay"
                              style={
                                pose.x !== null
                                  ? {
                                      top: `${pose.y + tryOnOffset.y}px`,
                                      left: `${pose.x + tryOnOffset.x}px`,
                                      width: `${pose.size}px`,
                                      height: `${pose.size}px`,
                                      transform: `translate(-50%, -50%) rotate(${pose.angleRad}rad) scale(${tryOnScale})`,
                                    }
                                  : {
                                      transform: `translate(calc(-50% + ${tryOnOffset.x}px), calc(-50% + ${tryOnOffset.y}px)) scale(${tryOnScale})`,
                                    }
                              }
                              draggable={false}
                            />
                          ))
                        )}
                        <div className="detail-camera-controls">
                          <button
                            type="button"
                            className="zoom-ctrl-btn"
                            aria-label="Smaller piece"
                            onClick={() => setTryOnScale((s) => Math.max(0.5, +(s - 0.1).toFixed(2)))}
                          >
                            <Minus size={14} />
                          </button>
                          <span className="tryon-hint-text">
                            {arStatus === 'locked' ? 'Auto-Tracking · Drag to Nudge' : 'Drag piece to fit'}
                          </span>
                          <button
                            type="button"
                            className="zoom-ctrl-btn"
                            aria-label="Larger piece"
                            onClick={() => setTryOnScale((s) => Math.min(1.8, +(s + 0.1).toFixed(2)))}
                          >
                            <Plus size={14} />
                          </button>
                          <button
                            type="button"
                            className="zoom-ctrl-btn"
                            aria-label="Reset fit offset"
                            onClick={() => {
                              setTryOnScale(1);
                              setTryOnOffset({ x: 0, y: 0 });
                            }}
                          >
                            <RotateCcw size={13} />
                          </button>
                          {(product.category === 'bangles' || product.category === 'rings') && (
                            <button
                              type="button"
                              className={`camera-wrap-toggle ${wrapAround ? 'is-on' : ''}`}
                              onClick={() => setWrapAround((w) => !w)}
                              title="Toggle back-half finger/wrist occlusion"
                            >
                              {wrapAround ? 'Wrap: ON' : 'Wrap: OFF'}
                            </button>
                          )}
                          <button
                            type="button"
                            className="camera-action-pill"
                            onClick={handleCaptureSnapshot}
                          >
                            Capture
                          </button>
                          <button
                            type="button"
                            className="zoom-ctrl-btn"
                            aria-label="Stop camera"
                            onClick={stopCamera}
                          >
                            <VideoOff size={14} />
                          </button>
                        </div>
                        {snapshotUrl && (
                          <a
                            href={snapshotUrl}
                            download={`${product.sku}-tryon.png`}
                            className="tryon-snapshot-link"
                          >
                            Download Snapshot
                          </a>
                        )}
                      </>
                    ) : (
                      <div className="detail-camera-placeholder">
                        <div className="camera-icon-ring">
                          <Camera size={28} strokeWidth={1.4} />
                        </div>
                        <h3 className="camera-placeholder-title">
                          Try On with Mirror AI
                        </h3>
                        <p className="camera-placeholder-desc">
                          {cameraError ||
                            'Preview how this creation drapes on you in real time using your camera or Mirror AI fit tracking.'}
                        </p>
                        <button
                          type="button"
                          className="camera-enable-btn"
                          onClick={startCamera}
                        >
                          <Camera size={15} strokeWidth={1.6} />
                          <span>Enable Camera Try-On</span>
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* 3-Mode Stage Switcher */}
              <div className="detail-mode-switcher" role="tablist" aria-label="Product view modes">
                <button
                  type="button"
                  role="tab"
                  aria-selected={viewMode === '3d'}
                  className={`mode-tab-btn ${viewMode === '3d' ? 'is-active' : ''}`}
                  onClick={() => setViewMode('3d')}
                >
                  <Sparkles size={14} strokeWidth={1.6} />
                  <span>3D Studio</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={viewMode === 'model'}
                  className={`mode-tab-btn ${viewMode === 'model' ? 'is-active' : ''}`}
                  onClick={() => setViewMode('model')}
                >
                  <UserCheck size={14} strokeWidth={1.6} />
                  <span>Model Zoom</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={viewMode === 'camera'}
                  className={`mode-tab-btn ${viewMode === 'camera' ? 'is-active' : ''}`}
                  onClick={() => setViewMode('camera')}
                >
                  <Camera size={14} strokeWidth={1.6} />
                  <span>Mirror AI Camera</span>
                </button>
              </div>
            </div>

            {/* Right: Specifications, Virtual Experience & Dual Actions */}
            <div className="detail-info-col">
              <div className="detail-eyebrow-row">
                <span className="detail-sku-pill">{product.sku}</span>
                <span className="detail-category-pill">{product.category}</span>
                {product.isNew3D && (
                  <span className="detail-3d-pill">
                    <Sparkles size={11} strokeWidth={1.6} />
                    <span>3D Studio</span>
                  </span>
                )}
              </div>

              <h1 className="detail-title">{product.name}</h1>
              <p className="detail-tagline">{product.tagline}</p>

              <div className="detail-price-box">
                <div>
                  <span className="detail-price-label">Estimated Value</span>
                  <div className="detail-price-value">
                    {formatINR(product.price)}
                  </div>
                </div>
                <span className="detail-tax-note">Incl. of all taxes</span>
              </div>

              <div className="detail-specs-grid">
                <div className="detail-spec-card">
                  <span className="detail-spec-label">Metal Purity</span>
                  <span className="detail-spec-value">{product.metal}</span>
                </div>
                <div className="detail-spec-card">
                  <span className="detail-spec-label">Primary Stone</span>
                  <span className="detail-spec-value">{product.gemstone}</span>
                </div>
                <div className="detail-spec-card">
                  <span className="detail-spec-label">Carat Weight</span>
                  <span className="detail-spec-value">{product.carat}</span>
                </div>
                <div className="detail-spec-card">
                  <span className="detail-spec-label">Clarity</span>
                  <span className="detail-spec-value">{product.clarity}</span>
                </div>
                <div className="detail-spec-card">
                  <span className="detail-spec-label">Cut Grade</span>
                  <span className="detail-spec-value">{product.cut}</span>
                </div>
                <div className="detail-spec-card">
                  <span className="detail-spec-label">Gross Weight</span>
                  <span className="detail-spec-value">{product.weight}</span>
                </div>
              </div>

              {/* Virtual Try-On & Model Zoom Quick Launchers */}
              <div className="detail-experience-strip">
                <button
                  type="button"
                  className={`experience-pill-btn ${viewMode === 'model' ? 'is-active' : ''}`}
                  onClick={() => setViewMode('model')}
                >
                  <ZoomIn size={15} strokeWidth={1.6} />
                  <div className="experience-pill-text">
                    <strong>View on Model</strong>
                    <span>Zoom &amp; inspect fit</span>
                  </div>
                </button>

                <button
                  type="button"
                  className={`experience-pill-btn ${viewMode === 'camera' ? 'is-active' : ''}`}
                  onClick={() => {
                    setViewMode('camera');
                    if (!cameraActive) startCamera();
                  }}
                >
                  <Camera size={15} strokeWidth={1.6} />
                  <div className="experience-pill-text">
                    <strong>Mirror AI Try-On</strong>
                    <span>Live camera preview</span>
                  </div>
                </button>
              </div>

              {/* Dual Primary Actions: Add to Bag + Enquire + Wishlist */}
              <div className="detail-actions-row">
                <button
                  type="button"
                  className={`detail-bag-btn ${addedToBag ? 'is-added' : ''}`}
                  onClick={handleAddToBag}
                >
                  {addedToBag ? (
                    <Check size={16} strokeWidth={1.8} />
                  ) : (
                    <ShoppingBag size={16} strokeWidth={1.6} />
                  )}
                  <span>{addedToBag ? 'Added to Bag' : 'Add to Bag'}</span>
                </button>

                <button
                  type="button"
                  className="detail-enquire-btn"
                  onClick={() => setEnquiryOpen(true)}
                >
                  <MessageSquareText size={16} strokeWidth={1.6} />
                  <span>Enquire Now</span>
                </button>

                <button
                  type="button"
                  className={`detail-wishlist-btn ${wishlisted ? 'is-active' : ''}`}
                  onClick={() => setWishlisted((prev) => !prev)}
                  aria-label="Save to wishlist"
                >
                  <Heart
                    size={18}
                    strokeWidth={1.6}
                    fill={wishlisted ? 'currentColor' : 'none'}
                  />
                </button>
              </div>

              <div className="detail-trust-row">
                <div className="detail-trust-item">
                  <ShieldCheck size={16} strokeWidth={1.5} />
                  <span>BIS 916 Hallmarked</span>
                </div>
                <div className="detail-trust-item">
                  <Award size={16} strokeWidth={1.5} />
                  <span>IGI Certified Diamonds</span>
                </div>
              </div>
            </div>
          </section>

          {relatedProducts.length > 0 && (
            <section className="detail-related-section" aria-label="Related creations">
              <div className="detail-related-header">
                <span className="detail-related-eyebrow">CURATED PAIRINGS</span>
                <h2 className="detail-related-title">
                  More from <em>{product.category}</em>
                </h2>
              </div>

              <div className="detail-related-grid">
                {relatedProducts.map((item, idx) => (
                  <ProductCard
                    key={item.id}
                    product={item}
                    index={idx}
                    onOpenDetail={() => navigateToProductDetail(item.id)}
                  />
                ))}
              </div>
            </section>
          )}
        </div>
      </main>

      {enquiryOpen && (
        <EnquiryModal product={product} onClose={() => setEnquiryOpen(false)} />
      )}

      <Footer />
    </div>
  );
}

export default ProductDetail;
