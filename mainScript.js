// import { gsap, ScrollTrigger, reduced } from './motion.js';
//     import { createHero } from './hero3d.js';

//     const track = document.getElementById('home');
//     const viewport = document.getElementById('hero-viewport');
//     const canvas = document.getElementById('hero-canvas');

//     const hero3d = createHero(canvas, viewport);
//     const { S } = hero3d;

//     const applyResponsiveOffset = () => {
//       const desktop = window.innerWidth >= 1024;
//       S.shiftX = desktop ? 1.35 : 0;
//       S.shiftY = desktop ? 0 : 0.65;
//     };
//     applyResponsiveOffset();
//     window.addEventListener('resize', applyResponsiveOffset);

//     if (!reduced) {
//       gsap.to(S, { intro: 1, duration: 1.2, ease: 'power3.out' });
//     }

//     const tl = gsap.timeline({
//       scrollTrigger: {
//         trigger: track,
//         start: 'top top',
//         end: 'bottom bottom',
//         scrub: 0.8,
//       },
//     });

//     tl.to(S, { spin: Math.PI * 0.75, open: 1, burst: 1, duration: 1, ease: 'power2.inOut' }, 0)
//       .to('#hero-copy-1', { opacity: 0, y: -24, duration: 0.5 }, 0.15)
//       .to(S, { hide: 1, helix: 1, hz: -0.22, camZ: 8.2, duration: 1.2, ease: 'power2.inOut' }, 0.85)
//       .to('#hero-copy-2', { opacity: 1, y: 0, duration: 0.6 }, 1.25);

