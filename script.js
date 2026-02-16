/* =============================================
   SALON TALA — script.js
   All interactions, animations, and behaviors
   ============================================= */

document.addEventListener('DOMContentLoaded', () => {

  // ── LOADER ──────────────────────────────────────
  const loader   = document.getElementById('loader');
  document.body.classList.add('loading');

  window.addEventListener('load', () => {
    setTimeout(() => {
      loader.classList.add('hidden');
      document.body.classList.remove('loading');
      document.body.style.cursor = 'none';
    }, 1200);
  });

  // Fallback if load event already fired
  setTimeout(() => {
    loader.classList.add('hidden');
    document.body.classList.remove('loading');
  }, 2800);


  // ── CUSTOM CURSOR ────────────────────────────────
  const cursor         = document.getElementById('cursor');
  const cursorFollower = document.getElementById('cursorFollower');

  let mouseX = 0, mouseY = 0;
  let followerX = 0, followerY = 0;

  if (window.matchMedia('(pointer: fine)').matches) {
    document.addEventListener('mousemove', e => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      cursor.style.left = mouseX + 'px';
      cursor.style.top  = mouseY + 'px';
    });

    const animateCursor = () => {
      followerX += (mouseX - followerX) * 0.12;
      followerY += (mouseY - followerY) * 0.12;
      cursorFollower.style.left = followerX + 'px';
      cursorFollower.style.top  = followerY + 'px';
      requestAnimationFrame(animateCursor);
    };
    animateCursor();

    // Interactive hover states
    document.querySelectorAll('a, button, .service-card, .review-card, input, select, textarea, .rev-btn, .dot').forEach(el => {
      el.addEventListener('mouseenter', () => {
        cursor.classList.add('active');
        cursorFollower.classList.add('active');
      });
      el.addEventListener('mouseleave', () => {
        cursor.classList.remove('active');
        cursorFollower.classList.remove('active');
      });
    });
  } else {
    // Hide custom cursor on touch devices
    if (cursor) cursor.style.display = 'none';
    if (cursorFollower) cursorFollower.style.display = 'none';
  }


  // ── NAV SCROLL ──────────────────────────────────
  const nav = document.getElementById('nav');

  const handleNavScroll = () => {
    if (window.scrollY > 60) {
      nav.classList.add('scrolled');
    } else {
      nav.classList.remove('scrolled');
    }
  };

  window.addEventListener('scroll', handleNavScroll, { passive: true });
  handleNavScroll(); // run on init


  // ── MOBILE MENU ──────────────────────────────────
  const hamburger  = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobileMenu');

  hamburger.addEventListener('click', () => {
    const isOpen = mobileMenu.classList.toggle('open');
    hamburger.classList.toggle('open', isOpen);
    document.body.style.overflow = isOpen ? 'hidden' : '';
  });

  document.querySelectorAll('.mobile-link').forEach(link => {
    link.addEventListener('click', () => {
      mobileMenu.classList.remove('open');
      hamburger.classList.remove('open');
      document.body.style.overflow = '';
    });
  });


  // ── SMOOTH SCROLL ───────────────────────────────
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', e => {
      const target = document.querySelector(anchor.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      const offset = 80;
      const top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });


  // ── SCROLL REVEAL (IntersectionObserver) ────────
  const revealEls = document.querySelectorAll(
    '.about-container, .about-text, .about-visual, .exp-text, .exp-visual, .contact-left, .contact-right, .section-label, .section-title'
  );

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.opacity  = '1';
        entry.target.style.transform = 'translateY(0)';
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  revealEls.forEach(el => {
    el.style.opacity   = '0';
    el.style.transform = 'translateY(32px)';
    el.style.transition = 'opacity 0.7s ease, transform 0.7s ease';
    revealObserver.observe(el);
  });


  // ── SERVICE CARDS STAGGER ───────────────────────
  const serviceCards = document.querySelectorAll('.service-card');

  const cardObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        const delay = parseInt(entry.target.dataset.delay || 0);
        setTimeout(() => {
          entry.target.classList.add('visible');
        }, delay);
        cardObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  serviceCards.forEach(card => cardObserver.observe(card));


  // ── REVIEWS CAROUSEL ────────────────────────────
  const track     = document.getElementById('reviewsTrack');
  const cards     = track ? track.querySelectorAll('.review-card') : [];
  const dots      = document.querySelectorAll('.dot');
  const prevBtn   = document.getElementById('revPrev');
  const nextBtn   = document.getElementById('revNext');

  let currentSlide = 0;
  const perSlide   = getPerSlide();
  const totalSlides = Math.ceil(cards.length / perSlide);

  function getPerSlide() {
    if (window.innerWidth <= 600)  return 1;
    if (window.innerWidth <= 900)  return 1;
    return 3;
  }

  function updateDots() {
    const totalDots = Math.ceil(cards.length / getPerSlide());
    document.querySelectorAll('.dot').forEach((dot, i) => {
      dot.classList.toggle('active', i === currentSlide);
    });
  }

  function goToSlide(idx) {
    const per = getPerSlide();
    const maxSlide = Math.ceil(cards.length / per) - 1;
    currentSlide = Math.max(0, Math.min(idx, maxSlide));

    const cardWidth = cards[0] ? cards[0].offsetWidth + 24 : 0;
    const offset    = currentSlide * per * cardWidth;
    track.style.transform = `translateX(-${offset}px)`;
    updateDots();
  }

  if (prevBtn) prevBtn.addEventListener('click', () => goToSlide(currentSlide - 1));
  if (nextBtn) nextBtn.addEventListener('click', () => goToSlide(currentSlide + 1));

  dots.forEach((dot, i) => {
    dot.addEventListener('click', () => goToSlide(i));
  });

  // Touch/drag on reviews
  if (track) {
    let startX = 0, dragging = false;

    track.addEventListener('touchstart', e => {
      startX   = e.touches[0].clientX;
      dragging = true;
    }, { passive: true });

    track.addEventListener('touchend', e => {
      if (!dragging) return;
      const diff = startX - e.changedTouches[0].clientX;
      if (Math.abs(diff) > 50) {
        goToSlide(diff > 0 ? currentSlide + 1 : currentSlide - 1);
      }
      dragging = false;
    }, { passive: true });
  }

  // Auto-advance carousel
  let autoTimer = setInterval(() => goToSlide(currentSlide + 1 > Math.ceil(cards.length / getPerSlide()) - 1 ? 0 : currentSlide + 1), 5000);

  [prevBtn, nextBtn].forEach(btn => {
    if (!btn) return;
    btn.addEventListener('click', () => {
      clearInterval(autoTimer);
      autoTimer = setInterval(() => goToSlide(currentSlide + 1 > Math.ceil(cards.length / getPerSlide()) - 1 ? 0 : currentSlide + 1), 5000);
    });
  });

  window.addEventListener('resize', () => goToSlide(0));


  // ── CONTACT FORM ────────────────────────────────
  const submitBtn = document.getElementById('submitBtn');
  const formNote  = document.getElementById('formNote');

  if (submitBtn) {
    submitBtn.addEventListener('click', () => {
      const name    = document.getElementById('fName').value.trim();
      const phone   = document.getElementById('fPhone').value.trim();
      const service = document.getElementById('fService').value;

      if (!name || !phone) {
        formNote.style.color = '#c8806a';
        formNote.textContent = 'Please fill in your name and phone number ✦';
        shakeFn(document.querySelector('.contact-form-wrap'));
        return;
      }

      // Simulate submission
      submitBtn.textContent = 'Sending…';
      submitBtn.disabled    = true;

      setTimeout(() => {
        formNote.style.color = '#7aa87a';
        formNote.textContent = '✦ Thank you! We\'ll be in touch soon to confirm your appointment.';
        submitBtn.textContent = 'Request Sent ✓';

        // Reset after delay
        setTimeout(() => {
          document.getElementById('fName').value    = '';
          document.getElementById('fPhone').value   = '';
          document.getElementById('fService').value = '';
          document.getElementById('fMessage').value = '';
          submitBtn.textContent = 'Send Request ✦';
          submitBtn.disabled    = false;
          formNote.textContent  = '';
        }, 4000);
      }, 1400);
    });
  }

  function shakeFn(el) {
    el.style.animation = 'none';
    el.offsetHeight; // reflow
    el.style.animation = 'shake 0.45s ease';
  }


  // ── PARALLAX HERO ORBS ──────────────────────────
  const orbs = document.querySelectorAll('.hero-orb');

  window.addEventListener('scroll', () => {
    const scrolled = window.scrollY;
    orbs.forEach((orb, i) => {
      const speed = [0.3, -0.2, 0.15][i] || 0.1;
      orb.style.transform = `translateY(${scrolled * speed}px)`;
    });
  }, { passive: true });


  // ── COUNTER ANIMATION ───────────────────────────
  const statNums   = document.querySelectorAll('.stat-num');
  let counted = false;

  const countObserver = new IntersectionObserver((entries) => {
    if (entries[0].isIntersecting && !counted) {
      counted = true;
      statNums.forEach(el => {
        const target = el.textContent;
        const numMatch = target.match(/\d+/);
        if (!numMatch) return;

        const endVal  = parseInt(numMatch[0]);
        const prefix  = target.slice(0, numMatch.index);
        const suffix  = target.slice(numMatch.index + numMatch[0].length);
        let current   = 0;
        const step    = endVal / 50;
        const timer   = setInterval(() => {
          current = Math.min(current + step, endVal);
          el.textContent = prefix + Math.floor(current) + suffix;
          if (current >= endVal) clearInterval(timer);
        }, 25);
      });
      countObserver.disconnect();
    }
  }, { threshold: 0.5 });

  const statsSection = document.querySelector('.about-stats');
  if (statsSection) countObserver.observe(statsSection);


  // ── NAV ACTIVE LINK HIGHLIGHTING ───────────────
  const sections = document.querySelectorAll('section[id]');
  const navLinks  = document.querySelectorAll('.nav-links a');

  const activeLinkObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        navLinks.forEach(link => link.style.color = '');
        const active = document.querySelector(`.nav-links a[href="#${entry.target.id}"]`);
        if (active && !active.classList.contains('nav-cta')) {
          active.style.color = 'var(--rose)';
        }
      }
    });
  }, { threshold: 0.4 });

  sections.forEach(s => activeLinkObserver.observe(s));


  // ── MARQUEE PAUSE ON HOVER ──────────────────────
  const marqueeTrack = document.querySelector('.marquee-track');
  if (marqueeTrack) {
    marqueeTrack.addEventListener('mouseenter', () => {
      marqueeTrack.style.animationPlayState = 'paused';
    });
    marqueeTrack.addEventListener('mouseleave', () => {
      marqueeTrack.style.animationPlayState = 'running';
    });
  }

});

/* ── KEYFRAMES (injected via JS to avoid duplication) ── */
const styleSheet = document.createElement('style');
styleSheet.textContent = `
  @keyframes shake {
    0%,100%{transform:translateX(0);}
    20%    {transform:translateX(-6px);}
    40%    {transform:translateX(6px);}
    60%    {transform:translateX(-4px);}
    80%    {transform:translateX(4px);}
  }
`;
document.head.appendChild(styleSheet);
