"use strict";

const stage = document.querySelector("#stage");
const controls = document.querySelector("#controls");
const picker = document.querySelector("#page-picker");
const previous = document.querySelector("#previous");
const next = document.querySelector("#next");
const textLayer = document.querySelector("#text-layer");
const textToggle = document.querySelector("#toggle-text");
const narration = document.querySelector("#narration");
const audio = document.querySelector("#audio");
const fullscreen = document.querySelector("#fullscreen");
const notice = document.querySelector("#notice");

let book;
let currentIndex = 0;
let renderToken = 0;
let playbackToken = 0;
let toolbarTimer;
let noticeTimer;
let gestureStart;

function showControls() {
  document.body.classList.remove("controls-hidden");
  clearTimeout(toolbarTimer);
  toolbarTimer = setTimeout(() => {
    if (!controls.contains(document.activeElement)) {
      document.body.classList.add("controls-hidden");
    }
  }, 4500);
}

function notify(message) {
  notice.textContent = message;
  clearTimeout(noticeTimer);
  noticeTimer = setTimeout(() => { notice.textContent = ""; }, 6500);
}

function fail(error) {
  console.error(error);
  document.querySelector("#loading").hidden = true;
  const panel = document.querySelector("#error");
  panel.textContent = `The book could not open: ${error.message}`;
  panel.hidden = false;
  stage.dataset.ready = "false";
}

function validateBook(data) {
  if (!data || typeof data.title !== "string" || typeof data.version !== "string" ||
      !Array.isArray(data.pages) || !data.pages.length) {
    throw new Error("book.json must contain a title, version and pages.");
  }
  const ids = new Set();
  for (const page of data.pages) {
    if (typeof page.id !== "string" || !/^[a-z0-9-]+$/.test(page.id) || ids.has(page.id) ||
        typeof page.label !== "string" || typeof page.image !== "string" ||
        typeof page.alt !== "string" || !Array.isArray(page.blocks) ||
        !(page.audio === null || typeof page.audio === "string")) {
      throw new Error(`Invalid or duplicate page in book.json: ${page.id}`);
    }
    ids.add(page.id);
    for (const block of page.blocks) {
      if (typeof block.text !== "string" || !block.text.trim() ||
          !["story", "title", "reveal"].includes(block.kind) ||
          !["light", "dark"].includes(block.tone) ||
          !["none", "light", "dark"].includes(block.surface) ||
          !["left", "center", "right"].includes(block.align) ||
          ![block.x, block.y, block.width, block.size].every(Number.isFinite) ||
          block.x < 0 || block.y < 0 || block.width < 1 || block.size < 1 ||
          block.x + block.width > 2048 || block.y >= 1536) {
        throw new Error(`Invalid text block on ${page.id}. Check its text and coordinates.`);
      }
    }
  }
}

function stopNarration() {
  playbackToken++;
  audio.pause();
  audio.currentTime = 0;
  narration.textContent = "Read aloud";
  narration.setAttribute("aria-pressed", "false");
}

async function render(index) {
  const token = ++renderToken;
  const pageData = book.pages[index];
  stopNarration();
  stage.dataset.ready = "false";
  document.querySelector("#loading").hidden = false;
  document.querySelector("#error").hidden = true;
  currentIndex = index;
  previous.disabled = index === 0;
  next.disabled = index === book.pages.length - 1;
  picker.value = pageData.id;
  narration.disabled = true;
  showControls();
  try {
    const image = new Image();
    image.alt = pageData.alt;
    image.width = 2048;
    image.height = 1536;
    image.src = pageData.image;
    await image.decode();
    if (token !== renderToken) return false;
    document.querySelector("#illustration").replaceChildren(image);
    const blocks = pageData.blocks.map(block => {
      const element = document.createElement(block.kind === "title" ? "h1" : "p");
      element.className = "text-block";
      element.dataset.kind = block.kind;
      element.dataset.tone = block.tone;
      element.dataset.surface = block.surface;
      element.textContent = block.text;
      element.style.left = `${block.x}px`;
      element.style.top = `${block.y}px`;
      element.style.width = `${block.width}px`;
      element.style.fontSize = `${block.size}px`;
      element.style.textAlign = block.align;
      return element;
    });
    textLayer.replaceChildren(...blocks);
    stage.setAttribute("aria-label", `${book.title}: ${pageData.label}`);
    stage.dataset.page = pageData.id;
    narration.disabled = !pageData.audio;
    narration.title = pageData.audio ? "Play this screen's narration" : "Narration has not been added yet";
    if (pageData.audio) {
      audio.src = pageData.audio;
    } else {
      audio.removeAttribute("src");
    }
    audio.load();
    document.querySelector("#loading").hidden = true;
    stage.dataset.ready = "true";
    history.replaceState(null, "", `#${pageData.id}`);
    return true;
  } catch (error) {
    if (token === renderToken) {
      fail(new Error(`Could not load the illustration for ${pageData.label}: ${error.message}`));
    }
    return false;
  }
}

