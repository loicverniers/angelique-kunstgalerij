const paintings = window.PAINTINGS || [];
const gallery = document.querySelector("#gallery");
const featuredRail = document.querySelector("#featuredRail");
const heroOrbit = document.querySelector("#heroOrbit");
const flowStrip = document.querySelector("#flowStrip");
const lightbox = document.querySelector("#lightbox");
const lightboxImage = document.querySelector("#lightboxImage");
const lightboxTitle = document.querySelector("#lightboxTitle");
const lightboxCount = document.querySelector("#lightboxCount");
let activeIndex = 0;
let cursorX = 0;
let cursorY = 0;
let scrollY = 0;
let ticking = false;

function numberLabel(index) {
  return String(index + 1).padStart(2, "0");
}

function openLightbox(index) {
  activeIndex = index;
  const item = paintings[activeIndex];
  lightboxImage.src = item.detail || item.src;
  lightboxImage.alt = item.title;
  lightboxTitle.textContent = item.title;
  lightboxCount.textContent = `${numberLabel(activeIndex)} / ${String(paintings.length).padStart(2, "0")}`;
  lightbox.classList.add("is-open");
  lightbox.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}

function closeLightbox() {
  lightbox.classList.remove("is-open");
  lightbox.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}

function moveLightbox(step) {
  const nextIndex = (activeIndex + step + paintings.length) % paintings.length;
  openLightbox(nextIndex);
}

function makeImageButton(item, index, className, imageKey = "src") {
  const button = document.createElement("button");
  button.className = className;
  button.type = "button";
  button.innerHTML = `<img src="${item[imageKey]}" alt="${item.title}" width="${item.width}" height="${item.height}" loading="lazy">`;
  button.addEventListener("click", () => openLightbox(index));
  return button;
}

function makeHeroPiece(item, index, pieceIndex) {
  const button = makeImageButton(item, index, `float-piece piece-${pieceIndex}`);
  button.setAttribute("aria-label", item.title);
  return button;
}

function makeFeature(item, index) {
  const button = makeImageButton(item, index, "feature-card");
  button.insertAdjacentHTML(
    "beforeend",
    `<span class="caption"><strong>${item.title}</strong><span>${numberLabel(index)}</span></span>`,
  );
  return button;
}

function makeFlowRow(item, index, rowIndex) {
  const row = document.createElement("div");
  row.className = "flow-row";
  const art = makeImageButton(item, index, "flow-art");
  const copy = document.createElement("div");
  copy.className = "flow-copy";
  copy.textContent = `${numberLabel(index)} - ${item.title}`;
  row.append(copy, art);
  if (rowIndex % 2 === 1) row.append(art, copy);
  return row;
}

function makeGalleryCard(item, index) {
  const button = document.createElement("button");
  button.className = "art-card";
  button.type = "button";
  button.innerHTML = `
    <figure>
      <img src="${item.thumb}" alt="${item.title}" width="${item.width}" height="${item.height}" loading="lazy" style="background:${item.color}">
      <figcaption>${numberLabel(index)} - ${item.title}</figcaption>
    </figure>
  `;
  button.addEventListener("click", () => openLightbox(index));
  return button;
}

function paintSite() {
  const heroIndexes = [0, 6, 23];
  heroIndexes.forEach((index, pieceIndex) => {
    if (paintings[index]) heroOrbit.appendChild(makeHeroPiece(paintings[index], index, pieceIndex + 1));
  });

  [7, 12, 18, 23, 26].forEach((index, rowIndex) => {
    if (paintings[index]) flowStrip.appendChild(makeFlowRow(paintings[index], index, rowIndex));
  });

  paintings
    .filter((item) => item.featured)
    .forEach((item) => featuredRail.appendChild(makeFeature(item, paintings.indexOf(item))));

  paintings.forEach((item, index) => {
    gallery.appendChild(makeGalleryCard(item, index));
  });
}

function updateMotion() {
  document.documentElement.style.setProperty("--cursor-x", `${cursorX}px`);
  document.documentElement.style.setProperty("--cursor-y", `${cursorY}px`);
  document.documentElement.style.setProperty("--scroll-y", `${scrollY}px`);
  document.querySelectorAll(".feature-card").forEach((card, index) => {
    const drift = Math.sin(scrollY / 360 + index * 0.8) * 12;
    card.style.setProperty("--feature-drift", `${drift}px`);
  });
  ticking = false;
}

function requestMotionUpdate() {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(updateMotion);
}

function observeReveals() {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) entry.target.classList.add("is-visible");
      });
    },
    { threshold: 0.16, rootMargin: "0px 0px -8% 0px" },
  );

  document.querySelectorAll(".art-card, .flow-art").forEach((element) => observer.observe(element));
}

paintSite();
observeReveals();

document.querySelector("[data-close]").addEventListener("click", closeLightbox);
document.querySelector("[data-prev]").addEventListener("click", () => moveLightbox(-1));
document.querySelector("[data-next]").addEventListener("click", () => moveLightbox(1));

lightbox.addEventListener("click", (event) => {
  if (event.target === lightbox) closeLightbox();
});

document.addEventListener("keydown", (event) => {
  if (!lightbox.classList.contains("is-open")) return;
  if (event.key === "Escape") closeLightbox();
  if (event.key === "ArrowLeft") moveLightbox(-1);
  if (event.key === "ArrowRight") moveLightbox(1);
});

document.addEventListener("pointermove", (event) => {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  cursorX = event.clientX - window.innerWidth / 2;
  cursorY = event.clientY - window.innerHeight / 2;
  requestMotionUpdate();
});

document.addEventListener(
  "scroll",
  () => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    scrollY = window.scrollY;
    requestMotionUpdate();
  },
  { passive: true },
);
