
(() => {
  const logoPath = "/assets/bmcs%20tran.png";
  const footerLogoPath = "/assets/logo-white.png";

  const phoneNumber = "+12078978780";
  const phoneDisplay = "207-897-8780";
  const emailAddress = "bullmooseclimate@gmail.com";
  const whatsappUrl = "https://wa.me/12078978780";

  const whatsappIcon = `
    <img
      class="bm-whatsapp-icon"
      src="https://upload.wikimedia.org/wikipedia/commons/6/6b/WhatsApp.svg"
      alt="WhatsApp"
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

  const menu = `
    <a href="/">Home</a>

    <div class="bm-nav-group">
      <div class="bm-nav-line">
        <a href="/heat-pumps">Heat Pumps</a>
        <button class="bm-submenu-toggle" type="button"
          aria-label="Open Heat Pumps submenu"
          aria-expanded="false">⌄</button>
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

  function isWhatsApp(link) {
    const href = (link.getAttribute("href") || "").toLowerCase();
    return href.includes("wa.me") || href.includes("whatsapp");
  }

  function iconForLink(link) {
    const href = (link.getAttribute("href") || "").toLowerCase();

    if (href.startsWith("tel:")) return icons.phone;
    if (href.startsWith("mailto:")) return icons.email;
    if (isWhatsApp(link)) return whatsappIcon;

    return "";
  }

  function installContactStyles() {
    if (document.getElementById("bm-contact-icon-fixes")) return;

    const style = document.createElement("style");
    style.id = "bm-contact-icon-fixes";

    style.textContent = `
      .bm-whatsapp-icon {
        display: inline-block !important;
        width: 23px !important;
        height: 23px !important;
        min-width: 23px !important;
        max-width: 23px !important;
        object-fit: contain !important;
        padding: 0 !important;
        margin: 0 !important;
        border: 0 !important;
        outline: 0 !important;
        background: none !important;
        box-shadow: none !important;
        vertical-align: middle !important;
        flex: 0 0 23px !important;
      }

      .bm-contact-inline a,
      .footer-contact-icons a {
        display: inline-flex;
        align-items: center;
        gap: 8px;
      }

      .bm-contact-inline svg,
      .footer-contact-icons svg {
        width: 23px;
        height: 23px;
        min-width: 23px;
        flex: 0 0 23px;
      }

      .bm-contact-inline img,
      .footer-contact-icons img {
        vertical-align: middle;
      }

      .bm-card-image-link {
        display: block;
        cursor: pointer;
      }

      .bm-card-image-link img {
        cursor: pointer;
      }

      .bm-card-title-link {
        display: inline !important;
        font-family: "Cormorant Garamond", Georgia, serif !important;
        font-size: 26px !important;
        font-weight: 600 !important;
        line-height: 1.05 !important;
        letter-spacing: normal !important;
        color: #282925 !important;
        text-decoration: none !important;
        text-transform: none !important;
        cursor: pointer;
      }

      .bm-card-title-link:hover {
        color: #282925 !important;
        text-decoration: none !important;
      }

      .bm-card-image-link:focus-visible,
      .bm-card-title-link:focus-visible {
        outline: 3px solid #286b9b;
        outline-offset: 3px;
      }
    `;

    document.head.appendChild(style);
  }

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

  function getCardDestination(card) {
    const currentPage = normalizePath(window.location.pathname);

    const actionLink = card.querySelector(
      ".home-service-learn, .bm-page-link, .bm-action, .bm-page-card a[href], a[href]"
    );

    if (actionLink) {
      const href = actionLink.getAttribute("href");

      if (href && href !== "#") {
        if (href.startsWith("#")) return href;

        const target = new URL(href, window.location.href);

        if (
          target.origin === window.location.origin &&
          normalizePath(target.pathname) === currentPage
        ) {
          return null;
        }

        return href;
      }
    }

    const heading = card.querySelector("h2, h3, h4");

    if (!heading) return null;

    const title = normalizeTitle(heading.textContent);
    const destination = cardDestinations[title];

    if (!destination) return null;

    const target = new URL(destination, window.location.href);

    if (
      target.origin === window.location.origin &&
      normalizePath(target.pathname) === currentPage
    ) {
      return null;
    }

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

  function addContactIcons() {
    document.querySelectorAll(
      'a[href^="tel:"], a[href^="mailto:"], a[href*="wa.me"], a[href*="whatsapp"]'
    ).forEach(link => {
      if (isWhatsApp(link)) {
        link.querySelectorAll("svg").forEach(icon => icon.remove());

        if (!link.querySelector("img.bm-whatsapp-icon")) {
          link.insertAdjacentHTML("afterbegin", whatsappIcon);
        }
      } else if (!link.dataset.contactIconAdded) {
        const icon = iconForLink(link);

        if (icon && !link.querySelector("svg")) {
          link.insertAdjacentHTML("afterbegin", icon);
        }
      }

      link.classList.add("bm-contact-link");
      link.dataset.contactIconAdded = "true";
    });

    const contactDetails = document.getElementById("contactDetails");

    if (
      contactDetails &&
      contactDetails.textContent.trim() &&
      !contactDetails.dataset.contactLinksAdded
    ) {
      contactDetails.innerHTML = `
        <span class="bm-contact-inline">
          <a class="bm-contact-link" href="tel:${phoneNumber}">
            ${icons.phone}
            <span>${phoneDisplay}</span>
          </a>

          <a class="bm-contact-link"
             href="${whatsappUrl}"
             target="_blank"
             rel="noopener">
            ${whatsappIcon}
            <span>WhatsApp</span>
          </a>

          <a class="bm-contact-link" href="mailto:${emailAddress}">
            ${icons.email}
            <span>Email</span>
          </a>
        </span>
      `;

      contactDetails.dataset.contactLinksAdded = "true";
    }
  }

  function installBranding() {
    const header = document.querySelector(".header");
    const brand = header?.querySelector(".brand, .logo");

    if (brand) {
      brand.classList.remove("logo");
      brand.classList.add("brand");

      brand.innerHTML = `
        <img
          src="${logoPath}"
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
        <a href="/" class="footer-logo" aria-label="Bull Moose Climate Systems home">
          <img
            src="${footerLogoPath}"
            alt="Bull Moose Climate Systems"
          >
        </a>

        <p class="footer-company-name">
          Bull Moose Climate Systems LLC
        </p>

        <p class="footer-tagline">
          Residential heat-pump solutions in Maine.
        </p>

        <div class="footer-contact-icons">
          <a href="tel:${phoneNumber}">
            ${icons.phone}
            <span>${phoneDisplay}</span>
          </a>

          <a href="${whatsappUrl}" target="_blank" rel="noopener">
            ${whatsappIcon}
            <span>WhatsApp</span>
          </a>

          <a href="mailto:${emailAddress}">
            ${icons.email}
            <span>Email</span>
          </a>
        </div>

        <a class="footer-spanish-link"
           href="/espanol"
           lang="es"
           hreflang="es">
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

  function installNavigation() {
    const header = document.querySelector(".header");
    const nav = header?.querySelector("nav");
    const menuButton = header?.querySelector(".menu");

    if (!header || !nav) return;
    if (nav.dataset.navigationReady) return;

    nav.innerHTML = menu;
    nav.classList.add("bm-main-nav");
    nav.dataset.navigationReady = "true";

    if (!nav.id) nav.id = "bm-main-navigation";

    function closeDropdowns() {
      nav.querySelectorAll(".bm-dropdown").forEach(item => {
        item.hidden = true;
      });

      nav.querySelectorAll(".bm-submenu-toggle").forEach(button => {
        button.setAttribute("aria-expanded", "false");
        button.setAttribute("aria-label", "Open Heat Pumps submenu");
      });
    }

    function setMenu(open) {
      nav.classList.toggle("open", open);

      if (menuButton) {
        menuButton.setAttribute("aria-expanded", String(open));
        menuButton.setAttribute(
          "aria-label",
          open ? "Close navigation menu" : "Open navigation menu"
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

        button.setAttribute("aria-expanded", String(opening));
        button.setAttribute(
          "aria-label",
          opening ? "Close Heat Pumps submenu" : "Open Heat Pumps submenu"
        );
      });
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

  function initialize() {
    installContactStyles();
    installBranding();
    installNavigation();
    installCardLinks();
    addContactIcons();

    const contactDetails = document.getElementById("contactDetails");

    if (contactDetails) {
      const observer = new MutationObserver(addContactIcons);

      observer.observe(contactDetails, {
        childList: true,
        characterData: true,
        subtree: true
      });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initialize);
  } else {
    initialize();
  }
})();
