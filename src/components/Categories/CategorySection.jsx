import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import SplitTextChars from '../shared/SplitTextChars';
import { useSectionReveal } from '../../utils/useSectionReveal';
import { navigateToProducts } from '../../utils/navigation';
import categoryRing from '../../assets/categories/category-ring.png';
import categoryEarrings from '../../assets/categories/category-earrings.png';
import categoryNecklace from '../../assets/categories/category-necklace.png';
import categoryBracelet from '../../assets/categories/category-bracelet.png';
import categorySet from '../../assets/categories/category-set.png';
import categoryBackground from '../../assets/categories/category-background.png';
import './CategorySection.css';

const CATEGORIES = [
  {
    id: 'rings',
    title: 'Rings',
    description: 'A symbol of eternal love.',
    image: categoryRing,
    alt: 'Ornate gold halo diamond ring',
    route: '#collections-rings',
  },
  {
    id: 'earrings',
    title: 'Earrings',
    description: 'Sparkle in every detail.',
    image: categoryEarrings,
    alt: 'Emerald and diamond floral drop earrings',
    route: '#collections-earrings',
  },
  {
    id: 'necklaces',
    title: 'Necklaces',
    description: 'Timeless grace for festive and special moments.',
    image: categoryNecklace,
    alt: 'Ornate gold emerald and diamond necklace',
    route: '#collections-necklaces',
  },
  {
    id: 'bracelets',
    title: 'Bracelets',
    description: 'Elegant designs for everyday luxury.',
    image: categoryBracelet,
    alt: 'Ornate gold floral diamond bracelet',
    route: '#collections-bracelets',
  },
  {
    id: 'sets',
    title: 'Sets',
    description: 'Complete looks with a royal touch.',
    image: categorySet,
    alt: 'Emerald and diamond bridal jewellery set',
    route: '#collections-sets',
  },
];

const INITIAL_ACTIVE_INDEX = 2; // Necklaces
const TRANSITION_LOCK_MS = 700;

function CategoryLotusDivider() {
  return (
    <div className="category-lotus-divider" aria-hidden="true">
      <span className="category-lotus-line category-lotus-line-left reveal-lotus-line" />
      <svg
        className="category-lotus-svg reveal-lotus-svg"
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
      <span className="category-lotus-line category-lotus-line-right reveal-lotus-line" />
    </div>
  );
}

function getCircularOffset(index, activeIndex, total) {
  let diff = (index - activeIndex + total) % total;
  if (diff > Math.floor(total / 2)) {
    diff -= total;
  }
  return diff;
}

function getOffsetClass(offset) {
  switch (offset) {
    case 0:
      return 'pos-center';
    case -1:
      return 'pos-left-1';
    case 1:
      return 'pos-right-1';
    case -2:
      return 'pos-left-2';
    case 2:
      return 'pos-right-2';
    default:
      return '';
  }
}