import Lenis from 'lenis';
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
      S.shiftY = desktop ? 0 : 0.72;
    };
    applyResponsiveOffset();
    window.addEventListener('resize', applyResponsiveOffset);

    let lenis = null;
    if (!reduced) {
      lenis = new Lenis({
        duration: 1.25,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        touchMultiplier: 1.5,
      });

      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add((time) => {
        lenis.raf(time * 1000);
      });
      gsap.ticker.lagSmoothing(0);
    }

    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener('click', (e) => {
        const targetId = anchor.getAttribute('href');
        if (!targetId || targetId === '#') return;
        const targetEl = document.querySelector(targetId);
        if (targetEl) {
          e.preventDefault();
          if (lenis) {
            lenis.scrollTo(targetEl, { offset: 0, duration: 1.3 });
          } else {
            targetEl.scrollIntoView({ behavior: 'auto' });
          }
        }
      });
    });

    gsap.to('#scroll-progress', {
      scaleX: 1,
      ease: 'none',
      scrollTrigger: {
        trigger: document.body,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 0.2,
      },
    });

    ScrollTrigger.create({
      start: 40,
      onEnter: () => document.getElementById('site-header')?.classList.add('shadow-sm'),
      onLeaveBack: () => document.getElementById('site-header')?.classList.remove('shadow-sm'),
    });

    if (reduced) {
      S.intro = 1;
    } else {
      const introTl = gsap.timeline({ defaults: { ease: 'power3.out' } });

      introTl
        .from('.nav-item', {
          y: -16,
          opacity: 0,
          duration: 0.7,
          stagger: 0.06,
          clearProps: 'transform,opacity',
        })
        .fromTo(
          S,
          { intro: 0.02 },
          { intro: 1, duration: 1.35, ease: 'expo.out' },
          0.1
        )
        .from(
          '.hero-stagger',
          {
            y: 34,
            opacity: 0,
            duration: 0.9,
            stagger: 0.1,
            clearProps: 'transform',
          },
          0.2
        )
        .from(
          '#scroll-cue',
          {
            opacity: 0,
            y: 12,
            duration: 0.6,
          },
          0.75
        );

      gsap.to('#scroll-dot', {
        y: 12,
        opacity: 0.2,
        duration: 1.1,
        repeat: -1,
        yoyo: true,
        ease: 'power1.inOut',
      });
    }

    const heroScrubTl = gsap.timeline({
      scrollTrigger: {
        trigger: track,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 1.15,
      },
    });

    heroScrubTl
      .to('#scroll-cue', { autoAlpha: 0, y: 10, duration: 0.25 }, 0)
      .to(S, { spin: Math.PI * 0.75, open: 1, burst: 1, duration: 1, ease: 'power2.inOut' }, 0)
      .to('#hero-copy-1', { autoAlpha: 0, y: -32, duration: 0.45, ease: 'power2.in' }, 0.12)
      .to(S, { hide: 1, helix: 1, hz: -0.22, camZ: 8.2, duration: 1.2, ease: 'power2.inOut' }, 0.85)
      .to('#hero-copy-2', { autoAlpha: 1, y: 0, duration: 0.65, ease: 'power3.out' }, 1.2);

    if (!reduced) {
      gsap.utils.toArray('.gsap-header').forEach((header) => {
        gsap.from(header.children, {
          y: 32,
          opacity: 0,
          duration: 0.85,
          stagger: 0.1,
          ease: 'power3.out',
          clearProps: 'transform',
          scrollTrigger: {
            trigger: header,
            start: 'top 84%',
            once: true,
          },
        });
      });

      gsap.utils.toArray('.gsap-card-grid').forEach((grid) => {
        const cards = grid.querySelectorAll('.gsap-card');
        gsap.from(cards, {
          y: 44,
          scale: 0.97,
          opacity: 0,
          duration: 0.85,
          stagger: 0.12,
          ease: 'power3.out',
          clearProps: 'transform',
          scrollTrigger: {
            trigger: grid,
            start: 'top 82%',
            once: true,
          },
        });
      });
    }

    // Full-Screen Forest Green Menu Drawer
    const menuDrawer = document.getElementById('menu-drawer');
    document.getElementById('open-menu-btn')?.addEventListener('click', () => {
      menuDrawer.classList.remove('hidden');
      menuDrawer.classList.add('flex');
      gsap.to(menuDrawer, { opacity: 1, duration: 0.3, ease: 'power2.out' });
      gsap.from('.drawer-link', { y: 24, opacity: 0, stagger: 0.05, duration: 0.4, ease: 'power3.out' });
    });

    const closeDrawer = () => {
      gsap.to(menuDrawer, {
        opacity: 0,
        duration: 0.25,
        onComplete: () => {
          menuDrawer.classList.add('hidden');
          menuDrawer.classList.remove('flex');
        },
      });
    };
    document.getElementById('close-menu-btn')?.addEventListener('click', closeDrawer);
    document.querySelectorAll('.drawer-link').forEach((link) => link.addEventListener('click', closeDrawer));

    // Product Category Filter
    window.filterProducts = (category) => {
      document.querySelectorAll('.prod-filter').forEach((btn) => {
        const isActive = btn.getAttribute('data-filter') === category;
        btn.classList.toggle('bg-white', isActive);
        btn.classList.toggle('text-[#246B5A]', isActive);
        btn.classList.toggle('bg-white/15', !isActive);
        btn.classList.toggle('text-white', !isActive);
      });
      document.querySelectorAll('.product-item').forEach((card) => {
        const show = category === 'All' || card.getAttribute('data-category') === category;
        card.style.display = show ? 'flex' : 'none';
      });
    };

    // Modals & Requirement List
    const reqList = [];
    const syncReqUI = () => {
      document.getElementById('req-badge').textContent = reqList.length;
      const listEl = document.getElementById('req-items-list');
      const box = document.getElementById('req-message-box');
      if (reqList.length === 0) {
        listEl.innerHTML = '';
      } else {
        listEl.innerHTML = reqList
          .map(
            (item, i) =>
              `<li class="flex items-center justify-between bg-[#FAF9F6] border border-zinc-200 px-3 py-2 rounded-xl">
                <span>${item}</span>
                <button type="button" onclick="removeReq(${i})" class="text-red-600 font-semibold cursor-pointer">Remove</button>
              </li>`
          )
          .join('');
        box.value = `Requirement List:\n- ${reqList.join('\n- ')}`;
      }
      const waText = encodeURIComponent(
        reqList.length
          ? `Hello Ozora Zylife, I would like to enquire about:\n- ${reqList.join('\n- ')}`
          : 'Hello Ozora Zylife, I have an enquiry.'
      );
      document.getElementById('req-wa-link').href = `https://wa.me/918686812738?text=${waText}`;
    };

    window.addToRequirement = (item) => {
      if (!reqList.includes(item)) reqList.push(item);
      syncReqUI();
      window.openEnquiryModal();
    };

    window.removeReq = (idx) => {
      reqList.splice(idx, 1);
      syncReqUI();
    };

    window.openProductModal = (title, badge, pack, desc) => {
      document.getElementById('modal-title').textContent = title;
      document.getElementById('modal-badge').textContent = badge;
      document.getElementById('modal-pack').textContent = pack;
      document.getElementById('modal-desc').textContent = desc;
      document.getElementById('modal-add-btn').onclick = () => {
        window.addToRequirement(`${title} (${pack})`);
        window.closeModal('product-modal');
      };
      const m = document.getElementById('product-modal');
      m.classList.remove('hidden');
      m.classList.add('flex');
    };

    window.openCertModal = () => {
      const m = document.getElementById('cert-modal');
      m.classList.remove('hidden');
      m.classList.add('flex');
    };

    window.openEnquiryModal = () => {
      syncReqUI();
      const m = document.getElementById('req-modal');
      m.classList.remove('hidden');
      m.classList.add('flex');
    };

    window.closeModal = (id) => {
      const m = document.getElementById(id);
      m.classList.add('hidden');
      m.classList.remove('flex');
    };

    document.getElementById('open-req-btn')?.addEventListener('click', window.openEnquiryModal);