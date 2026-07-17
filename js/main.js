/* ==========================================================================
   AdventCompass — marketing site interactivity
   Vanilla JS, no framework — Bootstrap handles the navbar collapse/accordion,
   everything else here is hand-rolled on purpose.
   ========================================================================== */

// ---- Config -----------------------------------------------------------
// Change this once you know your release asset's exact filename, e.g.:
//   https://github.com/Calvin-Rondozai/AdventCompass/releases/latest/download/AdventCompass.apk
// Until then, the releases page itself is the safest link — it always resolves,
// even before a release exists, and lets a visitor pick the right asset.
const GITHUB_REPO = 'Calvin-Rondozai/AdventCompass';
const RELEASES_URL = `https://github.com/${GITHUB_REPO}/releases/latest`;
const CONTACT_EMAIL = 'rondozaicalvin@gmail.com';

document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('downloadBtn')?.setAttribute('href', RELEASES_URL);

  initPreloader();
  initCursor();
  initNavbar();
  initReveal();
  initTilt();
  initMagnetic();
  initShowcaseDrag();
  initCountUp();
  initAiDemo();
  initHeroScene();
  initContactForm();
  document.getElementById('year').textContent = new Date().getFullYear();
});

// ---- Contact form -----------------------------------------------------------
// No backend and no third-party form service wired up here (that would need an
// account/API key only you can create — Formspree, EmailJS, Netlify Forms, etc.
// are the usual options if you want a truly silent submit later). This instead
// builds a mailto: link from what's typed and opens it, so the message goes
// straight into the visitor's own email client, addressed to you, ready to send.
function initContactForm() {
  const form = document.getElementById('contactForm');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = form.querySelector('#cName').value.trim();
    const email = form.querySelector('#cEmail').value.trim();
    const message = form.querySelector('#cMessage').value.trim();
    if (!name || !email || !message) return;

    const subject = `AdventCompass website contact from ${name}`;
    const body = `${message}\n\nFrom: ${name} (${email})`;
    const mailto = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.location.href = mailto;
  });
}

// ---- Preloader ----------------------------------------------------------
function initPreloader() {
  const el = document.getElementById('preloader');
  if (!el) return;
  const hide = () => el.classList.add('is-hidden');
  window.addEventListener('load', () => setTimeout(hide, 500));
  // Safety net — never trap a visitor behind the preloader if 'load' is slow to fire.
  setTimeout(hide, 3000);
}

// ---- Custom cursor --------------------------------------------------------
function initCursor() {
  const isFine = window.matchMedia('(pointer: fine)').matches;
  if (!isFine) {
    document.body.classList.add('no-fine-pointer');
    return;
  }
  const dot = document.getElementById('cursorDot');
  const ring = document.getElementById('cursorRing');
  let dotX = 0, dotY = 0, ringX = 0, ringY = 0;

  window.addEventListener('mousemove', (e) => {
    dotX = e.clientX;
    dotY = e.clientY;
    dot.style.left = `${dotX}px`;
    dot.style.top = `${dotY}px`;
  });

  (function loop() {
    ringX += (dotX - ringX) * 0.18;
    ringY += (dotY - ringY) * 0.18;
    ring.style.left = `${ringX}px`;
    ring.style.top = `${ringY}px`;
    requestAnimationFrame(loop);
  })();

  document.querySelectorAll('a, button, .tilt-el').forEach((node) => {
    node.addEventListener('mouseenter', () => ring.classList.add('is-active'));
    node.addEventListener('mouseleave', () => ring.classList.remove('is-active'));
  });
}

// ---- Navbar scroll state ---------------------------------------------------
function initNavbar() {
  const nav = document.getElementById('acNavbar');
  if (!nav) return;
  const onScroll = () => nav.classList.toggle('is-scrolled', window.scrollY > 40);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
}

