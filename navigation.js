(() => {
  "use strict";

const logoPath = "/assets/bmcs-8color-header.webp";
const footerLogoPath = "/assets/bmcs-8color-footer.webp";

  const phoneNumber = "+12078978780";
  const phoneDisplay = "207-897-8780";
  const emailAddress = "bullmooseclimate@gmail.com";
  const whatsappUrl = "https://wa.me/12078978780";

  const whatsappIcon = `
    <img
      class="bm-whatsapp-icon"
      src="https://upload.wikimedia.org/wikipedia/commons/6/6b/WhatsApp.svg"
      alt=""
      aria-hidden="true"
      width="23"
      height="23"
    >
  `;

  const icons = {
    phone: `
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.4 19.4 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.9a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.2-1.3a2 2 0 0 1 2.1-.5c.9.3 1.9.6 2.9.7a2 2 0 0 1 1.8 2.1z"/>
      </svg>`,

    email: `
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <rect x="2.5" y="4.5" width="19" height="15" rx="2"/>
        <path d="m3 6 9 7 9-7"/>
      </svg>`
  };

  const spanish = document.documentElement.lang.startsWith("es");
  const paymentUrl = "https://bull-moose-climate-systems-llc.myhelcim.com/hosted/?token=1aba4fcc138745a9f43129";
  const portalUrl = "https://bull-moose-climate-systems-llc.helcim.app/login";
  const paymentLabel = spanish ? "Hacer un pago" : "Make a Payment";
  const portalLabel = spanish ? "Portal del cliente" : "Customer Portal";

  const menu = `
    <a href="/">Home</a>

    <div class="bm-nav-group">
      <div class="bm-nav-line">
        <a href="/heat-pumps">Heat Pumps</a>
        <button
          class="bm-submenu-toggle"
          type="button"
          aria-label="Heat Pumps"
          aria-expanded="false"
        >⌄</button>
      </div>

      <div class="bm-dropdown" hidden>
        <a href="/heat-pumps">Heat Pump Overview</a>
        <a href="/ductless-systems">Ductless Systems</a>
        <a href="/ducted-systems">Ducted Systems</a>
        <a href="/multi-zone-systems">Multi-Zone Systems</a>
      </div>
    </div>

    <a href="/installation">Installation</a>
    <a href="/cleaning-maintenance">Cleaning &amp; Maintenance</a>
    <a href="/efficiency-maine">Efficiency Maine</a>
    <a href="/about">About</a>
    <div class="bm-nav-group bm-payments">
      <button class="bm-submenu-toggle bm-nav-line bm-payment-toggle" type="button" aria-expanded="false">
        ${spanish ? "Pagos" : "Payments"} <span aria-hidden="true">⌄</span>
      </button>
      <div class="bm-dropdown" hidden>
        <a href="${paymentUrl}">${paymentLabel}</a>
        <a href="${portalUrl}">${portalLabel}</a>
      </div>
    </div>
    <a href="/espanol" lang="es" hreflang="es">Español</a>
    <a class="cta" href="/contact">Get an Estimate</a>
  `;

  const cardDestinations = {
    "ductless heat pumps": "/ductless-systems",
    "ductless systems": "/ductless-systems",
    "single-zone systems": "/ductless-systems",
    "wall-mounted units": "/ductless-systems",

    "ducted heat pumps": "/ducted-systems",
    "ducted systems": "/ducted-systems",
    "indoor air handler": "/ducted-systems",
    "outdoor equipment": "/ducted-systems",

    "multi-zone systems": "/multi-zone-systems",
    "multi zone systems": "/multi-zone-systems",
    "multi-zone equipment": "/multi-zone-systems",

    "professional installation": "/installation",
    "installation": "/installation",

    "cleaning & maintenance": "/cleaning-maintenance",
    "cleaning and maintenance": "/cleaning-maintenance",
    "maintenance and care": "/cleaning-maintenance",

    "efficiency maine": "/efficiency-maine",
    "about bull moose": "/about"
  };

  /* SHARED CONTACT ICONS */

  function isWhatsApp(link) {
    const href = (link.getAttribute("href") || "").toLowerCase();

    return href.includes("wa.me") ||
      href.includes("whatsapp");
  }

  function iconForLink(link) {
    const href = (link.getAttribute("href") || "").toLowerCase();

    if (href.startsWith("tel:")) return icons.phone;
    if (href.startsWith("mailto:")) return icons.email;
    if (isWhatsApp(link)) return whatsappIcon;

    return "";
  }

  function addContactIcons() {
    document.querySelectorAll(
      'a[href^="tel:"], a[href^="mailto:"], a[href*="wa.me"], a[href*="whatsapp"]'
    ).forEach(link => {
      if (link.dataset.contactIconAdded) return;

      if (isWhatsApp(link)) {
        link.querySelectorAll("svg").forEach(icon => {
          icon.remove();
        });

        if (!link.querySelector("img.bm-whatsapp-icon")) {
          link.insertAdjacentHTML("afterbegin", whatsappIcon);
        }
      } else {
        const icon = iconForLink(link);

        if (icon && !link.querySelector("svg")) {
          link.insertAdjacentHTML("afterbegin", icon);
        }
      }

      link.classList.add("bm-contact-link");
      link.dataset.contactIconAdded = "true";
    });
  }

  /* INTERNAL LINK NORMALIZATION */

  function normalizeTitle(title) {
    return title
      .toLowerCase()
      .replace(/&amp;/g, "&")
      .replace(/\s+/g, " ")
      .trim();
  }

  function normalizePath(path) {
    return path
      .replace(/\/+$/, "")
      .replace(/\.html$/i, "")
      .replace(/^\/index$/, "") || "/";
  }

  function isCurrentPage(href) {
    try {
      const target = new URL(href, window.location.href);

      return (
        target.origin === window.location.origin &&
        normalizePath(target.pathname) ===
          normalizePath(window.location.pathname)
      );
    } catch {
      return false;
    }
  }

  /* CLICKABLE SERVICE AND PRODUCT CARDS */

  function getCardDestination(card) {
    const actionLink = card.querySelector(
      ".home-service-learn, .bm-action, a[href]"
    );

    if (actionLink) {
      const href = actionLink.getAttribute("href");

      if (href && href !== "#") {
        if (href.startsWith("#")) return href;

        try {
          const target = new URL(href, window.location.href);

          if (!["http:", "https:"].includes(target.protocol)) {
            return null;
          }

          if (isCurrentPage(href)) return null;

          return href;
        } catch {
          return null;
        }
      }
    }

    const heading = card.querySelector("h2, h3, h4");

    if (!heading) return null;

    const title = normalizeTitle(heading.textContent);
    const destination = cardDestinations[title];

    if (typeof destination !== "string") return null;
    if (isCurrentPage(destination)) return null;

    return destination;
  }

  function installCardLinks() {
    const cards = document.querySelectorAll(
      ".home-service-card, .bm-product-card"
    );

    cards.forEach(card => {
      if (card.dataset.bmCardLinksReady) return;

      const destination = getCardDestination(card);

      if (!destination) return;

      const heading = card.querySelector("h2, h3, h4");
      const image = card.querySelector("img");

      if (!heading && !image) return;

      const headingText = heading
        ? heading.textContent.trim()
        : "Learn more";

      if (image && !image.closest("a")) {
        const imageLink = document.createElement("a");

        imageLink.href = destination;
        imageLink.className = "bm-card-image-link";
        imageLink.setAttribute(
          "aria-label",
          `Learn more about ${headingText}`
        );

        image.parentNode.insertBefore(imageLink, image);
        imageLink.appendChild(image);
      }

      if (heading && !heading.querySelector("a")) {
        const titleLink = document.createElement("a");

        titleLink.href = destination;
        titleLink.className = "bm-card-title-link";

        while (heading.firstChild) {
          titleLink.appendChild(heading.firstChild);
        }

        heading.appendChild(titleLink);
      }

      card.dataset.bmCardLinksReady = "true";
    });
  }

  /* SHARED HEADER AND FOOTER BRANDING */

  function installBranding() {
    const header = document.querySelector(".header");
    const brand = header?.querySelector(".brand, .logo");

    if (brand) {
      brand.classList.remove("logo");
      brand.classList.add("brand");

      brand.innerHTML = `
        <img
          src="${logoPath}"
          width="896"
          height="588"
          alt="Bull Moose Climate Systems original logo"
        >

        <span class="brand-name">
          <strong>BULL MOOSE</strong>
          <span>CLIMATE SYSTEMS LLC</span>
        </span>
      `;
    }

    const footer = document.querySelector("footer");

    if (footer) {
      footer.classList.add("footer");

      footer.innerHTML = `
        <a
          href="/"
          class="footer-logo"
          aria-label="Bull Moose Climate Systems home"
        >
          <img
            src="${footerLogoPath}"
            width="900"
            height="595"
            loading="lazy"
            decoding="async"
            alt="Bull Moose Climate Systems"
          >
        </a>

        <p class="footer-company-name">
          Bull Moose Climate Systems LLC
        </p>

        <p class="footer-tagline">
          Residential heat-pump solutions in Maine.
        </p>

        <div class="bm-payment-links">
          <a href="${paymentUrl}">${paymentLabel}</a>
          <a href="${portalUrl}">${portalLabel}</a>
        </div>

        <a href="/review" style="display:inline-block;color:#fff;padding:10px 0;text-underline-offset:4px">
          ${spanish ? "Deja una reseña en Google" : "Leave a Google review"}
        </a>

        <div class="footer-contact-icons">
          <a href="tel:${phoneNumber}">
            ${icons.phone}
            <span>${phoneDisplay}</span>
          </a>

          <a
            href="${whatsappUrl}"
            target="_blank"
            rel="noopener"
          >
            ${whatsappIcon}
            <span>WhatsApp</span>
          </a>

          <a href="mailto:${emailAddress}">
            ${icons.email}
            <span>Email</span>
          </a>
        </div>

        <a
          class="footer-spanish-link"
          href="/espanol"
          lang="es"
          hreflang="es"
        >
          <span>¿Habla español?</span>
          <strong>Servicios en español</strong>
          <span aria-hidden="true">→</span>
        </a>

        <small class="footer-copyright">
          &copy; ${new Date().getFullYear()} Bull Moose Climate Systems LLC
        </small>
      `;
    }
  }

  /* RESPONSIVE MAIN NAVIGATION */

  function installNavigation() {
    const header = document.querySelector(".header");
    const nav = header?.querySelector("nav");
    const menuButton = header?.querySelector(".menu");

    if (!header || !nav) return;
    if (nav.dataset.navigationReady) return;

    if (!spanish) {
      const languageLink = document.createElement("a");
      languageLink.href = "/espanol";
      languageLink.lang = languageLink.hreflang = "es";
      languageLink.textContent = "¿Hablas español?";
      languageLink.style.cssText = `
        position:absolute;right:clamp(12px,3vw,48px);top:clamp(0px,calc(3vw - 10px),4px);
        z-index:2;color:#1b6088;font:600 clamp(12px,3.1vw,14px)/24px "DM Sans",sans-serif;
        text-decoration:underline;text-underline-offset:3px;white-space:nowrap;
      `;
      header.insertBefore(languageLink, menuButton || nav);
    }

    nav.innerHTML = menu;
    nav.classList.add("bm-main-nav");
    nav.dataset.navigationReady = "true";

    if (!nav.id) {
      nav.id = "bm-main-navigation";
    }

    nav.querySelectorAll("a[href]").forEach(link => {
      if (isCurrentPage(link.href)) {
        link.setAttribute("aria-current", "page");
      }
    });

    function closeDropdowns() {
      nav.querySelectorAll(".bm-dropdown").forEach(item => {
        item.hidden = true;
      });

      nav.querySelectorAll(".bm-submenu-toggle").forEach(button => {
        button.setAttribute("aria-expanded", "false");
      });
    }

    function setMenu(open) {
      nav.classList.toggle("open", open);

      if (menuButton) {
        menuButton.setAttribute(
          "aria-expanded",
          String(open)
        );

        menuButton.setAttribute(
          "aria-label",
          open
            ? "Close navigation menu"
            : "Open navigation menu"
        );
      }

      if (!open) closeDropdowns();
    }

    if (menuButton) {
      menuButton.setAttribute("aria-controls", nav.id);
      setMenu(false);

      menuButton.addEventListener("click", event => {
        event.preventDefault();
        event.stopImmediatePropagation();

        setMenu(!nav.classList.contains("open"));
      }, true);
    }

    nav.querySelectorAll(".bm-submenu-toggle").forEach((button, index) => {
      const dropdown = button.closest(".bm-nav-group")
        ?.querySelector(".bm-dropdown");

      if (!dropdown) return;

      dropdown.id = `bm-submenu-${index}`;

      button.setAttribute("aria-controls", dropdown.id);

      button.addEventListener("click", event => {
        event.preventDefault();
        event.stopPropagation();

        const opening = dropdown.hidden;

        closeDropdowns();

        dropdown.hidden = !opening;

        button.setAttribute(
          "aria-expanded",
          String(opening)
        );
      });
    });

    nav.addEventListener("focusout", event => {
      if (event.relatedTarget && !nav.contains(event.relatedTarget)) closeDropdowns();
    });

    nav.addEventListener("click", event => {
      if (event.target.closest("a[href]")) {
        setMenu(false);
      }
    });

    document.addEventListener("pointerdown", event => {
      if (
        !nav.contains(event.target) &&
        !menuButton?.contains(event.target)
      ) {
        setMenu(false);
      }
    }, true);

    document.addEventListener("keydown", event => {
      if (event.key !== "Escape") return;

      const expanded = nav.querySelector(
        '.bm-submenu-toggle[aria-expanded="true"]'
      );

      if (expanded) {
        closeDropdowns();
        expanded.focus();
      } else if (nav.classList.contains("open")) {
        setMenu(false);
        menuButton?.focus();
      }
    });

    window.addEventListener("resize", () => {
      if (
        menuButton &&
        getComputedStyle(menuButton).display === "none"
      ) {
        setMenu(false);
      }
    });
  }

  /* INITIALIZATION */

  function initialize() {
    installBranding();
    installNavigation();
    installCardLinks();
    addContactIcons();
  }

  if (document.readyState === "loading") {
    document.addEventListener(
      "DOMContentLoaded",
      initialize,
      { once: true }
    );
  } else {
    initialize();
  }
})();
