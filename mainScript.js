import { gsap, ScrollTrigger, reduced } from './motion.js';
    import { createHero } from './hero3d.js';

    const track = document.getElementById('home');
    const viewport = document.getElementById('hero-viewport');
    const canvas = document.getElementById('hero-canvas');

    const hero3d = createHero(canvas, viewport);
    const { S } = hero3d;

    const applyResponsiveOffset = () => {
      const desktop = window.innerWidth >= 1024;
      S.shiftX = desktop ? 1.35 : 0;
      S.shiftY = desktop ? 0 : 0.65;
    };
    applyResponsiveOffset();
    window.addEventListener('resize', applyResponsiveOffset);

    if (!reduced) {
      gsap.to(S, { intro: 1, duration: 1.2, ease: 'power3.out' });
    }

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: track,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 0.8,
      },
    });

    tl.to(S, { spin: Math.PI * 0.75, open: 1, burst: 1, duration: 1, ease: 'power2.inOut' }, 0)
      .to('#hero-copy-1', { opacity: 0, y: -24, duration: 0.5 }, 0.15)
      .to(S, { hide: 1, helix: 1, hz: -0.22, camZ: 8.2, duration: 1.2, ease: 'power2.inOut' }, 0.85)
      .to('#hero-copy-2', { opacity: 1, y: 0, duration: 0.6 }, 1.25);

