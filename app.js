// 1. Configuration (edit these to customize)
// ---------------------------------------------------------------------------
const FRIEND_NAME = "Zaina Rana"; // All displayed instances use this
const START_DATE = "2025-03-01"; // YYYY-MM-DD string
const MILESTONE_TITLE = "1 Year Coke-Free";
const THEME_MODE = "purple-green"; // e.g., "purple-green" (maps to body class)
const AUTHOR_SIGNATURE = "Zain Arif";
const FRIEND_CONTACT_METHODS = {
  email: "Zainarana09@gmail.com", // placeholder
};
const CELEBRATION_MESSAGE = "A full year of discipline and Coke-free consistency. That’s huge!!! Im so proud of you! Cant wait to see whats next!"

// Cap stats at exactly one year: 365 / 8760 / 525600
const CAP_AT_YEAR = false; // Set to false if you want the counters to keep going

// LocalStorage key for guestbook
const GUESTBOOK_STORAGE_KEY = "one-year-coke-free-guestbook-v1";

// Deployment note (GitHub Pages):
// Push these three files (index.html, styles.css, app.js) to a GitHub repo and
// enable GitHub Pages on the main branch, serving from the root. No build step is required.

// 2. App state
// ---------------------------------------------------------------------------
const state = {
  currentPath: "landing", // 'landing' | 'poem' | 'congrats'
  hypeLines: [
    "Consistency like this doesn’t happen by accident.",
    "One little choice, repeated for one big year.",
    "Coke-free and fully in control. That’s you.",
    "Discipline is loud in the results, quiet in the days.",
    "A whole year of ‘no thanks’ turned into a milestone.",
    "This is what long-game confidence looks like.",
    "You rewired a habit one sip at a time.",
    "Coke-free and still entirely yourself—just clearer.",
    "Your future self is clapping for this year.",
    "Genuinely impressed, can't wait to see whats next!",
    "I know you're gonna crush it!",
    "You're an inspiration!",
    "You're a rockstar!",
    "You're a legend!",
    "You're a boss!",
    "You're a genius!",
    "You're a Baddie!",
    "You're a champion!",
    "You're a hero!",
    "You're a trailblazer!",
    "You're a pioneer!",
    "You're a legend!",
    "You're a boss!",
    "You're a genius!",
    "You're a superstar!",
    "your a Coke-Free Queen!",
    "your a Coke-Free Princess!",
    "your a Coke-Free Legend!",
    "your a Coke-Free Lady!",
  ],
  currentHypeIndex: 0,
  confettiRunning: false,
  confettiParticles: [],
  confettiFrameId: null,
};

// 3. Utility helpers
// ---------------------------------------------------------------------------
function $(selector) {
  return document.querySelector(selector);
}

function showToast(message, type = "success") {
  const toast = $("#toast");
  if (!toast) return;

  toast.textContent = message;
  toast.classList.remove("success", "error");
  toast.classList.add(type);
  toast.classList.add("show");

  window.clearTimeout(showToast._timeoutId);
  showToast._timeoutId = window.setTimeout(() => {
    toast.classList.remove("show");
  }, 1600);
}

function parseStartDate(dateString) {
  // Expecting YYYY-MM-DD
  const parts = dateString.split("-");
  if (parts.length !== 3) return null;
  const [year, month, day] = parts.map((p) => parseInt(p, 10));
  if (!year || !month || !day) return null;
  return new Date(year, month - 1, day);
}

function clampYearStats(diffMs) {
  if (diffMs <= 0) {
    return { days: 0, hours: 0, minutes: 0 };
  }
  const totalMinutes = Math.floor(diffMs / (1000 * 60));
  const totalHours = Math.floor(diffMs / (1000 * 60 * 60));
  const totalDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  const maxDays = 365;
  const maxHours = 8760;
  const maxMinutes = 525600;

  const days = CAP_AT_YEAR ? Math.min(totalDays, maxDays) : totalDays;
  const hours = CAP_AT_YEAR ? Math.min(totalHours, maxHours) : totalHours;
  const minutes = CAP_AT_YEAR ? Math.min(totalMinutes, maxMinutes) : totalMinutes;

  return { days, hours, minutes };
}

