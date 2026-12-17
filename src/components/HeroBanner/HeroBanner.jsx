import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight } from 'lucide-react';
import heroBackground from '../../assets/banner/hero-background.png';
import heroSatinCloth from '../../assets/banner/hero-satin-cloth.png';
import leftVideo from '../../assets/banner/left-women.mp4';
import leftPoster from '../../assets/banner/left-women-poster.jpg';
import rightVideo from '../../assets/banner/right-video.mp4';
import rightPoster from '../../assets/banner/right-video-poster.jpg';
import './HeroBanner.css';

gsap.registerPlugin(ScrollTrigger);

const HERO_DESCRIPTION_LINES = [
  'Floral diamonds with',
  'emerald brilliance,',
  'crafted for timeless grace.',
];

function SplitTextChars({ text, className = 'hero-char' }) {
  return text.split('').map((char, index) => (
    <span key={`${index}-${char}`} className={className} aria-hidden="true">
      {char === ' ' ? '\u00A0' : char}
    </span>
  ));
}

function LotusDivider() {
  return (
    <div className="hero-lotus-divider" aria-hidden="true">
      <span className="lotus-line lotus-line-left" />
      <svg
        className="lotus-svg"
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
      <span className="lotus-line lotus-line-right" />
    </div>
  );
}

