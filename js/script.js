(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- boot sequence + typed "whoami" ---------- */
  function runBootSequence() {
    const bootLines = document.querySelectorAll('.boot-line');
    const typedCommand = document.getElementById('typedCommand');
    const typeCursor = document.getElementById('typeCursor');
    const heroResult = document.getElementById('heroResult');
    const command = 'whoami';

    if (prefersReducedMotion) {
      bootLines.forEach(el => { el.textContent = el.dataset.line; });
      typedCommand.textContent = command;
      heroResult.classList.add('show');
      return;
    }

    let lineIndex = 0;

    function typeLine(el, text, cb) {
      let i = 0;
      const speed = 14;
      (function step() {
        if (i <= text.length) {
          el.textContent = text.slice(0, i);
          i++;
          setTimeout(step, speed);
        } else {
          cb();
        }
      })();
    }

    function nextBootLine() {
      if (lineIndex >= bootLines.length) {
        setTimeout(typeCommandLine, 250);
        return;
      }
      const el = bootLines[lineIndex];
      typeLine(el, el.dataset.line, () => {
        lineIndex++;
        setTimeout(nextBootLine, 180);
      });
    }

    function typeCommandLine() {
      let i = 0;
      const speed = 90;
      (function step() {
        if (i <= command.length) {
          typedCommand.textContent = command.slice(0, i);
          i++;
          setTimeout(step, speed);
        } else {
          setTimeout(revealResult, 400);
        }
      })();
    }

    function revealResult() {
      if (typeCursor) typeCursor.style.display = 'none';
      heroResult.classList.add('show');
      const heroTitle = heroResult.querySelector('.glitch');
      if (heroTitle) triggerGlitch(heroTitle);
    }

    nextBootLine();
  }

  /* ---------- glitch pulses ---------- */
  function triggerGlitch(el) {
    if (!el || prefersReducedMotion) return;
    el.classList.add('glitching');
    setTimeout(() => el.classList.remove('glitching'), 350);
  }

  function scheduleRandomGlitch() {
    if (prefersReducedMotion) return;
    const heroTitle = document.querySelector('.hero .glitch');
    const delay = 2600 + Math.random() * 4000;
    setTimeout(() => {
      triggerGlitch(heroTitle);
      scheduleRandomGlitch();
    }, delay);
  }

  /* ---------- full-screen signal-corruption burst ---------- */
  function triggerGlobalGlitch() {
    const overlay = document.getElementById('glitchOverlay');
    if (!overlay || prefersReducedMotion) return;
    overlay.classList.remove('active');
    void overlay.offsetWidth; // restart animation
    overlay.classList.add('active');
    const heroTitle = document.querySelector('.hero .glitch');
    triggerGlitch(heroTitle);
    setTimeout(() => overlay.classList.remove('active'), 300);
  }

  function scheduleGlobalGlitch() {
    if (prefersReducedMotion) return;
    const delay = 9000 + Math.random() * 9000;
    setTimeout(() => {
      triggerGlobalGlitch();
      scheduleGlobalGlitch();
    }, delay);
  }

  /* ---------- hover glitch on headings ---------- */
  function initHoverGlitch() {
    document.querySelectorAll('.hover-glitch').forEach(el => {
      el.addEventListener('mouseenter', () => triggerGlitch(el));
    });
  }

  /* ---------- animated circuit-board background ---------- */
  function initCircuitBackground() {
    const canvas = document.getElementById('circuitCanvas');
    if (!canvas || !canvas.getContext) return;
    const ctx = canvas.getContext('2d');

    let width, height, dpr, staticCanvas, staticCtx, paths, chips, pulses, rafId;
    const GRID = 42;
    const TRACE_RGB = ['179,136,255', '94,230,160', '77,255,240'];
    const COLORS = ['#b388ff', '#5ee6a0', '#4dfff0'];

    function snap(v) { return Math.round(v / GRID) * GRID; }
    function rnd(a, b) { return a + Math.random() * (b - a); }

    function roundRectPath(c, x, y, w, h, r) {
      c.beginPath();
      c.moveTo(x + r, y);
      c.arcTo(x + w, y, x + w, y + h, r);
      c.arcTo(x + w, y + h, x, y + h, r);
      c.arcTo(x, y + h, x, y, r);
      c.arcTo(x, y, x + w, y, r);
      c.closePath();
    }

    function generatePaths() {
      paths = [];
      const area = width * height;
      const count = Math.max(9, Math.min(24, Math.floor(area / 62000)));
      for (let i = 0; i < count; i++) {
        let cx = snap(Math.random() * width);
        let cy = snap(Math.random() * height);
        const points = [{ x: cx, y: cy }];
        const segments = 3 + Math.floor(Math.random() * 5);
        let horizontal = Math.random() < 0.5;
        for (let s = 0; s < segments; s++) {
          const len = GRID * (1 + Math.floor(Math.random() * 5));
          if (horizontal) {
            cx = Math.min(width, Math.max(0, cx + (Math.random() < 0.5 ? -len : len)));
          } else {
            cy = Math.min(height, Math.max(0, cy + (Math.random() < 0.5 ? -len : len)));
          }
          points.push({ x: cx, y: cy });
          horizontal = !horizontal;
        }
        const kind = Math.random() < 0.22 ? 'twin' : 'signal';
        paths.push({
          points,
          rgb: TRACE_RGB[Math.floor(Math.random() * TRACE_RGB.length)],
          kind,
          width: kind === 'twin' ? 1.4 : rnd(0.8, 1.3),
          alpha: rnd(0.07, 0.16)
        });
      }
    }

    function generateChips() {
      chips = [];
      const area = width * height;
      const count = Math.max(3, Math.min(9, Math.floor(area / 210000)));
      for (let i = 0; i < count; i++) {
        const w = GRID * (2 + Math.floor(Math.random() * 2));
        const h = GRID * (1 + Math.floor(Math.random() * 2));
        const x = Math.min(width - w, snap(Math.random() * width));
        const y = Math.min(height - h, snap(Math.random() * height));
        chips.push({ x, y, w, h, pins: 2 + Math.floor(Math.random() * 3) });
      }
    }

    function drawGridDots() {
      staticCtx.fillStyle = 'rgba(179,136,255,0.05)';
      for (let x = 0; x <= width; x += GRID) {
        for (let y = 0; y <= height; y += GRID) {
          staticCtx.beginPath();
          staticCtx.arc(x, y, 0.9, 0, Math.PI * 2);
          staticCtx.fill();
        }
      }
    }

    function drawChip(chip) {
      staticCtx.save();
      staticCtx.strokeStyle = 'rgba(179,136,255,0.28)';
      staticCtx.lineWidth = 1.1;
      staticCtx.shadowBlur = 7;
      staticCtx.shadowColor = 'rgba(131,56,236,0.5)';
      roundRectPath(staticCtx, chip.x, chip.y, chip.w, chip.h, 5);
      staticCtx.stroke();
      staticCtx.shadowBlur = 0;

      // pin-1 notch
      staticCtx.beginPath();
      staticCtx.arc(chip.x + 8, chip.y, 3, 0, Math.PI, true);
      staticCtx.stroke();

      // pins top/bottom
      for (let i = 0; i < chip.pins; i++) {
        const px = chip.x + (chip.w / (chip.pins + 1)) * (i + 1);
        staticCtx.beginPath();
        staticCtx.moveTo(px, chip.y);
        staticCtx.lineTo(px, chip.y - 7);
        staticCtx.moveTo(px, chip.y + chip.h);
        staticCtx.lineTo(px, chip.y + chip.h + 7);
        staticCtx.stroke();
      }
      staticCtx.restore();
    }

    function drawPathStroke(pts, offset, rgb, alpha, lineWidth) {
      staticCtx.beginPath();
      staticCtx.moveTo(pts[0].x + offset, pts[0].y + offset);
      for (let i = 1; i < pts.length; i++) staticCtx.lineTo(pts[i].x + offset, pts[i].y + offset);
      staticCtx.strokeStyle = `rgba(${rgb},${alpha})`;
      staticCtx.lineWidth = lineWidth;
      staticCtx.stroke();
    }

    function drawStatic() {
      staticCtx.clearRect(0, 0, width, height);
      staticCtx.lineJoin = 'round';
      staticCtx.lineCap = 'round';

      drawGridDots();

      paths.forEach(path => {
        const pts = path.points;
        drawPathStroke(pts, 0, path.rgb, path.alpha, path.width);
        if (path.kind === 'twin') drawPathStroke(pts, 3.2, path.rgb, path.alpha * 0.6, 1);

        pts.forEach((p, idx) => {
          const isEnd = idx === 0 || idx === pts.length - 1;
          if (isEnd || Math.random() < 0.35) {
            const r = isEnd ? 3 : 1.8;
            staticCtx.save();
            staticCtx.shadowBlur = isEnd ? 9 : 4;
            staticCtx.shadowColor = `rgba(${path.rgb},0.9)`;
            staticCtx.fillStyle = `rgba(${path.rgb},${isEnd ? 0.32 : 0.22})`;
            staticCtx.beginPath();
            staticCtx.arc(p.x, p.y, r, 0, Math.PI * 2);
            staticCtx.fill();
            staticCtx.restore();
          }
        });
      });

      chips.forEach(drawChip);
    }

    function segLength(a, b) { return Math.hypot(b.x - a.x, b.y - a.y); }

    function pathLength(pts) {
      let total = 0;
      for (let i = 1; i < pts.length; i++) total += segLength(pts[i - 1], pts[i]);
      return total;
    }

    function pointAt(pts, t) {
      const total = pathLength(pts);
      let target = total * Math.max(0, Math.min(1, t));
      for (let i = 1; i < pts.length; i++) {
        const len = segLength(pts[i - 1], pts[i]);
        if (target <= len || i === pts.length - 1) {
          const ratio = len === 0 ? 0 : target / len;
          return {
            x: pts[i - 1].x + (pts[i].x - pts[i - 1].x) * ratio,
            y: pts[i - 1].y + (pts[i].y - pts[i - 1].y) * ratio
          };
        }
        target -= len;
      }
      return pts[pts.length - 1];
    }

    function makePulse(pathIndex, t) {
      return {
        pathIndex,
        t,
        speed: 0.0022 + Math.random() * 0.0028,
        color: COLORS[Math.floor(Math.random() * COLORS.length)]
      };
    }

    function initPulses() {
      pulses = [];
      paths.forEach((path, idx) => {
        if (Math.random() < 0.62) {
          pulses.push(makePulse(idx, Math.random()));
          if (Math.random() < 0.18) {
            pulses.push(makePulse(idx, Math.random()));
          }
        }
      });
    }

    function drawPulseDot(pt, color, radius) {
      const grad = ctx.createRadialGradient(pt.x, pt.y, 0, pt.x, pt.y, radius);
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.35, color);
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.save();
      ctx.shadowBlur = radius * 2.2;
      ctx.shadowColor = color;
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    function drawFrame() {
      ctx.clearRect(0, 0, width, height);
      ctx.drawImage(staticCanvas, 0, 0, width, height);
      pulses.forEach(p => {
        p.t += p.speed;
        if (p.t > 1) p.t = 0;
        const pts = paths[p.pathIndex].points;
        const pt = pointAt(pts, p.t);
        const tailPt = pointAt(pts, p.t - 0.06);

        ctx.save();
        ctx.strokeStyle = p.color;
        ctx.globalAlpha = 0.4;
        ctx.lineWidth = 2;
        ctx.shadowBlur = 8;
        ctx.shadowColor = p.color;
        ctx.beginPath();
        ctx.moveTo(tailPt.x, tailPt.y);
        ctx.lineTo(pt.x, pt.y);
        ctx.stroke();
        ctx.restore();

        drawPulseDot(pt, p.color, 5.5);
      });
    }

    function animate() {
      drawFrame();
      rafId = requestAnimationFrame(animate);
    }

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = width + 'px';
      canvas.style.height = height + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      staticCanvas = document.createElement('canvas');
      staticCanvas.width = canvas.width;
      staticCanvas.height = canvas.height;
      staticCtx = staticCanvas.getContext('2d');
      staticCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

      generatePaths();
      generateChips();
      drawStatic();
    }

    function start() {
      resize();
      initPulses();
      if (prefersReducedMotion) {
        drawFrame();
      } else {
        cancelAnimationFrame(rafId);
        animate();
      }
    }

    let resizeTimer;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(start, 220);
    });

    start();
  }

  /* ---------- scroll reveal ---------- */
  function initScrollReveal() {
    const revealEls = document.querySelectorAll('.section.reveal');
    if (!('IntersectionObserver' in window) || prefersReducedMotion) {
      revealEls.forEach(el => el.classList.add('in-view'));
      return;
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          const heading = entry.target.querySelector('.glitch-on-view');
          if (heading) {
            const clone = heading;
            clone.classList.add('glitch');
            if (!clone.dataset.text) clone.dataset.text = clone.textContent;
            triggerGlitch(clone);
          }
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.18 });

    revealEls.forEach(el => observer.observe(el));
  }

  /* ---------- nav active state + navbar shadow ---------- */
  function initNav() {
    const navbar = document.getElementById('navbar');
    const navLinks = document.querySelectorAll('.nav-link');
    const sections = document.querySelectorAll('main .section, .hero');

    window.addEventListener('scroll', () => {
      navbar.classList.toggle('scrolled', window.scrollY > 20);
    }, { passive: true });

    if ('IntersectionObserver' in window) {
      const navObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            const id = entry.target.id;
            navLinks.forEach(link => {
              link.classList.toggle('active', link.dataset.section === id);
            });
          }
        });
      }, { rootMargin: '-40% 0px -50% 0px' });

      sections.forEach(sec => navObserver.observe(sec));
    }

    const navToggle = document.getElementById('navToggle');
    const navLinksList = document.getElementById('navLinks');
    navToggle.addEventListener('click', () => {
      const isOpen = navLinksList.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
    });

    navLinksList.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => navLinksList.classList.remove('open'));
    });
  }

  /* ---------- live clock ---------- */
  function initClock() {
    const clockEl = document.getElementById('clock');
    if (!clockEl) return;
    function tick() {
      const now = new Date();
      const hh = String(now.getHours()).padStart(2, '0');
      const mm = String(now.getMinutes()).padStart(2, '0');
      const ss = String(now.getSeconds()).padStart(2, '0');
      clockEl.textContent = `${hh}:${mm}:${ss}`;
    }
    tick();
    setInterval(tick, 1000);
  }

  /* ---------- sliding project carousel ---------- */
  function initCarousel(trackId, prevId, nextId, dotsId) {
    const track = document.getElementById(trackId);
    const prevBtn = document.getElementById(prevId);
    const nextBtn = document.getElementById(nextId);
    const dotsWrap = document.getElementById(dotsId);
    if (!track || !prevBtn || !nextBtn) return;

    const cards = Array.from(track.querySelectorAll('.project-card'));
    if (!cards.length) return;

    let step = 0;

    function measure() {
      const gap = parseFloat(getComputedStyle(track).columnGap || getComputedStyle(track).gap || 22);
      step = cards[0].getBoundingClientRect().width + gap;
    }

    function buildDots() {
      if (!dotsWrap) return;
      dotsWrap.innerHTML = '';
      // one dot per reachable scroll position, not per card
      const stops = Math.ceil((track.scrollWidth - track.clientWidth - 4) / step) + 1;
      for (let i = 0; i < stops; i++) {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'carousel-dot';
        dot.setAttribute('aria-label', `Go to slide ${i + 1}`);
        dot.addEventListener('click', () => {
          track.scrollTo({ left: i * step, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
        });
        dotsWrap.appendChild(dot);
      }
    }

    function updateState() {
      const atEnd = track.scrollLeft >= track.scrollWidth - track.clientWidth - 4;
      const index = atEnd && dotsWrap ? dotsWrap.children.length - 1 : Math.round(track.scrollLeft / step);
      if (dotsWrap) Array.from(dotsWrap.children).forEach((d, i) => d.classList.toggle('active', i === index));
      prevBtn.disabled = track.scrollLeft <= 4;
      nextBtn.disabled = atEnd;
    }

    prevBtn.addEventListener('click', () => {
      track.scrollBy({ left: -step, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    });
    nextBtn.addEventListener('click', () => {
      track.scrollBy({ left: step, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    });

    track.addEventListener('scroll', () => requestAnimationFrame(updateState), { passive: true });

    let resizeTimer;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => { measure(); buildDots(); updateState(); }, 200);
    });

    measure();
    buildDots();
    updateState();
  }

  /* ---------- repeat card links inside the pop-out, which covers the originals ---------- */
  function initDetailLinks() {
    document.querySelectorAll('.project-card').forEach(card => {
      const links = card.querySelector('.project-summary .project-links');
      const title = card.querySelector('.project-details h4');
      if (links && links.children.length && title) title.after(links.cloneNode(true));
    });
  }

  /* ---------- exclusive hover/focus expand for project cards ---------- */
  function initProjectCardExpand() {
    if (window.matchMedia('(hover: none)').matches) return; // touch devices use tap-to-expand instead
    const cards = Array.from(document.querySelectorAll('.project-card'));
    if (!cards.length) return;

    cards.forEach(card => {
      card.addEventListener('mouseenter', () => {
        cards.forEach(c => { if (c !== card) c.classList.remove('expanded'); });
        card.classList.add('expanded');
      });

      card.addEventListener('mouseleave', () => {
        card.classList.remove('expanded');
      });

      card.addEventListener('focusin', () => {
        cards.forEach(c => { if (c !== card) c.classList.remove('expanded'); });
        card.classList.add('expanded');
      });

      card.addEventListener('focusout', () => {
        setTimeout(() => {
          if (!card.contains(document.activeElement) && !card.matches(':hover')) {
            card.classList.remove('expanded');
          }
        }, 0);
      });
    });
  }

  /* ---------- tap-to-expand for hover-cards on touch devices ---------- */
  function initTouchExpandCards() {
    if (!window.matchMedia('(hover: none)').matches) return;
    const selector = '.skill-card, .project-card, .timeline-content';
    const cards = Array.from(document.querySelectorAll(selector));
    if (!cards.length) return;

    cards.forEach(card => {
      card.addEventListener('click', (e) => {
        if (e.target.closest('a, button')) return;
        const isExpanded = card.classList.contains('expanded');
        cards.forEach(c => c.classList.remove('expanded'));
        if (!isExpanded) {
          e.preventDefault();
          card.classList.add('expanded');
        }
      });
    });

    document.addEventListener('click', (e) => {
      if (!e.target.closest(selector)) {
        cards.forEach(c => c.classList.remove('expanded'));
      }
    });
  }

  /* ---------- resume preview modal ---------- */
  function initResumeModal() {
    const modal = document.getElementById('resumeModal');
    const backdrop = document.getElementById('resumeModalBackdrop');
    const closeBtn = document.getElementById('resumeModalClose');
    const frame = document.getElementById('resumeFrame');
    const triggers = ['resumeBtnHero', 'resumeBtnContact']
      .map(id => document.getElementById(id))
      .filter(Boolean);

    if (!modal || !triggers.length) return;

    function openModal(e) {
      e.preventDefault();
      if (!frame.getAttribute('src')) frame.setAttribute('src', 'assets/resume.pdf');
      modal.classList.add('open');
      modal.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
    }

    function closeModal() {
      modal.classList.remove('open');
      modal.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
    }

    triggers.forEach(t => t.addEventListener('click', openModal));
    closeBtn.addEventListener('click', closeModal);
    backdrop.addEventListener('click', closeModal);
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal.classList.contains('open')) closeModal();
    });
  }

  /* ---------- certificate preview modal ---------- */
  function initCertModal() {
    const modal = document.getElementById('certModal');
    const backdrop = document.getElementById('certModalBackdrop');
    const closeBtn = document.getElementById('certModalClose');
    const frame = document.getElementById('certFrame');
    const titleEl = document.getElementById('certModalTitle');
    const triggers = Array.from(document.querySelectorAll('.cert-trigger'));

    if (!modal || !triggers.length) return;

    function openModal(e) {
      e.preventDefault();
      const btn = e.currentTarget;
      const src = btn.dataset.cert;
      if (src) frame.setAttribute('src', src);
      titleEl.textContent = btn.dataset.certTitle || 'certificate';
      modal.classList.add('open');
      modal.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
    }

    function closeModal() {
      modal.classList.remove('open');
      modal.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
    }

    triggers.forEach(t => t.addEventListener('click', openModal));
    closeBtn.addEventListener('click', closeModal);
    backdrop.addEventListener('click', closeModal);
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal.classList.contains('open')) closeModal();
    });
  }

  /* ---------- console easter egg ---------- */
  function consoleEasterEgg() {
    console.log('%cSYSTEM ACCESS: read-only', 'color:#5ee6a0;font-family:monospace;font-size:12px;');
    console.log('%cLooking for something? Reach out via the contact section.', 'color:#b388ff;font-family:monospace;font-size:12px;');
  }

  document.addEventListener('DOMContentLoaded', () => {
    runBootSequence();
    scheduleRandomGlitch();
    scheduleGlobalGlitch();
    initHoverGlitch();
    initCircuitBackground();
    initScrollReveal();
    initNav();
    initCarousel('projectsTrack', 'projPrev', 'projNext', 'projectDots');
    initCarousel('achievementsTrack', 'achPrev', 'achNext', null);
    initDetailLinks();
    initProjectCardExpand();
    initTouchExpandCards();
    initResumeModal();
    initCertModal();
    initClock();
    consoleEasterEgg();
  });
})();
