function getUpcomingDate(month, day) {
  const now = new Date();
  const currentYear = now.getFullYear();
  let target = new Date(currentYear, month - 1, day, 0, 0, 0);

  // Check if today is the target date (same month and day)
  const isToday = now.getMonth() === month - 1 && now.getDate() === day;
  
  // If the date has already passed this year (and it's not today), use next year
  if (!isToday && target.getTime() < now.getTime()) {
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

  let intervalId; // Declare before use
  
  const update = () => {
    const { days, hours, minutes, seconds, finished } = formatTimeDiff(targetDate);
    daysBox.value.textContent = days;
    hoursBox.value.textContent = hours;
    minsBox.value.textContent = minutes;
    secsBox.value.textContent = seconds;

    if (finished || (days === "00" && hours === "00" && minutes === "00" && seconds === "00")) {
      timerElement.classList.add("timer-finished");
      if (intervalId) {
        clearInterval(intervalId);
      }
      if (typeof onFinish === "function") {
        onFinish();
      }
      // Also unlock envelope if it exists
      const envelope = document.getElementById("envelope-feb14");
      if (envelope) {
        envelope.classList.remove("envelope-locked");
        envelope.style.cursor = "pointer";
        envelope.style.opacity = "1";
      }
    }
  };

  update();
  intervalId = setInterval(update, 1000);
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
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth(); // 0-indexed (0 = Jan, 1 = Feb)
  const currentDate = now.getDate();
  
  const isValentinesDay = currentMonth === 1 && currentDate === 14; // February is month 1 (0-indexed)
  
  // Check if we're on or past Feb 14 of current year (2026 or later)
  const valentinesThisYear = new Date(currentYear, 1, 14); // Feb 14 of current year
  const isPastValentines = now.getTime() >= valentinesThisYear.getTime();
  
  // Force unlock if year is 2026 or later and we're in February
  const forceUnlock = currentYear >= 2026 && currentMonth === 1 && currentDate >= 14;
  
  // If it's Valentine's Day, set target to now (or slightly in the past) so countdown finishes immediately
  const feb14Target = (isValentinesDay || forceUnlock) ? new Date(now.getTime() - 1000) : getUpcomingDate(2, 14);

  const cfg = window.entriesConfig || entriesConfig || {};
  const envelopeFeb14 = document.getElementById("envelope-feb14");

  // Unlock if it's Valentine's Day OR if we're past Feb 14 of current year OR force unlock
  let feb14Unlocked = isValentinesDay || isPastValentines || forceUnlock;

  // If it's Valentine's Day or past, unlock the envelope immediately
  if ((isValentinesDay || isPastValentines || forceUnlock) && envelopeFeb14) {
    envelopeFeb14.classList.remove("envelope-locked");
    envelopeFeb14.style.cursor = "pointer";
    envelopeFeb14.style.opacity = "1";
    envelopeFeb14.style.pointerEvents = "auto";
    feb14Unlocked = true;
    console.log("Envelope unlocked! Date check:", { isValentinesDay, isPastValentines, forceUnlock, currentYear, currentMonth: currentMonth + 1, currentDate });
  }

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
    // Only lock if it's not Valentine's Day yet AND we're not past Feb 14 AND not force unlocked
    if (!isValentinesDay && !isPastValentines && !forceUnlock) {
      envelopeFeb14.classList.add("envelope-locked");
    } else {
      // Make absolutely sure it's unlocked on Valentine's Day or after
      envelopeFeb14.classList.remove("envelope-locked");
      envelopeFeb14.style.cursor = "pointer";
      envelopeFeb14.style.opacity = "1";
      envelopeFeb14.style.pointerEvents = "auto";
      feb14Unlocked = true;
    }
    
    // Make sure envelope is always clickable (remove any pointer-events restrictions)
    envelopeFeb14.style.pointerEvents = "auto";
    envelopeFeb14.style.cursor = "pointer";
    
    // Function to handle envelope click
    const handleEnvelopeClick = (e) => {
      console.log("Envelope clicked! Unlocked:", feb14Unlocked, "Date check:", { isValentinesDay, isPastValentines, forceUnlock });
      
      // If unlocked (Valentine's Day or after), navigate to letter
      if (feb14Unlocked || isValentinesDay || isPastValentines || forceUnlock) {
        e.preventDefault();
        e.stopPropagation();
        
        const entryIndex = 0;
        try {
          if (window && window.localStorage) {
            window.localStorage.setItem(
              "currentLetter",
              JSON.stringify({ day: "feb14", index: entryIndex, entry: cfg.feb14[entryIndex] })
            );
          }
        } catch (err) {
          console.error("Storage error:", err);
        }
        const params = new URLSearchParams({
          day: "feb14",
          index: String(entryIndex),
        });
        window.location.href = `letter.html?${params.toString()}`;
        return;
      }
      
      // If locked, shake it
      if (!feb14Unlocked) {
        envelopeFeb14.classList.add("envelope-shake");
        setTimeout(() => envelopeFeb14.classList.remove("envelope-shake"), 500);
      }
    };
    
    envelopeFeb14.addEventListener("click", handleEnvelopeClick);
    envelopeFeb14.addEventListener("touchend", handleEnvelopeClick); // For mobile
    
    // Also add click handler to the wrapper as backup
    const envelopeWrapper = envelopeFeb14.closest(".envelope-wrapper");
    if (envelopeWrapper) {
      envelopeWrapper.style.pointerEvents = "none"; // Let clicks pass through to envelope
    }
  }
});

