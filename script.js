/**
 * Omkar Jahagirdar — Portfolio Website Interactivity Script
 * Controls theme switching, custom cursor, scroll reveals, stats animation, 
 * canvas particle network, mobile menu, and form validation.
 */

document.addEventListener('DOMContentLoaded', () => {

  // ═══════════════════════════════ ACTIVE NAVIGATION HIGHLIGHT ═══════════════════════════════
  const highlightActiveLink = () => {
    const navLinks = document.querySelectorAll('.nav-link');
    const path = window.location.pathname;
    const pageName = path.split('/').pop() || 'index.html';

    navLinks.forEach(link => {
      const href = link.getAttribute('href');
      if (href === pageName || (pageName === 'index.html' && href === 'index.html')) {
        link.classList.add('active');
      } else {
        link.classList.remove('active');
      }
    });
  };
  highlightActiveLink();

  // ═══════════════════════════════ LOADING SCREEN ═══════════════════════════════
  const loader = document.getElementById('loader');
  const hideLoader = () => {
    if (loader) {
      loader.classList.add('hidden');
    }
  };

  // Hide loader after page is fully loaded
  window.addEventListener('load', hideLoader);
  // Safe fallback to hide loader in case the window load event triggers late
  setTimeout(hideLoader, 2500);

  // ═══════════════════════════════ CUSTOM CURSOR ════════════════════════════════
  const cursorDot = document.getElementById('cursor-dot');
  const cursorRing = document.getElementById('cursor-ring');

  if (cursorDot && cursorRing) {
    let mouseX = -100, mouseY = -100;
    let ringX = -100, ringY = -100;
    let isMouseMoved = false;

    document.addEventListener('mousemove', (e) => {
      if (!isMouseMoved) {
        cursorDot.style.opacity = '1';
        cursorRing.style.opacity = '1';
        isMouseMoved = true;
      }
      mouseX = e.clientX;
      mouseY = e.clientY;
      cursorDot.style.left = `${mouseX}px`;
      cursorDot.style.top = `${mouseY}px`;
    });

    // Smooth lag effect on outer cursor ring (linear interpolation)
    const renderCursorRing = () => {
      ringX += (mouseX - ringX) * 0.15;
      ringY += (mouseY - ringY) * 0.15;
      cursorRing.style.left = `${ringX}px`;
      cursorRing.style.top = `${ringY}px`;
      requestAnimationFrame(renderCursorRing);
    };
    renderCursorRing();

    // Hover effect class mapping for custom cursor scaling
    document.addEventListener('mouseover', (e) => {
      const target = e.target;
      const isHoverable = target.closest('a, button, .btn, .project-card, .cert-card, .achievement-card, .timeline-card, input, textarea, .filter-btn, .nav-logo');
      if (isHoverable) {
        document.body.classList.add('cursor-hover');
      } else {
        document.body.classList.remove('cursor-hover');
      }
    });

    // Hide custom cursor when mouse leaves the document window
    document.addEventListener('mouseleave', () => {
      cursorDot.style.opacity = '0';
      cursorRing.style.opacity = '0';
      isMouseMoved = false;
    });
  }

  // ═══════════════════════════════ THEME SWITCHER ═══════════════════════════════
  const themeToggle = document.getElementById('themeToggle');
  const themeIcon = document.getElementById('themeIcon');

  const setTheme = (theme) => {
    document.body.setAttribute('data-theme', theme);
    if (theme === 'light') {
      document.body.classList.remove('dark-mode');
      document.body.classList.add('light-mode');
      if (themeIcon) {
        themeIcon.className = 'fas fa-sun';
      }
    } else {
      document.body.classList.remove('light-mode');
      document.body.classList.add('dark-mode');
      if (themeIcon) {
        themeIcon.className = 'fas fa-moon';
      }
    }
    localStorage.setItem('theme', theme);
  };

  // Set theme from local storage or system preferences (fallback: dark)
  const savedTheme = localStorage.getItem('theme') || 'dark';
  setTheme(savedTheme);

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const currentTheme = document.body.getAttribute('data-theme') || 'dark';
      const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
      setTheme(newTheme);
    });
  }

  // ═══════════════════════════════ MOBILE NAVIGATION ════════════════════════════
  const hamburger = document.getElementById('hamburger');
  const navLinks = document.getElementById('navLinks');

  if (hamburger && navLinks) {
    hamburger.addEventListener('click', (e) => {
      e.stopPropagation();
      hamburger.classList.toggle('open');
      navLinks.classList.toggle('open');
    });

    // Close menu on navigation click
    navLinks.addEventListener('click', (e) => {
      if (e.target.closest('a')) {
        hamburger.classList.remove('open');
        navLinks.classList.remove('open');
      }
    });

    // Close menu when clicking outside navbar
    document.addEventListener('click', (e) => {
      if (!hamburger.contains(e.target) && !navLinks.contains(e.target)) {
        hamburger.classList.remove('open');
        navLinks.classList.remove('open');
      }
    });
  }

  // ═══════════════════════════════ HERO BACKGROUND PARTICLES ════════════════════
  const canvas = document.getElementById('particleCanvas');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    let particles = [];
    let particleCount = 50;
    const maxDistance = 110;
    const mouse = { x: null, y: null, radius: 150 };

    const resizeCanvas = () => {
      const parent = canvas.parentElement;
      canvas.width = parent.clientWidth;
      canvas.height = parent.clientHeight;
      particleCount = Math.min(65, Math.floor((canvas.width * canvas.height) / 16000));
      initParticles();
    };

    class Particle {
      constructor() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.vx = (Math.random() - 0.5) * 0.7;
        this.vy = (Math.random() - 0.5) * 0.7;
        this.radius = Math.random() * 2 + 1;
      }

      update() {
        this.x += this.vx;
        this.y += this.vy;

        // Border bounce physics
        if (this.x < 0 || this.x > canvas.width) this.vx *= -1;
        if (this.y < 0 || this.y > canvas.height) this.vy *= -1;

        // Mouse repulsion effect
        if (mouse.x !== null && mouse.y !== null) {
          const dx = this.x - mouse.x;
          const dy = this.y - mouse.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < mouse.radius) {
            const force = (mouse.radius - dist) / mouse.radius;
            const forceDirectionX = dx / dist;
            const forceDirectionY = dy / dist;
            // Push away smoothly
            this.x += forceDirectionX * force * 1.5;
            this.y += forceDirectionY * force * 1.5;
          }
        }
      }

      draw() {
        const theme = document.body.getAttribute('data-theme') || 'dark';
        ctx.fillStyle = theme === 'light' ? 'rgba(79, 142, 247, 0.35)' : 'rgba(79, 142, 247, 0.25)';
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    const initParticles = () => {
      particles = [];
      for (let i = 0; i < particleCount; i++) {
        particles.push(new Particle());
      }
    };

    const animateParticles = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      particles.forEach(p => {
        p.update();
        p.draw();
      });

      // Render network connections
      const theme = document.body.getAttribute('data-theme') || 'dark';
      const lineColor = theme === 'light' ? 'rgba(79, 142, 247, 0.07)' : 'rgba(79, 142, 247, 0.04)';

      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < maxDistance) {
            ctx.strokeStyle = lineColor;
            ctx.lineWidth = 1 - (dist / maxDistance);
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.stroke();
          }
        }
      }

      requestAnimationFrame(animateParticles);
    };

    window.addEventListener('resize', resizeCanvas);
    canvas.parentElement.addEventListener('mousemove', (e) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
    });

    canvas.parentElement.addEventListener('mouseleave', () => {
      mouse.x = null;
      mouse.y = null;
    });

    resizeCanvas();
    animateParticles();
  }

  // ═══════════════════════════════ HERO TYPING ANIMATION ════════════════════════
  const typingTextEl = document.getElementById('typingText');
  if (typingTextEl) {
    const roles = ["Web Developer", "QA Enthusiast", "B.Sc. CS Student"];
    let roleIdx = 0;
    let charIdx = 0;
    let isDeleting = false;
    let delay = 120;

    const typeAnimation = () => {
      const currentRole = roles[roleIdx];
      if (isDeleting) {
        typingTextEl.textContent = currentRole.substring(0, charIdx - 1);
        charIdx--;
        delay = 60;
      } else {
        typingTextEl.textContent = currentRole.substring(0, charIdx + 1);
        charIdx++;
        delay = 140;
      }

      if (!isDeleting && charIdx === currentRole.length) {
        // Pause at completion
        delay = 2200;
        isDeleting = true;
      } else if (isDeleting && charIdx === 0) {
        isDeleting = false;
        roleIdx = (roleIdx + 1) % roles.length;
        // Pause before starting new word
        delay = 400;
      }

      setTimeout(typeAnimation, delay);
    };

    typeAnimation();
  }

  // ═══════════════════════════════ SCROLL REVEAL ANIMATIONS ═════════════════════
  const revealElements = document.querySelectorAll('[data-reveal]');
  if (revealElements.length > 0) {
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08 });

    revealElements.forEach(el => revealObserver.observe(el));
  }

  // ═══════════════════════════════ SKILLS PROGRESS BARS ═════════════════════════
  const skillBars = document.querySelectorAll('.skill-bar');
  if (skillBars.length > 0) {
    const skillObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const bar = entry.target;
          const percentage = bar.getAttribute('data-pct');
          const fill = bar.querySelector('.bar-fill');
          if (fill) {
            fill.style.width = `${percentage}%`;
          }
          skillObserver.unobserve(bar);
        }
      });
    }, { threshold: 0.1 });

    skillBars.forEach(bar => skillObserver.observe(bar));
  }

  // ═══════════════════════════════ STATS COUNTING ANIMATION ═════════════════════
  const statsElements = document.querySelectorAll('.stat-num');
  if (statsElements.length > 0) {
    const statsObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const el = entry.target;
          const target = +el.getAttribute('data-target');
          const duration = 1600; // Animation duration in milliseconds
          const start = performance.now();

          const updateCount = (now) => {
            const elapsed = now - start;
            const progress = Math.min(elapsed / duration, 1);
            // Quadratic ease-out formula
            const easeOut = progress * (2 - progress);

            el.textContent = Math.floor(easeOut * target);

            if (progress < 1) {
              requestAnimationFrame(updateCount);
            } else {
              el.textContent = target;
            }
          };

          requestAnimationFrame(updateCount);
          statsObserver.unobserve(el);
        }
      });
    }, { threshold: 0.3 });

    statsElements.forEach(el => statsObserver.observe(el));
  }

  // ═══════════════════════════════ PROJECTS CATEGORY FILTER ═════════════════════
  const filterBtns = document.querySelectorAll('.filter-btn');
  const projectCards = document.querySelectorAll('.project-card');

  if (filterBtns.length > 0 && projectCards.length > 0) {
    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        const activeFilter = btn.getAttribute('data-filter');

        projectCards.forEach(card => {
          const categories = card.getAttribute('data-category').split(' ');
          if (activeFilter === 'all' || categories.includes(activeFilter)) {
            card.classList.remove('hidden');
          } else {
            card.classList.add('hidden');
          }
        });
      });
    });
  }

  // ═══════════════════════════════ CONTACT FORM VALIDATION ══════════════════════
  const contactForm = document.getElementById('contactForm');
  if (contactForm) {
    const nameIn = document.getElementById('name');
    const emailIn = document.getElementById('email');
    const subjectIn = document.getElementById('subject');
    const messageIn = document.getElementById('message');

    const nameErr = document.getElementById('nameError');
    const emailErr = document.getElementById('emailError');
    const subjectErr = document.getElementById('subjectError');
    const messageErr = document.getElementById('messageError');

    const formSuccessMsg = document.getElementById('formSuccess');
    const submitBtn = document.getElementById('submitBtn');

    const isEmailValid = (email) => {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      return emailRegex.test(email);
    };

    const setFieldError = (input, errorEl, msg) => {
      input.classList.add('error');
      errorEl.textContent = msg;
    };

    const clearFieldError = (input, errorEl) => {
      input.classList.remove('error');
      errorEl.textContent = '';
    };

    // Dynamic field validation on input
    nameIn.addEventListener('input', () => {
      if (nameIn.value.trim() !== '') clearFieldError(nameIn, nameErr);
    });
    emailIn.addEventListener('input', () => {
      if (isEmailValid(emailIn.value.trim())) clearFieldError(emailIn, emailErr);
    });
    subjectIn.addEventListener('input', () => {
      if (subjectIn.value.trim() !== '') clearFieldError(subjectIn, subjectErr);
    });
    messageIn.addEventListener('input', () => {
      if (messageIn.value.trim() !== '') clearFieldError(messageIn, messageErr);
    });

    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      let isFormValid = true;

      // Validate Name
      if (nameIn.value.trim() === '') {
        setFieldError(nameIn, nameErr, 'Name cannot be blank');
        isFormValid = false;
      } else {
        clearFieldError(nameIn, nameErr);
      }

      // Validate Email
      const emailVal = emailIn.value.trim();
      if (emailVal === '') {
        setFieldError(emailIn, emailErr, 'Email cannot be blank');
        isFormValid = false;
      } else if (!isEmailValid(emailVal)) {
        setFieldError(emailIn, emailErr, 'Please provide a valid email format');
        isFormValid = false;
      } else {
        clearFieldError(emailIn, emailErr);
      }

      // Validate Subject
      if (subjectIn.value.trim() === '') {
        setFieldError(subjectIn, subjectErr, 'Subject cannot be blank');
        isFormValid = false;
      } else {
        clearFieldError(subjectIn, subjectErr);
      }

      // Validate Message
      if (messageIn.value.trim() === '') {
        setFieldError(messageIn, messageErr, 'Message content is required');
        isFormValid = false;
      } else {
        clearFieldError(messageIn, messageErr);
      }

      if (isFormValid) {
        // Disable submission button during loading simulation
        const originalBtnHTML = submitBtn.innerHTML;
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<i class="fas fa-circle-notch fa-spin"></i> Sending...';

        setTimeout(() => {
          submitBtn.innerHTML = '<i class="fas fa-check"></i> Sent!';
          formSuccessMsg.classList.add('show');
          contactForm.reset();

          // Reset button and success message state after a brief delay
          setTimeout(() => {
            submitBtn.disabled = false;
            submitBtn.innerHTML = originalBtnHTML;
            formSuccessMsg.classList.remove('show');
          }, 4000);
        }, 1200);
      }
    });
  }

  // ═══════════════════════════════ SCROLL STATE & BACK TO TOP ═════════════════════
  const navbar = document.getElementById('navbar');
  const backToTop = document.getElementById('backToTop');

  const onWindowScroll = () => {
    const currentScrollY = window.scrollY;

    // Toggle nav scroll appearance
    if (navbar) {
      if (currentScrollY > 45) {
        navbar.classList.add('scrolled');
      } else {
        navbar.classList.remove('scrolled');
      }
    }

    // Toggle Back to Top Button visibility
    if (backToTop) {
      if (currentScrollY > 350) {
        backToTop.classList.add('show');
      } else {
        backToTop.classList.remove('show');
      }
    }
  };

  window.addEventListener('scroll', onWindowScroll);
  onWindowScroll(); // Initialize on page ready

  if (backToTop) {
    backToTop.addEventListener('click', () => {
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    });
  }
});