// ---- Scroll reveal (IntersectionObserver) ----------------------------------
function initReveal() {
  const items = document.querySelectorAll('[data-reveal]');
  if (!items.length) return;
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const delay = Number(el.getAttribute('data-reveal-delay') || 0);
        setTimeout(() => el.classList.add('is-revealed'), delay);
        io.unobserve(el);
      });
    },
    { threshold: 0.15, rootMargin: '0px 0px -60px 0px' }
  );
  items.forEach((el) => io.observe(el));
}

// ---- 3D tilt on hover (feature cards, phone mockups, showcase) -------------
function initTilt() {
  const isFine = window.matchMedia('(pointer: fine)').matches;
  if (!isFine) return;

  document.querySelectorAll('.tilt-el').forEach((card) => {
    let frame = null;

    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width - 0.5;
      const py = (e.clientY - rect.top) / rect.height - 0.5;

      if (frame) cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        card.style.transform = `perspective(900px) rotateX(${(-py * 10).toFixed(2)}deg) rotateY(${(px * 12).toFixed(2)}deg) scale3d(1.02, 1.02, 1.02)`;
      });
    });

    card.addEventListener('mouseleave', () => {
      if (frame) cancelAnimationFrame(frame);
      card.style.transform = 'perspective(900px) rotateX(0) rotateY(0) scale3d(1, 1, 1)';
    });
  });
}

// ---- Magnetic buttons -------------------------------------------------------
function initMagnetic() {
  const isFine = window.matchMedia('(pointer: fine)').matches;
  if (!isFine) return;

  document.querySelectorAll('.magnetic').forEach((btn) => {
    btn.addEventListener('mousemove', (e) => {
      const rect = btn.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      btn.style.transform = `translate(${x * 0.18}px, ${y * 0.35}px)`;
    });
    btn.addEventListener('mouseleave', () => {
      btn.style.transform = 'translate(0, 0)';
    });
  });
}

// ---- Screenshot showcase — drag to scroll ----------------------------------
function initShowcaseDrag() {
  const track = document.getElementById('showcaseTrack');
  if (!track) return;
  let isDown = false, startX = 0, scrollStart = 0;

  const start = (x) => { isDown = true; startX = x; scrollStart = track.scrollLeft; track.classList.add('is-dragging'); };
  const move = (x) => { if (!isDown) return; track.scrollLeft = scrollStart - (x - startX); };
  const end = () => { isDown = false; track.classList.remove('is-dragging'); };

  track.addEventListener('mousedown', (e) => start(e.pageX));
  window.addEventListener('mousemove', (e) => move(e.pageX));
  window.addEventListener('mouseup', end);

  track.addEventListener('touchstart', (e) => start(e.touches[0].pageX), { passive: true });
  track.addEventListener('touchmove', (e) => move(e.touches[0].pageX), { passive: true });
  track.addEventListener('touchend', end);
}

// ---- Stats count-up ---------------------------------------------------------
function initCountUp() {
  const nums = document.querySelectorAll('.stat-num');
  if (!nums.length) return;

  const animate = (el) => {
    const target = Number(el.getAttribute('data-count') || 0);
    const suffix = el.getAttribute('data-suffix') || '';
    const duration = 1400;
    const start = performance.now();

    const tick = (now) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.round(eased * target) + suffix;
      if (progress < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animate(entry.target);
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.6 }
  );
  nums.forEach((el) => io.observe(el));
}

