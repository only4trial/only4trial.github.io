import {
  auth,
  getHomeDoc,
  signInWithGooglePopup,
  signOutUser,
  onAuthStateChanged
} from "./firebase.js";

const DEFAULT_TITLE = "Only4trial";
const DEFAULT_MESSAGE = "Welcome to Only4trial";
const GUEST_STORAGE_KEY = "only4trial_guest_session";
const LAMP_THEME_STORAGE_KEY = "only4trial_lamp_theme";

// 12 Luxury Lamp Themes (exact order matching reference collage)
const LAMP_THEMES = [
  { name: "Royal Gold",      file: "assets/lamps/01-royal-gold.webp",      dot: "#e0a52c", glow: "224, 165, 44",  alpha: 0.25 },
  { name: "Silver Chrome",   file: "assets/lamps/02-silver-chrome.webp",   dot: "#cfd6e2", glow: "196, 206, 224", alpha: 0.20 },
  { name: "Midnight Black",  file: "assets/lamps/03-midnight-black.webp",  dot: "#3f3f46", glow: "190, 145, 72",  alpha: 0.16 },
  { name: "Ruby Red",        file: "assets/lamps/04-ruby-red.webp",        dot: "#c82838", glow: "204, 48, 62",   alpha: 0.24 },
  { name: "Royal Blue",      file: "assets/lamps/05-royal-blue.webp",      dot: "#1d5de6", glow: "38, 108, 244",  alpha: 0.25 },
  { name: "Amethyst Purple", file: "assets/lamps/06-amethyst-purple.webp", dot: "#9238d4", glow: "152, 62, 220",  alpha: 0.25 },
  { name: "Luxury Pink",     file: "assets/lamps/07-luxury-pink.webp",     dot: "#d9368e", glow: "224, 66, 152",  alpha: 0.24 },
  { name: "Turquoise",       file: "assets/lamps/08-turquoise.webp",       dot: "#16aebf", glow: "28, 188, 204",  alpha: 0.24 },
  { name: "Emerald Green",   file: "assets/lamps/09-emerald-green.webp",   dot: "#169c3e", glow: "28, 168, 68",   alpha: 0.24 },
  { name: "Copper Bronze",   file: "assets/lamps/10-copper-bronze.webp",   dot: "#c66830", glow: "204, 108, 48",  alpha: 0.25 },
  { name: "Sapphire Navy",   file: "assets/lamps/11-sapphire-navy.webp",   dot: "#2549a6", glow: "44, 82, 184",   alpha: 0.24 },
  { name: "Pearl White",     file: "assets/lamps/12-pearl-white.webp",     dot: "#ece5d5", glow: "228, 214, 188", alpha: 0.22 }
];

// Existing authentication / UI elements
const titleEl = document.getElementById("title");
const messageEl = document.getElementById("message");
const entryView = document.getElementById("entryView");
const sessionView = document.getElementById("sessionView");
const googleLoginBtn = document.getElementById("googleLogin");
const googleLoginText = document.getElementById("googleLoginText");
const guestLoginBtn = document.getElementById("guestLogin");
const signOutBtn = document.getElementById("signOutBtn");
const statusBanner = document.getElementById("statusBanner");
const statusText = document.getElementById("statusText");
const retryBtn = document.getElementById("retryBtn");
const userAvatar = document.getElementById("userAvatar");
const sessionHeading = document.getElementById("sessionHeading");
const sessionSubtext = document.getElementById("sessionSubtext");
const sessionBadge = document.getElementById("sessionBadge");
const sessionMessage = document.getElementById("sessionMessage");

// Lamp & pull-cord elements
const lampImgA = document.getElementById("lampImgA");
const lampImgB = document.getElementById("lampImgB");
const lampSwitchPulse = document.getElementById("lampSwitchPulse");
const pullCordBtn = document.getElementById("pullCord");
const cordPendulum = document.getElementById("cordPendulum");
const cordChainInner = document.getElementById("cordChainInner");
const cordBeads = document.getElementById("cordBeads");
const themeReadout = document.getElementById("themeReadout");
const themeDot = document.getElementById("themeDot");
const themeName = document.getElementById("themeName");
const themeCount = document.getElementById("themeCount");

let homeMessage = DEFAULT_MESSAGE;
let activeMode = "entry"; // "entry" | "google" | "guest"

