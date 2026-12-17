import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ChevronsRight } from 'lucide-react';
import SplitTextChars from '../shared/SplitTextChars';
import { useSectionReveal } from '../../utils/useSectionReveal';
import craftDesign from '../../assets/Craft/Ornate Floral Gemstone Bangle Engraving.png';
import craftMetal from '../../assets/Craft/Intricate Silver Floral Filigree Bangle.png';
import craftStoneSetting from '../../assets/Craft/Emerald and Diamond Floral Bangle.png';
import craftFinished from '../../assets/Craft/Ornate Emerald and Diamond Gold Bangle.png';
import stepDesign from '../../assets/Craft/Floral Gemstone Bangle Sketch in Progress.png';
import stepCraft from '../../assets/Craft/Crafting an Ornate Gold Filigree Bangle.png';
import stepSet from '../../assets/Craft/Emerald Elegance in the Making.png';
import stepFinish from '../../assets/Craft/Emerald Bangle Final Polish.png';
import craftBg from '../../assets/Craft/Luxury Charcoal Waves and Golden Spotlights.png';
import './Craftsmanship.css';

gsap.registerPlugin(ScrollTrigger);

const CRAFT_STAGES = [
  {
    id: 'design',
    title: 'Design',
    description: 'Concept & detailed sketch',
    bangleSrc: craftDesign,
    bangleAlt: 'Monochrome floral diamond and emerald bangle sketch',
    stepSrc: stepDesign,
    stepAlt: 'Jewellery designer sketching bangle with pencil',
  },
  {
    id: 'craft',
    title: 'Craft',
    description: 'Intricate metalwork and detailing',
    bangleSrc: craftMetal,
    bangleAlt: 'Unfinished handcrafted metal filigree bangle',
    stepSrc: stepCraft,
    stepAlt: 'Artisan carving intricate gold filigree metalwork',
  },
  {
    id: 'set',
    title: 'Set',
    description: 'Precise stone placement for perfect symmetry',
    bangleSrc: craftStoneSetting,
    bangleAlt: 'Bangle set with diamonds and emerald gemstones',
    stepSrc: stepSet,
    stepAlt: 'Precision emerald gemstone placement using tweezers',
  },
  {
    id: 'finish',
    title: 'Finish',
    description: 'A flawless polish for lasting brilliance',
    bangleSrc: craftFinished,
    bangleAlt: 'Finished polished gold, diamond, and emerald bangle',
    stepSrc: stepFinish,
    stepAlt: 'Final polishing of the emerald and diamond bangle',
  },
];

function CraftLotusDivider() {
  return (
    <div className="craft-lotus-divider" aria-hidden="true">
      <span className="craft-lotus-line craft-lotus-line-left reveal-lotus-line" />
      <svg
        className="craft-lotus-svg reveal-lotus-svg"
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
      <span className="craft-lotus-line craft-lotus-line-right reveal-lotus-line" />
    </div>
  );
}

