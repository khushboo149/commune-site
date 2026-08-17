// Mobile nav toggle
const navToggle = document.querySelector('.nav-toggle');
const primaryNav = document.querySelector('nav.primary');
if (navToggle && primaryNav) {
  navToggle.addEventListener('click', () => {
    const isOpen = primaryNav.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', String(isOpen));
    navToggle.textContent = isOpen ? 'CLOSE' : 'MENU';
  });
  primaryNav.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      primaryNav.classList.remove('open');
      navToggle.setAttribute('aria-expanded', 'false');
      navToggle.textContent = 'MENU';
    });
  });
}

// Scroll reveal
const revealEls = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window && revealEls.length) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });
  revealEls.forEach(el => io.observe(el));
} else {
  revealEls.forEach(el => el.classList.add('is-visible'));
}

/* ============================================================
   Live signal network — continuously drifting particle mesh.
   Used for the ambient page background and the hero visual.
   ============================================================ */
const REDUCE_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function createNetwork(canvas, opts = {}) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const settings = Object.assign({
    density: 16000,     // px^2 per particle — lower = denser
    minParticles: 18,
    maxParticles: 90,
    speed: 0.18,
    linkDist: 130,
    dotColors: ['#C8A45A', '#4FAFA6'],
    lineColor: '200,164,90',
    dotOpacity: 0.85,
    coreEvery: 0,        // if >0, every Nth particle is a bigger "hub" node
    parallax: false
  }, opts);

  let w, h, dpr, particles = [];
  let mouse = { x: null, y: null };

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.max(settings.minParticles, Math.min(settings.maxParticles, Math.floor((w * h) / settings.density)));
    particles = Array.from({ length: count }, (_, i) => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * settings.speed,
      vy: (Math.random() - 0.5) * settings.speed,
      r: settings.coreEvery && i % settings.coreEvery === 0 ? 3.2 : 1.6 + Math.random() * 1.2,
      c: settings.dotColors[i % settings.dotColors.length]
    }));
  }

  function step() {
    ctx.clearRect(0, 0, w, h);

    // update + draw links
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < -10) p.x = w + 10; else if (p.x > w + 10) p.x = -10;
      if (p.y < -10) p.y = h + 10; else if (p.y > h + 10) p.y = -10;

      for (let j = i + 1; j < particles.length; j++) {
        const q = particles[j];
        const dx = p.x - q.x, dy = p.y - q.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < settings.linkDist) {
          const alpha = (1 - dist / settings.linkDist) * 0.5;
          ctx.strokeStyle = `rgba(${settings.lineColor},${alpha})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(q.x, q.y);
          ctx.stroke();
        }
      }
    }
    // draw dots on top
    for (const p of particles) {
      ctx.beginPath();
      ctx.fillStyle = p.c;
      ctx.globalAlpha = settings.dotOpacity;
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
  }

  function loop() {
    step();
    if (!REDUCE_MOTION) requestAnimationFrame(loop);
  }

  resize();
  step();
  if (!REDUCE_MOTION) requestAnimationFrame(loop);

  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(resize, 150);
  });
}

// Ambient full-page mesh (subtle, sparse, slow)
createNetwork(document.getElementById('bg-canvas'), {
  density: 26000,
  minParticles: 24,
  maxParticles: 60,
  speed: 0.1,
  linkDist: 150,
  dotOpacity: 0.55
});

// Hero signature visual (denser, livelier, with hub nodes)
createNetwork(document.getElementById('hero-canvas'), {
  density: 3400,
  minParticles: 22,
  maxParticles: 34,
  speed: 0.22,
  linkDist: 130,
  dotOpacity: 0.9,
  coreEvery: 5
});

