import {
  FaceLandmarker,
  FilesetResolver,
  HandLandmarker,
} from '@mediapipe/tasks-vision';

const WASM_CDN =
  'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.3.0/wasm';

const HAND_MODEL_URL =
  'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task';

const FACE_MODEL_URL =
  'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task';

let visionResolverPromise = null;
let handLandmarkerPromise = null;
let faceLandmarkerPromise = null;

async function getVisionResolver() {
  if (!visionResolverPromise) {
    visionResolverPromise = FilesetResolver.forVisionTasks(WASM_CDN);
  }
  return visionResolverPromise;
}

export async function getHandLandmarker() {
  if (!handLandmarkerPromise) {
    handLandmarkerPromise = (async () => {
      const vision = await getVisionResolver();
      try {
        return await HandLandmarker.createFromOptions(vision, {
          baseOptions: { modelAssetPath: HAND_MODEL_URL, delegate: 'GPU' },
          runningMode: 'VIDEO',
          numHands: 2,
          minHandDetectionConfidence: 0.55,
          minHandPresenceConfidence: 0.55,
          minTrackingConfidence: 0.55,
        });
      } catch {
        return await HandLandmarker.createFromOptions(vision, {
          baseOptions: { modelAssetPath: HAND_MODEL_URL, delegate: 'CPU' },
          runningMode: 'VIDEO',
          numHands: 2,
        });
      }
    })();
  }
  return handLandmarkerPromise;
}

export async function getFaceLandmarker() {
  if (!faceLandmarkerPromise) {
    faceLandmarkerPromise = (async () => {
      const vision = await getVisionResolver();
      try {
        return await FaceLandmarker.createFromOptions(vision, {
          baseOptions: { modelAssetPath: FACE_MODEL_URL, delegate: 'GPU' },
          runningMode: 'VIDEO',
          numFaces: 1,
          minFaceDetectionConfidence: 0.5,
          minFacePresenceConfidence: 0.5,
          minTrackingConfidence: 0.5,
        });
      } catch {
        return await FaceLandmarker.createFromOptions(vision, {
          baseOptions: { modelAssetPath: FACE_MODEL_URL, delegate: 'CPU' },
          runningMode: 'VIDEO',
          numFaces: 1,
        });
      }
    })();
  }
  return faceLandmarkerPromise;
}

/**
 * Projects a normalized MediaPipe landmark (0..1 in raw video space)
 * into pixel coordinates inside a mirrored `object-fit: cover` container.
 */
export function projectMirroredLandmark(landmark, vw, vh, sw, sh) {
  const scale = Math.max(sw / vw, sh / vh);
  const renderedW = vw * scale;
  const renderedH = vh * scale;
  const offsetX = (sw - renderedW) / 2;
  const offsetY = (sh - renderedH) / 2;

  return {
    x: (1 - landmark.x) * renderedW + offsetX,
    y: landmark.y * renderedH + offsetY,
  };
}

function projectMirroredThreePx(landmark, vw, vh, sw, sh) {
  const scale = Math.max(sw / vw, sh / vh);
  const renderedW = vw * scale;
  const renderedH = vh * scale;
  const offsetX = (sw - renderedW) / 2;
  const offsetY = (sh - renderedH) / 2;

  const sx = (1 - landmark.x) * renderedW + offsetX;
  const sy = landmark.y * renderedH + offsetY;
  return [sx - sw / 2, -(sy - sh / 2), -(landmark.z || 0) * renderedW];
}

function normalizeVec3(v) {
  const len = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / len, v[1] / len, v[2] / len];
}