// Render "Only4trial" with the signature gold "4" safely without innerHTML
function renderBrandedTitle(rawTitle) {
  const text = (rawTitle || DEFAULT_TITLE).trim() || DEFAULT_TITLE;
  titleEl.textContent = "";
  const match = /^Only(4)trial$/i.exec(text);
  if (match) {
    titleEl.appendChild(document.createTextNode(text.slice(0, 4)));
    const accent = document.createElement("span");
    accent.className = "brand-accent";
    accent.textContent = "4";
    titleEl.appendChild(accent);
    titleEl.appendChild(document.createTextNode(text.slice(5)));
  } else {
    titleEl.textContent = text;
  }
}

function showStatus(text, type = "info", showRetry = false) {
  statusText.textContent = text;
  statusBanner.classList.remove("is-error", "is-success");
  if (type === "error") {
    statusBanner.classList.add("is-error");
  } else if (type === "success") {
    statusBanner.classList.add("is-success");
  }
  retryBtn.hidden = !showRetry;
  statusBanner.hidden = false;
}

function hideStatus() {
  statusBanner.hidden = true;
  retryBtn.hidden = true;
  statusText.textContent = "";
}

function showEntryView() {
  activeMode = "entry";
  entryView.hidden = false;
  sessionView.hidden = true;
}

function showGoogleSession(user) {
  activeMode = "google";
  sessionStorage.removeItem(GUEST_STORAGE_KEY);
  hideStatus();

  const displayName = user.displayName || "User";
  const initial = displayName.trim().charAt(0).toUpperCase() || "U";

  userAvatar.innerHTML = "";
  if (user.photoURL) {
    const img = document.createElement("img");
    img.src = user.photoURL;
    img.alt = displayName;
    img.referrerPolicy = "no-referrer";
    img.addEventListener("error", () => {
      userAvatar.textContent = initial;
    });
    userAvatar.appendChild(img);
  } else {
    userAvatar.textContent = initial;
  }

  sessionHeading.textContent = `Welcome, ${displayName}`;
  sessionSubtext.textContent = user.email || "";
  sessionBadge.textContent = "Signed in with Google";
  sessionBadge.classList.remove("is-guest");
  sessionMessage.textContent = homeMessage;
  signOutBtn.textContent = "Sign Out";

  entryView.hidden = true;
  sessionView.hidden = false;
}

function showGuestSession() {
  activeMode = "guest";
  sessionStorage.setItem(GUEST_STORAGE_KEY, "1");
  hideStatus();

  userAvatar.innerHTML = "";
  userAvatar.textContent = "G";
  sessionHeading.textContent = "Welcome, Guest";
  sessionSubtext.textContent = "You are browsing without logging in.";
  sessionBadge.textContent = "Guest Session";
  sessionBadge.classList.add("is-guest");
  sessionMessage.textContent = homeMessage;
  signOutBtn.textContent = "Back to Login";

  entryView.hidden = true;
  sessionView.hidden = false;
}

function getFriendlyAuthError(error) {
  const code = error && error.code ? error.code : "";
  switch (code) {
    case "auth/popup-closed-by-user":
      return "Sign-in popup was closed before completing.";
    case "auth/cancelled-popup-request":
      return "Another sign-in popup is already open.";
    case "auth/popup-blocked":
      return "Popup was blocked by your browser. Please allow popups and try again.";
    case "auth/network-request-failed":
      return "Network error during sign-in. Please check your connection.";
    case "auth/unauthorized-domain":
      return "This domain is not authorized for Google Sign-In in Firebase.";
    default:
      return error && error.message ? error.message : "Unable to sign in right now.";
  }
}

// Firestore से home message पढ़ना (non-blocking, with fallback and error handling)
async function loadHomeContent() {
  try {
    const docSnap = await getHomeDoc();

    if (docSnap.exists()) {
      const data = docSnap.data();
      const fetchedTitle = (data.title || "").trim() || DEFAULT_TITLE;
      const fetchedMessage = (data.message || "").trim() || DEFAULT_MESSAGE;

      homeMessage = fetchedMessage;
      renderBrandedTitle(fetchedTitle);
      messageEl.textContent = fetchedMessage;
    } else {
      homeMessage = DEFAULT_MESSAGE;
      renderBrandedTitle(DEFAULT_TITLE);
      messageEl.textContent = DEFAULT_MESSAGE;
    }

    if (activeMode !== "entry") {
      sessionMessage.textContent = homeMessage;
    }

    if (!retryBtn.hidden) {
      hideStatus();
    }
  } catch (error) {
    console.error("Failed to load home content:", error);
    renderBrandedTitle(DEFAULT_TITLE);
    messageEl.textContent = DEFAULT_MESSAGE;
    showStatus("Could not load the live message. You can still continue.", "error", true);
  }
}

