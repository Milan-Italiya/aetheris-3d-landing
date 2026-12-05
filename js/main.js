/**
 * UI Interactions, Navigation, Scroll Reveals, Counter Animation, and Form Handling
 */
(function () {
  // Set current year in footer
  const yearEl = document.getElementById("year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // Sticky navbar background on scroll
  const navbar = document.getElementById("navbar");
  function syncNavbar() {
    if (!navbar) return;
    navbar.classList.toggle("scrolled", window.scrollY > 24);
  }
  window.addEventListener("scroll", syncNavbar, { passive: true });
  syncNavbar();

  // Mobile navigation drawer
  const menuToggle = document.getElementById("menu-toggle");
  const navLinks = document.getElementById("nav-links");
  if (menuToggle && navLinks) {
    menuToggle.addEventListener("click", () => {
      const isOpen = navLinks.classList.toggle("open");
      menuToggle.setAttribute("aria-expanded", String(isOpen));
    });

    navLinks.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        navLinks.classList.remove("open");
        menuToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // Three.js scene mode switcher chips
  const modeChips = document.querySelectorAll(".chip[data-mode]");
  modeChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      modeChips.forEach((btn) => btn.classList.remove("active"));
      chip.classList.add("active");

      const mode = chip.getAttribute("data-mode");
      if (window.AetherisScene && typeof window.AetherisScene.setMode === "function") {
        window.AetherisScene.setMode(mode);
      }
    });
  });

  // Intersection Observer for reveal animations and metric counters
  const revealItems = document.querySelectorAll(".reveal");
  const metricValues = document.querySelectorAll(".metric-value[data-target]");
  const animatedCounters = new WeakSet();

  function animateCounter(el) {
    if (animatedCounters.has(el)) return;
    animatedCounters.add(el);

    const target = Number(el.getAttribute("data-target")) || 0;
    const suffix = el.getAttribute("data-suffix") || "";

    if (target === 0) {
      el.textContent = "0" + suffix;
      return;
    }

    const duration = 1100;
    const start = performance.now();

    function step(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(target * eased);
      el.textContent = current.toLocaleString() + suffix;

      if (progress < 1) {
        requestAnimationFrame(step);
      }
    }

    requestAnimationFrame(step);
  }

  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14 }
    );

    revealItems.forEach((item) => revealObserver.observe(item));

    const metricObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.4 }
    );

    metricValues.forEach((metric) => metricObserver.observe(metric));
  } else {
    revealItems.forEach((item) => item.classList.add("is-visible"));
    metricValues.forEach(animateCounter);
  }

  // Waitlist / Contact Form Validation
  const ctaForm = document.getElementById("cta-form");
  const emailInput = document.getElementById("email-input");
  const formStatus = document.getElementById("form-status");

  if (ctaForm && emailInput && formStatus) {
    ctaForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const email = emailInput.value.trim();
      const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

      if (!emailValid) {
        formStatus.textContent = "Please enter a valid email address.";
        formStatus.classList.add("error");
        emailInput.focus();
        return;
      }

      formStatus.classList.remove("error");
      formStatus.textContent = `Thanks! Starter access details have been queued for ${email}.`;
      ctaForm.reset();
    });
  }
})();
