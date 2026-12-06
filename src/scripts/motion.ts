import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (!reduceMotion) {
  // Lenis ведёт скролл, GSAP ScrollTrigger должен знать о его позиции.
  const lenis = new Lenis({ duration: 1.1 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
}

gsap.utils.toArray<HTMLElement>('[data-reveal]').forEach((el) => {
  if (reduceMotion) return;
  gsap.from(el, {
    y: 32,
    opacity: 0,
    duration: 0.9,
    ease: 'power3.out',
    scrollTrigger: { trigger: el, start: 'top 88%', once: true },
  });
});

const hero = document.querySelector<HTMLElement>('[data-hero]');
if (hero && !reduceMotion) {
  gsap.from(hero.querySelectorAll('[data-hero-item]'), {
    y: 24,
    opacity: 0,
    duration: 0.8,
    stagger: 0.12,
    ease: 'power3.out',
    delay: 0.2,
  });
}
