import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { Factory, Gem, Store } from 'lucide-react';
import showroomImg from '../../assets/about/lalithaa-showroom.jpg';
import SplitTextChars from '../shared/SplitTextChars';
import { useSectionReveal } from '../../utils/useSectionReveal';
import './AboutSection.css';

const HIGHLIGHTS = [
  {
    icon: Gem,
    line1: 'Decades of',
    line2: 'Trust',
  },
  {
    icon: Store,
    line1: '65+',
    line2: 'Showrooms',
  },
  {
    icon: Factory,
    line1: 'Own',
    line2: 'Manufacturing',
  },
];

function AboutLotusDivider() {
  return (
    <div className="about-lotus-divider" aria-hidden="true">
      <span className="about-lotus-line about-lotus-line-left reveal-lotus-line" />
      <svg
        className="about-lotus-svg reveal-lotus-svg"
        width="28"
        height="20"
        viewBox="0 0 28 20"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M14 2C15.8 5.2 16.5 8.4 14 12.5C11.5 8.4 12.2 5.2 14 2Z"
          stroke="#FFFFFF"
          strokeWidth="1.15"
          strokeLinejoin="round"
        />
        <path
          d="M14 12.5C11 10.6 8.4 7.8 7.5 4.8C10.5 5.4 12.6 7.5 14 12.5Z"
          stroke="#E5E3DD"
          strokeWidth="1.15"
          strokeLinejoin="round"
        />
        <path
          d="M14 12.5C17 10.6 19.6 7.8 20.5 4.8C17.5 5.4 15.4 7.5 14 12.5Z"
          stroke="#E5E3DD"
          strokeWidth="1.15"
          strokeLinejoin="round"
        />
        <path
          d="M14 13.5C9.8 13.2 5.6 11.4 3.5 8.8C6.6 8.9 10.2 10.3 14 13.5Z"
          stroke="#E5E3DD"
          strokeWidth="1.1"
          strokeLinejoin="round"
        />
        <path
          d="M14 13.5C18.2 13.2 22.4 11.4 24.5 8.8C21.4 8.9 17.8 10.3 14 13.5Z"
          stroke="#E5E3DD"
          strokeWidth="1.1"
          strokeLinejoin="round"
        />
        <path
          d="M9 15.6C11.5 16.8 16.5 16.8 19 15.6"
          stroke="#FFFFFF"
          strokeWidth="1.05"
          strokeLinecap="round"
        />
      </svg>
      <span className="about-lotus-line about-lotus-line-right reveal-lotus-line" />
    </div>
  );
}

/**
 * Keys out the outer pure-black backdrop of the showroom JPG once on load
 * using a border-inward flood fill so dark marble walls remain intact.
 */
function removeBlackBackdrop(canvas, img) {
  const w = img.naturalWidth;
  const h = img.naturalHeight;
  if (!w || !h) return;

  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  ctx.drawImage(img, 0, 0, w, h);

  const frame = ctx.getImageData(0, 0, w, h);
  const data = frame.data;
  const total = w * h;
  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  const isBlackBg = (idx) => {
    const p = idx * 4;
    const r = data[p];
    const g = data[p + 1];
    const b = data[p + 2];
    const max = r > g ? (r > b ? r : b) : g > b ? g : b;
    return max <= 14;
  };

  const enqueue = (idx) => {
    if (!visited[idx] && isBlackBg(idx)) {
      visited[idx] = 1;
      queue[tail++] = idx;
    }
  };

  for (let x = 0; x < w; x++) {
    enqueue(x);
    enqueue((h - 1) * w + x);
  }
  for (let y = 0; y < h; y++) {
    enqueue(y * w);
    enqueue(y * w + (w - 1));
  }

  while (head < tail) {
    const idx = queue[head++];
    data[idx * 4 + 3] = 0;
    const x = idx % w;
    const y = (idx - x) / w;
    if (x > 0) enqueue(idx - 1);
    if (x < w - 1) enqueue(idx + 1);
    if (y > 0) enqueue(idx - w);
    if (y < h - 1) enqueue(idx + w);
  }

  // Soft 1px feather along building outer silhouette
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const idx = y * w + x;
      if (!visited[idx]) {
        const hasBgNeighbor =
          visited[idx - 1] ||
          visited[idx + 1] ||
          visited[idx - w] ||
          visited[idx + w];
        if (hasBgNeighbor) {
          const p = idx * 4;
          const luma = (data[p] + data[p + 1] + data[p + 2]) / 3;
          if (luma < 26) {
            data[p + 3] = Math.round((luma / 26) * 255);
          }
        }
      }
    }
  }

  ctx.putImageData(frame, 0, 0);
}

