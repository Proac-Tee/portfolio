import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

// Motion is a finishing layer: the page is complete without it.
// Off entirely when the visitor prefers reduced motion.
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (!reduce) {
  gsap.registerPlugin(ScrollTrigger);

  // Hero: the name settles in, then the intro.
  const hero = document.querySelectorAll('[data-hero]');
  if (hero.length) {
    gsap.from(hero, {
      yPercent: 18,
      opacity: 0,
      duration: 0.9,
      ease: 'power3.out',
      stagger: 0.08,
    });
  }

  // Blocks rise as they scroll in.
  gsap.utils.toArray<HTMLElement>('[data-reveal]').forEach((el) => {
    gsap.from(el, {
      y: 28,
      opacity: 0,
      duration: 0.7,
      ease: 'power2.out',
      scrollTrigger: { trigger: el, start: 'top 88%', once: true },
    });
  });

  // Traces draw themselves once the board script has routed them.
  let traced = false;
  const animateTraces = () => {
    if (traced) return;
    traced = true;
    document.querySelectorAll<SVGPathElement>('[data-trace]').forEach((path, i) => {
      const length = path.getTotalLength();
      gsap.fromTo(
        path,
        { strokeDasharray: length, strokeDashoffset: length },
        { strokeDashoffset: 0, duration: 1.4, delay: 0.5 + i * 0.12, ease: 'power2.inOut', clearProps: 'strokeDasharray,strokeDashoffset' },
      );
    });
    gsap.from('[data-via]', { scale: 0, transformOrigin: 'center', duration: 0.4, delay: 1.6, stagger: 0.1, ease: 'back.out(3)' });
  };
  document.addEventListener('traces:drawn', animateTraces);

  // Schematic: traces draw when the diagram scrolls into view.
  document.querySelectorAll<HTMLElement>('[data-schematic]').forEach((wrap) => {
    const paths = wrap.querySelectorAll<SVGPathElement>('.trace');
    paths.forEach((p) => {
      const length = p.getTotalLength();
      gsap.set(p, { strokeDasharray: length, strokeDashoffset: length });
    });
    ScrollTrigger.create({
      trigger: wrap,
      start: 'top 75%',
      once: true,
      onEnter: () =>
        gsap.to(paths, { strokeDashoffset: 0, duration: 1.2, stagger: 0.12, ease: 'power2.inOut' }),
    });
  });
}
