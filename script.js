/**
 * Rupa Madagala — Portfolio Interactive Script
 * Pure Vanilla JavaScript (ES6+), Zero External Libraries
 */

(function () {
  "use strict";

  const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  const prefersReducedMotion = () => motionQuery.matches;

  /* ========================================================================
     1. Project Detail Data (Used by Modal & Dedicated Detail Tabs)
     ======================================================================== */
  const PROJECT_DATA = {
    warehouse: {
      badge: "Project 01 · ESP32 & IoT",
      title: "Smart Warehouse Monitoring System Using ESP32",
      summary:
        "A connected monitoring prototype built on the ESP32 microcontroller to track storage environment conditions and notify operators when readings cross safe thresholds.",
      highlights: [
        "Samples environmental and safety sensor inputs using ESP32 GPIO and ADC peripherals.",
        "Evaluates threshold anomalies locally in firmware for fast alert triggering.",
        "Transmits real-time telemetry updates over Wi-Fi for centralized visibility."
      ],
      tags: ["ESP32", "IoT", "Embedded C/C++", "Sensor Interfacing", "Wi-Fi Telemetry"],
      detailId: "detail-warehouse"
    },
    "fpga-robot": {
      badge: "Project 02 · FPGA Hardware Design",
      title: "Fire Fighting Robot Using 1K LUT FPGA",
      summary:
        "An autonomous fire-detection and suppression robot powered by compact digital hardware logic implemented within a 1K LUT FPGA architecture.",
      highlights: [
        "Synthesizes deterministic finite-state control logic within a tight 1K LUT resource budget.",
        "Processes hazard detection inputs in parallel for low-latency actuator response.",
        "Coordinates robot navigation and suppression control directly from FPGA hardware."
      ],
      tags: ["1K LUT FPGA", "Digital VLSI Logic", "Hardware State Machine", "Robotics"],
      detailId: "detail-fpga-robot"
    },
    firetrace: {
      badge: "Project 03 · Distributed Safety Network",
      title: "FIRETRACE – Intelligent Distributed Fire Intelligence and Emergency Response Network",
      summary:
        "A multi-node fire intelligence and alerting network engineered to detect localized hazards across distributed zones and accelerate emergency response coordination.",
      highlights: [
        "Uses distributed sensing nodes to provide zone-specific hazard awareness rather than single-point alarms.",
        "Combines edge-level verification with structured alert propagation.",
        "Designed to support faster decision-making and situational clarity during fire emergencies."
      ],
      tags: ["Distributed IoT", "ESP32", "Embedded Systems", "Emergency Response"],
      detailId: "detail-firetrace"
    },
    "street-light": {
      badge: "Project 04 · Smart Infrastructure",
      title: "Smart Street Light Using ESP32",
      summary:
        "An automated energy-efficient street lighting controller using the ESP32 to adapt illumination based on ambient light and presence detection.",
      highlights: [
        "Automates switching based on real-time ambient light and motion/presence inputs.",
        "Reduces unnecessary power consumption during low-activity periods.",
        "Supports connected diagnostics and scalable control across roadway segments."
      ],
      tags: ["ESP32", "Embedded C", "Smart Automation", "Energy Efficiency"],
      detailId: "detail-street-light"
    }
  };

  /* ========================================================================
     2. Typing Text Animation
     ======================================================================== */
  function initTypingEffect() {
    const typingEl = document.getElementById("typing-text");
    if (!typingEl) return;

    const phrases = [
      "Embedded Systems",
      "Internet of Things",
      "FPGA Design",
      "Digital VLSI"
    ];

    if (prefersReducedMotion()) {
      typingEl.textContent = phrases[0];
      return;
    }

    let phraseIndex = 0;
    let charIndex = phrases[0].length;
    let isDeleting = true;
    let timerId = null;

    function tick() {
      const currentPhrase = phrases[phraseIndex];

      if (isDeleting) {
        charIndex -= 1;
        typingEl.textContent = currentPhrase.slice(0, charIndex);

        if (charIndex <= 0) {
          isDeleting = false;
          phraseIndex = (phraseIndex + 1) % phrases.length;
          timerId = window.setTimeout(tick, 320);
          return;
        }
        timerId = window.setTimeout(tick, 42);
      } else {
        charIndex += 1;
        typingEl.textContent = currentPhrase.slice(0, charIndex);

        if (charIndex >= currentPhrase.length) {
          isDeleting = true;
          timerId = window.setTimeout(tick, 1800);
          return;
        }
        timerId = window.setTimeout(tick, 75);
      }
    }

    // Start after brief initial pause showing first phrase
    timerId = window.setTimeout(tick, 1600);

    motionQuery.addEventListener("change", (event) => {
      if (event.matches && timerId) {
        window.clearTimeout(timerId);
        typingEl.textContent = phrases[0];
      }
    });
  }

  /* ========================================================================
     3. Scroll-Triggered Reveal Animations
     ======================================================================== */
  function initScrollReveal() {
    const revealEls = document.querySelectorAll(".reveal");
    if (!revealEls.length) return;

    if (prefersReducedMotion() || !("IntersectionObserver" in window)) {
      revealEls.forEach((el) => el.classList.add("revealed"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const delay = Number(entry.target.dataset.delay || 0);
          if (delay > 0) {
            entry.target.style.transitionDelay = `${delay}ms`;
          }
          entry.target.classList.add("revealed");
          obs.unobserve(entry.target);
        });
      },
      {
        threshold: 0.12,
        rootMargin: "0px 0px -40px 0px"
      }
    );

    revealEls.forEach((el) => observer.observe(el));
  }

  /* ========================================================================
     4. Animated Navigation Indicator, Scroll Spy & Back-to-Top
     ======================================================================== */
  function initNavigationAndScroll() {
    const header = document.getElementById("site-header");
    const progressBar = document.getElementById("scroll-progress");
    const backToTopBtn = document.getElementById("back-to-top");
    const navList = document.getElementById("nav-list");
    const navIndicator = document.getElementById("nav-indicator");
    const desktopLinks = Array.from(document.querySelectorAll(".nav-link"));
    const mobileLinks = Array.from(document.querySelectorAll(".mobile-nav-link"));
    const sections = Array.from(document.querySelectorAll("main section[id]"));

    let activeSectionId = "hero";

    function moveIndicatorTo(linkEl) {
      if (!navList || !navIndicator || !linkEl) return;
      const listRect = navList.getBoundingClientRect();
      const linkRect = linkEl.getBoundingClientRect();
      if (linkRect.width === 0) return;

      const offsetX = linkRect.left - listRect.left - navList.clientLeft;
      navIndicator.style.width = `${linkRect.width}px`;
      navIndicator.style.transform = `translateX(${offsetX}px)`;
      navIndicator.style.opacity = "1";
    }

    function setActiveNav(sectionId) {
      activeSectionId = sectionId;
      let activeDesktopLink = null;

      desktopLinks.forEach((link) => {
        const isMatch = link.dataset.section === sectionId;
        link.classList.toggle("active", isMatch);
        if (isMatch) activeDesktopLink = link;
      });

      mobileLinks.forEach((link) => {
        link.classList.toggle("active", link.dataset.section === sectionId);
      });

      if (activeDesktopLink) {
        moveIndicatorTo(activeDesktopLink);
      }
    }

    // Hover preview on desktop nav indicator
    desktopLinks.forEach((link) => {
      link.addEventListener("mouseenter", () => moveIndicatorTo(link));
    });

    if (navList) {
      navList.addEventListener("mouseleave", () => {
        const current = desktopLinks.find((l) => l.dataset.section === activeSectionId);
        if (current) moveIndicatorTo(current);
      });
    }

    // Scroll handler using requestAnimationFrame
    let ticking = false;
    function updateOnScroll() {
      const scrollY = window.scrollY || window.pageYOffset;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? Math.min(100, (scrollY / docHeight) * 100) : 0;

      if (progressBar) {
        progressBar.style.width = `${progress}%`;
      }
      if (header) {
        header.classList.toggle("scrolled", scrollY > 16);
      }
      if (backToTopBtn) {
        backToTopBtn.classList.toggle("visible", scrollY > 420);
      }

      // Determine active section
      const triggerLine = scrollY + (header ? header.offsetHeight : 76) + 90;
      let currentId = sections[0] ? sections[0].id : "hero";

      for (const section of sections) {
        if (section.offsetTop <= triggerLine) {
          currentId = section.id;
        }
      }

      // Ensure bottom of page highlights contact section
      if (window.innerHeight + scrollY >= document.documentElement.scrollHeight - 24) {
        currentId = "contact";
      }

      if (currentId !== activeSectionId) {
        setActiveNav(currentId);
      }
      ticking = false;
    }

    window.addEventListener(
      "scroll",
      () => {
        if (!ticking) {
          window.requestAnimationFrame(updateOnScroll);
          ticking = true;
        }
      },
      { passive: true }
    );

    window.addEventListener("resize", () => {
      const current = desktopLinks.find((l) => l.dataset.section === activeSectionId);
      if (current) moveIndicatorTo(current);
    });

    if (backToTopBtn) {
      backToTopBtn.addEventListener("click", () => {
        window.scrollTo({
          top: 0,
          behavior: prefersReducedMotion() ? "auto" : "smooth"
        });
      });
    }

    // Initial placement once fonts/layout settle
    window.requestAnimationFrame(() => {
      setActiveNav("hero");
      updateOnScroll();
    });
  }

  /* ========================================================================
     5. Mobile Navigation Drawer
     ======================================================================== */
  function initMobileMenu() {
    const toggleBtn = document.getElementById("menu-toggle");
    const mobileNav = document.getElementById("mobile-nav");
    const backdrop = document.getElementById("mobile-nav-backdrop");
    const links = document.querySelectorAll(".mobile-nav-link");

    if (!toggleBtn || !mobileNav || !backdrop) return;

    function openMenu() {
      toggleBtn.setAttribute("aria-expanded", "true");
      mobileNav.hidden = false;
      backdrop.hidden = false;
      window.requestAnimationFrame(() => {
        mobileNav.classList.add("open");
        backdrop.classList.add("open");
      });
      document.body.style.overflow = "hidden";
    }

    function closeMenu() {
      toggleBtn.setAttribute("aria-expanded", "false");
      mobileNav.classList.remove("open");
      backdrop.classList.remove("open");
      document.body.style.overflow = "";

      window.setTimeout(() => {
        if (toggleBtn.getAttribute("aria-expanded") === "false") {
          mobileNav.hidden = true;
          backdrop.hidden = true;
        }
      }, 240);
    }

    toggleBtn.addEventListener("click", () => {
      const isExpanded = toggleBtn.getAttribute("aria-expanded") === "true";
      if (isExpanded) {
        closeMenu();
      } else {
        openMenu();
      }
    });

    backdrop.addEventListener("click", closeMenu);
    links.forEach((link) => link.addEventListener("click", closeMenu));

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && toggleBtn.getAttribute("aria-expanded") === "true") {
        closeMenu();
        toggleBtn.focus();
      }
    });
  }

  /* ========================================================================
     6. Technical Skills Filtering
     ======================================================================== */
  function initSkillFilters() {
    const filterButtons = document.querySelectorAll(".filter-btn");
    const skillCards = document.querySelectorAll(".skill-card");

    if (!filterButtons.length || !skillCards.length) return;

    filterButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const selected = btn.dataset.filter;

        filterButtons.forEach((b) => {
          const isActive = b === btn;
          b.classList.toggle("active", isActive);
          b.setAttribute("aria-selected", String(isActive));
        });

        skillCards.forEach((card) => {
          const matches = selected === "all" || card.dataset.category === selected;
          card.classList.toggle("is-hidden", !matches);
          if (matches) {
            card.classList.add("revealed");
          }
        });
      });
    });
  }

  /* ========================================================================
     7. Dedicated Project Detail Tabs & Project Modal
     ======================================================================== */
  function initProjects() {
    const detailTabs = document.querySelectorAll(".detail-tab");
    const detailPanels = document.querySelectorAll(".detail-panel");
    const anchorLinks = document.querySelectorAll(".project-anchor-link");

    function activateDetailTab(targetId) {
      detailTabs.forEach((tab) => {
        const isMatch = tab.dataset.detailTarget === targetId;
        tab.classList.toggle("active", isMatch);
        tab.setAttribute("aria-selected", String(isMatch));
      });

      detailPanels.forEach((panel) => {
        const isMatch = panel.id === targetId;
        panel.classList.toggle("active", isMatch);
        panel.hidden = !isMatch;
      });
    }

    detailTabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        activateDetailTab(tab.dataset.detailTarget);
      });
    });

    // Clicking "Read Architecture ->" activates the matching detail panel & scrolls smoothly
    anchorLinks.forEach((link) => {
      link.addEventListener("click", (event) => {
        const href = link.getAttribute("href");
        if (!href || !href.startsWith("#detail-")) return;
        event.preventDefault();
        const targetId = href.slice(1);
        activateDetailTab(targetId);

        const detailsSection = document.getElementById("project-details");
        if (detailsSection) {
          detailsSection.scrollIntoView({
            behavior: prefersReducedMotion() ? "auto" : "smooth",
            block: "start"
          });
        }
      });
    });

    // Modal handling
    const modal = document.getElementById("project-modal");
    const modalBackdrop = document.getElementById("modal-backdrop");
    const modalClose = document.getElementById("modal-close");
    const modalDone = document.getElementById("modal-done-btn");
    const modalContactBtn = document.getElementById("modal-contact-btn");
    const modalBadge = document.getElementById("modal-badge");
    const modalTitle = document.getElementById("modal-title");
    const modalSummary = document.getElementById("modal-summary");
    const modalHighlights = document.getElementById("modal-highlights");
    const modalTags = document.getElementById("modal-tags");
    const openButtons = document.querySelectorAll(".open-project-modal");

    if (!modal) return;

    let lastFocusedEl = null;

    function openModal(projectId) {
      const data = PROJECT_DATA[projectId];
      if (!data) return;

      lastFocusedEl = document.activeElement;
      modalBadge.textContent = data.badge;
      modalTitle.textContent = data.title;
      modalSummary.textContent = data.summary;

      modalHighlights.innerHTML = "";
      data.highlights.forEach((item) => {
        const li = document.createElement("li");
        li.textContent = item;
        modalHighlights.appendChild(li);
      });

      modalTags.innerHTML = "";
      data.tags.forEach((tag) => {
        const span = document.createElement("span");
        span.textContent = tag;
        modalTags.appendChild(span);
      });

      if (modalContactBtn) {
        modalContactBtn.dataset.projectTitle = data.title;
      }

      modal.hidden = false;
      document.body.style.overflow = "hidden";
      if (modalClose) modalClose.focus();
    }

    function closeModal() {
      modal.hidden = true;
      document.body.style.overflow = "";
      if (lastFocusedEl && typeof lastFocusedEl.focus === "function") {
        lastFocusedEl.focus();
      }
    }

    openButtons.forEach((btn) => {
      btn.addEventListener("click", () => openModal(btn.dataset.projectId));
    });

    if (modalBackdrop) modalBackdrop.addEventListener("click", closeModal);
    if (modalClose) modalClose.addEventListener("click", closeModal);
    if (modalDone) modalDone.addEventListener("click", closeModal);

    if (modalContactBtn) {
      modalContactBtn.addEventListener("click", () => {
        const subjectInput = document.getElementById("contact-subject");
        const title = modalContactBtn.dataset.projectTitle;
        if (subjectInput && title) {
          subjectInput.value = `Inquiry regarding ${title}`;
        }
        closeModal();
      });
    }

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !modal.hidden) {
        closeModal();
      }
    });
  }

  /* ========================================================================
     8. Toast & Clipboard Copy
     ======================================================================== */
  let toastTimer = null;
  function showToast(message) {
    const toast = document.getElementById("toast");
    if (!toast) return;

    toast.textContent = message;
    toast.hidden = false;
    window.requestAnimationFrame(() => toast.classList.add("show"));

    if (toastTimer) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toast.classList.remove("show");
      window.setTimeout(() => {
        toast.hidden = true;
      }, 240);
    }, 2400);
  }

  function initCopyButtons() {
    const copyButtons = document.querySelectorAll(".copy-btn");
    copyButtons.forEach((btn) => {
      btn.addEventListener("click", async () => {
        const text = btn.dataset.copy;
        if (!text) return;

        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(text);
          } else {
            const temp = document.createElement("textarea");
            temp.value = text;
            temp.setAttribute("readonly", "");
            temp.style.position = "absolute";
            temp.style.left = "-9999px";
            document.body.appendChild(temp);
            temp.select();
            document.execCommand("copy");
            document.body.removeChild(temp);
          }
          showToast(`Copied: ${text}`);
        } catch {
          showToast("Copy failed — please copy manually.");
        }
      });
    });
  }

  /* ========================================================================
     9. Contact Form Frontend Validation & Mail Compose
     ======================================================================== */
  function initContactForm() {
    const form = document.getElementById("contact-form");
    if (!form) return;

    const nameInput = document.getElementById("contact-name");
    const emailInput = document.getElementById("contact-email");
    const subjectInput = document.getElementById("contact-subject");
    const messageInput = document.getElementById("contact-message");
    const charCounter = document.getElementById("char-counter");
    const formStatus = document.getElementById("form-status");

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    const touched = new Set();

    function setFieldState(input, errorId, message) {
      const group = input.closest(".form-group");
      const errorEl = document.getElementById(errorId);
      if (!group || !errorEl) return true;

      if (message) {
        group.classList.add("has-error");
        group.classList.remove("is-valid");
        errorEl.textContent = message;
        input.setAttribute("aria-invalid", "true");
        return false;
      }

      group.classList.remove("has-error");
      group.classList.add("is-valid");
      errorEl.textContent = "";
      input.setAttribute("aria-invalid", "false");
      return true;
    }

    function validateField(input) {
      const value = input.value.trim();

      if (input === nameInput) {
        if (!value) return setFieldState(input, "error-name", "Please enter your name.");
        if (value.length < 2) return setFieldState(input, "error-name", "Name must be at least 2 characters.");
        return setFieldState(input, "error-name", "");
      }

      if (input === emailInput) {
        if (!value) return setFieldState(input, "error-email", "Please enter your email address.");
        if (!emailRegex.test(value)) return setFieldState(input, "error-email", "Please enter a valid email address.");
        return setFieldState(input, "error-email", "");
      }

      if (input === subjectInput) {
        if (!value) return setFieldState(input, "error-subject", "Please enter a subject.");
        if (value.length < 3) return setFieldState(input, "error-subject", "Subject must be at least 3 characters.");
        return setFieldState(input, "error-subject", "");
      }

      if (input === messageInput) {
        if (!value) return setFieldState(input, "error-message", "Please enter a message.");
        if (value.length < 10) return setFieldState(input, "error-message", "Message should be at least 10 characters.");
        return setFieldState(input, "error-message", "");
      }

      return true;
    }

    [nameInput, emailInput, subjectInput, messageInput].forEach((input) => {
      input.addEventListener("blur", () => {
        touched.add(input.id);
        validateField(input);
      });

      input.addEventListener("input", () => {
        if (input === messageInput && charCounter) {
          charCounter.textContent = `${messageInput.value.length} / 500`;
        }
        if (touched.has(input.id)) {
          validateField(input);
        }
      });
    });

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      [nameInput, emailInput, subjectInput, messageInput].forEach((el) => touched.add(el.id));

      const isValid =
        validateField(nameInput) &
        validateField(emailInput) &
        validateField(subjectInput) &
        validateField(messageInput);

      if (!isValid) {
        const firstInvalid = form.querySelector(".has-error input, .has-error textarea");
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      const name = nameInput.value.trim();
      const email = emailInput.value.trim();
      const subject = subjectInput.value.trim();
      const message = messageInput.value.trim();

      const mailtoBody = `Name: ${name}\nReply-To: ${email}\n\n${message}`;
      const mailtoHref = `mailto:rupamadagala18@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(mailtoBody)}`;

      formStatus.hidden = false;
      formStatus.innerHTML = "";

      const textNode = document.createTextNode(
        `Thank you, ${name}! Your message is validated and ready. `
      );
      const mailLink = document.createElement("a");
      mailLink.href = mailtoHref;
      mailLink.textContent = "Open in your email app";

      const suffixNode = document.createTextNode(" to send directly to rupamadagala18@gmail.com.");
      formStatus.appendChild(textNode);
      formStatus.appendChild(mailLink);
      formStatus.appendChild(suffixNode);

      showToast("Message validated — ready to send via email app.");
    });
  }

  /* ========================================================================
     10. Resume Print / PDF & Full-Screen Modal
     ======================================================================== */
  function initResume() {
    const resumeSheet = document.getElementById("resume-sheet");
    const printBtn = document.getElementById("print-resume-btn");
    const openModalBtn = document.getElementById("open-resume-modal-btn");
    const modal = document.getElementById("resume-modal");
    const modalBackdrop = document.getElementById("resume-modal-backdrop");
    const modalCloseBtn = document.getElementById("resume-modal-close");
    const modalPrintBtn = document.getElementById("modal-print-resume-btn");
    const modalBody = document.getElementById("resume-modal-body");

    if (!resumeSheet) return;

    let lastFocusedEl = null;

    function openResumeModal() {
      if (!modal || !modalBody) return;
      lastFocusedEl = document.activeElement;
      modalBody.innerHTML = "";
      const clonedSheet = resumeSheet.cloneNode(true);
      clonedSheet.removeAttribute("id");
      clonedSheet.classList.add("revealed");
      modalBody.appendChild(clonedSheet);

      modal.hidden = false;
      document.body.style.overflow = "hidden";
      if (modalCloseBtn) modalCloseBtn.focus();
    }

    function closeResumeModal() {
      if (!modal) return;
      modal.hidden = true;
      document.body.style.overflow = "";
      if (lastFocusedEl && typeof lastFocusedEl.focus === "function") {
        lastFocusedEl.focus();
      }
    }

    function handlePrint() {
      if (modal && !modal.hidden) {
        closeResumeModal();
      }
      window.print();
    }

    if (printBtn) printBtn.addEventListener("click", handlePrint);
    if (modalPrintBtn) modalPrintBtn.addEventListener("click", handlePrint);
    if (openModalBtn) openModalBtn.addEventListener("click", openResumeModal);
    if (modalBackdrop) modalBackdrop.addEventListener("click", closeResumeModal);
    if (modalCloseBtn) modalCloseBtn.addEventListener("click", closeResumeModal);

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && modal && !modal.hidden) {
        closeResumeModal();
      }
    });
  }

  /* ========================================================================
     11. Footer Year & Initialization
     ======================================================================== */
  function initFooterYear() {
    const yearEl = document.getElementById("current-year");
    if (yearEl) {
      yearEl.textContent = String(new Date().getFullYear());
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    initTypingEffect();
    initScrollReveal();
    initNavigationAndScroll();
    initMobileMenu();
    initSkillFilters();
    initProjects();
    initCopyButtons();
    initContactForm();
    initResume();
    initFooterYear();
  });
})();
