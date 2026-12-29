document.addEventListener("bm:content", ({detail}) => {
  const section = document.querySelector("#bm-reviews");
  if (!section) return;
  const find = selector => section.querySelector(selector);
  const star = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.88 1.18 6.88L12 17.78l-6.18 3.25L7 14.15 2 9.27l6.91-1.01Z"/></svg>';
  const card = find(".br-wrap");
  const slides = find(".br-slides"), controls = find(".br-controls"), more = find(".br-more");
  const reviews = (detail.testimonials || []).filter(r => r?.visible === true && r.quote?.trim());
  if (!reviews.length) { slides.hidden = true; return; }
  let gesture = null;
  let index = 0, timer, expanded = false, visible = false;
  function schedule() {
    clearTimeout(timer);
    if (reviews.length > 1 && visible && !expanded && !document.hidden && !gesture && !card.querySelector(":focus-visible")) {
      timer = setTimeout(() => show((index + 1) % reviews.length), 5000);
    }
  }
  function renderText() {
    const text = reviews[index].quote.trim().replace(/^“([\s\S]*)”$/, "$1");
    const preview = text.match(/^.{125,165}?[.!?](?=\s)/u)?.[0] || text.match(/^.{120,155}?(?=,\s)/u)?.[0] || text.slice(0,155).replace(/\s+\S*$/, "").trimEnd();
    more.hidden = text.length <= 165 || preview === text;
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
  card.addEventListener("focusin",schedule);
  card.addEventListener("focusout",() => queueMicrotask(schedule));
  if (reviews.length > 1) {
    controls.hidden = false;
    const move = step => show((index + step + reviews.length) % reviews.length);
    card.addEventListener("pointerdown", event => {
      if (!event.isPrimary || event.button !== 0 || event.target.closest("a,button")) return;
      gesture = {id:event.pointerId,x:event.clientX,y:event.clientY,time:event.timeStamp};
      card.setPointerCapture(event.pointerId);
      clearTimeout(timer);
    });
    card.addEventListener("pointerup", event => {
      if (gesture?.id !== event.pointerId) return;
      const {x,y,time} = gesture;
      gesture = null;
      const dx = event.clientX - x, dy = event.clientY - y;
      if (Math.abs(dx) >= 32 && Math.abs(dx) > Math.abs(dy)*1.4) {
        move(dx < 0 ? 1 : -1);
      } else if (Math.hypot(dx,dy) < 10 && event.timeStamp-time < 500 && !window.getSelection()?.toString()) {
        const rect = card.getBoundingClientRect();
        move(x < rect.left + rect.width/2 ? -1 : 1);
      } else schedule();
    });
    card.addEventListener("lostpointercapture", event => {
      if (gesture?.id === event.pointerId) { gesture = null; schedule(); }
    });
    card.addEventListener("keydown", event => {
      if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        event.preventDefault();
        move(event.key === "ArrowLeft" ? -1 : 1);
      }
    });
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
