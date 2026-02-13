document.addEventListener("DOMContentLoaded", () => {
  const yesBtn = document.getElementById("yesBtn");
  const noBtn = document.getElementById("noBtn");

  const goToCountdown = () => {
    try {
      if (window && window.localStorage) {
        window.localStorage.setItem("valentineAnswer", "yes");
      }
    } catch (e) {
      // ignore storage issues
    }
    window.location.href = "memories.html";
  };

  if (yesBtn) {
    yesBtn.addEventListener("click", goToCountdown);
  }

  if (noBtn) {
    // On hover, turn "No" into "Yes" (so there are two Yes buttons)
    noBtn.addEventListener("mouseenter", () => {
      noBtn.textContent = "Yes 💗";
      noBtn.classList.remove("ghost");
      noBtn.classList.add("primary");
    });

    // Optional: make it slightly playful on mousemove
    noBtn.addEventListener("mousemove", (e) => {
      const rect = noBtn.getBoundingClientRect();
      const offsetX = (e.clientX - rect.left - rect.width / 2) / 6;
      const offsetY = (e.clientY - rect.top - rect.height / 2) / 6;
      noBtn.style.transform = `translate(${offsetX}px, ${offsetY}px)`;
    });

    noBtn.addEventListener("mouseleave", () => {
      noBtn.style.transform = "translate(0, 0)";
    });

    noBtn.addEventListener("click", () => {
      try {
        if (window && window.localStorage) {
          window.localStorage.setItem("valentineAnswer", "no-but-still-yes");
        }
      } catch (e) {
        // ignore storage
      }
      goToCountdown();
    });
  }
});