function subVec3(a, b) {
  return [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
}

function crossVec3(a, b) {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
}

function lerpVec3Normalized(a, b, alpha) {
  if (!a || !b) return b || a;
  return normalizeVec3([
    a[0] + (b[0] - a[0]) * alpha,
    a[1] + (b[1] - a[1]) * alpha,
    a[2] + (b[2] - a[2]) * alpha,
  ]);
}

function normalizeAngleRad(rad) {
  let a = rad;
  while (a > Math.PI) a -= 2 * Math.PI;
  while (a < -Math.PI) a += 2 * Math.PI;
  return a;
}

/**
 * Exponential Moving Average smoother for pose { x, y, size, angleRad, ... }.
 */
export function smoothPose(prev, next, alpha = 0.3) {
  if (!prev) return next;
  const diffAngle = normalizeAngleRad(next.angleRad - prev.angleRad);
  const diffForearm =
    next.forearmAngleRad !== undefined && prev.forearmAngleRad !== undefined
      ? normalizeAngleRad(next.forearmAngleRad - prev.forearmAngleRad)
      : 0;
  return {
    ...next,
    x: prev.x + (next.x - prev.x) * alpha,
    y: prev.y + (next.y - prev.y) * alpha,
    size: prev.size + (next.size - prev.size) * alpha,
    angleRad: prev.angleRad + diffAngle * alpha,
    ...(next.fingerWidth !== undefined
      ? {
          fingerWidth:
            prev.fingerWidth !== undefined
              ? prev.fingerWidth + (next.fingerWidth - prev.fingerWidth) * alpha
              : next.fingerWidth,
        }
      : {}),
    ...(next.dorsalFacing !== undefined
      ? {
          dorsalFacing:
            prev.dorsalFacing !== undefined
              ? prev.dorsalFacing + (next.dorsalFacing - prev.dorsalFacing) * alpha
              : next.dorsalFacing,
        }
      : {}),
    ...(next.fingerVec3D
      ? { fingerVec3D: lerpVec3Normalized(prev.fingerVec3D, next.fingerVec3D, alpha) }
      : {}),
    ...(next.dorsalNormal3D
      ? {
          dorsalNormal3D: lerpVec3Normalized(
            prev.dorsalNormal3D,
            next.dorsalNormal3D,
            alpha
          ),
        }
      : {}),
    ...(next.forearmAngleRad !== undefined
      ? {
          forearmAngleRad:
            (prev.forearmAngleRad ?? next.forearmAngleRad) + diffForearm * alpha,
        }
      : {}),
  };
}

/**
 * Draws a jewellery PNG onto a 2D canvas with hand-facing front/back occlusion
 * so the ring band or gemstone crown cuts cleanly behind the finger or wrist.
 */
export function drawWrappedJewellery(
  ctx,
  img,
  pose,
  category,
  { scale = 1, offsetX = 0, offsetY = 0, wrapAround = true } = {}
) {
  const drawSize = pose.size * scale;
  const cx = pose.x + offsetX;
  const cy = pose.y + offsetY;

  if (!wrapAround || (category !== 'bangles' && category !== 'rings')) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(pose.angleRad);
    ctx.shadowColor = 'rgba(0, 0, 0, 0.72)';
    ctx.shadowBlur = 14;
    ctx.drawImage(img, -drawSize / 2, -drawSize / 2, drawSize, drawSize);
    ctx.restore();
    return;
  }

  // Offscreen buffer so destination-out only masks the jewellery, never the webcam video
  const pad = Math.ceil(drawSize * 1.45);
  const off = document.createElement('canvas');
  off.width = pad;
  off.height = pad;
  const octx = off.getContext('2d');

  octx.save();
  octx.translate(pad / 2, pad / 2);
  octx.rotate(pose.angleRad);

  if (category === 'rings') {
    const dorsalFacing = pose.dorsalFacing ?? 1;
    const fingerW = (pose.fingerWidth || drawSize * 0.54) * scale;
    const halfFinger = fingerW * 0.48;
    const foreshortenX = Math.max(0.55, Math.abs(dorsalFacing) * 0.45 + 0.55);

    octx.save();
    octx.scale(foreshortenX, 1);
    octx.drawImage(img, -drawSize / 2, -drawSize / 2, drawSize, drawSize);
    octx.restore();

    // Front vs back occlusion based on which side of the hand faces the camera
    octx.globalCompositeOperation = 'destination-out';
    if (dorsalFacing >= 0) {
      // Back of hand facing camera: keep top crown & sides, hide lower shank behind finger
      const grad = octx.createLinearGradient(0, drawSize * 0.02, 0, drawSize * 0.44);
      grad.addColorStop(0, 'rgba(0,0,0,0)');
      grad.addColorStop(0.38, 'rgba(0,0,0,0.88)');
      grad.addColorStop(1, 'rgba(0,0,0,1)');
      octx.fillStyle = grad;
      octx.fillRect(-halfFinger, drawSize * 0.02, halfFinger * 2, drawSize * 0.5);
    } else {
      // Palm facing camera: hide upper crown behind finger, keep metallic underside band
      const grad = octx.createLinearGradient(0, drawSize * 0.12, 0, -drawSize * 0.48);
      grad.addColorStop(0, 'rgba(0,0,0,0)');
      grad.addColorStop(0.3, 'rgba(0,0,0,0.92)');
      grad.addColorStop(1, 'rgba(0,0,0,1)');
      octx.fillStyle = grad;
      octx.fillRect(-halfFinger * 1.18, -drawSize * 0.52, halfFinger * 2.36, drawSize * 0.64);
    }
  } else if (category === 'bangles') {
    octx.drawImage(img, -drawSize / 2, -drawSize / 2, drawSize, drawSize);
    octx.globalCompositeOperation = 'destination-out';
    const grad = octx.createLinearGradient(0, -drawSize * 0.02, 0, -drawSize * 0.42);
    grad.addColorStop(0, 'rgba(0,0,0,0)');
    grad.addColorStop(0.5, 'rgba(0,0,0,0.85)');
    grad.addColorStop(1, 'rgba(0,0,0,1)');
    octx.fillStyle = grad;
    octx.fillRect(-drawSize * 0.46, -drawSize * 0.5, drawSize * 0.92, drawSize * 0.5);
  }
  octx.restore();

  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.72)';
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 3;
  ctx.drawImage(off, cx - pad / 2, cy - pad / 2);
  ctx.restore();
}

