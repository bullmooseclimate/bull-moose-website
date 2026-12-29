document.addEventListener("bm:content", ({detail}) => {
  const section = document.querySelector("#bm-reviews");
  if (!section) return;
  const find = selector => section.querySelector(selector);
  const {score,count,date} = detail.reviewSummary || {};
  const total = Number(count), average = Number(score);
  const checked = new Date(date + "T12:00:00Z");
  const star = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.88 1.18 6.88L12 17.78l-6.18 3.25L7 14.15 2 9.27l6.91-1.01Z"/></svg>';
  if (average >= 1 && average <= 5 && Number.isInteger(total) && total > 0 && Number.isFinite(+checked)) {
    const summary = find(".br-summary");
    summary.innerHTML = "<b>" + average.toFixed(1) + "</b>" + star + total + (total === 1 ? " Google review" : " Google reviews");
    find(".br-links small").textContent = "As of " + checked.toLocaleDateString("en-US",{dateStyle:"medium",timeZone:"UTC"});
  }
  const slides = find(".br-slides"), controls = find(".br-controls"), more = find(".br-more");
  const reviews = (detail.testimonials || []).filter(r => r?.visible === true && r.quote?.trim());
  if (!reviews.length) { slides.hidden = true; return; }
  let index = 0, timer, expanded = false, visible = false;
  function schedule() {
    clearTimeout(timer);
    if (reviews.length > 1 && visible && !expanded && !document.hidden && !slides.querySelector(":focus-visible")) {
      timer = setTimeout(() => show((index + 1) % reviews.length), 15000);
    }
  }
  function renderText() {
    const text = reviews[index].quote.trim().replace(/^“([\s\S]*)”$/, "$1");
    const preview = text.match(/^.{35,165}?[.!?](?=\s)/u)?.[0] || text.slice(0,106).replace(/\s+\S*$/, "").trimEnd();
    more.hidden = text.length <= 115 || preview === text;
    find("#br-comment").textContent = expanded || more.hidden ? text : preview + (/[.!?]$/.test(preview) ? "" : "…");
    more.textContent = expanded ? "Show less" : "Read more";
    more.setAttribute("aria-expanded",String(expanded));
    schedule();
  }
  function show(i) {
    index = i;
    expanded = false;
    const r = reviews[i], name = r.name?.trim() || "Customer";
    find(".br-name").textContent = name;
    find(".br-avatar").textContent = Array.from(name)[0].toUpperCase();
    find(".br-avatar").style.backgroundColor = ["#00796b","#7e57c2","#3367d6"][i%3];
    const stars = find(".br-stars"), rating = Number(r.rating);
    stars.hidden = !(Number.isInteger(rating) && rating >= 1 && rating <= 5);
    stars.innerHTML = stars.hidden ? "" : star.repeat(rating);
    stars.setAttribute("aria-label",rating + " out of 5 stars");
    [...controls.children].forEach((dot,n) => dot.setAttribute("aria-current",String(i===n)));
    renderText();
    slides.classList.add("br-in");
  }
  slides.onanimationend = () => slides.classList.remove("br-in");
  more.onclick = () => { expanded = !expanded; renderText(); };
  slides.addEventListener("focusin",schedule);
  slides.addEventListener("focusout",() => queueMicrotask(schedule));
  if (reviews.length > 1) {
    controls.hidden = false;
    reviews.forEach((r,i) => {
      const dot = document.createElement("button");
      dot.type = "button";
      dot.setAttribute("aria-label","Show review by " + (r.name || "customer " + (i+1)));
      dot.onclick = () => show(i);
      controls.append(dot);
    });
  }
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
