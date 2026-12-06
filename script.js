"use strict";

const cinematicIntro = document.querySelector(".cinematic-intro");
const cinemaSkipButton = document.querySelector(".cinema-skip");
const replayIntroButton = document.querySelector(".watch-intro");
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

if (cinematicIntro && cinemaSkipButton && replayIntroButton) {
  const finishCinematicIntro = () => {
    cinematicIntro.classList.remove("is-playing");
    cinematicIntro.classList.add("is-finished");
    cinematicIntro.setAttribute("aria-hidden", "true");
    document.body.classList.remove("cinema-playing");
  };

  if (prefersReducedMotion.matches) {
    finishCinematicIntro();
  } else {
    document.body.classList.add("cinema-playing");

    prefersReducedMotion.addEventListener("change", (event) => {
      if (event.matches) finishCinematicIntro();
    });

    cinematicIntro.addEventListener("animationend", (event) => {
      if (event.target === cinematicIntro && event.animationName === "cinema-cut-to-black") {
        finishCinematicIntro();
      }
    });

    cinemaSkipButton.addEventListener("click", finishCinematicIntro);

    replayIntroButton.addEventListener("click", () => {
      cinematicIntro.classList.remove("is-finished", "is-dismissed", "is-playing");
      cinematicIntro.setAttribute("aria-hidden", "false");
      document.body.classList.add("cinema-playing");
      void cinematicIntro.offsetWidth;
      cinematicIntro.classList.add("is-playing");
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && cinematicIntro.classList.contains("is-playing")) {
        finishCinematicIntro();
      }
    });
  }
}

const menuToggle = document.querySelector(".menu-toggle");
const navigation = document.querySelector("#primary-navigation");
const siteHeader = document.querySelector(".site-header");
const navigationLinks = Array.from(document.querySelectorAll(".nav-link"));

function setMenuOpen(isOpen) {
  if (!menuToggle || !navigation) return;

  menuToggle.setAttribute("aria-expanded", String(isOpen));
  navigation.classList.toggle("is-open", isOpen);
}

if (menuToggle && navigation) {
  menuToggle.addEventListener("click", () => {
    const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
    setMenuOpen(!isOpen);
  });

  navigation.addEventListener("click", (event) => {
    if (event.target instanceof Element && event.target.closest("a")) {
      setMenuOpen(false);
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") setMenuOpen(false);
  });

  document.addEventListener("click", (event) => {
    if (
      menuToggle.getAttribute("aria-expanded") === "true" &&
      siteHeader &&
      event.target instanceof Node &&
      !siteHeader.contains(event.target)
    ) {
      setMenuOpen(false);
    }
  });
}

const revealElements = document.querySelectorAll(
  ".hero-copy, .about-portrait, .about-heading, .about-story, .skill-card, .tool-strip, .projects-heading, .project-card, .contact-copy, .contact-card, .site-footer"
);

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
    { threshold: 0.15 }
  );

  document.documentElement.classList.add("js-enabled");
  revealElements.forEach((element) => {
    element.classList.add("reveal");
    revealObserver.observe(element);
  });
} else {
  revealElements.forEach((element) => element.classList.add("is-visible"));
}

const observedSections = navigationLinks
  .map((link) => document.querySelector(link.getAttribute("href")))
  .filter((section) => section instanceof HTMLElement);

if ("IntersectionObserver" in window && observedSections.length > 0) {
  const activeSectionObserver = new IntersectionObserver(
    (entries) => {
      const currentSection = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

      if (!currentSection) return;

      navigationLinks.forEach((link) => {
        const isCurrent = link.hash === `#${currentSection.target.id}`;
        link.classList.toggle("active", isCurrent);

        if (isCurrent) {
          link.setAttribute("aria-current", "location");
        } else {
          link.removeAttribute("aria-current");
        }
      });
    },
    { rootMargin: "-20% 0px -60% 0px", threshold: [0, 0.2, 0.5, 1] }
  );

  observedSections.forEach((section) => activeSectionObserver.observe(section));
}

const currentYear = document.querySelector("#current-year");
if (currentYear) {
  currentYear.textContent = String(new Date().getFullYear());
}

const themeToggle = document.querySelector(".theme-toggle");
const savedTheme = localStorage.getItem("portfolio-theme");
const preferredTheme = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
const initialTheme = savedTheme === "dark" || savedTheme === "light" ? savedTheme : preferredTheme;

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  if (themeToggle) {
    themeToggle.setAttribute("aria-label", theme === "dark" ? "Switch to light mode" : "Switch to dark mode");
    themeToggle.setAttribute("aria-pressed", String(theme === "dark"));
  }
}

applyTheme(initialTheme);

if (themeToggle) {
  themeToggle.addEventListener("click", () => {
    const nextTheme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    applyTheme(nextTheme);
    localStorage.setItem("portfolio-theme", nextTheme);
  });
}

const contactForm = document.querySelector(".contact-form");
if (contactForm) {
  contactForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const formData = new FormData(contactForm);
    const name = String(formData.get("name") || "").trim();
    const email = String(formData.get("email") || "").trim();
    const message = String(formData.get("message") || "").trim();
    const subject = encodeURIComponent(`Portfolio enquiry from ${name}`);
    const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\n${message}`);
    window.location.href = `mailto:hs5772057@gmail.com?subject=${subject}&body=${body}`;
  });
}

const copyEmailButton = document.querySelector(".copy-email");
if (copyEmailButton) {
  copyEmailButton.addEventListener("click", async () => {
    const email = copyEmailButton.dataset.email;
    const copyEmailLabel = copyEmailButton.querySelector(".copy-email-label");
    if (!email || !copyEmailLabel) return;

    try {
      await navigator.clipboard.writeText(email);
      copyEmailLabel.textContent = "Copied!";
      window.setTimeout(() => {
        copyEmailLabel.textContent = "Copy email";
      }, 1800);
    } catch {
      window.location.href = `mailto:${email}`;
    }
  });
}

const scrollProgress = document.querySelector(".scroll-progress span");

function updateScrollProgress() {
  if (!scrollProgress) return;

  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  const progress = scrollable > 0 ? window.scrollY / scrollable : 0;
  scrollProgress.style.transform = `scaleX(${Math.min(1, Math.max(0, progress))})`;
}

updateScrollProgress();
window.addEventListener("scroll", updateScrollProgress, { passive: true });
window.addEventListener("resize", updateScrollProgress);

const heroArt = document.querySelector(".hero-art");
const showcaseWindow = document.querySelector(".showcase-window");
const finePointer = window.matchMedia("(pointer: fine)");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

if (heroArt && showcaseWindow && finePointer.matches && !reducedMotion.matches) {
  heroArt.addEventListener("pointermove", (event) => {
    const bounds = heroArt.getBoundingClientRect();
    const relativeX = (event.clientX - bounds.left) / bounds.width - 0.5;
    const relativeY = (event.clientY - bounds.top) / bounds.height - 0.5;

    showcaseWindow.style.setProperty("--tilt-x", `${relativeX * 10}px`);
    showcaseWindow.style.setProperty("--tilt-y", `${relativeY * 8}px`);
  });

  heroArt.addEventListener("pointerleave", () => {
    showcaseWindow.style.setProperty("--tilt-x", "0px");
    showcaseWindow.style.setProperty("--tilt-y", "0px");
  });
}

