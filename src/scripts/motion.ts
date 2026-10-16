import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ScrollSmoother } from 'gsap/ScrollSmoother';
import { SplitText } from 'gsap/SplitText';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';

/*
  Motion thesis: the board powers on.
  - Focal moment: the name wipes in, copper traces draw from the board edge into
    each test point, the vias light, then current pulses along the traces.
  - Scroll: headings rise through a line mask, test-point values count up, the
    career trace draws as you pass and lights each via, schematics carry current.
  - Feel: ScrollSmoother on mouse and trackpad only. Hover feedback lives in CSS.
  Everything is visible without this file. Under prefers-reduced-motion nothing
  travels: content shows in its final state and the LED is simply lit.
*/

const EASE = 'expo.out';
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = window.matchMedia('(pointer: fine)').matches;

gsap.registerPlugin(ScrollTrigger, ScrollSmoother, SplitText, MotionPathPlugin);

if (!reduce) {
  smoothScroll();
  powerOn();
  headings();
  reveals();
  counters();
  careerTrace();
  schematics();
  led();
}

/* ---------- Smooth scroll (mouse / trackpad only) ---------- */
function smoothScroll() {
  if (!finePointer) return;
  const smoother = ScrollSmoother.create({
    wrapper: '#smooth-wrapper',
    content: '#smooth-content',
    smooth: 0.9,
    effects: true,
  });

  // In-page anchors go through the smoother so they still land correctly.
  document.querySelectorAll<HTMLAnchorElement>('a[href*="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const url = new URL(a.href);
      if (url.pathname !== location.pathname || !url.hash) return;
      const target = document.querySelector(url.hash);
      if (!target) return;
      e.preventDefault();
      smoother.scrollTo(target, true, 'top 24px');
      history.pushState(null, '', url.hash);
    });
  });
  if (location.hash) {
    const target = document.querySelector(location.hash);
    if (target) setTimeout(() => smoother.scrollTo(target, false, 'top 24px'), 50);
  }

  // `position: sticky` does not survive the smoother's transform: pin instead.
  const rail = document.querySelector<HTMLElement>('[data-toc-rail]');
  if (rail?.parentElement) {
    ScrollTrigger.create({
      trigger: rail,
      start: 'top 32px',
      endTrigger: rail.parentElement,
      end: () => `bottom ${rail.offsetHeight + 64}px`,
      pin: true,
      pinSpacing: false,
    });
  }
}

