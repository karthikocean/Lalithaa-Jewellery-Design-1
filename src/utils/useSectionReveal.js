import { useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/**
 * Applies the signature Hero Banner sequential text animation
 * (eyebrow lines -> white heading chars -> gold italic chars -> lotus -> blur-to-crisp copy)
 * when a section enters the viewport.
 */
export function useSectionReveal(sectionRef, options = {}) {
  const { start = 'top 90%', extraSelector = null } = options;

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start,
          once: true,
        },
      });

      const eyebrowLines = section.querySelectorAll('.reveal-eyebrow-line');
      const eyebrowText = section.querySelectorAll('.reveal-eyebrow-text');
      const whiteChars = section.querySelectorAll('.reveal-title-white .reveal-char');
      const goldChars = section.querySelectorAll('.reveal-title-gold .reveal-char');
      const lotusLines = section.querySelectorAll('.reveal-lotus-line');
      const lotusSvg = section.querySelectorAll('.reveal-lotus-svg');
      const descLines = section.querySelectorAll('.reveal-desc-line');

      if (eyebrowLines.length) {
        tl.fromTo(
          eyebrowLines,
          { scaleX: 0, opacity: 0 },
          { scaleX: 1, opacity: 1, duration: 0.45, ease: 'power2.out' },
          0
        );
      }

      if (eyebrowText.length) {
        tl.fromTo(
          eyebrowText,
          { opacity: 0, y: -8, letterSpacing: '0.34em' },
          { opacity: 1, y: 0, letterSpacing: '0.28em', duration: 0.48, ease: 'power2.out' },
          0.02
        );
      }

      if (whiteChars.length) {
        tl.fromTo(
          whiteChars,
          { opacity: 0, y: -20, rotateX: -30 },
          {
            opacity: 1,
            y: 0,
            rotateX: 0,
            duration: 0.42,
            stagger: 0.015,
            ease: 'power3.out',
          },
          0.08
        );
      }

      if (goldChars.length) {
        tl.fromTo(
          goldChars,
          { opacity: 0, y: -14, x: 5, scale: 1.06 },
          {
            opacity: 1,
            y: 0,
            x: 0,
            scale: 1,
            duration: 0.46,
            stagger: 0.018,
            ease: 'expo.out',
          },
          whiteChars.length ? 0.2 : 0.08
        );
      }

      if (lotusLines.length) {
        tl.fromTo(
          lotusLines,
          { scaleX: 0, opacity: 0 },
          { scaleX: 1, opacity: 1, duration: 0.4, ease: 'power2.out' },
          0.32
        );
      }

      if (lotusSvg.length) {
        tl.fromTo(
          lotusSvg,
          { opacity: 0, scale: 0.85 },
          { opacity: 1, scale: 1, duration: 0.36 },
          0.34
        );
      }

      if (descLines.length) {
        tl.fromTo(
          descLines,
          { opacity: 0, y: 12, filter: 'blur(4px)' },
          {
            opacity: 1,
            y: 0,
            filter: 'blur(0px)',
            duration: 0.48,
            stagger: 0.07,
            ease: 'power2.out',
          },
          0.38
        );
      }

      if (extraSelector) {
        const extraEls = section.querySelectorAll(extraSelector);
        if (extraEls.length) {
          tl.fromTo(
            extraEls,
            { opacity: 0, y: 12 },
            { opacity: 1, y: 0, duration: 0.48, stagger: 0.06, ease: 'power2.out' },
            0.48
          );
        }
      }
    }, section);

    return () => ctx.revert();
  }, [sectionRef, start, extraSelector]);
}