function AboutSection() {
  const sectionRef = useRef(null);
  const imageWrapRef = useRef(null);
  const showroomCanvasRef = useRef(null);
  const contentRef = useRef(null);
  const hasAnimatedRef = useRef(false);
  const [canvasReady, setCanvasReady] = useState(false);

  useEffect(() => {
    const img = new Image();
    img.src = showroomImg;
    img.onload = () => {
      if (showroomCanvasRef.current) {
        removeBlackBackdrop(showroomCanvasRef.current, img);
        setCanvasReady(true);
      }
    };
  }, []);

  useSectionReveal(sectionRef, {
    start: 'top 90%',
    extraSelector: '.about-highlight-group',
  });

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    if (prefersReducedMotion || !sectionRef.current) return;

    const sectionEl = sectionRef.current;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !hasAnimatedRef.current) {
            hasAnimatedRef.current = true;
            gsap.fromTo(
              imageWrapRef.current,
              { opacity: 0, x: -28 },
              { opacity: 1, x: 0, duration: 1, ease: 'power3.out' }
            );
            observer.disconnect();
          }
        });
      },
      { threshold: 0.2 }
    );

    observer.observe(sectionEl);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      id="about"
      ref={sectionRef}
      className="about-section"
      aria-labelledby="about-heading"
    >
      <div className="about-top-wave" aria-hidden="true">
        <svg
          className="about-wave-svg"
          viewBox="0 0 1440 110"
          preserveAspectRatio="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id="goldWaveGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.1" />
              <stop offset="22%" stopColor="#E8E6E0" stopOpacity="0.68" />
              <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.82" />
              <stop offset="78%" stopColor="#E8E6E0" stopOpacity="0.68" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.1" />
            </linearGradient>
            <linearGradient id="goldWaveSoft" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
              <stop offset="30%" stopColor="#FFFFFF" stopOpacity="0.3" />
              <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.4" />
              <stop offset="70%" stopColor="#FFFFFF" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="aboutSectionBgGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#080A0D" />
              <stop offset="100%" stopColor="#080A0D" />
            </linearGradient>
            <filter id="goldWaveGlow" x="-5%" y="-40%" width="110%" height="180%">
              <feGaussianBlur stdDeviation="3.5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Curved section fill */}
          <path
            d="M0,76 C240,18 460,22 720,66 C980,108 1220,26 1440,58 L1440,110 L0,110 Z"
            fill="url(#aboutSectionBgGrad)"
          />

          {/* Secondary subtle golden wave contour */}
          <path
            d="M0,84 C270,34 490,34 720,74 C950,114 1210,42 1440,68"
            fill="none"
            stroke="url(#goldWaveSoft)"
            strokeWidth="1"
          />

          {/* Primary glowing golden wave */}
          <path
            d="M0,76 C240,18 460,22 720,66 C980,108 1220,26 1440,58"
            fill="none"
            stroke="url(#goldWaveGrad)"
            strokeWidth="1.4"
            filter="url(#goldWaveGlow)"
          />
        </svg>

        <span className="about-wave-lotus">
          <svg
            width="30"
            height="21"
            viewBox="0 0 28 20"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M14 2C15.8 5.2 16.5 8.4 14 12.5C11.5 8.4 12.2 5.2 14 2Z"
              stroke="#FFFFFF"
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
            <path
              d="M14 12.5C11 10.6 8.4 7.8 7.5 4.8C10.5 5.4 12.6 7.5 14 12.5Z"
              stroke="#E5E3DD"
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
            <path
              d="M14 12.5C17 10.6 19.6 7.8 20.5 4.8C17.5 5.4 15.4 7.5 14 12.5Z"
              stroke="#E5E3DD"
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
            <path
              d="M14 13.5C9.8 13.2 5.6 11.4 3.5 8.8C6.6 8.9 10.2 10.3 14 13.5Z"
              stroke="#E5E3DD"
              strokeWidth="1.15"
              strokeLinejoin="round"
            />
            <path
              d="M14 13.5C18.2 13.2 22.4 11.4 24.5 8.8C21.4 8.9 17.8 10.3 14 13.5Z"
              stroke="#E5E3DD"
              strokeWidth="1.15"
              strokeLinejoin="round"
            />
            <path
              d="M9 15.6C11.5 16.8 16.5 16.8 19 15.6"
              stroke="#FFFFFF"
              strokeWidth="1.1"
              strokeLinecap="round"
            />
          </svg>
        </span>
      </div>
      <div className="about-ambient-glow" aria-hidden="true" />
      <div className="about-floor-sheen" aria-hidden="true" />

      <div className="about-container">
        <div ref={imageWrapRef} className="about-media">
          <canvas
            ref={showroomCanvasRef}
            className={`about-showroom-canvas ${canvasReady ? 'is-ready' : ''}`}
            aria-label="Lalithaa Jewellery flagship showroom exterior and illuminated interior"
          />
          {!canvasReady && (
            <img
              src={showroomImg}
              alt="Lalithaa Jewellery flagship showroom exterior and illuminated interior"
              className="about-showroom-img"
            />
          )}
          <div className="about-floor-reflection" aria-hidden="true" />
        </div>

        <div ref={contentRef} className="about-content">
          <p className="about-eyebrow">
            <span className="about-eyebrow-line reveal-eyebrow-line" aria-hidden="true" />
            <span className="reveal-eyebrow-text">ABOUT US</span>
            <span className="about-eyebrow-line reveal-eyebrow-line" aria-hidden="true" />
          </p>

          <h2 id="about-heading" className="about-title" aria-label="Lalithaa Jewellery">
            <span className="reveal-title-white">
              <SplitTextChars text="Lalithaa " />
            </span>
            <span className="reveal-title-white">
              <SplitTextChars text="Jewellery" />
            </span>
          </h2>

          <AboutLotusDivider />

          <p className="about-description">
            <span className="reveal-desc-line">
              A trusted jewellery brand offering a wide range of
            </span>
            <span className="reveal-desc-line">
              gold, silver and diamond jewellery, with a legacy of
            </span>
            <span className="reveal-desc-line">
              excellence and customer trust across South India.
            </span>
          </p>

          <div className="about-highlights">
            {HIGHLIGHTS.map((item, index) => {
              const IconComponent = item.icon;
              return (
                <div key={item.line2} className="about-highlight-group">
                  {index > 0 && (
                    <span
                      className="about-highlight-divider"
                      aria-hidden="true"
                    />
                  )}
                  <div className="about-highlight-item">
                    <IconComponent
                      size={32}
                      strokeWidth={1.15}
                      className="about-highlight-icon"
                      aria-hidden="true"
                    />
                    <span className="about-highlight-text">
                      {item.line1}
                      <br />
                      {item.line2}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

export default AboutSection;