function Craftsmanship() {
  const sectionRef = useRef(null);

  useSectionReveal(sectionRef, { start: 'top 90%' });

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const imgElements = Array.from(section.querySelectorAll('img'));
    Promise.all(
      imgElements.map((img) =>
        img.complete
          ? Promise.resolve()
          : new Promise((resolve) => {
              img.addEventListener('load', resolve, { once: true });
              img.addEventListener('error', resolve, { once: true });
            })
      )
    ).then(() => {
      ScrollTrigger.refresh();
    });

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => ScrollTrigger.refresh());
    }

    const handleWindowLoad = () => ScrollTrigger.refresh();
    window.addEventListener('load', handleWindowLoad);

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    if (prefersReducedMotion) {
      gsap.set(
        '.craft-bangle-item, .craft-bangle-caption, .craft-bangle-arrow, .craft-stage-row',
        { opacity: 1, x: 0, y: 0, scale: 1 }
      );
      return;
    }

    const mm = gsap.matchMedia();

    const ctx = gsap.context(() => {
      // Initial state: Stage 01 (Design) bright & active;
      // Bangles 2, 3, 4 visible as subtle unlit silhouettes so center isn't empty;
      // All 4 right-side tabs visible, Design highlighted brightly.
      gsap.set('.craft-bangle-item[data-stage="design"]', {
        opacity: 1,
        scale: 1.04,
      });
      gsap.set(
        '.craft-bangle-item[data-stage="craft"], .craft-bangle-item[data-stage="set"], .craft-bangle-item[data-stage="finish"]',
        { opacity: 0.14, scale: 0.96 }
      );
      gsap.set('.craft-bangle-arrow', { opacity: 0.25 });

      gsap.set('.craft-bangle-caption[data-stage="design"]', {
        opacity: 1,
        y: 0,
      });
      gsap.set('.craft-bangle-caption[data-stage="design"] .craft-bangle-title', {
        color: '#FFFFFF',
      });
      gsap.set(
        '.craft-bangle-caption[data-stage="craft"], .craft-bangle-caption[data-stage="set"], .craft-bangle-caption[data-stage="finish"]',
        { opacity: 0, y: 8 }
      );

      gsap.set('.craft-stage-row', { opacity: 0.36 });
      gsap.set('.craft-stage-row .craft-step-thumb', { scale: 0.94 });
      gsap.set('.craft-stage-row .craft-step-title', { color: '#D1CFCA' });

      gsap.set('.craft-stage-row[data-stage="design"]', { opacity: 1 });
      gsap.set('.craft-stage-row[data-stage="design"] .craft-step-thumb', {
        scale: 1.08,
      });
      gsap.set('.craft-stage-row[data-stage="design"] .craft-step-title', {
        color: '#FFFFFF',
      });

      const activateStage = (tl, prevStage, nextStage, holdAfter = 0.45) => {
        tl.to(`.craft-bangle-arrow[data-arrow="${nextStage}"]`, {
          opacity: 0.9,
          duration: 0.6,
        })
          // Dim previous active bangle to completed state (stays visible)
          .to(
            `.craft-bangle-item[data-stage="${prevStage}"]`,
            { opacity: 0.68, scale: 1, duration: 0.85 },
            '<'
          )
          .to(
            `.craft-bangle-caption[data-stage="${prevStage}"]`,
            { opacity: 0.65, duration: 0.85 },
            '<'
          )
          .to(
            `.craft-bangle-caption[data-stage="${prevStage}"] .craft-bangle-title`,
            { color: '#F5F3EF', duration: 0.85 },
            '<'
          )
          // Brighten & highlight next bangle + its caption underneath
          .to(
            `.craft-bangle-item[data-stage="${nextStage}"]`,
            { opacity: 1, scale: 1.05, duration: 0.9 },
            '<'
          )
          .to(
            `.craft-bangle-caption[data-stage="${nextStage}"]`,
            { opacity: 1, y: 0, duration: 0.9 },
            '<'
          )
          .to(
            `.craft-bangle-caption[data-stage="${nextStage}"] .craft-bangle-title`,
            { color: '#FFFFFF', duration: 0.9 },
            '<'
          )
          // Switch active highlight on right-side tabs
          .to(
            `.craft-stage-row[data-stage="${prevStage}"]`,
            { opacity: 0.36, duration: 0.8 },
            '<'
          )
          .to(
            `.craft-stage-row[data-stage="${prevStage}"] .craft-step-thumb`,
            { scale: 0.94, duration: 0.8 },
            '<'
          )
          .to(
            `.craft-stage-row[data-stage="${prevStage}"] .craft-step-title`,
            { color: '#D1CFCA', duration: 0.8 },
            '<'
          )
          .to(
            `.craft-stage-row[data-stage="${nextStage}"]`,
            { opacity: 1, duration: 0.85 },
            '<'
          )
          .to(
            `.craft-stage-row[data-stage="${nextStage}"] .craft-step-thumb`,
            { scale: 1.08, duration: 0.85 },
            '<'
          )
          .to(
            `.craft-stage-row[data-stage="${nextStage}"] .craft-step-title`,
            { color: '#FFFFFF', duration: 0.85 },
            '<'
          )
          .to({}, { duration: holdAfter });
      };

      const buildStoryTimeline = (endDistance, scrubAmount) => {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: section,
            start: 'top top',
            end: endDistance,
            pin: true,
            pinType: 'fixed',
            pinSpacing: true,
            scrub: scrubAmount,
            fastScrollEnd: true,
            invalidateOnRefresh: true,
          },
          defaults: { ease: 'power2.out' },
        });

        tl.to({}, { duration: 0.45 });
        activateStage(tl, 'design', 'craft', 0.45);
        activateStage(tl, 'craft', 'set', 0.45);
        activateStage(tl, 'set', 'finish', 0.75);
      };

      mm.add('(min-width: 768px)', () => {
        buildStoryTimeline('+=320%', 0.45);
      });

      mm.add('(max-width: 767px)', () => {
        buildStoryTimeline('+=200%', 0.45);
      });

      ScrollTrigger.sort();
      ScrollTrigger.refresh();
    }, sectionRef);

    return () => {
      window.removeEventListener('load', handleWindowLoad);
      mm.revert();
      ctx.revert();
    };
  }, []);

  return (
    <section
      id="craftsmanship"
      ref={sectionRef}
      className="craft-section"
      aria-labelledby="craft-heading"
    >
      {/* Matching curved golden wave transition from Categories */}
      <div className="craft-top-wave" aria-hidden="true">
        <svg
          className="craft-wave-svg"
          viewBox="0 0 1440 100"
          preserveAspectRatio="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id="craftWaveGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.08" />
              <stop offset="24%" stopColor="#E8E6E0" stopOpacity="0.65" />
              <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.85" />
              <stop offset="76%" stopColor="#E8E6E0" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.08" />
            </linearGradient>
            <linearGradient id="craftWaveSoft" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
              <stop offset="30%" stopColor="#FFFFFF" stopOpacity="0.28" />
              <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.38" />
              <stop offset="70%" stopColor="#FFFFFF" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
            </linearGradient>
            <filter id="craftWaveGlow" x="-5%" y="-40%" width="110%" height="180%">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          <path
            d="M0,56 C260,18 480,82 720,48 C960,14 1180,80 1440,46 L1440,100 L0,100 Z"
            fill="#090C0F"
          />
          <path
            d="M0,64 C260,26 480,90 720,56 C960,22 1180,88 1440,54"
            fill="none"
            stroke="url(#craftWaveSoft)"
            strokeWidth="1"
          />
          <path
            d="M0,56 C260,18 480,82 720,48 C960,14 1180,80 1440,46"
            fill="none"
            stroke="url(#craftWaveGrad)"
            strokeWidth="1.35"
            filter="url(#craftWaveGlow)"
          />
        </svg>

        <span className="craft-wave-crest" />
      </div>

      <div className="craft-bg-layer" aria-hidden="true">
        <img src={craftBg} alt="" className="craft-bg-img" />
        <div className="craft-bg-fade" />
      </div>

      <div className="craft-inner">
        <header className="craft-header">
          <p className="craft-eyebrow">
            <span className="craft-eyebrow-line reveal-eyebrow-line" aria-hidden="true" />
            <span className="reveal-eyebrow-text">OUR CRAFTSMANSHIP</span>
            <span className="craft-eyebrow-line reveal-eyebrow-line" aria-hidden="true" />
          </p>

          <h2
            id="craft-heading"
            className="craft-title"
            aria-label="From Sketch to Masterpiece"
          >
            <span className="reveal-title-white">
              <SplitTextChars text="From Sketch to " />
            </span>
            <span className="reveal-title-white craft-title-italic">
              <SplitTextChars text="Masterpiece" />
            </span>
          </h2>

          <p className="craft-subtitle reveal-desc-line">
            Brought to Life by the Hands of Our Master Craftsmen
          </p>

          <CraftLotusDivider />
        </header>

        <div className="craft-stage-grid">
          {/* Left Side: Progressive 4-Bangle Lineup with Captions Underneath */}
          <div className="craft-visual-col">
            <div className="craft-bangle-lineup">
              {CRAFT_STAGES.map((stage, index) => (
                <div key={stage.id} className="craft-bangle-step-group">
                  {index > 0 && (
                    <span
                      data-arrow={stage.id}
                      className="craft-bangle-arrow"
                      aria-hidden="true"
                    >
                      <ChevronsRight size={18} strokeWidth={1.5} />
                    </span>
                  )}
                  <div className="craft-bangle-slot">
                    <div
                      data-stage={stage.id}
                      className={`craft-bangle-item craft-bangle-${stage.id}`}
                    >
                      <img
                        src={stage.bangleSrc}
                        alt={stage.bangleAlt}
                        className="craft-bangle-img"
                        loading="eager"
                      />
                      <span className="craft-bangle-shadow" aria-hidden="true" />
                      <img
                        src={stage.bangleSrc}
                        alt=""
                        aria-hidden="true"
                        className="craft-bangle-reflection"
                        loading="eager"
                      />
                    </div>
                    <div
                      data-stage={stage.id}
                      className="craft-bangle-caption"
                    >
                      <h3 className="craft-bangle-title">{stage.title}</h3>
                      <p className="craft-bangle-desc">{stage.description}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Side Corner: All 4 Circular Stage Tabs (Titles Only) */}
          <div className="craft-steps-col">
            <div className="craft-steps-rail" aria-hidden="true" />
            <ol className="craft-steps-list">
              {CRAFT_STAGES.map((stage) => (
                <li
                  key={stage.id}
                  data-stage={stage.id}
                  className="craft-stage-row"
                >
                  <div className="craft-step-thumb">
                    <img
                      src={stage.stepSrc}
                      alt={stage.stepAlt}
                      className="craft-step-img"
                      loading="eager"
                    />
                  </div>
                  <span className="craft-step-title">{stage.title}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Craftsmanship;