/**
 * Computes target overlay pose(s) in stage pixel coordinates for a given category.
 * Returns [] when the target anatomy is not visibly detected.
 */
export function computeCategoryPoses(
  category,
  landmarksList,
  vw,
  vh,
  sw,
  sh,
  options = {}
) {
  if (!landmarksList || landmarksList.length === 0) return [];

  if (category === 'bangles') {
    const hand = landmarksList[0];
    const wrist = projectMirroredLandmark(hand[0], vw, vh, sw, sh);
    const indexMcp = projectMirroredLandmark(hand[5], vw, vh, sw, sh);
    const middleMcp = projectMirroredLandmark(hand[9], vw, vh, sw, sh);
    const pinkyMcp = projectMirroredLandmark(hand[17], vw, vh, sw, sh);

    const handWidth = Math.hypot(indexMcp.x - pinkyMcp.x, indexMcp.y - pinkyMcp.y);
    const forearmDx = wrist.x - middleMcp.x;
    const forearmDy = wrist.y - middleMcp.y;
    const forearmLen = Math.hypot(forearmDx, forearmDy) || 1;

    const x = wrist.x + (forearmDx / forearmLen) * (handWidth * 0.16);
    const y = wrist.y + (forearmDy / forearmLen) * (handWidth * 0.16);

    const wristAcrossAngle = Math.atan2(forearmDy, forearmDx) - Math.PI / 2;

    return [
      {
        x,
        y,
        size: Math.max(96, handWidth * 1.42),
        angleRad: wristAcrossAngle + 0.58,
        forearmAngleRad: Math.atan2(forearmDy, forearmDx),
        bodyWidth: handWidth * 0.92,
      },
    ];
  }

  if (category === 'rings') {
    const hand = landmarksList[0];
    const handednessEntry = options.handednesses?.[0]?.[0];
    if (handednessEntry && handednessEntry.score < 0.45) return [];

    const rawMcp = hand[13];
    const rawPip = hand[14];
    const rawWrist = hand[0];
    const rawIndex = hand[5];
    const rawMiddle = hand[9];
    const rawPinky = hand[17];
    if (!rawMcp || !rawPip || !rawWrist || !rawIndex || !rawMiddle || !rawPinky) {
      return [];
    }

    // Strict visibility check: both ring-finger base joints must be inside frame
    const inNormBounds = (pt) =>
      pt.x >= -0.02 && pt.x <= 1.02 && pt.y >= -0.02 && pt.y <= 1.02;
    if (!inNormBounds(rawMcp) || !inNormBounds(rawPip)) {
      return [];
    }

    const mcp = projectMirroredLandmark(rawMcp, vw, vh, sw, sh);
    const pip = projectMirroredLandmark(rawPip, vw, vh, sw, sh);
    const indexMcp = projectMirroredLandmark(rawIndex, vw, vh, sw, sh);
    const pinkyMcp = projectMirroredLandmark(rawPinky, vw, vh, sw, sh);

    const inStageBounds = (pt) =>
      pt.x >= -12 && pt.x <= sw + 12 && pt.y >= -12 && pt.y <= sh + 12;
    if (!inStageBounds(mcp) || !inStageBounds(pip)) {
      return [];
    }

    const scale = Math.max(sw / vw, sh / vh);
    const renderedW = vw * scale;
    const renderedH = vh * scale;

    const fingerSeg2D = Math.hypot(pip.x - mcp.x, pip.y - mcp.y);
    const handSpan3DPx = Math.hypot(
      (rawPinky.x - rawIndex.x) * renderedW,
      (rawPinky.y - rawIndex.y) * renderedH,
      ((rawPinky.z || 0) - (rawIndex.z || 0)) * renderedW
    );
    const fingerSeg3DPx = Math.hypot(
      (rawPip.x - rawMcp.x) * renderedW,
      (rawPip.y - rawMcp.y) * renderedH,
      ((rawPip.z || 0) - (rawMcp.z || 0)) * renderedW
    );

    if (handSpan3DPx < 26 || fingerSeg3DPx < 14) {
      return [];
    }

    // Anatomically proportional ring finger shaft width; anchor to un-foreshortened knuckle span
    // so bending the finger into a fist doesn't artificially shrink the ring band
    const fingerWidth = Math.max(
      18,
      Math.min(
        sw * 0.34,
        Math.min(handSpan3DPx * 0.242, fingerSeg3DPx * 0.42)
      )
    );

    const fingerAngle = Math.atan2(pip.y - mcp.y, pip.x - mcp.x);

    // Compute 3D hand + proximal phalanx basis in mirrored Three.js stage space
    const p0 = projectMirroredThreePx(rawWrist, vw, vh, sw, sh);
    const p5 = projectMirroredThreePx(rawIndex, vw, vh, sw, sh);
    const p9 = projectMirroredThreePx(rawMiddle, vw, vh, sw, sh);
    const p13 = projectMirroredThreePx(rawMcp, vw, vh, sw, sh);
    const p14 = projectMirroredThreePx(rawPip, vw, vh, sw, sh);
    const p17 = projectMirroredThreePx(rawPinky, vw, vh, sw, sh);

    const rawFingerVec = subVec3(p14, p13);
    const rawFingerDir = normalizeVec3(rawFingerVec);
    const palmAxis = normalizeVec3(subVec3(p9, p0));
    const metacarpal13 = normalizeVec3(subVec3(p13, p0));
    const v5_17 = subVec3(p17, p5);

    let rawPalmNormal = crossVec3(palmAxis, v5_17);
    const handednessLabel = handednessEntry?.categoryName || 'Right';
    if (handednessLabel === 'Left') {
      rawPalmNormal = [
        -rawPalmNormal[0],
        -rawPalmNormal[1],
        -rawPalmNormal[2],
      ];
    }
    const palmDorsal3D = normalizeVec3(rawPalmNormal);

    // Measure finger flexion relative to metacarpal (0 = straight open, 1 = curled ~90deg+ fist)
    const flexDot =
      metacarpal13[0] * rawFingerDir[0] +
      metacarpal13[1] * rawFingerDir[1] +
      metacarpal13[2] * rawFingerDir[2];
    const flexion = Math.max(0, Math.min(1, (0.86 - flexDot) / 1.1));

    // Preserve true 3D tilt during flexion while damping z jitter on open flat palms
    const zWeight = 0.72 + 0.28 * flexion;
    const fingerVec3D = normalizeVec3([
      rawFingerVec[0],
      rawFingerVec[1],
      rawFingerVec[2] * zWeight,
    ]);

    // Derive dorsal normal from MCP flexion hinge axis instead of rigid palm normal so
    // folded fists never roll the ring 90deg sideways around the bent finger
    let hingeRaw = crossVec3(palmDorsal3D, metacarpal13);
    const hingeLen = Math.hypot(hingeRaw[0], hingeRaw[1], hingeRaw[2]);
    if (hingeLen < 1e-4) {
      hingeRaw =
        handednessLabel === 'Left'
          ? [-v5_17[0], -v5_17[1], -v5_17[2]]
          : v5_17;
    }
    const knuckleHinge = normalizeVec3(hingeRaw);
    let dorsalNormal3D = normalizeVec3(crossVec3(fingerVec3D, knuckleHinge));
    if (
      Math.hypot(dorsalNormal3D[0], dorsalNormal3D[1], dorsalNormal3D[2]) < 1e-4
    ) {
      dorsalNormal3D = palmDorsal3D;
    } else if (palmDorsal3D[2] > 0.25 && dorsalNormal3D[2] < -0.25) {
      // Guard monocular fist depth inversion: dorsal fist showing downward phalanges keeps gemstone camera-facing
      dorsalNormal3D = [
        -dorsalNormal3D[0],
        -dorsalNormal3D[1],
        -dorsalNormal3D[2],
      ];
    }

    const dorsalFacing = dorsalNormal3D[2];

    // Sit cleanly above palm webbing when open, centering on visible phalanx ridge when folded
    const openT = Math.max(0.57, Math.min(0.65, 0.615 - 0.025 * palmDorsal3D[2]));
    const tPip = Math.max(0.49, openT - 0.08 * flexion);
    const x = mcp.x * (1 - tPip) + pip.x * tPip;
    const y = mcp.y * (1 - tPip) + pip.y * tPip;

    return [
      {
        x,
        y,
        size: Math.max(32, fingerWidth * 1.66),
        fingerWidth,
        fingerSegLen: fingerSeg2D,
        angleRad: fingerAngle + Math.PI / 2,
        forearmAngleRad: fingerAngle,
        fingerVec3D,
        dorsalNormal3D,
        dorsalFacing,
        handedness: handednessLabel,
      },
    ];
  }

  if (category === 'earrings') {
    const face = landmarksList[0];
    const screenRightEdge = projectMirroredLandmark(face[234], vw, vh, sw, sh);
    const screenLeftEdge = projectMirroredLandmark(face[454], vw, vh, sw, sh);
    const screenRightJaw = projectMirroredLandmark(face[132], vw, vh, sw, sh);
    const screenLeftJaw = projectMirroredLandmark(face[361], vw, vh, sw, sh);

    const faceWidth = Math.hypot(
      screenRightEdge.x - screenLeftEdge.x,
      screenRightEdge.y - screenLeftEdge.y
    );
    const roll = Math.atan2(
      screenRightEdge.y - screenLeftEdge.y,
      screenRightEdge.x - screenLeftEdge.x
    );
    const earSize = Math.max(34, faceWidth * 0.34);

    return [
      {
        x: (screenLeftEdge.x + screenLeftJaw.x) * 0.5 - faceWidth * 0.05,
        y: (screenLeftEdge.y + screenLeftJaw.y) * 0.5 + faceWidth * 0.06,
        size: earSize,
        angleRad: roll * 0.35,
      },
      {
        x: (screenRightEdge.x + screenRightJaw.x) * 0.5 + faceWidth * 0.05,
        y: (screenRightEdge.y + screenRightJaw.y) * 0.5 + faceWidth * 0.06,
        size: earSize,
        angleRad: roll * 0.35,
      },
    ];
  }

  const face = landmarksList[0];
  const chin = projectMirroredLandmark(face[152], vw, vh, sw, sh);
  const screenRightEdge = projectMirroredLandmark(face[234], vw, vh, sw, sh);
  const screenLeftEdge = projectMirroredLandmark(face[454], vw, vh, sw, sh);

  const faceWidth = Math.hypot(
    screenRightEdge.x - screenLeftEdge.x,
    screenRightEdge.y - screenLeftEdge.y
  );
  const roll = Math.atan2(
    screenRightEdge.y - screenLeftEdge.y,
    screenRightEdge.x - screenLeftEdge.x
  );

  return [
    {
      x: chin.x,
      y: chin.y + faceWidth * 0.62,
      size: Math.max(120, faceWidth * 1.48),
      angleRad: roll * 0.65,
    },
  ];
}