// 4. Time stats
// ---------------------------------------------------------------------------
function updateStats() {
  const startDate = parseStartDate(START_DATE);
  const daysEl = $("#daysStat");
  const hoursEl = $("#hoursStat");
  const minutesEl = $("#minutesStat");

  if (!startDate || !daysEl || !hoursEl || !minutesEl) return;

  const now = new Date();
  let diffMs = now.getTime() - startDate.getTime();
  if (diffMs < 0) diffMs = 0; // If START_DATE is in the future, show 0

  const { days, hours, minutes } = clampYearStats(diffMs);

  daysEl.textContent = days.toString();
  hoursEl.textContent = hours.toString();
  minutesEl.textContent = minutes.toString();
}

// 5. Hype generator
// ---------------------------------------------------------------------------
function renderHype() {
  const hypeMeta = $("#hypeMeta");
  const hypeLineEl = $("#hypeLine");
  if (!hypeMeta || !hypeLineEl || state.hypeLines.length === 0) return;

  const idx = state.currentHypeIndex % state.hypeLines.length;
  hypeLineEl.textContent = state.hypeLines[idx];
  hypeMeta.textContent = `hype generator • ${idx + 1}/${state.hypeLines.length}`;
}

function nextHypeLine() {
  state.currentHypeIndex = (state.currentHypeIndex + 1) % state.hypeLines.length;
  renderHype();
}

// 6. Confetti implementation (no external libraries)
// ---------------------------------------------------------------------------
function initConfettiCanvas() {
  const canvas = $("#confettiCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  function resize() {
    canvas.width = window.innerWidth * window.devicePixelRatio;
    canvas.height = window.innerHeight * window.devicePixelRatio;
    ctx.setTransform(window.devicePixelRatio, 0, 0, window.devicePixelRatio, 0, 0);
  }

  resize();
  window.addEventListener("resize", resize);
}

