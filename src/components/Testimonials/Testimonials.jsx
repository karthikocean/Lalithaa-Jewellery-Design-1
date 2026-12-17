import { useCallback, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Star } from 'lucide-react';
import SplitTextChars from '../shared/SplitTextChars';
import { useSectionReveal } from '../../utils/useSectionReveal';
import testimonialBg from '../../assets/testimonial/Minimal Black Wave Arc Wallpaper.png';
import testimonialModel from '../../assets/testimonial/Monochrome Saree Portrait with Diamond Jewellery.png';
import './Testimonials.css';

const TESTIMONIALS = [
  {
    id: 'priya',
    quote:
      'The craftsmanship is exceptional and the service was truly heartwarming.',
    name: 'Priya R.',
    city: 'Chennai',
    rating: 5,
  },
  {
    id: 'kavitha',
    quote:
      'Every diamond piece feels timeless—my bridal necklace drew admiration from everyone.',
    name: 'Kavitha S.',
    city: 'Coimbatore',
    rating: 5,
  },
  {
    id: 'meera',
    quote:
      'Transparent pricing, exquisite finishing, and a showroom experience we trust for generations.',
    name: 'Meera N.',
    city: 'Madurai',
    rating: 5,
  },
];

function TestimonialLotusDivider() {
  return (
    <div className="testimonial-lotus-divider" aria-hidden="true">
      <span className="testimonial-lotus-line testimonial-lotus-line-left reveal-lotus-line" />
      <svg
        className="testimonial-lotus-svg reveal-lotus-svg"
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
      <span className="testimonial-lotus-line testimonial-lotus-line-right reveal-lotus-line" />
    </div>
  );
}

function Testimonials() {
  const sectionRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const current = TESTIMONIALS[activeIndex];

  useSectionReveal(sectionRef, {
    start: 'top 90%',
    extraSelector: '.testimonial-quote-block, .testimonial-indicators',
  });

  const handlePrev = useCallback(() => {
    setActiveIndex(
      (prev) => (prev - 1 + TESTIMONIALS.length) % TESTIMONIALS.length
    );
  }, []);

  const handleNext = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % TESTIMONIALS.length);
  }, []);

  return (
    <section
      id="testimonials"
      ref={sectionRef}
      className="testimonial-section"
      aria-labelledby="testimonials-heading"
    >
      {/* Matching curved golden wave transition from DiamondStandard */}
      <div className="testimonial-top-wave" aria-hidden="true">
        <svg
          className="testimonial-wave-svg"
          viewBox="0 0 1440 100"
          preserveAspectRatio="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id="testWaveGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.08" />
              <stop offset="24%" stopColor="#E8E6E0" stopOpacity="0.65" />
              <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.85" />
              <stop offset="76%" stopColor="#E8E6E0" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.08" />
            </linearGradient>
            <linearGradient id="testWaveSoft" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
              <stop offset="30%" stopColor="#FFFFFF" stopOpacity="0.28" />
              <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.38" />
              <stop offset="70%" stopColor="#FFFFFF" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
            </linearGradient>
            <filter id="testWaveGlow" x="-5%" y="-40%" width="110%" height="180%">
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
            stroke="url(#testWaveSoft)"
            strokeWidth="1"
          />
          <path
            d="M0,56 C260,18 480,82 720,48 C960,14 1180,80 1440,46"
            fill="none"
            stroke="url(#testWaveGrad)"
            strokeWidth="1.35"
            filter="url(#testWaveGlow)"
          />
        </svg>

        <span className="testimonial-wave-crest" />
      </div>

      {/* Background Arc & Wave */}
      <div className="testimonial-bg-layer" aria-hidden="true">
        <img src={testimonialBg} alt="" className="testimonial-bg-img" />
        <div className="testimonial-bg-fade" />
      </div>

      {/* Left-Side Monochrome Portrait Framed by Arc */}
      <div className="testimonial-model-wrap" aria-hidden="true">
        <img
          src={testimonialModel}
          alt="Customer wearing Lalithaa diamond necklace and earrings"
          className="testimonial-model-img"
        />
      </div>

      <div className="testimonial-inner">
        <div className="testimonial-spacer" aria-hidden="true" />

        <div className="testimonial-content">
          <p className="testimonial-eyebrow">
            <span className="testimonial-eyebrow-line reveal-eyebrow-line" aria-hidden="true" />
            <span className="reveal-eyebrow-text">CUSTOMER STORIES</span>
            <span className="testimonial-eyebrow-line reveal-eyebrow-line" aria-hidden="true" />
          </p>

          <h2
            id="testimonials-heading"
            className="testimonial-title"
            aria-label="Loved by Our Customers"
          >
            <span className="reveal-title-white">
              <SplitTextChars text="Loved by Our " />
            </span>
            <span className="reveal-title-white testimonial-title-italic">
              <SplitTextChars text="Customers" />
            </span>
          </h2>

          <p className="testimonial-subtitle reveal-desc-line">
            Real experiences, lasting relationships
          </p>

          <TestimonialLotusDivider />

          <div
            key={current.id}
            className="testimonial-quote-block"
            aria-live="polite"
          >
            <span className="testimonial-quote-mark" aria-hidden="true">
              &ldquo;
            </span>
            <blockquote className="testimonial-quote-text">
              {current.quote}
            </blockquote>

            <div className="testimonial-meta">
              <div
                className="testimonial-stars"
                aria-label={`${current.rating} out of 5 stars`}
              >
                {Array.from({ length: current.rating }).map((_, idx) => (
                  <Star
                    key={idx}
                    size={16}
                    fill="#FFFFFF"
                    stroke="#FFFFFF"
                    strokeWidth={1.2}
                    aria-hidden="true"
                  />
                ))}
              </div>

              <span className="testimonial-meta-divider" aria-hidden="true" />

              <div className="testimonial-author">
                <span className="testimonial-author-name">{current.name}</span>
                <span className="testimonial-author-city">{current.city}</span>
              </div>
            </div>
          </div>

          <div className="testimonial-indicators" role="tablist" aria-label="Customer testimonials">
            {TESTIMONIALS.map((item, index) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={index === activeIndex}
                aria-label={`Testimonial from ${item.name}`}
                className={`testimonial-bar ${index === activeIndex ? 'is-active' : ''}`}
                onClick={() => setActiveIndex(index)}
              />
            ))}
          </div>
        </div>

        <div className="testimonial-nav-controls">
          <button
            type="button"
            className="testimonial-nav-btn"
            aria-label="Previous testimonial"
            onClick={handlePrev}
          >
            <ChevronLeft size={16} strokeWidth={1.5} />
          </button>
          <button
            type="button"
            className="testimonial-nav-btn"
            aria-label="Next testimonial"
            onClick={handleNext}
          >
            <ChevronRight size={16} strokeWidth={1.5} />
          </button>
        </div>
      </div>
    </section>
  );
}

export default Testimonials;