// ---- AI chat typing demo ------------------------------------------------------
function initAiDemo() {
  const qEl = document.getElementById('demoQuestion');
  const aEl = document.getElementById('demoAnswer');
  if (!qEl || !aEl) return;

  const PAIRS = [
    { q: 'What does Psalm 23:1 mean?', a: 'It pictures God as a shepherd who provides everything needed: nothing is lacking under his care. [1] Psalm 23:1' },
    { q: 'Who was Ellen G. White?', a: 'A founder of the Seventh-day Adventist Church whose writings, like Steps to Christ, are included in this app in full. [1] Steps to Christ' },
    { q: 'What day is the Sabbath?', a: 'The seventh day of the week, from Friday sunset to Saturday sunset, the day set apart in the fourth commandment. [1] Exodus 20:8-11' },
  ];

  let pairIndex = 0;
  const TYPE_MS = 34;
  const HOLD_MS = 1800;
  const ERASE_MS = 14;

  function typeInto(el, text, onDone) {
    let i = 0;
    (function step() {
      el.textContent = text.slice(0, i);
      i++;
      if (i <= text.length) {
        setTimeout(step, TYPE_MS);
      } else if (onDone) {
        onDone();
      }
    })();
  }

  function eraseFrom(el, text, onDone) {
    let i = text.length;
    (function step() {
      el.textContent = text.slice(0, i);
      i--;
      if (i >= 0) {
        setTimeout(step, ERASE_MS);
      } else if (onDone) {
        onDone();
      }
    })();
  }

  function runCycle() {
    const pair = PAIRS[pairIndex % PAIRS.length];
    typeInto(qEl, pair.q, () => {
      setTimeout(() => {
        typeInto(aEl, pair.a, () => {
          setTimeout(() => {
            eraseFrom(aEl, pair.a, () => {
              eraseFrom(qEl, pair.q, () => {
                pairIndex++;
                setTimeout(runCycle, 400);
              });
            });
          }, HOLD_MS);
        });
      }, 500);
    });
  }

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          runCycle();
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.4 }
  );
  io.observe(document.querySelector('.ai-demo-wrap'));
}

// ---- Hero 3D scene (Three.js) ------------------------------------------------
// A slowly rotating wireframe globe with a scatter of points around it, echoing
// the app's own logo (a globe) without trying to reproduce it literally in 3D.
function initHeroScene() {
  const canvas = document.getElementById('heroCanvas');
  if (!canvas || typeof THREE === 'undefined') return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const hero = canvas.closest('.ac-hero');
  let width = hero.clientWidth;
  let height = hero.clientHeight;

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(width, height);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
  camera.position.set(0, 0, 9);

  const group = new THREE.Group();
  group.position.set(width > 991 ? 3.1 : 0, 0.2, 0);
  scene.add(group);

  const globeGeo = new THREE.IcosahedronGeometry(2.6, 3);
  const globeMat = new THREE.MeshBasicMaterial({ color: 0xd4af37, wireframe: true, transparent: true, opacity: 0.35 });
  const globe = new THREE.Mesh(globeGeo, globeMat);
  group.add(globe);

  const innerGeo = new THREE.IcosahedronGeometry(2.58, 1);
  const innerMat = new THREE.MeshBasicMaterial({ color: 0x3b7593, wireframe: true, transparent: true, opacity: 0.25 });
  const inner = new THREE.Mesh(innerGeo, innerMat);
  group.add(inner);

  // Scatter of points orbiting the globe.
  const starCount = 220;
  const starGeo = new THREE.BufferGeometry();
  const positions = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const r = 3.4 + Math.random() * 3.2;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(Math.random() * 2 - 1);
    positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
    positions[i * 3 + 2] = r * Math.cos(phi);
  }
  starGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const starMat = new THREE.PointsMaterial({ color: 0xe8cd7a, size: 0.045, transparent: true, opacity: 0.75 });
  const stars = new THREE.Points(starGeo, starMat);
  scene.add(stars);

  let mouseX = 0, mouseY = 0;
  window.addEventListener('mousemove', (e) => {
    mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
    mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
  });

  let raf;
  const clock = new THREE.Clock();
  function animate() {
    raf = requestAnimationFrame(animate);
    const t = clock.getElapsedTime();
    globe.rotation.y = t * 0.12;
    globe.rotation.x = t * 0.04;
    inner.rotation.y = -t * 0.09;
    stars.rotation.y = t * 0.02;
    group.rotation.y += (mouseX * 0.3 - group.rotation.y) * 0.02;
    group.rotation.x += (-mouseY * 0.2 - group.rotation.x) * 0.02;
    renderer.render(scene, camera);
  }
  animate();

  window.addEventListener('resize', () => {
    width = hero.clientWidth;
    height = hero.clientHeight;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
    group.position.x = width > 991 ? 3.1 : 0;
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) cancelAnimationFrame(raf);
    else animate();
  });
}
