document.addEventListener("bm:content", ({detail}) => {
  const section = document.querySelector("#bm-reviews");
  if (!section) return;
  const find = selector => section.querySelector(selector);
  const star = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.88 1.18 6.88L12 17.78l-6.18 3.25L7 14.15 2 9.27l6.91-1.01Z"/></svg>';
  const card = find(".br-wrap");
  const slides = find(".br-slides"), controls = find(".br-controls"), more = find(".br-more");
  const reviews = (detail.testimonials || []).filter(r => r?.visible === true && r.quote?.trim());
  if (!reviews.length) { slides.hidden = true; return; }
  let gesture = null, initial = true;
  const firstDelay = Number(section.dataset.firstDelay) || 2000;
  const interval = Number(section.dataset.interval) || 4000;
  let index = 0, timer, expanded = false, visible = true;
  let pageLoadedAt = document.readyState === 'complete' ? (performance.getEntriesByType('navigation')[0]?.loadEventStart || performance.now()) : null;
  window.addEventListener('load', () => { pageLoadedAt = performance.now(); schedule(); }, {once:true});
  function schedule() {
    clearTimeout(timer);
    if (pageLoadedAt !== null && reviews.length > 1 && !expanded && !document.hidden && !gesture && !card.querySelector(":focus-visible")) {
      timer = setTimeout(() => move(1), initial ? Math.max(0, firstDelay - (performance.now() - pageLoadedAt)) : interval);
    }
  }
  // All previews share one grid cell so the list keeps a stable height.
  const links = find(".br-links");
  section.classList.toggle("br-list", reviews.length > 1);
  const template = document.createElement("div");
  template.className = "br-slide";
  template.append(...slides.children);
  const panels = reviews.map((r,i) => {
    const panel = template.cloneNode(true);
    panel.inert = i !== 0;
    const name = r.name?.trim() || "Customer";
    panel.querySelector(".br-name").textContent = name;
    panel.querySelector(".br-avatar").textContent = Array.from(name)[0].toUpperCase();
    panel.querySelector(".br-avatar").style.backgroundColor = ["#00796b","#7e57c2","#3367d6"][i%3];
    const stars = panel.querySelector(".br-stars"), rating = Number(r.rating);
    stars.hidden = !(Number.isInteger(rating) && rating >= 1 && rating <= 5);
    stars.innerHTML = stars.hidden ? "" : star.repeat(rating);
    stars.setAttribute("aria-label",rating + " out of 5 stars");
    const text = r.quote.trim().replace(/^“([\s\S]*)”$/, "$1");
    const preview = text.match(/^.{125,165}?[.!?](?=\s)/u)?.[0] || text.match(/^.{120,155}?(?=,\s)/u)?.[0] || text.slice(0,155).replace(/\s+\S*$/, "").trimEnd();
    const quote = panel.querySelector("blockquote");
    quote.id = "br-comment-" + i;
    const short = text.length <= 165 ? text : preview + (/[.!?]$/.test(preview) ? "" : "…");
    quote.textContent = short;
    slides.append(panel);
    return {panel,quote,text,short};
  });
  function renderText() {
    const {quote,text,short} = panels[index];
    card.classList.toggle("br-expanded", expanded);
    more.hidden = text === short;
    more.setAttribute("aria-controls",quote.id);
    quote.textContent = expanded ? text : short;
    more.textContent = expanded ? "Show less" : "Read more";
    more.setAttribute("aria-expanded",String(expanded));
    schedule();
  }
  const wrap = n => (n + panels.length) % panels.length;
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  let animations = [];
  function settle() {
    for (const animation of animations) animation.cancel();
    animations = [];

  }
  function edge(i, step) {
    // Only the center card is interactive and exposed to screen readers.
    const shell = document.createElement("div");
    shell.className = "br-edge" + (step < 0 ? " br-above" : "");
    shell.setAttribute("aria-hidden","true");
    const copy = panels[i].panel.cloneNode(true);
    copy.inert = true;
    copy.querySelector("blockquote").removeAttribute("id");
    shell.append(copy);
    slides.append(shell);
    return shell;
  }
  function show(i, step=1) {
    if (i !== index) initial = false;
    settle();
    const animate = i !== index && !expanded && !motion.matches && !!slides.animate;
    const previous = panels[index];
    previous.quote.textContent = previous.short;
    previous.panel.inert = true;
    panels[i].panel.inert = false;
    index = i;
    expanded = false;
    slides.querySelectorAll(".br-edge").forEach(el=>el.remove());
    [...controls.children].forEach((dot,n) => dot.setAttribute("aria-current",String(i===n)));
    renderText();
    if (panels.length < 2) return;
    const above = edge(wrap(i-1),-1), below = edge(wrap(i+1),1);
    if (!animate) return;
    const entering = step > 0 ? below : above;
    const leaving = step > 0 ? above : below;
    const duration = 1150;
    function glide(node, frames) {
      animations.push(node.animate(frames,{duration,easing:"cubic-bezier(.45,0,.18,1)"}));
    }
    const focused = {transform:"translateY(0) scale(1)",filter:"blur(0px)",opacity:1};
    const blurred = offset => ({
      transform:"translateY(calc(" + (offset*100) + "% + " + (offset*10) + "px)) scale(.955)",
      filter:"blur(1.6px)",opacity:.46
    });
    glide(panels[i].panel,[blurred(step),focused]);
    glide(leaving,[focused,blurred(-step)]);
    glide(entering,[blurred(2*step),blurred(step)]);
    // Keep the trailing line visible at the upper edge.
    const shift = [{transform:"translateY(-36px)"},{transform:"translateY(0)"}];
    if (step > 0) glide(above.querySelector("blockquote"),shift);
    else glide(panels[i].quote,[{transform:"translateY(36px)"},{transform:"translateY(0)"}]);
    animations.push(links.animate([{opacity:1},{opacity:0,offset:.12},{opacity:0,offset:.83},{opacity:1}],{duration}));
  }
  function move(step) { show(wrap(index+step),step); }
  more.onclick = () => { initial = false; settle(); expanded = !expanded; renderText(); };
  card.addEventListener("focusin",schedule);
  card.addEventListener("focusout",() => queueMicrotask(schedule));
  if (reviews.length > 1) {
    controls.hidden = false;

    card.addEventListener("pointerdown", event => {
      if (!event.isPrimary || event.button !== 0 || event.target.closest("a,button")) return;
      const edge = event.target.closest(".br-edge");
      gesture = {step:edge ? (edge.classList.contains("br-above") ? -1 : 1) : 0,id:event.pointerId,x:event.clientX,y:event.clientY,time:event.timeStamp};
      card.setPointerCapture(event.pointerId);
      clearTimeout(timer);
    });
    card.addEventListener("pointerup", event => {
      if (gesture?.id !== event.pointerId) return;
      const {x,y,time,step} = gesture;
      gesture = null;
      const dx = event.clientX - x, dy = event.clientY - y;
      if (Math.abs(dx) >= 32 && Math.abs(dx) > Math.abs(dy)*1.4) {
        move(dx < 0 ? 1 : -1);
      } else if (Math.hypot(dx,dy) < 10 && event.timeStamp-time < 500 && !window.getSelection()?.toString()) {
        const rect = card.getBoundingClientRect();
        move(step || (x < rect.left + rect.width/2 ? -1 : 1));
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
      dot.onclick = () => show(i,i < index ? -1 : 1);
      controls.append(dot);
    });
  }
  document.addEventListener("visibilitychange",schedule);
  show(0);
}, {once:true});
