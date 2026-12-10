function initializeCarousel(carousel) {
  const stage = carousel.querySelector("[data-carousel-stage]");
  const slides = [...carousel.querySelectorAll("[data-carousel-slide]")];
  const selectors = [...carousel.querySelectorAll("[aria-controls]")];
  const controls = carousel.querySelector(".banner-controls");
  const playback = carousel.querySelector(".banner-playback");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let activeSlide = 0;
  let rotating = !reducedMotion.matches;
  let rotationTimer;

  function selectSlide(index) {
    activeSlide = index;
    slides.forEach((composition, position) => {
      composition.setAttribute("aria-hidden", String(position !== index));
      selectors[position].setAttribute("aria-pressed", String(position === index));
    });
  }

  function scheduleRotation() {
    window.clearTimeout(rotationTimer);
    if (!rotating || document.hidden) return;
    rotationTimer = window.setTimeout(() => {
      selectSlide((activeSlide + 1) % slides.length);
      scheduleRotation();
    }, 5500);
  }

  function setRotation(enabled) {
    rotating = enabled;
    playback.setAttribute("aria-label", enabled ? "Pause slideshow" : "Play slideshow");
    playback.firstElementChild.textContent = enabled ? "Ⅱ" : "▶︎";
    stage.setAttribute("aria-live", enabled ? "off" : "polite");
    scheduleRotation();
  }

  selectors.forEach((button, index) => {
    button.addEventListener("click", () => {
      selectSlide(index);
      scheduleRotation();
    });
  });

  playback.addEventListener("click", () => setRotation(!rotating));
  carousel.addEventListener("focusin", event => {
    if (event.target.matches(":focus-visible")) setRotation(false);
  });
  document.addEventListener("visibilitychange", scheduleRotation);
  reducedMotion.addEventListener("change", event => {
    if (event.matches) setRotation(false);
  });

  controls.hidden = false;
  setRotation(rotating);
}

for (const carousel of document.querySelectorAll("[data-carousel]")) {
  initializeCarousel(carousel);
}
