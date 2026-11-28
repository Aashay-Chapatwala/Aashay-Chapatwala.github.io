const body = document.body;
const themeToggle = document.querySelector(".theme-toggle");
const menuToggle = document.querySelector(".menu-toggle");
const navigation = document.querySelector(".primary-nav");
const yearLabel = document.querySelector("#current-year");
const root = document.documentElement;

yearLabel.textContent = new Date().getFullYear();

const robotImage = document.querySelector(".hero-robot");
const robotStillSource = document.querySelector(".hero-art source");
const animationToggle = document.querySelector(".animation-toggle");
const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
animationToggle.hidden = motionPreference.matches;

function updateRobotArt() {
  const suffix = root.dataset.theme === "dark" ? "-dark" : "";
  const still = `./docs/img/curious-robot${suffix}.png`;
  const paused = animationToggle.getAttribute("aria-pressed") === "true";
  const next = paused ? still : `./docs/img/curious-robot${suffix}.gif`;
  // Only touch the sources when they change, so the GIF does not restart on every theme sync.
  if (robotStillSource.getAttribute("srcset") !== still) robotStillSource.srcset = still;
  if (robotImage.getAttribute("src") !== next) robotImage.src = next;
}

animationToggle.addEventListener("click", () => {
  const paused = animationToggle.getAttribute("aria-pressed") !== "true";
  animationToggle.setAttribute("aria-pressed", String(paused));
  animationToggle.textContent = paused ? "Play animation" : "Pause animation";
  updateRobotArt();
});
motionPreference.addEventListener("change", () => {
  animationToggle.hidden = motionPreference.matches;
});

let themeOverride = null;
let themeTimer;

function syncThemeWithLocalTime() {
  const now = new Date();
  const hour = now.getHours();
  const scheduledTheme = hour >= 6 && hour < 18 ? "light" : "dark";
  root.dataset.theme = themeOverride || scheduledTheme;

  const nextChange = new Date(now);
  if (hour < 6) {
    nextChange.setHours(6, 0, 0, 0);
  } else if (hour < 18) {
    nextChange.setHours(18, 0, 0, 0);
  } else {
    nextChange.setDate(nextChange.getDate() + 1);
    nextChange.setHours(6, 0, 0, 0);
  }

  clearTimeout(themeTimer);
  themeTimer = setTimeout(() => {
    themeOverride = null;
    syncThemeWithLocalTime();
  }, Math.max(1000, nextChange.getTime() - now.getTime()));
  updateThemeLabel();
}

function updateThemeLabel() {
  const isDark = root.dataset.theme === "dark";
  const logoPath = isDark ? "./docs/img/aashay-mark-dark.svg" : "./docs/img/aashay-mark.svg";
  document.querySelectorAll(".brand-icon").forEach((logo) => {
    logo.src = logoPath;
  });
  document.querySelector('link[rel="icon"]').href = logoPath;
  document.querySelector('meta[name="theme-color"]').content = isDark ? "#171d1a" : "#f6f5f0";
  themeToggle.setAttribute("aria-label", `Switch to ${isDark ? "light" : "dark"} theme`);
  themeToggle.setAttribute("aria-pressed", String(isDark));
  updateRobotArt();
}

syncThemeWithLocalTime();
themeToggle.addEventListener("click", () => {
  themeOverride = root.dataset.theme === "dark" ? "light" : "dark";
  root.dataset.theme = themeOverride;
  updateThemeLabel();
});

document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible") {
    themeOverride = null;
    syncThemeWithLocalTime();
  }
});
window.addEventListener("focus", () => {
  themeOverride = null;
  syncThemeWithLocalTime();
});

menuToggle.addEventListener("click", () => {
  const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "Open navigation" : "Close navigation");
  navigation.classList.toggle("is-open", !isOpen);
});

navigation.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    navigation.classList.remove("is-open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation");
  });
});

document.querySelectorAll(".details-toggle").forEach((toggle) => {
  toggle.addEventListener("click", () => {
    const expanded = toggle.getAttribute("aria-expanded") === "true";
    const details = toggle.nextElementSibling;
    toggle.setAttribute("aria-expanded", String(!expanded));
    details.hidden = expanded;
    toggle.querySelector(".toggle-icon").textContent = expanded ? "+" : "−";
    toggle.closest(".timeline-item").classList.toggle("is-open", !expanded);
  });
});

const skillCards = [...document.querySelectorAll(".skill-card")];
const skillCount = document.querySelector('.filter-chip[data-filter="all"] span');
if (skillCount) skillCount.textContent = skillCards.length;
document.querySelectorAll(".filter-chip").forEach((filter) => {
  filter.addEventListener("click", () => {
    const category = filter.dataset.filter;
    document.querySelectorAll(".filter-chip").forEach((chip) => {
      const active = chip === filter;
      chip.classList.toggle("is-active", active);
      chip.setAttribute("aria-pressed", String(active));
    });
    skillCards.forEach((card) => {
      card.hidden = category !== "all" && card.dataset.category !== category;
    });
  });
});

const revealTargets = document.querySelectorAll(
  ".section-heading, .about-content, .timeline-item, .skill-card, .credential-row, .education-card, .recommendation-grid blockquote, .contact-content"
);
if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  body.classList.add("js-ready");
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  revealTargets.forEach((target) => {
    target.classList.add("reveal");
    revealObserver.observe(target);
  });
}

const sectionLinks = [...document.querySelectorAll('.primary-nav a[href^="#"]')];
const sections = sectionLinks
  .map((link) => document.querySelector(link.getAttribute("href")))
  .filter(Boolean);
if ("IntersectionObserver" in window) {
  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      sectionLinks.forEach((link) => {
        if (link.getAttribute("href") === `#${entry.target.id}`) {
          link.setAttribute("aria-current", "location");
        } else {
          link.removeAttribute("aria-current");
        }
      });
    });
  }, { rootMargin: "-30% 0px -60% 0px" });
  sections.forEach((section) => sectionObserver.observe(section));
}