let lightSampleCanvas = null;

/**
 * Estimates normalized ambient brightness (0..1) around a hand landmark from the live video frame
 * so 3D metallic rings match the room's lighting rather than blowing out in indoor light.
 */
export function sampleHandBrightness(video, hand) {
  if (!video || video.readyState < 2 || !video.videoWidth) return 0.45;
  if (!lightSampleCanvas) {
    lightSampleCanvas = document.createElement('canvas');
    lightSampleCanvas.width = 16;
    lightSampleCanvas.height = 16;
  }
  const ctx = lightSampleCanvas.getContext('2d', { willReadFrequently: true });
  const vw = video.videoWidth;
  const vh = video.videoHeight;
  // Sample tightly inside the solid palm/metacarpal center so bright curtains behind fingers never skew luma
  const anchor =
    hand?.[0] && hand?.[9] && hand?.[13]
      ? {
          x: 0.34 * hand[0].x + 0.34 * hand[9].x + 0.32 * hand[13].x,
          y: 0.34 * hand[0].y + 0.34 * hand[9].y + 0.32 * hand[13].y,
        }
      : hand?.[9] || hand?.[13] || { x: 0.5, y: 0.5 };
  const patchSize = Math.max(8, Math.round(Math.min(vw, vh) * 0.065));
  const sx = Math.max(0, Math.min(vw - patchSize, Math.round(anchor.x * vw - patchSize / 2)));
  const sy = Math.max(0, Math.min(vh - patchSize, Math.round(anchor.y * vh - patchSize / 2)));

  try {
    ctx.drawImage(video, sx, sy, patchSize, patchSize, 0, 0, 16, 16);
    const data = ctx.getImageData(0, 0, 16, 16).data;
    let sum = 0;
    for (let i = 0; i < data.length; i += 4) {
      sum += (0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]) / 255;
    }
    return Math.max(0.15, Math.min(0.95, sum / (data.length / 4)));
  } catch {
    return 0.45;
  }
}