function spawnConfettiBurst(intensity = "small") {
  const canvas = $("#confettiCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const particleCount = intensity === "large" ? 200 : 80;
  const colors = [
    "#ec4899",
    "#f472b6",
    "#fbcfe8",
    "#fdf2f8",
    "#db2777",
    "#f9a8d4",
  ];

  for (let i = 0; i < particleCount; i++) {
    state.confettiParticles.push({
      x: Math.random() * window.innerWidth,
      y: -20 - Math.random() * 80,
      vx: (Math.random() - 0.5) * 4,
      vy: 4 + Math.random() * 4,
      size: 6 + Math.random() * 4,
      color: colors[Math.floor(Math.random() * colors.length)],
      alpha: 1,
      rotation: Math.random() * Math.PI * 2,
      rotationSpeed: (Math.random() - 0.5) * 0.2,
    });
  }

  if (!state.confettiRunning) {
    state.confettiRunning = true;
    animateConfetti(ctx);
  }
}

function animateConfetti(ctx) {
  const gravity = 0.13;
  const drag = 0.995;

  function frame() {
    if (state.confettiParticles.length === 0) {
      state.confettiRunning = false;
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      state.confettiFrameId = null;
      return;
    }

    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

    state.confettiParticles.forEach((p) => {
      p.vx *= drag;
      p.vy = p.vy * drag + gravity;
      p.x += p.vx;
      p.y += p.vy;
      p.rotation += p.rotationSpeed;
      p.alpha -= 0.007;
    });

    state.confettiParticles = state.confettiParticles.filter(
      (p) => p.alpha > 0 && p.y < window.innerHeight + 40
    );

    state.confettiParticles.forEach((p) => {
      ctx.save();
      ctx.globalAlpha = Math.max(p.alpha, 0);
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
      ctx.restore();
    });

    state.confettiFrameId = window.requestAnimationFrame(frame);
  }

  if (!state.confettiFrameId) {
    state.confettiFrameId = window.requestAnimationFrame(frame);
  }
}

// 7. Routing and view logic (hash-based)
// ---------------------------------------------------------------------------
function setRouteFromHash() {
  const hash = window.location.hash || "#landing";
  if (hash === "#poem") {
    setPath("poem");
  } else if (hash === "#congrats") {
    setPath("congrats");
  } else {
    setPath("landing");
  }
}

function setPath(path) {
  state.currentPath = path;

  const landingSection = $("#landingSection");
  const mainSection = $("#mainSection");
  const poemContent = $("#poemContent");
  const congratsContent = $("#congratsContent");
  const modal = $("#choiceModal");

  if (!landingSection || !mainSection || !poemContent || !congratsContent) return;

  if (path === "landing") {
    landingSection.classList.remove("hidden");
    mainSection.classList.add("hidden");
    poemContent.classList.add("hidden");
    congratsContent.classList.add("hidden");
    closeModal();
  } else {
    landingSection.classList.add("hidden");
    mainSection.classList.remove("hidden");
    if (path === "poem") {
      poemContent.classList.remove("hidden");
      congratsContent.classList.add("hidden");
    } else if (path === "congrats") {
      poemContent.classList.add("hidden");
      congratsContent.classList.remove("hidden");
    }
    if (modal) {
      modal.classList.add("hidden");
    }
  }
}

function openModal() {
  const modal = $("#choiceModal");
  if (!modal) return;
  modal.classList.remove("hidden");
}

function closeModal() {
  const modal = $("#choiceModal");
  if (!modal) return;
  modal.classList.add("hidden");
}

// 8. Share behavior
// ---------------------------------------------------------------------------
async function handleShare() {
  const shareUrl = window.location.href;
  const shareTitle = MILESTONE_TITLE;
  const shareText = `${FRIEND_NAME} just went one year sober of no coke!!!`;

  try {
    if (navigator.share) {
      await navigator.share({
        title: shareTitle,
        text: shareText,
        url: shareUrl,
      });
      showToast("Shared! 🎉", "success");
    } else if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(shareUrl);
      showToast("Link copied to clipboard.", "success");
    } else {
      showToast("Copy from the address bar to share.", "error");
    }
  } catch (err) {
    // If share fails, fall back to clipboard
    if (navigator.clipboard && navigator.clipboard.writeText) {
      try {
        await navigator.clipboard.writeText(shareUrl);
        showToast("Link copied to clipboard.", "success");
      } catch {
        showToast("Copy from the address bar to share.", "error");
      }
    } else {
      showToast("Copy from the address bar to share.", "error");
    }
  }
}

// 9. Guestbook
// ---------------------------------------------------------------------------
function loadGuestbook() {
  try {
    const raw = window.localStorage.getItem(GUESTBOOK_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed;
  } catch {
    return [];
  }
}

function saveGuestbook(entries) {
  try {
    window.localStorage.setItem(GUESTBOOK_STORAGE_KEY, JSON.stringify(entries));
  } catch {
    // Ignore storage failures
  }
}

function formatTimestamp(date) {
  return date.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function renderGuestbook(entries) {
  const list = $("#guestbookList");
  if (!list) return;
  list.innerHTML = "";

  if (!entries || entries.length === 0) {
    const li = document.createElement("li");
    li.className = "guestbook-item";
    li.textContent = "No messages yet. Be the first to sign the card.";
    list.appendChild(li);
    return;
  }

  entries.forEach((entry) => {
    const li = document.createElement("li");
    li.className = "guestbook-item";

    const header = document.createElement("div");
    header.className = "guestbook-item-header";

    const nameEl = document.createElement("span");
    nameEl.className = "guestbook-name";
    nameEl.textContent = entry.name || "Anonymous";

    const timeEl = document.createElement("span");
    timeEl.className = "guestbook-timestamp";
    timeEl.textContent = entry.timestamp;

    header.appendChild(nameEl);
    header.appendChild(timeEl);

    const msgEl = document.createElement("p");
    msgEl.className = "guestbook-message";
    msgEl.textContent = entry.message;

    li.appendChild(header);
    li.appendChild(msgEl);

    list.appendChild(li);
  });
}

function setupGuestbook() {
  const form = $("#guestbookForm");
  const nameInput = $("#guestName");
  const msgInput = $("#guestMessage");
  const clearButton = $("#clearGuestbookButton");

  if (!form || !nameInput || !msgInput || !clearButton) return;

  let entries = loadGuestbook();
  renderGuestbook(entries);

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = nameInput.value.trim();
    const message = msgInput.value.trim();

    if (!message) {
      showToast("Message can’t be empty.", "error");
      return;
    }

    if (message.length > 140) {
      showToast("Keep it under 140 characters.", "error");
      return;
    }

    const entry = {
      name,
      message,
      timestamp: formatTimestamp(new Date()),
    };

    entries = [entry, ...entries].slice(0, 100);
    saveGuestbook(entries);
    renderGuestbook(entries);
    form.reset();
    showToast("Message added 🎉", "success");
  });

  clearButton.addEventListener("click", () => {
    entries = [];
    saveGuestbook(entries);
    renderGuestbook(entries);
    showToast("Guestbook cleared.", "success");
  });
}

