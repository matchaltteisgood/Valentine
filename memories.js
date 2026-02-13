function getUpcomingDate(month, day) {
  const now = new Date();
  const currentYear = now.getFullYear();
  let target = new Date(currentYear, month - 1, day, 0, 0, 0);

  // If the date has already passed this year, use next year
  if (target.getTime() < now.getTime()) {
    target = new Date(currentYear + 1, month - 1, day, 0, 0, 0);
  }

  return target;
}

function formatTimeDiff(targetDate) {
  const now = new Date();
  const diff = targetDate.getTime() - now.getTime();

  if (diff <= 0) {
    return {
      days: "00",
      hours: "00",
      minutes: "00",
      seconds: "00",
      finished: true,
    };
  }

  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / (60 * 60 * 24));
  const hours = Math.floor((totalSeconds % (60 * 60 * 24)) / (60 * 60));
  const minutes = Math.floor((totalSeconds % (60 * 60)) / 60);
  const seconds = totalSeconds % 60;

  const pad = (n) => String(n).padStart(2, "0");

  return {
    days: pad(days),
    hours: pad(hours),
    minutes: pad(minutes),
    seconds: pad(seconds),
    finished: false,
  };
}

function createTimeBox(label) {
  const box = document.createElement("div");
  box.className = "time-box";

  const value = document.createElement("div");
  value.className = "time-value";
  value.textContent = "00";

  const lbl = document.createElement("span");
  lbl.className = "time-label";
  lbl.textContent = label;

  box.appendChild(value);
  box.appendChild(lbl);

  return { box, value };
}

function initCountdown(timerElement, targetDate, onFinish) {
  const daysBox = createTimeBox("Days");
  const hoursBox = createTimeBox("Hours");
  const minsBox = createTimeBox("Mins");
  const secsBox = createTimeBox("Secs");

  timerElement.appendChild(daysBox.box);
  timerElement.appendChild(hoursBox.box);
  timerElement.appendChild(minsBox.box);
  timerElement.appendChild(secsBox.box);

  const update = () => {
    const { days, hours, minutes, seconds, finished } = formatTimeDiff(targetDate);
    daysBox.value.textContent = days;
    hoursBox.value.textContent = hours;
    minsBox.value.textContent = minutes;
    secsBox.value.textContent = seconds;

    if (finished) {
      timerElement.classList.add("timer-finished");
      clearInterval(intervalId);
      if (typeof onFinish === "function") {
        onFinish();
      }
    }
  };

  update();
  const intervalId = setInterval(update, 1000);
}

function renderEntries(containerId, entries, dayKey) {
  const container = document.getElementById(containerId);
  if (!container) return;

  container.innerHTML = "";

  entries.forEach((entry, index) => {
    const card = document.createElement("article");
    card.className = "entry-card";

    if (entry.image) {
      const imageWrap = document.createElement("div");
      imageWrap.className = "entry-image-wrap";
      const img = document.createElement("img");
      img.src = entry.image;
      img.alt = entry.title || "Memory";
      imageWrap.appendChild(img);
      card.appendChild(imageWrap);
    }

    const content = document.createElement("div");
    content.className = "entry-content";

    if (entry.title) {
      const titleEl = document.createElement("h3");
      titleEl.className = "entry-title";
      titleEl.textContent = entry.title;
      content.appendChild(titleEl);
    }

    if (entry.text) {
      const textEl = document.createElement("p");
      textEl.className = "entry-text";
      textEl.textContent = entry.text;
      content.appendChild(textEl);
    }

    card.appendChild(content);
    card.addEventListener("click", () => {
      try {
        if (window && window.localStorage) {
          window.localStorage.setItem(
            "currentLetter",
            JSON.stringify({ day: dayKey, index, entry })
          );
        }
      } catch (e) {
        // ignore storage errors, still fall back to URL params
      }

      const params = new URLSearchParams({
        day: dayKey,
        index: String(index),
      });
      window.location.href = `letter.html?${params.toString()}`;
    });

    container.appendChild(card);
  });
}

document.addEventListener("DOMContentLoaded", () => {
  const feb14Target = getUpcomingDate(2, 14);

  const cfg = window.entriesConfig || entriesConfig || {};
  const envelopeFeb14 = document.getElementById("envelope-feb14");

  let feb14Unlocked = false;

  document
    .querySelectorAll('.timer[data-target="feb14"]')
    .forEach((el) =>
      initCountdown(el, feb14Target, () => {
        feb14Unlocked = true;
        if (envelopeFeb14) {
          envelopeFeb14.classList.remove("envelope-locked");
        }
      })
    );

  // Valentine envelope leading to its letter
  if (envelopeFeb14 && (cfg.feb14 || []).length > 0) {
    envelopeFeb14.classList.add("envelope-locked");
    envelopeFeb14.addEventListener("click", () => {
      if (!feb14Unlocked) {
        envelopeFeb14.classList.add("envelope-shake");
        setTimeout(() => envelopeFeb14.classList.remove("envelope-shake"), 500);
        return;
      }

      const entryIndex = 0;
      try {
        if (window && window.localStorage) {
          window.localStorage.setItem(
            "currentLetter",
            JSON.stringify({ day: "feb14", index: entryIndex, entry: cfg.feb14[entryIndex] })
          );
        }
      } catch (e) {
        // ignore storage issues
      }
      const params = new URLSearchParams({
        day: "feb14",
        index: String(entryIndex),
      });
      window.location.href = `letter.html?${params.toString()}`;
    });
  }
});

