document.addEventListener("bm:content", ({detail}) => {
  const section = document.querySelector("#bm-reviews");
  if (!section) return;
  const find = selector => section.querySelector(selector);
  const {score,count,date} = detail.reviewSummary || {};
  const total = Number(count), average = Number(score);
  const checked = new Date(date + "T12:00:00Z");
  if (average >= 1 && average <= 5 && Number.isInteger(total) && total > 0 && Number.isFinite(+checked)) {
    const icons = document.createElement("i");
    icons.setAttribute("aria-hidden","true");
    icons.textContent = average === 5 ? "★★★★★" : "★";
    find(".br-score strong").append(icons,average.toFixed(1) + " / 5 on Google");
    find(".br-score small").textContent = total + (total === 1 ? " review" : " reviews") +
      " as of " + checked.toLocaleDateString("en-US",{dateStyle:"medium",timeZone:"UTC"});
    find(".br-score div").hidden = false;
  }
  const slides = find(".br-slides");
  for (const r of detail.testimonials || []) {
    if (r?.visible !== true || !r.quote?.trim()) continue;
    const card = document.createElement("article");
    if (/^[1-5]$/.test(r.rating)) {
      const stars = document.createElement("b");
      stars.textContent = "★".repeat(r.rating) + "☆".repeat(5-r.rating);
      stars.setAttribute("role","img");
      stars.setAttribute("aria-label", r.rating + " out of 5 stars");
      card.append(stars);
    }
    const quote = document.createElement("blockquote");
    quote.textContent = r.quote.trim();
    quote.dir = "auto";
    quote.tabIndex = 0;
    card.append(quote, r.name?.trim() || "");
    slides.append(card);
  }
  if (!slides.children.length) return;
  find(".br-main").hidden = false;
  find(".br-controls").hidden = slides.children.length < 2;
  if (slides.children.length < 2) return;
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
}, {once:true});