function CategorySection() {
  const sectionRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(INITIAL_ACTIVE_INDEX);
  const lockRef = useRef(false);
  const lockTimerRef = useRef(null);
  const touchStartXRef = useRef(null);

  useSectionReveal(sectionRef, { start: 'top 90%' });

  useEffect(() => {
    return () => {
      if (lockTimerRef.current) {
        clearTimeout(lockTimerRef.current);
      }
    };
  }, []);

  const navigateToIndex = useCallback((nextIndex) => {
    if (lockRef.current) return;
    const total = CATEGORIES.length;
    const normalized = ((nextIndex % total) + total) % total;
    if (normalized === activeIndex) return;

    lockRef.current = true;
    setActiveIndex(normalized);
    lockTimerRef.current = setTimeout(() => {
      lockRef.current = false;
    }, TRANSITION_LOCK_MS);
  }, [activeIndex]);

  const handlePrev = useCallback(() => {
    navigateToIndex(activeIndex - 1);
  }, [activeIndex, navigateToIndex]);

  const handleNext = useCallback(() => {
    navigateToIndex(activeIndex + 1);
  }, [activeIndex, navigateToIndex]);

  const handleKeyDown = (event) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      handlePrev();
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      handleNext();
    }
  };

  const handleTouchStart = (event) => {
    touchStartXRef.current = event.touches[0].clientX;
  };

  const handleTouchEnd = (event) => {
    if (touchStartXRef.current === null) return;
    const deltaX = event.changedTouches[0].clientX - touchStartXRef.current;
    touchStartXRef.current = null;
    if (Math.abs(deltaX) > 42) {
      if (deltaX < 0) {
        handleNext();
      } else {
        handlePrev();
      }
    }
  };

  const handleCardAction = (event, category) => {
    event.stopPropagation();
    navigateToProducts(category.id);
  };

  return (
    <section
      id="collections"
      ref={sectionRef}
      className="category-section"
      aria-labelledby="categories-heading"
    >
      {/* Premium curved golden transition from About Us */}
      <div className="category-top-wave" aria-hidden="true">
        <svg
          className="category-wave-svg"
          viewBox="0 0 1440 100"
          preserveAspectRatio="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id="catWaveGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.08" />
              <stop offset="24%" stopColor="#E8E6E0" stopOpacity="0.65" />
              <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.85" />
              <stop offset="76%" stopColor="#E8E6E0" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.08" />
            </linearGradient>
            <linearGradient id="catWaveSoft" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
              <stop offset="30%" stopColor="#FFFFFF" stopOpacity="0.28" />
              <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.38" />
              <stop offset="70%" stopColor="#FFFFFF" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
            </linearGradient>
            <filter id="catWaveGlow" x="-5%" y="-40%" width="110%" height="180%">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          <path
            d="M0,48 C280,88 500,22 720,54 C940,86 1160,22 1440,52 L1440,100 L0,100 Z"
            fill="#090C0F"
          />
          <path
            d="M0,56 C280,96 500,30 720,62 C940,94 1160,30 1440,60"
            fill="none"
            stroke="url(#catWaveSoft)"
            strokeWidth="1"
          />
          <path
            d="M0,48 C280,88 500,22 720,54 C940,86 1160,22 1440,52"
            fill="none"
            stroke="url(#catWaveGrad)"
            strokeWidth="1.35"
            filter="url(#catWaveGlow)"
          />
        </svg>

        <span className="category-wave-crest" />
      </div>

      {/* Subtle South Indian temple architecture backdrop */}
      <div className="category-bg-wrap" aria-hidden="true">
        <img src={categoryBackground} alt="" className="category-bg-img" />
        <div className="category-bg-mask" />
      </div>

      <div className="category-inner">
        <header className="category-header">
          <p className="category-eyebrow">
            <span className="category-eyebrow-line reveal-eyebrow-line" aria-hidden="true" />
            <span className="reveal-eyebrow-text">EXPLORE OUR</span>
            <span className="category-eyebrow-line reveal-eyebrow-line" aria-hidden="true" />
          </p>

          <h2 id="categories-heading" className="category-title" aria-label="Categories">
            <span className="reveal-title-white category-title-italic">
              <SplitTextChars text="Categories" />
            </span>
          </h2>

          <CategoryLotusDivider />
        </header>

        <div
          className="category-carousel-region"
          role="region"
          aria-roledescription="carousel"
          aria-label="Jewellery categories"
          tabIndex={0}
          onKeyDown={handleKeyDown}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          <button
            type="button"
            className="carousel-nav-btn carousel-nav-prev"
            aria-label="Previous category"
            onClick={handlePrev}
          >
            <ChevronLeft size={18} strokeWidth={1.5} />
          </button>

          <div className="category-stage">
            {CATEGORIES.map((category, index) => {
              const offset = getCircularOffset(
                index,
                activeIndex,
                CATEGORIES.length
              );
              const isActive = offset === 0;
              const posClass = getOffsetClass(offset);

              return (
                <article
                  key={category.id}
                  className={`category-card ${posClass} ${isActive ? 'is-active' : ''}`}
                  aria-current={isActive ? 'true' : undefined}
                  onClick={() => {
                    if (!isActive) navigateToIndex(index);
                  }}
                >
                  <div className="category-card-media">
                    <img
                      src={category.image}
                      alt={category.alt}
                      className="category-card-img"
                    />
                  </div>

                  <div className="category-card-body">
                    <h3 className="category-card-title">{category.title}</h3>
                    <p className="category-card-desc">{category.description}</p>

                    <button
                      type="button"
                      className="category-card-btn"
                      aria-label={`Explore ${category.title}`}
                      onClick={(e) => handleCardAction(e, category)}
                    >
                      <ArrowRight size={15} strokeWidth={1.5} />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>

          <button
            type="button"
            className="carousel-nav-btn carousel-nav-next"
            aria-label="Next category"
            onClick={handleNext}
          >
            <ChevronRight size={18} strokeWidth={1.5} />
          </button>
        </div>

        <div className="category-pagination" role="tablist" aria-label="Category slides">
          {CATEGORIES.map((category, index) => {
            const isSelected = index === activeIndex;
            return (
              <button
                key={category.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                aria-label={`Show ${category.title}`}
                className={`category-dot ${isSelected ? 'is-active' : ''}`}
                onClick={() => navigateToIndex(index)}
              />
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default CategorySection;
