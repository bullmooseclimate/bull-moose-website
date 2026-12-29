
"use strict";

/* HOMEPAGE SLIDESHOW STATE */

let data = {};
let current = 0;
let timer = null;
let slideChangeToken = 0;
let pointerStart = null;

const $ = id => document.getElementById(id);

/* PUBLISHED SLIDESHOW CATEGORIES */

function getSlides() {
  return Array.isArray(data.categories)
    ? data.categories.filter(category =>
        category && category.visible !== false
      )
    : [];
}

/* HOMEPAGE COMPANY LOGO */

function fixAboutLogo() {
  document.querySelectorAll(".home-service-card").forEach(card => {
    const heading = card.querySelector("h3");
    const image = card.querySelector("img");

    if (
      heading &&
      image &&
      heading.textContent.trim() === "About Bull Moose"
    ) {
      image.style.objectFit = "contain";
      image.style.height = "240px";
      image.style.width = "100%";
      image.style.padding = "0";
      image.style.backgroundColor = "#ffffff";
    }
  });
}

/* SLIDESHOW TOPIC BUTTONS */

function createTopicButtons() {
  const hero = $("hero");
  const slides = getSlides();

  if (!hero || !slides.length) return;

  let nav = $("slideTopicButtons");

  if (!nav) {
    nav = document.createElement("nav");
    nav.id = "slideTopicButtons";
    nav.className = "topic-nav";
    nav.setAttribute("aria-label", "Slideshow topics");

    hero.insertAdjacentElement("afterend", nav);
  }

  nav.style.setProperty("--topic-count", slides.length);
  nav.replaceChildren();

  slides.forEach((slide, index) => {
    const button = document.createElement("button");

    button.type = "button";
    button.className = "topic-button";
    button.dataset.slide = String(index);

    button.textContent =
      slide.label ||
      slide.eyebrow ||
      slide.title ||
      `Topic ${index + 1}`;

    button.addEventListener("click", () => {
      showSlide(index, false);
      startSlideshow(10000);
    });

    nav.appendChild(button);
  });

  updateTopicButtons();
}

function updateTopicButtons() {
  const nav = $("slideTopicButtons");

  if (!nav) return;

  nav.querySelectorAll(".topic-button").forEach((button, index) => {
    const active = index === current;

    button.classList.toggle("active", active);
    button.setAttribute("aria-pressed", String(active));
  });
}

/* DISPLAY SLIDES */

async function showSlide(index, resetTimer = true, initial = false) {
  const slides = getSlides();

  if (!slides.length) return;

  current =
    ((index % slides.length) + slides.length) % slides.length;

  const slide = slides[current];
  const token = ++slideChangeToken;

  if (resetTimer) {
    startSlideshow();
  }

  updateTopicButtons();

  const heroBg = $("heroBg");
  const heroCopy = document.querySelector(".hero-copy");

  /* Preload the photograph before displaying it. */

  if (slide.image) {
    const preload = new Image();

    preload.src = slide.image;

    try {
      await preload.decode();
    } catch {
      // Continue if the photograph cannot be preloaded.
    }
  }

  /* Prevent outdated requests from replacing newer slides. */

  if (token !== slideChangeToken) return;

  if (heroBg) {
    heroBg.style.backgroundImage = slide.image
      ? `url(${JSON.stringify(slide.image)})`
      : "none";
  }

  if (heroCopy && !initial) {
    heroCopy.classList.add("slide-copy-changing");
  }

  const updateCopy = () => {
    if (token !== slideChangeToken) return;

    const eyebrow = $("slideEyebrow");
    const title = $("slideTitle");
    const description = $("slideDescription");
    const link = $("slideLink");

    if (eyebrow) {
      eyebrow.textContent = slide.eyebrow || "";
    }

    if (title) {
      title.textContent = slide.title || "";
    }

    if (description) {
      description.textContent = slide.description || "";
    }

    if (link) {
      link.textContent = slide.buttonText || "Learn more";

      link.href = slide.link || "/heat-pumps";

      link.style.display =
        slide.buttonText || slide.link
          ? "inline-block"
          : "none";
    }

    if (heroCopy) {
      heroCopy.classList.remove("slide-copy-changing");
    }
  };

  if (initial) updateCopy();
  else setTimeout(updateCopy, 250);
}

/* AUTOMATIC SLIDESHOW ROTATION */

function stopSlideshow() {
  if (timer !== null) {
    clearTimeout(timer);
    timer = null;
  }
}

function startSlideshow(initialDelay = null) {
  stopSlideshow();

  const slides = getSlides();

  if (
    slides.length <= 1 ||
    data.settings?.autoRotate === false
  ) {
    return;
  }

  const configuredDelay = Number(data.settings?.slideInterval);

  const normalDelay =
    Number.isFinite(configuredDelay) && configuredDelay >= 3000
      ? configuredDelay
      : 5000;

  timer = setTimeout(() => {
    showSlide(current + 1, false);
    startSlideshow();
  }, initialDelay ?? normalDelay);
}

/* SLIDESHOW TOUCH AND POINTER NAVIGATION */

function bindSlideshowGestures() {
  const hero = $("hero");

  if (!hero) return;

  hero.addEventListener("pointerdown", event => {
    pointerStart = null;

    if (
      !event.isPrimary ||
      event.button !== 0 ||
      event.target.closest("a, button")
    ) {
      return;
    }

    pointerStart = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      time: Date.now()
    };
  });

  hero.addEventListener("pointerup", event => {
    if (
      !pointerStart ||
      pointerStart.id !== event.pointerId
    ) {
      return;
    }

    const start = pointerStart;

    pointerStart = null;

    if (event.target.closest("a, button")) return;

    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    const elapsed = Date.now() - start.time;

    /* Horizontal swipe. */

    if (
      Math.abs(dx) > 40 &&
      Math.abs(dx) > Math.abs(dy)
    ) {
      showSlide(current + (dx < 0 ? 1 : -1));
      return;
    }

    /* Tap the left or right side of the slideshow. */

    if (
      Math.abs(dx) < 12 &&
      Math.abs(dy) < 12 &&
      elapsed < 500 &&
      !event.target.closest(".hero-copy")
    ) {
      const rect = hero.getBoundingClientRect();

      const direction =
        event.clientX < rect.left + rect.width / 2
          ? -1
          : 1;

      showSlide(current + direction);
    }
  });

  hero.addEventListener("pointercancel", () => {
    pointerStart = null;
  });

  hero.addEventListener("pointerleave", event => {
    if (event.pointerType === "mouse") {
      pointerStart = null;
    }
  });

  hero.addEventListener("contextmenu", event => {
    event.preventDefault();
  });
}

/* LOAD WEBSITE CONTENT AND INITIALIZE */

async function init() {
  fixAboutLogo();

  if (!$("hero")) return;

  try {
    const response = await fetch("/content/site.json", {
      cache: "no-store"
    });

    if (!response.ok) {
      throw new Error("Could not load site content");
    }

    data = await response.json();

    if (!data || typeof data !== "object") {
      throw new Error("Invalid website content");
    }
  } catch (error) {
    console.error("Could not load website content:", error);

    data = {
      categories: [],
      settings: {}
    };
  }

  document.dispatchEvent(new CustomEvent("bm:content", {detail:data}));
  if (!getSlides().length) return;

  createTopicButtons();

  await showSlide(0, false, true);

  bindSlideshowGestures();
  startSlideshow();
}

init();