// Attach button listeners immediately so UI is always responsive
googleLoginBtn.addEventListener("click", async () => {
  hideStatus();
  googleLoginBtn.disabled = true;
  guestLoginBtn.disabled = true;
  googleLoginText.textContent = "Signing in...";

  try {
    const result = await signInWithGooglePopup();
    if (result && result.user) {
      showGoogleSession(result.user);
    }
  } catch (error) {
    console.error("Google sign-in failed:", error);
    showStatus(getFriendlyAuthError(error), "error");
  } finally {
    googleLoginBtn.disabled = false;
    guestLoginBtn.disabled = false;
    googleLoginText.textContent = "Login with Google";
  }
});

guestLoginBtn.addEventListener("click", () => {
  showGuestSession();
});

signOutBtn.addEventListener("click", async () => {
  hideStatus();
  if (activeMode === "google") {
    signOutBtn.disabled = true;
    try {
      await signOutUser();
      showEntryView();
      showStatus("You have been signed out.", "success");
    } catch (error) {
      console.error("Sign-out failed:", error);
      showStatus("Could not sign out. Please try again.", "error");
    } finally {
      signOutBtn.disabled = false;
    }
  } else {
    sessionStorage.removeItem(GUEST_STORAGE_KEY);
    showEntryView();
  }
});

retryBtn.addEventListener("click", () => {
  hideStatus();
  loadHomeContent();
});

// Keep UI synced with Firebase auth state across page reloads
onAuthStateChanged(auth, (user) => {
  if (user) {
    showGoogleSession(user);
  } else if (sessionStorage.getItem(GUEST_STORAGE_KEY) === "1") {
    showGuestSession();
  } else {
    showEntryView();
  }
});

/* =========================================================
   Interactive 12-Theme Lamp & Pull-Cord Physics Controller
   ========================================================= */