async function playNarration() {
  if (!book.pages[currentIndex].audio || stage.dataset.ready !== "true") return;
  const token = ++playbackToken;
  try {
    await audio.play();
    if (token !== playbackToken) return;
    narration.textContent = "Pause";
    narration.setAttribute("aria-pressed", "true");
  } catch (error) {
    if (token !== playbackToken) return;
    console.error(error);
    notify(`Narration could not play: ${error.message}. Tap Read aloud to try again.`);
  }
}

previous.addEventListener("click", () => { if (currentIndex > 0) render(currentIndex - 1); });
next.addEventListener("click", () => { if (currentIndex < book.pages.length - 1) render(currentIndex + 1); });
picker.addEventListener("change", () => {
  render(book.pages.findIndex(page => page.id === picker.value));
});

textToggle.addEventListener("click", () => {
  textLayer.hidden = !textLayer.hidden;
  textToggle.textContent = textLayer.hidden ? "Show text" : "Hide text";
  textToggle.setAttribute("aria-pressed", String(!textLayer.hidden));
});

narration.addEventListener("click", () => {
  if (audio.paused) {
    playNarration();
  } else {
    playbackToken++;
    audio.pause();
    narration.textContent = "Read aloud";
    narration.setAttribute("aria-pressed", "false");
  }
});

audio.addEventListener("ended", async () => {
  narration.textContent = "Read aloud";
  narration.setAttribute("aria-pressed", "false");
  if (!document.querySelector("#continuous").checked || currentIndex === book.pages.length - 1) return;
  const ready = await render(currentIndex + 1);
  if (!ready) return;
  if (book.pages[currentIndex].audio) await playNarration();
  else notify("Narration has not been added for this screen. You can continue with Next.");
});

audio.addEventListener("error", () => {
  if (book?.pages[currentIndex].audio) {
    console.error("Narration load failed", audio.error);
    notify("Could not load this screen's narration. Check its audio file in book.json.");
    narration.textContent = "Read aloud";
    narration.setAttribute("aria-pressed", "false");
  }
});

fullscreen.hidden = !document.fullscreenEnabled;
fullscreen.addEventListener("click", async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch (error) {
    console.error(error);
    notify(`Full screen is unavailable: ${error.message}`);
  }
});
document.addEventListener("fullscreenchange", () => {
  fullscreen.textContent = document.fullscreenElement ? "Exit full screen" : "Full screen";
});

document.addEventListener("keydown", event => {
  if (!book || /^(INPUT|SELECT|BUTTON)$/.test(event.target.tagName)) return;
  if (event.key === "ArrowRight" && currentIndex < book.pages.length - 1) {
    event.preventDefault();
    render(currentIndex + 1);
  } else if (event.key === "ArrowLeft" && currentIndex > 0) {
    event.preventDefault();
    render(currentIndex - 1);
  }
  showControls();
});

stage.addEventListener("pointerdown", event => {
  gestureStart = { x: event.clientX, y: event.clientY };
  showControls();
});
stage.addEventListener("pointerup", event => {
  if (!gestureStart || !book) return;
  const dx = event.clientX - gestureStart.x;
  const dy = event.clientY - gestureStart.y;
  gestureStart = null;
  if (Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
  if (dx < 0 && currentIndex < book.pages.length - 1) render(currentIndex + 1);
  if (dx > 0 && currentIndex > 0) render(currentIndex - 1);
});
stage.addEventListener("pointercancel", () => { gestureStart = null; });
document.addEventListener("pointermove", showControls);
controls.addEventListener("focusin", showControls);

new ResizeObserver(() => {
  stage.style.setProperty("--scale", String(stage.clientWidth / 2048));
}).observe(stage);

async function openBook() {
  try {
    const response = await fetch("book.json", { cache: "no-store" });
    if (!response.ok) throw new Error(`book.json returned HTTP ${response.status}`);
    book = await response.json();
    validateBook(book);
    document.title = book.title;
    document.querySelector("#edition").textContent = `v${book.version}`;
    for (const page of book.pages) {
      const option = document.createElement("option");
      option.value = page.id;
      option.textContent = page.label;
      picker.append(option);
    }
    const requested = location.hash.slice(1);
    const index = book.pages.findIndex(page => page.id === requested);
    if (requested && index < 0) notify(`Unknown screen "${requested}". Opening the cover.`);
    await render(index < 0 ? 0 : index);
  } catch (error) {
    fail(error);
  }
}

openBook();
