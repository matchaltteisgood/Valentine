function getQueryParams() {
  const params = new URLSearchParams(window.location.search);
  return {
    day: params.get("day") || "",
    index: parseInt(params.get("index") || "0", 10),
  };
}

function getDayLabel(day) {
  if (day === "feb13") return "Our Monthsary (February 13)";
  if (day === "feb14") return "Valentine’s Day (February 14)";
  return "A special day with you";
}

document.addEventListener("DOMContentLoaded", () => {
  const { day, index } = getQueryParams();

  // Prefer data saved when the card was clicked
  let stored = null;
  try {
    if (window && window.localStorage) {
      const raw = window.localStorage.getItem("currentLetter");
      if (raw) {
        stored = JSON.parse(raw);
      }
    }
  } catch (e) {
    // ignore parse/storage errors and fall back to URL-based lookup
  }

  let dayKey = (stored && stored.day) || day || "feb13";
  let entryIndex = typeof stored?.index === "number" ? stored.index : index;

  const cfg = window.entriesConfig || (typeof entriesConfig !== "undefined" ? entriesConfig : {});

  if (!Object.prototype.hasOwnProperty.call(cfg, dayKey)) {
    dayKey = "feb13";
  }

  const dayEntries = cfg[dayKey] || [];
  if (!Number.isFinite(entryIndex) || !dayEntries[entryIndex]) {
    entryIndex = 0;
  }

  const entry = dayEntries[entryIndex];

  const imageWrap = document.getElementById("letter-image-wrap");
  const titleEl = document.getElementById("letter-title");
  const textEl = document.getElementById("letter-text");
  const tagEl = document.getElementById("letter-tag");
  const card = document.getElementById("letter-card");
  const cover = document.getElementById("letter-cover");
  const content = document.getElementById("letter-content");

  if (!entry) {
    if (titleEl && textEl) {
      titleEl.textContent = "This letter got a little lost...";
      textEl.textContent =
        "But that’s okay — what really matters is that I love you, and I’ll keep writing you new ones.";
    }
    if (imageWrap) {
      imageWrap.innerHTML = "";
    }
    if (card && cover && content) {
      card.classList.add("is-open");
      cover.style.display = "none";
      content.style.opacity = "1";
    }
    return;
  }

  if (tagEl) {
    tagEl.textContent = getDayLabel(dayKey);
  }
  if (titleEl) {
    titleEl.textContent = entry.title || "A little note";
  }
  if (textEl) {
    textEl.textContent = entry.text || "";
  }

  // For Valentine (Feb 14) letters, keep the image area as a soft background
  // and do NOT show the photo, so the focus is on the flower animation.
  if (imageWrap) {
    imageWrap.innerHTML = "";
    if (dayKey !== "feb14" && entry.image) {
      const img = document.createElement("img");
      img.src = entry.image;
      img.alt = entry.title || "Memory";
      imageWrap.appendChild(img);
    }
  }

  // Flower burst effect and unwrap interaction
  const burst = document.getElementById("flowerBurst");

  if (card) {
    card.style.cursor = "pointer";
    let opened = false;

    const playFlower = () => {
      if (!burst || dayKey !== "feb14") return;
      burst.classList.remove("show");
      // Force reflow so animation can restart
      void burst.offsetWidth;
      burst.classList.add("show");
    };

    const openLetter = () => {
      if (!opened) {
        opened = true;
        card.classList.remove("is-wrapped");
        card.classList.add("is-open");
        if (cover) {
          cover.style.pointerEvents = "none";
        }
        if (dayKey === "feb14") {
          playFlower();
        }
      } else {
        // If already open and it's Valentine, allow replaying the bouquet
        playFlower();
      }
    };

    card.addEventListener("click", openLetter);
  }
});