function initLampController() {
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const REST_OFFSET_Y = -72; // hidden slack beads tucked above the shade rim
  const MAX_PULL_PX = 52;
  const TRIGGER_PULL_PX = 22;

  let currentIndex = 0;
  let activeLayer = lampImgA;
  let backLayer = lampImgB;
  let readoutTimer = null;
  let switchToken = 0;
  let animFrameId = null;

  // Build individual round beads so chain glides naturally without oval stretching
  const frag = document.createDocumentFragment();
  const beadCount = 44;
  for (let i = 0; i < beadCount; i += 1) {
    const bead = document.createElement("span");
    bead.className = "cord-bead";
    frag.appendChild(bead);
  }
  cordBeads.appendChild(frag);

  // Restore saved lamp theme safely
  try {
    const saved = parseInt(localStorage.getItem(LAMP_THEME_STORAGE_KEY) || "0", 10);
    if (Number.isInteger(saved) && saved >= 0 && saved < LAMP_THEMES.length) {
      currentIndex = saved;
    }
  } catch {
    currentIndex = 0;
  }

  function applyThemeVars(theme, index) {
    const root = document.documentElement.style;
    root.setProperty("--theme-dot", theme.dot);
    root.setProperty("--theme-glow-rgb", theme.glow);
    root.setProperty("--theme-glow-alpha", String(theme.alpha));

    themeName.textContent = theme.name;
    themeCount.textContent = `${index + 1}/${LAMP_THEMES.length}`;
    pullCordBtn.setAttribute(
      "aria-label",
      `Pull cord to change lamp color. Currently ${theme.name}, ${index + 1} of ${LAMP_THEMES.length}.`
    );
    activeLayer.alt = `Only4trial ${theme.name} table lamp`;

    themeReadout.classList.add("is-updated");
    if (readoutTimer) clearTimeout(readoutTimer);
    readoutTimer = setTimeout(() => {
      themeReadout.classList.remove("is-updated");
    }, 1800);
  }

  function pulseSwitchGlow() {
    if (prefersReducedMotion) return;
    lampSwitchPulse.classList.remove("is-pulsing");
    void lampSwitchPulse.offsetWidth;
    lampSwitchPulse.classList.add("is-pulsing");
  }

  function switchToTheme(nextIndex, animate = true) {
    const wrapped = ((nextIndex % LAMP_THEMES.length) + LAMP_THEMES.length) % LAMP_THEMES.length;
    const theme = LAMP_THEMES[wrapped];
    const token = ++switchToken;
    currentIndex = wrapped;

    try {
      localStorage.setItem(LAMP_THEME_STORAGE_KEY, String(wrapped));
    } catch {
      // ignore storage errors in private mode
    }

    if (!animate) {
      activeLayer.src = theme.file;
      applyThemeVars(theme, wrapped);
      return;
    }

    if (navigator.vibrate) {
      try {
        navigator.vibrate(12);
      } catch {
        // ignore vibration restrictions
      }
    }

    pulseSwitchGlow();
    applyThemeVars(theme, wrapped);

    const img = new Image();
    img.src = theme.file;
    const commitSwap = () => {
      if (token !== switchToken) return;
      backLayer.src = theme.file;
      backLayer.alt = `Only4trial ${theme.name} table lamp`;
      backLayer.setAttribute("aria-hidden", "false");
      activeLayer.setAttribute("aria-hidden", "true");

      requestAnimationFrame(() => {
        if (token !== switchToken) return;
        backLayer.classList.add("is-active");
        activeLayer.classList.remove("is-active");
        const prev = activeLayer;
        activeLayer = backLayer;
        backLayer = prev;
      });
    };

    if (img.complete) {
      commitSwap();
    } else {
      img.onload = commitSwap;
      img.onerror = commitSwap;
    }
  }

  function nextTheme() {
    switchToTheme(currentIndex + 1, true);
  }

  // Preload nearby themes immediately, then remaining themes quietly
  const preloaded = new Set();
  function preloadIndex(idx) {
    const wrapped = ((idx % LAMP_THEMES.length) + LAMP_THEMES.length) % LAMP_THEMES.length;
    if (preloaded.has(wrapped)) return;
    preloaded.add(wrapped);
    const img = new Image();
    img.decoding = "async";
    img.src = LAMP_THEMES[wrapped].file;
  }

  function warmPreloadAll() {
    for (let offset = 1; offset <= 3; offset += 1) {
      preloadIndex(currentIndex + offset);
    }
    let step = 4;
    const loadNext = () => {
      if (step >= LAMP_THEMES.length) return;
      preloadIndex(currentIndex + step);
      step += 1;
      setTimeout(loadNext, 140);
    };
    setTimeout(loadNext, 450);
  }

  // Spring physics for pull-and-return & pendulum sway
  let pullY = 0;
  let angleDeg = 0;

  function setCordTransform(y, deg) {
    pullY = y;
    angleDeg = deg;
    cordChainInner.style.transform = `translateY(${REST_OFFSET_Y + y}px)`;
    cordPendulum.style.transform = `rotate(${deg}deg)`;
  }

  function cancelCordAnimation() {
    if (animFrameId !== null) {
      cancelAnimationFrame(animFrameId);
      animFrameId = null;
    }
  }

  function springReturn(startY, startDeg) {
    cancelCordAnimation();
    if (prefersReducedMotion) {
      setCordTransform(0, 0);
      return;
    }

    let y = startY;
    let vy = 0;
    let deg = startDeg;
    let vdeg = -startDeg * 2.2;
    let lastTs = performance.now();

    function tick(now) {
      const dt = Math.min(0.032, (now - lastTs) / 1000);
      lastTs = now;

      // Damped harmonic spring for vertical retraction
      const ay = -260 * y - 16 * vy;
      vy += ay * dt;
      y += vy * dt;

      // Subtle decaying pendulum swing on the ball chain
      const adeg = -110 * deg - 6.5 * vdeg;
      vdeg += adeg * dt;
      deg += vdeg * dt;

      setCordTransform(Math.max(-6, y), deg);

      if (Math.abs(y) < 0.2 && Math.abs(vy) < 1 && Math.abs(deg) < 0.15 && Math.abs(vdeg) < 1) {
        setCordTransform(0, 0);
        animFrameId = null;
        return;
      }
      animFrameId = requestAnimationFrame(tick);
    }

    animFrameId = requestAnimationFrame(tick);
  }

  function playClickPull() {
    cancelCordAnimation();
    if (prefersReducedMotion) {
      nextTheme();
      return;
    }

    const downTarget = 34;
    const startTs = performance.now();
    const downMs = 135;
    let switched = false;

    function pullDown(now) {
      const t = Math.min(1, (now - startTs) / downMs);
      const eased = 1 - (1 - t) * (1 - t);
      setCordTransform(downTarget * eased, -1.6 * eased);

      if (t >= 0.92 && !switched) {
        switched = true;
        nextTheme();
      }
      if (t < 1) {
        animFrameId = requestAnimationFrame(pullDown);
      } else {
        springReturn(downTarget, -2.8);
      }
    }

    animFrameId = requestAnimationFrame(pullDown);
  }

  // Pointer drag / swipe downward (supports Android, iOS, tablet & desktop mouse)
  let dragging = false;
  let pointerId = null;
  let startX = 0;
  let startY = 0;
  let maxDeltaY = 0;
  let triggeredDuringDrag = false;

  pullCordBtn.addEventListener("pointerdown", (e) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    pullCordBtn.classList.remove("is-hinting");
    cancelCordAnimation();

    dragging = true;
    pointerId = e.pointerId;
    startX = e.clientX;
    startY = e.clientY;
    maxDeltaY = 0;
    triggeredDuringDrag = false;

    pullCordBtn.classList.add("is-dragging");
    try {
      pullCordBtn.setPointerCapture(pointerId);
    } catch {
      // ignore capture failures
    }
  });

  pullCordBtn.addEventListener("pointermove", (e) => {
    if (!dragging || e.pointerId !== pointerId) return;

    const rawDy = e.clientY - startY;
    const rawDx = e.clientX - startX;
    maxDeltaY = Math.max(maxDeltaY, rawDy);

    // Smooth elastic resistance curve pulling downward
    const clampedDown = Math.max(0, rawDy);
    const resistedY = MAX_PULL_PX * (1 - Math.exp(-clampedDown / 42));
    const swayDeg = Math.max(-14, Math.min(14, -rawDx * 0.22));

    setCordTransform(resistedY, swayDeg);

    if (!triggeredDuringDrag && clampedDown >= TRIGGER_PULL_PX) {
      triggeredDuringDrag = true;
      nextTheme();
    }
  });

  function finishDrag(e, cancelled = false) {
    if (!dragging || (e && e.pointerId !== pointerId)) return;
    dragging = false;
    pullCordBtn.classList.remove("is-dragging");

    try {
      if (pointerId !== null) pullCordBtn.releasePointerCapture(pointerId);
    } catch {
      // ignore
    }

    const wasTap = !cancelled && !triggeredDuringDrag && maxDeltaY < 8;
    const curY = pullY;
    const curDeg = angleDeg;
    pointerId = null;

    if (wasTap) {
      playClickPull();
    } else {
      springReturn(curY, curDeg);
    }
  }

  pullCordBtn.addEventListener("pointerup", (e) => finishDrag(e, false));
  pullCordBtn.addEventListener("pointercancel", (e) => finishDrag(e, true));

  // Keyboard accessibility (Enter / Space)
  pullCordBtn.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      pullCordBtn.classList.remove("is-hinting");
      playClickPull();
    }
  });

  // Prevent browser native click from double-firing after pointerup
  pullCordBtn.addEventListener("click", (e) => {
    if (e.detail !== 0) {
      e.preventDefault();
    }
  });

  // Initial render (apply persisted theme immediately, no switch flash)
  switchToTheme(currentIndex, false);
  themeReadout.classList.remove("is-updated");

  // One-time gentle sway/tug hint so users naturally discover the cord
  if (!prefersReducedMotion) {
    pullCordBtn.classList.add("is-hinting");
    setTimeout(() => pullCordBtn.classList.remove("is-hinting"), 3100);
  }

  if (document.readyState === "complete") {
    warmPreloadAll();
  } else {
    window.addEventListener("load", warmPreloadAll, { once: true });
  }
}

initLampController();
loadHomeContent();
