import { useRef } from 'react';
import { ArrowRight } from 'lucide-react';
import SplitTextChars from '../shared/SplitTextChars';
import { useSectionReveal } from '../../utils/useSectionReveal';
import diamondVideo from '../../assets/diamond/diamond-tweezers.mp4';
import diamondCutImg from '../../assets/products/diamond-cut.png';
import diamondClarityImg from '../../assets/products/diamond-clarity.png';
import diamondColourImg from '../../assets/products/diamond-colour.png';
import diamondCaratImg from '../../assets/products/diamond-carat.png';
import './DiamondStandard.css';

const FOUR_CS = [
  {
    id: 'cut',
    title: 'Cut',
    subtitle: 'For exceptional\nbrilliance',
    image: diamondCutImg,
    alt: 'Round brilliant-cut diamond representing Cut',
  },
  {
    id: 'clarity',
    title: 'Clarity',
    subtitle: 'Remarkable\npurity',
    image: diamondClarityImg,
    alt: 'Side-profile brilliant-cut diamond representing Clarity',
  },
  {
    id: 'colour',
    title: 'Colour',
    subtitle: 'A rare\nwhiteness',
    image: diamondColourImg,
    alt: 'Emerald-cut colourless diamond representing Colour',
  },
  {
    id: 'carat',
    title: 'Carat',
    subtitle: 'The perfect\npresence',
    image: diamondCaratImg,
    alt: 'Circular diamond halo representing Carat',
  },
];

function DiamondLotusDivider() {
  return (
    <div className="diamond-lotus-divider" aria-hidden="true">
      <span className="diamond-lotus-line diamond-lotus-line-left reveal-lotus-line" />
      <svg
        className="diamond-lotus-svg reveal-lotus-svg"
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
      <span className="diamond-lotus-line diamond-lotus-line-right reveal-lotus-line" />
    </div>
  );
}

function DiamondStandard() {
  const sectionRef = useRef(null);

  useSectionReveal(sectionRef, {
    start: 'top 90%',
    extraSelector: '.diamond-c-group, .diamond-cta-wrap',
  });

  return (
    <section
      id="diamond-standard"
      ref={sectionRef}
      className="diamond-section"
      aria-labelledby="diamond-standard-heading"
    >
      {/* Matching curved golden wave transition from Craftsmanship */}
      <div className="diamond-top-wave" aria-hidden="true">
        <svg
          className="diamond-wave-svg"
          viewBox="0 0 1440 100"
          preserveAspectRatio="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id="diamondWaveGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.08" />
              <stop offset="24%" stopColor="#E8E6E0" stopOpacity="0.65" />
              <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.85" />
              <stop offset="76%" stopColor="#E8E6E0" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.08" />
            </linearGradient>
            <linearGradient id="diamondWaveSoft" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
              <stop offset="30%" stopColor="#FFFFFF" stopOpacity="0.28" />
              <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.38" />
              <stop offset="70%" stopColor="#FFFFFF" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
            </linearGradient>
            <filter id="diamondWaveGlow" x="-5%" y="-40%" width="110%" height="180%">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          <path
            d="M0,48 C280,86 500,22 720,54 C940,86 1160,22 1440,52 L1440,100 L0,100 Z"
            fill="#090C0F"
          />
          <path
            d="M0,56 C280,94 500,30 720,62 C940,94 1160,30 1440,60"
            fill="none"
            stroke="url(#diamondWaveSoft)"
            strokeWidth="1"
          />
          <path
            d="M0,48 C280,86 500,22 720,54 C940,86 1160,22 1440,52"
            fill="none"
            stroke="url(#diamondWaveGrad)"
            strokeWidth="1.35"
            filter="url(#diamondWaveGlow)"
          />
        </svg>

        <span className="diamond-wave-crest" />
      </div>

      {/* Left-Side Blended Diamond Tweezers Video */}
      <div className="diamond-video-wrap" aria-hidden="true">
        <video
          src={diamondVideo}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          className="diamond-video"
        />
        <div className="diamond-video-mask" />
      </div>

      <div className="diamond-inner">
        <div className="diamond-spacer" aria-hidden="true" />

        <div className="diamond-content">
          <p className="diamond-eyebrow">
            <span className="diamond-eyebrow-line reveal-eyebrow-line" aria-hidden="true" />
            <span className="reveal-eyebrow-text">THE DIAMOND STANDARD</span>
            <span className="diamond-eyebrow-line reveal-eyebrow-line" aria-hidden="true" />
          </p>

          <h2
            id="diamond-standard-heading"
            className="diamond-title"
            aria-label="The 4Cs of a Perfect Diamond"
          >
            <span className="reveal-title-white">
              <SplitTextChars text="The 4Cs of a " />
            </span>
            <span className="reveal-title-white diamond-title-italic">
              <SplitTextChars text="Perfect Diamond" />
            </span>
          </h2>

          <p className="diamond-subtitle reveal-desc-line">
            A promise of unmatched brilliance, purity and value
          </p>

          <DiamondLotusDivider />

          <div className="diamond-cs-grid">
            {FOUR_CS.map((item, index) => (
              <div key={item.id} className="diamond-c-group">
                {index > 0 && (
                  <span className="diamond-c-divider" aria-hidden="true" />
                )}
                <div className="diamond-c-item">
                  <div className="diamond-c-icon">
                    <img
                      src={item.image}
                      alt={item.alt}
                      className="diamond-c-icon-img"
                    />
                  </div>
                  <h3 className="diamond-c-title">{item.title}</h3>
                  <p className="diamond-c-desc">
                    {item.subtitle.split('\n').map((line, i) => (
                      <span key={line}>
                        {line}
                        {i === 0 && <br />}
                      </span>
                    ))}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="diamond-cta-wrap">
            <a href="#collections" className="diamond-cta-btn">
              <span>Explore Diamond Collection</span>
              <ArrowRight size={15} strokeWidth={1.5} className="diamond-cta-arrow" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

export default DiamondStandard;