// 10. Init DOM content
// ---------------------------------------------------------------------------
function initStaticText() {
  // Theme
  const body = document.body;
  if (body) {
    const themeClassMap = {
      "purple-green": "theme-purple-green",
    };
    const themeClass = themeClassMap[THEME_MODE] || THEME_MODE;
    body.classList.add(themeClass);
  }

  // Current date in pill
  const currentDateText = $("#currentDateText");
  if (currentDateText) {
    const now = new Date();
    currentDateText.textContent = now.toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  }

  // Hero content
  const milestoneTitleEl = $("#milestoneTitle");
  const milestoneSubtitleEl = $("#milestoneSubtitle");
  const celebrationMessageEl = $("#celebrationMessage");

  if (milestoneTitleEl) {
    milestoneTitleEl.textContent = MILESTONE_TITLE;
  }
  if (milestoneSubtitleEl) {
    milestoneSubtitleEl.textContent = `${FRIEND_NAME} has been Coke-free since ${START_DATE}.`;
  }
  if (celebrationMessageEl && CELEBRATION_MESSAGE) {
    celebrationMessageEl.textContent = CELEBRATION_MESSAGE;
  }

  // Modal & path-specific copy
  const modalHeadline = $("#modalHeadline");
  const friendOptionButton = $("#friendOptionButton");
  const supporterOptionButton = $("#supporterOptionButton");
  const poemTitle = $("#poemTitle");
  const poemBody = $("#poemBody");
  const templateMessage = $("#templateMessage");

  if (modalHeadline) {
    modalHeadline.textContent = `${FRIEND_NAME} just went one year sober of no coke!!!`;
  }
  if (friendOptionButton) {
    friendOptionButton.textContent = `I am ${FRIEND_NAME}!`;
  }
  if (supporterOptionButton) {
    supporterOptionButton.textContent = "that’s so cool!";
  }
  if (poemTitle) {
    poemTitle.textContent = `This one’s for you, ${FRIEND_NAME} 🏆🚫🥤🎉`;
  }
  if (poemBody) {
    // 10–16 lines, warm and celebratory, references one year, discipline, Coke-free
    const poemLines = [
      "Hey Zaina, look at you, a year in, Coke-free and crushing it!",
      "365 days without a sip of that black poison shit.",
      "Every little “no thanks” became another brick of discipline.",
      "Stacked into an internal house of health, inside the body that your living in.",
      "",
      "You went Coke-free without losing any of your spark.",
      "Just traded a quick sip for a longer, healthier and happier heart.",
      "Now your living a new life, built on the choices that you made,",
      "the kind that makes the future feel closer, shaped in your own special way.",
      "",
      "I know your internal organs are proud of you, but I am even prouder!",
      "Because one year later, this is now more than just a checked box on a calendar,",
      "It’s a story about consistency, when no one was listening.",
      "Hold this as proof: you can rewrite your story no matter what drink you are sipping.",
      "",
      "Coca-Cola, Protein shakes, Pepsi, Fanta, Sprite, or even Gatorade",
      "Drink whatever you want today, because today all your debts are paid!",
      "And even if you don't want to drink anything, that's fine too!",
      "Because at the end of a long day, you can always chill with me, because I will always love you <3",
      "",
      "With love, your favourite beverage after a long day 🤗💕",
    ];
    poemBody.textContent = poemLines.join("\n");
  }

  if (templateMessage) {
    templateMessage.value =
      `Hey ${FRIEND_NAME}, just heard you hit one full year Coke-free and I’m genuinely impressed. ` +
      "That’s real discipline and I’m cheering you on for whatever habit you want to shape next. 🎉";
  }

  // Contact methods
  const emailLink = $("#emailLink");
  if (emailLink) {
    const email = FRIEND_CONTACT_METHODS.email || "";
    emailLink.href = email ? `mailto:${email}` : "#";
  }
}