/* ---------- Focal moment: power on ---------- */
function powerOn() {
  const lines = gsap.utils.toArray<HTMLElement>('[data-name-line]');
  const tl = gsap.timeline({ defaults: { ease: EASE } });

  if (lines.length) {
    tl.from(lines, {
      clipPath: 'inset(0 0 100% 0)',
      yPercent: 35,
      duration: 1.1,
      stagger: 0.12,
    });
  }
  const hero = gsap.utils.toArray<HTMLElement>('[data-hero]');
  if (hero.length) {
    tl.from(hero, { y: 24, opacity: 0, duration: 0.8, stagger: 0.07 }, lines.length ? '-=0.75' : 0);
  }

  // Traces are routed by BoardTraces after fonts load; animate them once drawn.
  let drawnOnce = false;
  let pulses: gsap.core.Timeline | null = null;
  document.addEventListener('traces:drawn', (e) => {
    const board = e.target as HTMLElement;
    const paths = [...board.querySelectorAll<SVGPathElement>('[data-trace]')];
    const vias = board.querySelectorAll('[data-via]');

    if (!drawnOnce) {
      drawnOnce = true;
      paths.forEach((path, i) => {
        const len = path.getTotalLength();
        // Draw from the board edge to the pad: current arriving at the test point.
        gsap.fromTo(
          path,
          { strokeDasharray: len, strokeDashoffset: -len },
          { strokeDashoffset: 0, duration: 1.4, delay: 0.7 + i * 0.12, ease: 'power3.inOut', clearProps: 'strokeDasharray,strokeDashoffset' },
        );
      });
      gsap.from(vias, { scale: 0, transformOrigin: '50% 50%', duration: 0.5, delay: 0.6, stagger: 0.08, ease: EASE });
      gsap.from('[data-pad]', { scale: 0.4, opacity: 0, duration: 0.5, delay: 1.6, stagger: 0.12, ease: EASE });
    }

    // (Re)build the current pulses whenever traces are re-routed on resize.
    pulses?.kill();
    board.querySelectorAll('[data-pulse]').forEach((n) => n.remove());
    const svg = board.querySelector('svg[data-traces]');
    if (!svg || !paths.length) return;
    pulses = gsap.timeline({ repeat: -1, delay: drawnOnce ? 2.4 : 0, paused: true });
    paths.forEach((path, i) => {
      const dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      dot.setAttribute('r', '3');
      dot.setAttribute('fill', 'var(--color-gold)');
      dot.setAttribute('opacity', '0');
      dot.setAttribute('data-pulse', '');
      svg.append(dot);
      pulses!.to(
        dot,
        {
          motionPath: { path, align: path, alignOrigin: [0.5, 0.5], start: 1, end: 0 },
          keyframes: { opacity: [0, 1, 1, 0] },
          duration: 2.2,
          ease: 'none',
        },
        i * 0.55,
      );
    });
    pulses.to({}, { duration: 1.2 });
    // Only run while the hero is on screen.
    ScrollTrigger.create({
      trigger: board,
      start: 'top bottom',
      end: 'bottom top',
      onToggle: (self) => (self.isActive ? pulses?.play() : pulses?.pause()),
    });
    setTimeout(() => ScrollTrigger.isInViewport(board) && pulses?.play(), 2600);
  });
}

/* ---------- Headings rise through a line mask ---------- */
function headings() {
  document.fonts.ready.then(() => {
    gsap.utils.toArray<HTMLElement>('[data-split]').forEach((el) => {
      SplitText.create(el, {
        type: 'lines',
        mask: 'lines',
        autoSplit: true,
        onSplit: (self) =>
          gsap.from(self.lines, {
            yPercent: 105,
            duration: 1,
            stagger: 0.09,
            ease: EASE,
            scrollTrigger: { trigger: el, start: 'top 85%', once: true },
          }),
      });
    });
  });
}

/* ---------- Blocks: parts of each section arrive in order ---------- */
function reveals() {
  ScrollTrigger.batch('[data-reveal]', {
    start: 'top 88%',
    once: true,
    onEnter: (batch) =>
      gsap.from(batch, { y: 28, opacity: 0, duration: 0.8, stagger: 0.075, ease: EASE, overwrite: true }),
  });
}

/* ---------- Test-point values count up to their reading ---------- */
function counters() {
  gsap.utils.toArray<HTMLElement>('[data-count]').forEach((el) => {
    const text = el.textContent ?? '';
    const match = text.match(/\d+(\.\d+)?/);
    if (!match) return;
    const target = parseFloat(match[0]);
    const decimals = match[1] ? match[1].length - 1 : 0;
    const [before, after] = [text.slice(0, match.index), text.slice(match.index! + match[0].length)];
    el.setAttribute('aria-label', text);
    const state = { v: 0 };
    gsap.to(state, {
      v: target,
      duration: 1.6,
      ease: 'power2.out',
      scrollTrigger: { trigger: el, start: 'top 90%', once: true },
      onUpdate: () => (el.textContent = before + state.v.toFixed(decimals) + after),
      onComplete: () => (el.textContent = text),
    });
  });
}

