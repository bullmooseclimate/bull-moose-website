document.addEventListener("bm:content", ({detail}) => {
  const section = document.querySelector("#bm-reviews");
  if (!section) return;
  const find = selector => section.querySelector(selector);
  const {score,count,date} = detail.reviewSummary || {};
  const total = Number(count), average = Number(score);
  const checked = new Date(date + "T12:00:00Z");
  if (average >= 1 && average <= 5 && Number.isInteger(total) && total > 0 && Number.isFinite(+checked)) {
    find(".br-score i").textContent = average === 5 ? "★★★★★" : "★";
    find(".br-score span").textContent = average.toFixed(1) + " on Google";
    find(".br-score").hidden = false;
    find(".br-links small").textContent = total + (total === 1 ? " review" : " reviews") +
      " as of " + checked.toLocaleDateString("en-US",{dateStyle:"medium",timeZone:"UTC"});
  }
  const slides = find(".br-slides");
  for (const r of detail.testimonials || []) {
    if (r?.visible !== true || !r.quote?.trim()) continue;
    const card = document.createElement("article");
    const quote = document.createElement("blockquote");
    quote.textContent = r.quote.trim();
    quote.dir = "auto";
    const author = document.createElement("cite");
    author.textContent = r.name?.trim() || "Customer";
    if (r.rating && Number(r.rating) !== average) author.append(" · " + r.rating + "/5");
    card.append(quote,author);
    slides.append(card);
  }
  const size = slides.children.length;
  if (size < 2) return;
  find(".br-controls").hidden = false;
  const [prev,toggle,next] = section.querySelectorAll("button");
  let index = 0, timer, paused = false, visible = false;
  function schedule() {
    clearTimeout(timer);
    if (visible && !paused && !document.hidden) {
      timer = setTimeout(() => show(index + 1), 15000);
    }
  }
  function show(i) {
    index = (i + size) % size;
    [...slides.children].forEach((card,n) => card.inert = n !== index);
    schedule();
  }
  prev.onclick = () => show(index - 1);
  next.onclick = () => show(index + 1);
  toggle.onclick = () => {
    paused = !paused;
    toggle.setAttribute("aria-label", paused ? "Play reviews" : "Pause reviews");
    toggle.querySelector("path").setAttribute("d",paused ? "M7 5l11 7-11 7Z" : "M9 6v12M15 6v12");
    slides.setAttribute("aria-live", paused ? "polite" : "off");
    schedule();
  };
  document.addEventListener("visibilitychange",schedule);
  show(0);
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      schedule();
    }).observe(slides);
  } else {
    visible = true;
    schedule();
  }
}, {once:true});