function initEventListeners() {
  const landingButton = $("#landingButton");
  const closeModalButton = $("#closeModalButton");
  const friendOptionButton = $("#friendOptionButton");
  const supporterOptionButton = $("#supporterOptionButton");
  const backFromPoemButton = $("#backFromPoemButton");
  const backFromCongratsButton = $("#backFromCongratsButton");
  const confettiButton = $("#confettiButton");
  const friendConfettiButton = $("#friendConfettiButton");
  const shareButton = $("#shareButton");
  const hypeButton = $("#hypeButton");
  const copyTemplateButton = $("#copyTemplateButton");

  if (landingButton) {
    landingButton.addEventListener("click", () => {
      openModal();
    });
  }

  if (closeModalButton) {
    closeModalButton.addEventListener("click", () => {
      closeModal();
      setPath("landing");
      window.location.hash = "#landing";
    });
  }

  if (friendOptionButton) {
    friendOptionButton.addEventListener("click", () => {
      window.location.hash = "#poem";
      setPath("poem");
    });
  }

  if (supporterOptionButton) {
    supporterOptionButton.addEventListener("click", () => {
      window.location.hash = "#congrats";
      setPath("congrats");
    });
  }

  if (backFromPoemButton) {
    backFromPoemButton.addEventListener("click", () => {
      window.location.hash = "#landing";
      setPath("landing");
    });
  }

  if (backFromCongratsButton) {
    backFromCongratsButton.addEventListener("click", () => {
      window.location.hash = "#landing";
      setPath("landing");
    });
  }

  if (confettiButton) {
    confettiButton.addEventListener("click", () => {
      spawnConfettiBurst("large");
    });
  }

  if (friendConfettiButton) {
    friendConfettiButton.addEventListener("click", () => {
      spawnConfettiBurst("large");
    });
  }

  if (shareButton) {
    shareButton.addEventListener("click", () => {
      handleShare();
    });
  }

  if (hypeButton) {
    hypeButton.addEventListener("click", () => {
      nextHypeLine();
    });
  }

  if (copyTemplateButton) {
    copyTemplateButton.addEventListener("click", async () => {
      const templateMessage = $("#templateMessage");
      if (!templateMessage) return;
      const text = templateMessage.value;

      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(text);
          showToast("Template copied.", "success");
        } else {
          showToast("Copy the text manually.", "error");
        }
      } catch {
        showToast("Copy the text manually.", "error");
      }
    });
  }

  window.addEventListener("hashchange", () => {
    setRouteFromHash();
  });
}

function initAutoConfetti() {
  // Small burst shortly after page load on landing
  window.setTimeout(() => {
    if (state.currentPath === "landing") {
      spawnConfettiBurst("small");
    }
  }, 400);
}

// 11. Bootstrapping
// ---------------------------------------------------------------------------
document.addEventListener("DOMContentLoaded", () => {
  initConfettiCanvas();
  initStaticText();
  renderHype();
  setRouteFromHash();
  initEventListeners();
  setupGuestbook();
  updateStats();
  initAutoConfetti();

  // Keep stats up to date
  window.setInterval(updateStats, 1000 * 60); // update every minute
});

