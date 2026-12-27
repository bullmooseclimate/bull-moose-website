(async () => {
  const section = document.querySelector("#bm-reviews");
  const response = await fetch("/api/reviews", {cache:"no-store"});
  if (response.status !== 200) return;
  const data = await response.json();
  if (!section || data.reviews?.length < 2) return;
  const find = selector => section.querySelector(selector);
  const slides = find(".br-slides");
  const link = (label, url) => {
    const a = document.createElement("a");
    a.textContent = label;
    if (url?.startsWith("https://")) a.href = url;
    return a;
  };
  find(".br-score strong").textContent = "★ " + data.rating.toFixed(1) + " / 5";
  find(".br-all").textContent = "Read all " + data.userRatingCount + " reviews";
  find(".br-all").href = data.googleMapsLinks?.reviewsUri ||
    "https://www.google.com/maps/search/?api=1&query=Bull+Moose+Climate+Systems&query_place_id=ChIJWUeuI-SdAIIRppUqOOnvKvM";
  for (const a of data.attributions || []) {
    find(".br-score").append(link(a.provider, a.providerUri));
  }
  for (const r of data.reviews) {
    const card = document.createElement("article");
    const stars = document.createElement("b");
    stars.textContent = "★".repeat(r.rating) + "☆".repeat(5-r.rating);
    stars.setAttribute("aria-label", r.rating + " out of 5 stars");
    const quote = document.createElement("blockquote");
    quote.textContent = r.originalText.text;
    quote.lang = r.originalText.languageCode || "en";
    quote.dir = "auto";
    quote.tabIndex = 0;
    const author = r.authorAttribution;
    const profile = link(author.displayName, author.uri);
    if (author.photoUri?.startsWith("https://")) {
      const img = new Image(32,32);
      img.alt = "";
      img.referrerPolicy = "no-referrer";
      img.src = author.photoUri;
      img.onerror = () => img.remove();
      profile.prepend(img);
    }
    card.append(stars, quote, profile, " · ", link(r.relativePublishTimeDescription || "View review", r.googleMapsUri));
    slides.append(card);
  }
  const [previous,next,toggle] = section.querySelectorAll("button");
  let index = 0;
  let paused = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let timer;
  function schedule() {
    clearTimeout(timer);
    if (!paused && !document.hidden && !slides.matches(":hover")) {
      timer = setTimeout(() => show(index+1), 9000);
    }
  }
  function show(i) {
    index = (i + slides.children.length) % slides.children.length;
    [...slides.children].forEach((card,n) => card.inert = n !== index);
    find(".br-controls span").textContent = (index+1) + " / " + slides.children.length;
    toggle.textContent = paused ? "Play" : "Pause";
    slides.setAttribute("aria-live", paused ? "polite" : "off");
    schedule();
  }
  previous.onclick = () => { paused = true; show(index-1); };
  next.onclick = () => { paused = true; show(index+1); };
  toggle.onclick = () => { paused = !paused; show(index); };
  slides.onfocusin = slides.ontouchstart = () => { paused = true; show(index); };
  slides.onmouseenter = () => clearTimeout(timer);
  slides.onmouseleave = schedule;
  document.addEventListener("visibilitychange",schedule);
  show(0);
  section.hidden = false;
})().catch(() => { /* Keep the page usable when reviews are unavailable. */ });
