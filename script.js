(function () {
  'use strict';

  /* ===== NAVBAR SCROLL ===== */
  function initNavbar() {
    const h = document.getElementById('site-header');
    if (!h) return;
    let t = false;
    function update() {
      if (window.scrollY > 40) h.classList.add('is-scrolled');
      else h.classList.remove('is-scrolled');
      t = false;
    }
    window.addEventListener('scroll', () => { if (!t) { requestAnimationFrame(update); t = true; } }, { passive: true });
    update();
  }

  /* ===== MOBILE NAV ===== */
  function initMobile() {
    const btn = document.getElementById('hamburger');
    const ov = document.getElementById('mobile-nav');
    const cl = document.getElementById('mobile-close');
    if (!btn || !ov) return;
    const links = ov.querySelectorAll('[data-mob]');
    function open() { ov.classList.add('is-open'); document.body.style.overflow = 'hidden'; }
    function shut() { ov.classList.remove('is-open'); document.body.style.overflow = ''; }
    btn.addEventListener('click', open);
    cl.addEventListener('click', shut);
    links.forEach(l => l.addEventListener('click', shut));
  }

  /* ===== SMOOTH SCROLL ===== */
  function initSmooth() {
    document.querySelectorAll('a[href^="#"]').forEach(a => {
      a.addEventListener('click', function (e) {
        const id = this.getAttribute('href');
        if (id === '#') return;
        const el = document.querySelector(id);
        if (!el) return;
        e.preventDefault();
        window.scrollTo({ top: el.getBoundingClientRect().top + window.pageYOffset - 72, behavior: 'smooth' });
      });
    });
  }

  /* ===== SCROLL REVEAL ===== */
  function initReveal() {
    const els = document.querySelectorAll('.reveal');
    if (!els.length) return;
    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-visible'); io.unobserve(e.target); } });
    }, { threshold: 0.08, rootMargin: '0px 0px -20px 0px' });
    els.forEach(el => io.observe(el));
  }

  /* ===== EPIC HERO CANVAS ===== */
  function initEpicHero() {
    const canvas = document.getElementById('hero-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let width, height;
    let particles = [];
    
    // Mouse tracking
    let mouse = { x: null, y: null, radius: 180 };
    
    window.addEventListener('mousemove', (e) => {
      mouse.x = e.x; mouse.y = e.y;
    });
    
    // Allow clicks to pass through but track if mouse leaves window
    window.addEventListener('mouseout', () => { mouse.x = null; mouse.y = null; });

    function resize() {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width;
      canvas.height = height;
      initParticles();
    }

    class Particle {
      constructor() {
        this.x = Math.random() * width;
        this.y = Math.random() * height;
        this.size = Math.random() * 2 + 1;
        this.speedX = Math.random() * 1 - 0.5;
        this.speedY = Math.random() * 1 - 0.5;
        this.color = Math.random() > 0.8 ? '#F59E0B' : '#4F46E5'; // mostly violet, some amber
      }
      update() {
        this.x += this.speedX;
        this.y += this.speedY;
        if (this.size > 0.2) this.size -= 0.01;
        if (this.x < 0 || this.x > width) this.speedX *= -1;
        if (this.y < 0 || this.y > height) this.speedY *= -1;
      }
      draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.globalAlpha = 0.6;
        ctx.fill();
      }
    }

    function initParticles() {
      particles = [];
      const numParticles = Math.min((width * height) / 12000, 120); // Scale based on screen size
      for (let i = 0; i < numParticles; i++) {
        particles.push(new Particle());
      }
    }

    function connect() {
      for (let a = 0; a < particles.length; a++) {
        for (let b = a; b < particles.length; b++) {
          let dx = particles[a].x - particles[b].x;
          let dy = particles[a].y - particles[b].y;
          let distance = Math.sqrt(dx * dx + dy * dy);

          if (distance < 140) {
            ctx.globalAlpha = 1 - (distance / 140);
            ctx.strokeStyle = 'rgba(79,70,229,0.15)';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(particles[a].x, particles[a].y);
            ctx.lineTo(particles[b].x, particles[b].y);
            ctx.stroke();
          }
        }

        // Connect to mouse
        if (mouse.x != null && mouse.y != null) {
          let dx = particles[a].x - mouse.x;
          let dy = particles[a].y - mouse.y;
          let distance = Math.sqrt(dx * dx + dy * dy);
          if (distance < mouse.radius) {
            ctx.globalAlpha = 1 - (distance / mouse.radius);
            ctx.strokeStyle = particles[a].color; // Glows with particle color
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(particles[a].x, particles[a].y);
            ctx.lineTo(mouse.x, mouse.y);
            ctx.stroke();
          }
        }
      }
    }

    function animate() {
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < particles.length; i++) {
        particles[i].update();
        particles[i].draw();
      }
      connect();
      requestAnimationFrame(animate);
    }

    window.addEventListener('resize', resize);
    resize();
    animate();
  }

  /* ===== MAGNETIC BUTTONS ===== */
  function initMagneticButtons() {
    const btns = document.querySelectorAll('.btn-magnetic');
    btns.forEach(btn => {
      const glow = btn.querySelector('.btn-epic-glow');
      
      btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        // Move the glow center to cursor
        if (glow) {
          glow.style.left = `${x}px`;
          glow.style.top = `${y}px`;
        }

        // Magnetic pull
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        const pullX = (x - centerX) * 0.15;
        const pullY = (y - centerY) * 0.15;
        btn.style.transform = `translate(${pullX}px, ${pullY}px)`;
      });
      
      btn.addEventListener('mouseleave', () => {
        btn.style.transform = `translate(0px, 0px)`;
      });
    });
  }

  /* ===== LEAKS MODAL ===== */
  function initLeakModal() {
    const modal = document.getElementById('leak-modal');
    const overlay = document.getElementById('leak-modal-overlay');
    const closeBtn = document.getElementById('leak-modal-close');
    const titleEl = document.getElementById('leak-modal-title');
    const textEl = document.getElementById('leak-modal-text');
    const imgEl = document.getElementById('leak-modal-img');
    
    if (!modal) return;

    const leakData = {
      "1": {
        title: "Leak 01 — Lost Time",
        text: "Hours vanish every week on tasks nobody should be doing manually. Follow-ups. Data entry. Copy-pasting between tools. You think it's normal. It's not. It's just expensive.",
        img: "assets/leak-1.jpg"
      },
      "2": {
        title: "Leak 02 — Disconnected Tools",
        text: "WhatsApp. Spreadsheets. Email. CRM. Four different places, zero coordination. Every time something moves between them — a human has to carry it. That human is you.",
        img: "assets/leak-2.jpg"
      },
      "3": {
        title: "Leak 03 — Scaling Without Systems",
        text: "You get more clients. You add more chaos. There's no process — just you holding everything together with memory and effort. That's not a business. That's a job with extra steps.",
        img: "assets/leak-3.jpg"
      }
    };

    function openModal(id) {
      const data = leakData[id];
      if (!data) return;
      
      titleEl.innerText = data.title;
      textEl.innerText = data.text;
      imgEl.src = data.img;
      
      modal.classList.add('is-open');
      document.body.style.overflow = 'hidden'; // prevent background scrolling
    }

    function closeModal() {
      modal.classList.remove('is-open');
      document.body.style.overflow = '';
    }

    document.querySelectorAll('.book-wrap[data-leak]').forEach(book => {
      book.addEventListener('click', () => {
        openModal(book.getAttribute('data-leak'));
      });
    });

    closeBtn.addEventListener('click', closeModal);
    overlay.addEventListener('click', closeModal);
  }

  /* ===== THEME TOGGLE ===== */
  function initThemeToggle() {
    const btns = document.querySelectorAll('.theme-toggle-btn');
    if (!btns.length) return;

    // Check local storage or system preference
    const savedTheme = localStorage.getItem('looptheory-theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    
    let isDark = savedTheme === 'dark' || (!savedTheme && prefersDark);

    function applyTheme(dark) {
      if (dark) {
        document.documentElement.setAttribute('data-theme', 'dark');
        localStorage.setItem('looptheory-theme', 'dark');
      } else {
        document.documentElement.removeAttribute('data-theme');
        localStorage.setItem('looptheory-theme', 'light');
      }
      
      // Update icons on all buttons
      btns.forEach(btn => {
        const sun = btn.querySelector('.sun-icon');
        const moon = btn.querySelector('.moon-icon');
        if (dark) {
          if (sun) sun.style.display = 'none';
          if (moon) moon.style.display = 'block';
        } else {
          if (sun) sun.style.display = 'block';
          if (moon) moon.style.display = 'none';
        }
      });
    }

    // Initialize
    applyTheme(isDark);

    // Toggle on click
    btns.forEach(btn => {
      btn.addEventListener('click', () => {
        isDark = !isDark;
        applyTheme(isDark);
      });
    });
  }

  /* ===== 3D TILT EFFECT ===== */
  function init3DTilt() {
    const cards = document.querySelectorAll('.service-card');
    
    cards.forEach(card => {
      card.addEventListener('mouseenter', () => {
        card.style.animation = 'none';
      });

      card.addEventListener('mousemove', e => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        // Calculate rotation based on mouse position
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        
        // Max rotation degrees
        const maxRotate = 8;
        
        const rotateX = ((y - centerY) / centerY) * -maxRotate;
        const rotateY = ((x - centerX) / centerX) * maxRotate;
        
        card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;
        card.style.transition = 'none';
      });
      
      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
        card.style.transition = 'transform 400ms var(--ease-out), box-shadow 400ms var(--ease-out), border-color 400ms ease';
      });
    });
  }

  /* ===== EDGE GLOW EFFECT ===== */
  function initEdgeGlow() {
    const glowCards = document.querySelectorAll('.service-card, .pricing-card, .book-card, .orch-frame');
    
    glowCards.forEach(card => {
      card.addEventListener('mousemove', e => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        card.style.setProperty('--mouse-x', `${x}px`);
        card.style.setProperty('--mouse-y', `${y}px`);
      });
    });
  }

  /* ===== BACKGROUND AUDIO ===== */
  function initAudio() {
    const btn = document.getElementById('bg-audio-toggle');
    const audio = document.getElementById('bg-audio');
    if (!btn || !audio) return;

    // Optional: lower the volume so it's background ambient
    audio.volume = 0.3;

    // Start at 2 minutes (120 seconds) as requested
    let hasStarted = false;

    btn.addEventListener('click', () => {
      if (audio.paused) {
        if (!hasStarted) {
          audio.currentTime = 120;
          hasStarted = true;
        }
        audio.play().catch(e => console.log('Audio play failed:', e));
        btn.classList.add('is-playing');
      } else {
        audio.pause();
        btn.classList.remove('is-playing');
      }
    });

    // Loop back to 2 minutes when the track ends
    audio.addEventListener('ended', () => {
      audio.currentTime = 120;
      audio.play();
    });
  }

  /* ===== INIT ===== */
  function boot() { initEpicHero(); initMagneticButtons(); initLeakModal(); initThemeToggle(); init3DTilt(); initEdgeGlow(); initAudio(); initNavbar(); initMobile(); initSmooth(); initReveal(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
