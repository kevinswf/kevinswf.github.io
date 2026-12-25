/* Slideshow behaviour for _includes/slideshow.html */
document.querySelectorAll(".slideshow").forEach((root) => {
  const slides = [...root.querySelectorAll(".slideshow__slide")];
  if (slides.length < 2) return;

  const stage = root.querySelector(".slideshow__stage");
  const toggle = root.querySelector(".slideshow__toggle");
  const dotsBox = root.querySelector(".slideshow__dots");
  const interval = Number(root.dataset.interval) || 5000;
  let current = 0;
  let timer = null;
  let hovered = false;
  let focused = false;
  // Respect visitors who ask their system for less motion: they start paused
  let playing = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const dots = slides.map((slide, i) => {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.className = "slideshow__dot";
    dot.setAttribute("aria-label", `Show image ${i + 1} of ${slides.length}`);
    dot.addEventListener("click", () => show(i));
    dotsBox.append(dot);
    return dot;
  });

  function schedule() {
    clearTimeout(timer);
    if (playing && !hovered && !focused && !document.hidden) {
      timer = setTimeout(() => show(current + 1), interval);
    }
  }

  function show(index) {
    current = (index + slides.length) % slides.length;
    slides.forEach((slide, i) => slide.classList.toggle("is-active", i === current));
    dots.forEach((dot, i) => {
      if (i === current) dot.setAttribute("aria-current", "true");
      else dot.removeAttribute("aria-current");
    });
    schedule();
  }

  function updateToggle() {
    toggle.setAttribute("aria-label", playing ? "Pause slideshow" : "Play slideshow");
    toggle.firstElementChild.className = playing ? "fas fa-pause" : "fas fa-play";
  }

  toggle.addEventListener("click", () => {
    playing = !playing;
    updateToggle();
    schedule();
  });
  root.querySelector(".slideshow__arrow--prev").addEventListener("click", () => show(current - 1));
  root.querySelector(".slideshow__arrow--next").addEventListener("click", () => show(current + 1));

  // Hold the current image while the mouse or keyboard focus is on it
  stage.addEventListener("pointerenter", (e) => {
    if (e.pointerType === "mouse") { hovered = true; schedule(); }
  });
  stage.addEventListener("pointerleave", () => { hovered = false; schedule(); });
  root.addEventListener("focusin", (e) => { focused = e.target.matches(":focus-visible"); schedule(); });
  root.addEventListener("focusout", () => { focused = false; schedule(); });
  document.addEventListener("visibilitychange", schedule);

  // Swipe on touch screens
  let startX = 0;
  let startY = 0;
  stage.addEventListener("touchstart", (e) => {
    startX = e.changedTouches[0].clientX;
    startY = e.changedTouches[0].clientY;
  }, { passive: true });
  stage.addEventListener("touchend", (e) => {
    const dx = e.changedTouches[0].clientX - startX;
    const dy = e.changedTouches[0].clientY - startY;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) show(current + (dx < 0 ? 1 : -1));
  }, { passive: true });

  root.querySelectorAll("[hidden]").forEach((el) => { el.hidden = false; });
  updateToggle();
  show(0);
});