/* ---------- Career: the trace draws as you scroll and lights each via ---------- */
function careerTrace() {
  const list = document.querySelector<HTMLElement>('[data-timeline]');
  if (!list) return;
  const mm = gsap.matchMedia();
  mm.add({ wide: '(min-width: 80rem)', narrow: '(max-width: 79.98rem)' }, (ctx) => {
    const wide = ctx.conditions!.wide;
    const items = [...list.children] as HTMLElement[];
    // Wide: left to right, oldest first. Narrow: top to bottom, newest first.
    const order = wide ? items : [...items].reverse();
    const tl = gsap.timeline({
      scrollTrigger: { trigger: list, start: wide ? 'top 75%' : 'top 70%', end: wide ? 'bottom 55%' : 'bottom 60%', scrub: 0.6 },
    });
    order.forEach((item) => {
      const via = item.querySelector('[data-tl-via]');
      const line = item.querySelector('[data-tl-line]');
      if (via) tl.from(via, { scale: 0.3, opacity: 0.3, duration: 0.3 });
      if (line && getComputedStyle(line).display !== 'none') {
        tl.from(line, wide ? { scaleX: 0, duration: 1, ease: 'none' } : { scaleY: 0, duration: 1, ease: 'none' });
      }
    });
  });
}

/* ---------- Schematic: traces draw, then current flows through ---------- */
function schematics() {
  document.querySelectorAll<HTMLElement>('[data-schematic]').forEach((wrap) => {
    const svg = wrap.querySelector('svg');
    if (!svg) return;
    const traces = [...svg.querySelectorAll<SVGPathElement>('.trace')];
    const main = traces.filter((p) => p.classList.contains('main'));
    traces.forEach((p) => {
      const len = p.getTotalLength();
      gsap.set(p, { strokeDasharray: len, strokeDashoffset: len });
    });
    gsap.set(svg.querySelectorAll('.box, .core, .ext'), { opacity: 0.25 });

    const flow = gsap.timeline({ repeat: -1, paused: true, repeatDelay: 0.6 });
    main.forEach((path, i) => {
      const dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      dot.setAttribute('r', '3.5');
      dot.setAttribute('fill', 'var(--color-gold)');
      dot.setAttribute('opacity', '0');
      svg.append(dot);
      flow.to(
        dot,
        { motionPath: { path, align: path, alignOrigin: [0.5, 0.5] }, keyframes: { opacity: [0, 1, 1, 0] }, duration: 0.9, ease: 'none' },
        i * 0.45,
      );
    });

    const intro = gsap.timeline({ paused: true, onComplete: () => flow.play() });
    intro
      .to(svg.querySelectorAll('.box, .core, .ext'), { opacity: 1, duration: 0.5, stagger: 0.08, ease: EASE })
      .to(traces, { strokeDashoffset: 0, duration: 1, stagger: 0.1, ease: 'power2.inOut' }, 0.2);

    ScrollTrigger.create({
      trigger: wrap,
      start: 'top 75%',
      end: 'bottom top',
      onEnter: () => (intro.progress() < 1 ? intro.play() : flow.play()),
      onEnterBack: () => intro.progress() === 1 && flow.play(),
      onLeave: () => flow.pause(),
      onLeaveBack: () => flow.pause(),
    });
  });
}

/* ---------- The availability LED breathes ---------- */
function led() {
  document.querySelectorAll<HTMLElement>('[data-led]').forEach((el) => {
    const ring = document.createElement('span');
    ring.setAttribute('aria-hidden', 'true');
    Object.assign(ring.style, {
      position: 'absolute',
      inset: '0',
      borderRadius: '9999px',
      border: '2px solid var(--color-gold)',
    });
    el.append(ring);
    const pulse = gsap.fromTo(ring, { scale: 1, opacity: 0.8 }, { scale: 2.8, opacity: 0, duration: 2.2, ease: 'power2.out', repeat: -1, repeatDelay: 0.4 });
    ScrollTrigger.create({ trigger: el, start: 'top bottom', end: 'bottom top', onToggle: (s) => (s.isActive ? pulse.play() : pulse.pause()) });
  });
}