function HeroBanner({ header }) {
  const heroRef = useRef(null);
  const womanRef = useRef(null);
  const jewelleryRef = useRef(null);
  const satinRef = useRef(null);
  const contentRef = useRef(null);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    if (prefersReducedMotion || !heroRef.current) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

      tl.fromTo(
        womanRef.current,
        { opacity: 0, x: -24 },
        { opacity: 1, x: 0, duration: 1.05 },
        0.1
      )
        .fromTo(
          jewelleryRef.current,
          { opacity: 0, x: 24 },
          { opacity: 1, x: 0, duration: 1.05 },
          0.15
        )
        .fromTo(
          '.eyebrow-line',
          { scaleX: 0, opacity: 0 },
          { scaleX: 1, opacity: 1, duration: 0.7, ease: 'power2.out' },
          0.15
        )
        .fromTo(
          '.hero-eyebrow-text',
          { opacity: 0, y: -10, letterSpacing: '0.36em' },
          { opacity: 1, y: 0, letterSpacing: '0.24em', duration: 0.85 },
          0.2
        )
        .fromTo(
          '.hero-title-white .hero-char',
          { opacity: 0, y: -28, rotateX: -35 },
          {
            opacity: 1,
            y: 0,
            rotateX: 0,
            duration: 0.65,
            stagger: 0.032,
            ease: 'power3.out',
          },
          0.38
        )
        .fromTo(
          '.hero-title-gold .hero-char',
          { opacity: 0, y: -18, x: 8, scale: 1.08 },
          {
            opacity: 1,
            y: 0,
            x: 0,
            scale: 1,
            duration: 0.72,
            stagger: 0.036,
            ease: 'expo.out',
          },
          0.78
        )
        .fromTo(
          '.lotus-line',
          { scaleX: 0, opacity: 0 },
          { scaleX: 1, opacity: 1, duration: 0.65, ease: 'power2.out' },
          1.18
        )
        .fromTo(
          '.lotus-svg',
          { opacity: 0, scale: 0.8 },
          { opacity: 1, scale: 1, duration: 0.55 },
          1.22
        )
        .fromTo(
          '.hero-desc-line',
          { opacity: 0, y: 14, filter: 'blur(5px)' },
          {
            opacity: 1,
            y: 0,
            filter: 'blur(0px)',
            duration: 0.75,
            stagger: 0.14,
            ease: 'power2.out',
          },
          1.34
        )
        .fromTo(
          '.hero-cta-wrap',
          { opacity: 0, y: 14, scale: 0.96 },
          { opacity: 1, y: 0, scale: 1, duration: 0.75, ease: 'power2.out' },
          1.72
        );

      if (satinRef.current) {
        gsap.to(satinRef.current, {
          x: 6,
          y: -2,
          duration: 7,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        });
      }

      const aboutEl = document.querySelector('.about-section');
      if (aboutEl && window.innerWidth >= 768) {
        gsap.fromTo(
          heroRef.current,
          { scale: 1, opacity: 1 },
          {
            scale: 0.96,
            opacity: 0,
            ease: 'none',
            scrollTrigger: {
              trigger: aboutEl,
              start: 'top bottom',
              end: 'top top',
              scrub: true,
            },
          }
        );
      }
    }, heroRef);

    const isDesktopPointer = window.matchMedia('(pointer: fine)').matches;
    if (!isDesktopPointer) {
      return () => ctx.revert();
    }

    const womanX = gsap.quickTo(womanRef.current, 'x', {
      duration: 0.8,
      ease: 'power2.out',
    });
    const womanY = gsap.quickTo(womanRef.current, 'y', {
      duration: 0.8,
      ease: 'power2.out',
    });
    const jewelX = gsap.quickTo(jewelleryRef.current, 'x', {
      duration: 0.8,
      ease: 'power2.out',
    });
    const jewelY = gsap.quickTo(jewelleryRef.current, 'y', {
      duration: 0.8,
      ease: 'power2.out',
    });

    const handleMouseMove = (event) => {
      const rect = heroRef.current.getBoundingClientRect();
      const normX = (event.clientX - rect.left) / rect.width - 0.5;
      const normY = (event.clientY - rect.top) / rect.height - 0.5;

      womanX(normX * -5);
      womanY(normY * -3);
      jewelX(normX * 5);
      jewelY(normY * 3);
    };

    const handleMouseLeave = () => {
      womanX(0);
      womanY(0);
      jewelX(0);
      jewelY(0);
    };

    const heroEl = heroRef.current;
    heroEl.addEventListener('mousemove', handleMouseMove);
    heroEl.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      heroEl.removeEventListener('mousemove', handleMouseMove);
      heroEl.removeEventListener('mouseleave', handleMouseLeave);
      ctx.revert();
    };
  }, []);

  return (
    <section
      id="home"
      ref={heroRef}
      className="hero-banner"
      aria-label="Lalithaa Jewellery Diamond Collection"
    >
      {/* Layer 7: Navigation Header */}
      {header}

      {/* Layer 0: Main Background */}
      <img
        src={heroBackground}
        alt=""
        aria-hidden="true"
        className="hero-bg-layer"
      />

      {/* Layer 1: Subtle Background Lighting */}
      <div className="hero-lighting-layer" aria-hidden="true" />

      {/* Layer 2: Foreground Satin Cloth (behind right-side platform & necklace) */}
      <div ref={satinRef} className="hero-satin-layer" aria-hidden="true">
        <img src={heroSatinCloth} alt="" className="hero-satin-img" />
      </div>

      {/* Layer 3: Stone Platform (in front of satin cloth, kept stable) */}
      <div className="hero-platform" aria-hidden="true">
        <div className="hero-platform-top">
          <span className="hero-bust-shadow" />
          <span className="hero-ring-shadow" />
        </div>
        <div className="hero-platform-body" />
      </div>

      {/* Layer 4: Jewellery Display Video (in front of satin cloth & resting on platform) */}
      <div ref={jewelleryRef} className="hero-jewellery-layer">
        <video
          src={rightVideo}
          poster={rightPoster}
          muted
          loop
          autoPlay
          playsInline
          preload="auto"
          className="hero-necklace-video"
          aria-label="Rotating floral diamond and emerald double-layer necklace, earrings, and ring on black velvet bust"
        />
      </div>

      {/* Layer 5: Woman Video Portrait */}
      <div ref={womanRef} className="hero-woman-layer" style={{ transform: "translate(1px, 0px)" }}>
        <video
          src={leftVideo}
          poster={leftPoster}
          muted
          loop
          autoPlay
          playsInline
          preload="auto"
          className="hero-woman-video"
          aria-label="Model wearing Lalithaa floral diamond and emerald jewellery set"
        />
      </div>

      {/* Layer 6: Hero Text and CTA */}
      <div ref={contentRef} className="hero-content-layer">
        <p className="hero-eyebrow">
          <span className="eyebrow-line" aria-hidden="true" />
          <span className="hero-eyebrow-text">DIAMOND COLLECTION</span>
          <span className="eyebrow-line" aria-hidden="true" />
        </p>

        <h1 className="hero-title" aria-label="Every Detail, A Statement">
          <span className="hero-title-line hero-title-white">
            <SplitTextChars text="Every Detail," />
          </span>
          <span className="hero-title-line hero-title-gold">
            <SplitTextChars text="A Statement" />
          </span>
        </h1>

        <LotusDivider />

        <p className="hero-description">
          {HERO_DESCRIPTION_LINES.map((line) => (
            <span key={line} className="hero-desc-line">
              {line}
            </span>
          ))}
        </p>

        <div className="hero-cta-wrap">
          <a href="#collections" className="hero-cta-btn">
            <span>Shop the Collection</span>
            <ArrowRight size={16} strokeWidth={1.5} className="cta-arrow" />
          </a>
        </div>
      </div>
    </section>
  );
}

export default HeroBanner;
