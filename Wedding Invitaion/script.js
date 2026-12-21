// Edit this object to personalize every wedding detail and invitation message.
const WEDDING = {
  bride: "Jayshree",
  groom: "Bhushan",
  weddingDate: "2027-01-29",
  countdownDate: "2027-01-29T12:35:00+05:30",
  weddingTime: "दुपारी १२:३५ वाजता",
  venue: {
    name: "नवीन विठ्ठल मंदिर",
    address: "शांताराम पेट्रोल पंपाच्या पाठीमागे"
  },
  contacts: ["8007234709", "7620454880"],
  photos: [
    { src: "assets/images/bhushan-sonali-cover.jpeg", alt: "भूषण आणि जयश्री यांचे एकत्रित छायाचित्र" },
    { src: "assets/images/bhushan-sonali-gallery-1.jpeg", alt: "भूषण आणि जयश्री एकमेकांकडे पाहताना" }
  ],
  haldi: {
    date: "2027-01-28",
    time: "सायंकाळी ५:०० वाजता"
  },
  haldiTitle: "हळदी समारंभ",
  weddingTitle: "विवाह सोहळा"
};

const byId = (id) => document.getElementById(id);
const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
let couplePhotoSwapTimer;
const escapeHTML = (value) => String(value).replace(/[&<>"']/g, (character) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
})[character]);

function dateAtLocalMidnight(dateString) {
  const [year, month, day] = dateString.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function formatDate(dateString, options = { month: "long", day: "numeric", year: "numeric" }) {
  const date = dateAtLocalMidnight(dateString);
  const year = new Intl.NumberFormat("mr-IN", { useGrouping: false }).format(Number(dateString.slice(0, 4)));
  return new Intl.DateTimeFormat("mr-IN", options).formatToParts(date)
    .map((part) => part.type === "year" ? year : part.value)
    .join("");
}

function renderInvitation() {
  const weddingDate = dateAtLocalMidnight(WEDDING.weddingDate);
  document.title = `${WEDDING.groom} & ${WEDDING.bride} — मंगल विवाह आमंत्रण`;
  document.querySelector('meta[name="description"]').content =
    `${WEDDING.groom} आणि ${WEDDING.bride} यांच्या विवाहसोहळ्यास आपण सहकुटुंब सादर आमंत्रित आहात.`;
  byId("wordmark-names").textContent = `${WEDDING.groom} ♥ ${WEDDING.bride}`;
  byId("save-date-summary").textContent = `${formatDate(WEDDING.weddingDate)} रोजी आमच्या नव्या प्रवासाची मंगल सुरुवात होईल.`;
  byId("groom-name").textContent = WEDDING.groom;
  byId("bride-name").textContent = WEDDING.bride;
  byId("calendar-month").textContent = new Intl.DateTimeFormat("mr-IN", { month: "long" }).format(weddingDate);
  byId("calendar-day").textContent = new Intl.NumberFormat("mr-IN", { minimumIntegerDigits: 2 }).format(weddingDate.getDate());
  byId("calendar-weekday").textContent = new Intl.DateTimeFormat("mr-IN", { weekday: "long" }).format(weddingDate);
  byId("calendar-year").textContent = new Intl.NumberFormat("mr-IN", { useGrouping: false }).format(weddingDate.getFullYear());
  byId("signoff-names").textContent = `${WEDDING.groom} ❤️ ${WEDDING.bride}`;

  const events = [
    { title: WEDDING.haldiTitle, type: "haldi", icon: "✿", date: WEDDING.haldi.date, time: WEDDING.haldi.time },
    {
      title: WEDDING.weddingTitle,
      type: "wedding",
      icon: "✺",
      date: WEDDING.weddingDate,
      time: WEDDING.weddingTime,
      venue: WEDDING.venue.name,
      address: WEDDING.venue.address,
      contacts: WEDDING.contacts
    }
  ];
  byId("event-grid").innerHTML = events.map((event) => `
    <article class="event-card event-card-${event.type} reveal">
      <span class="event-illustration" aria-hidden="true"><span>${escapeHTML(event.icon)}</span></span>
      <p class="eyebrow">${escapeHTML(formatDate(event.date))}</p>
      <h3>${escapeHTML(event.title)}</h3>
      <div class="event-meta">
        <span><b aria-hidden="true">◷</b> ${escapeHTML(event.time)}</span>
        ${event.venue ? `<span><b aria-hidden="true">⌖</b> ${escapeHTML(event.venue)}</span>` : ""}
        ${event.address ? `<span class="event-address">${escapeHTML(event.address)}</span>` : ""}
        ${event.contacts ? `<span><b aria-hidden="true">☎</b> ${event.contacts.map((number) => `<a href="tel:${escapeHTML(number)}">${escapeHTML(number)}</a>`).join(" / ")}</span>` : ""}
      </div>
    </article>
  `).join("");
}

function renderDatePhotoGallery() {
  const mainPhoto = byId("save-date-couple-photo");
  const thumbnails = byId("couple-gallery-thumbnails");
  mainPhoto.src = WEDDING.photos[0].src;
  mainPhoto.alt = WEDDING.photos[0].alt;
  mainPhoto.addEventListener("error", () => {
    if (mainPhoto.src.endsWith(WEDDING.photos[0].src)) return;
    mainPhoto.src = WEDDING.photos[0].src;
  });
  thumbnails.innerHTML = WEDDING.photos.map((photo, index) => `
    <button class="gallery-thumb" type="button" data-photo-index="${index}" aria-label="छायाचित्र ${index + 1} मोठे करून दाखवा" aria-pressed="${index === 0}">
      <img src="${escapeHTML(photo.src)}" alt="" loading="lazy" decoding="async">
    </button>
  `).join("");
  thumbnails.querySelectorAll(".gallery-thumb").forEach((button) => {
    const thumbnailImage = button.querySelector("img");
    thumbnailImage.addEventListener("error", () => {
      button.remove();
    });
    button.addEventListener("click", () => selectCouplePhoto(button));
  });
}

function selectCouplePhoto(button) {
  const photo = WEDDING.photos[Number(button.dataset.photoIndex)];
  if (!photo || button.getAttribute("aria-pressed") === "true") return;
  const mainPhoto = byId("save-date-couple-photo");
  window.clearTimeout(couplePhotoSwapTimer);
  byId("couple-gallery-thumbnails").querySelectorAll(".gallery-thumb").forEach((thumbnail) => {
    thumbnail.setAttribute("aria-pressed", String(thumbnail === button));
  });
  if (prefersReducedMotion()) {
    mainPhoto.src = photo.src;
    mainPhoto.alt = photo.alt;
    mainPhoto.classList.remove("is-changing");
    return;
  }
  mainPhoto.classList.add("is-changing");
  couplePhotoSwapTimer = window.setTimeout(() => {
    mainPhoto.src = photo.src;
    mainPhoto.alt = photo.alt;
    mainPhoto.classList.remove("is-changing");
  }, 180);
}

function updateCountdown() {
  const remaining = new Date(WEDDING.countdownDate).getTime() - Date.now();
  const formatter = new Intl.NumberFormat("mr-IN", { minimumIntegerDigits: 2 });
  if (remaining <= 0) {
    ["days", "hours", "minutes", "seconds"].forEach((id) => setCountdownValue(id, 0, formatter));
    byId("countdown-note").textContent = "आजचा मंगल दिवस उजाडला आहे—आपल्या नव्या प्रवासाची सुरुवात!";
    return;
  }
  const values = {
    days: Math.floor(remaining / 86400000),
    hours: Math.floor((remaining / 3600000) % 24),
    minutes: Math.floor((remaining / 60000) % 60),
    seconds: Math.floor((remaining / 1000) % 60)
  };
  Object.entries(values).forEach(([id, value]) => {
    setCountdownValue(id, value, formatter);
  });
}

function setCountdownValue(id, value, formatter) {
  const element = byId(id);
  const nextValue = formatter.format(value);
  if (element.textContent === nextValue) return;
  element.textContent = nextValue;
  if (prefersReducedMotion() || typeof element.animate !== "function") return;
  element.animate([
    { transform: "perspective(420px) rotateX(-82deg)", opacity: 0.25 },
    { transform: "perspective(420px) rotateX(8deg)", opacity: 1, offset: 0.78 },
    { transform: "perspective(420px) rotateX(0)", opacity: 1 }
  ], { duration: 460, easing: "cubic-bezier(.2,.78,.28,1)" });
}

function createOmParticles() {
  const container = byId("om-particles");
  if (!container || prefersReducedMotion()) return;
  const particles = document.createDocumentFragment();
  for (let index = 0; index < 8; index += 1) {
    const particle = document.createElement("span");
    particle.className = "om-particle";
    particle.style.setProperty("--particle-angle", `${index * 45}deg`);
    particle.style.setProperty("--particle-delay", `${-(index % 4) * 0.6}s`);
    particles.appendChild(particle);
  }
  container.appendChild(particles);
}

let audioContext;
let bellOn = true;
let toastTimer;

async function getAudioContext() {
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) {
    showToast("या ब्राउझरमध्ये ध्वनी सुविधा उपलब्ध नाही.");
    return null;
  }
  try {
    if (!audioContext) audioContext = new AudioContextClass();
    if (audioContext.state === "suspended") await audioContext.resume();
    return audioContext;
  } catch (error) {
    showToast("ध्वनी सुरू करता आला नाही. कृपया पुन्हा प्रयत्न करा.");
    return null;
  }
}

async function playBell() {
  if (!bellOn) return;
  const context = await getAudioContext();
  if (!context) return;
  if (!prefersReducedMotion()) {
    document.querySelectorAll(".bell-icon").forEach((icon) => {
      icon.classList.remove("is-ringing");
      void icon.offsetWidth;
      icon.classList.add("is-ringing");
      icon.addEventListener("animationend", () => icon.classList.remove("is-ringing"), { once: true });
    });
  }
  const now = context.currentTime;
  [660, 990, 1320].forEach((frequency, index) => {
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = "sine";
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(index === 0 ? 0.12 : 0.045, now + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.4 - index * 0.25);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start(now);
    oscillator.stop(now + 2.5);
  });
}

function updateBellButtons() {
  document.querySelectorAll(".bell-toggle").forEach((button) => {
    button.setAttribute("aria-pressed", String(bellOn));
    button.setAttribute("aria-label", `मंदिराची घंटा ${bellOn ? "बंद" : "सुरू"} करा`);
    button.querySelector(".bell-label").textContent = bellOn ? "घंटा सुरू" : "घंटा बंद";
  });
}

function showToast(message) {
  const toast = byId("toast");
  toast.textContent = message;
  toast.classList.add("is-visible");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove("is-visible"), 3200);
}

function revealOnScroll() {
  const elements = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window)) {
    elements.forEach((element) => element.classList.add("is-visible"));
    return;
  }
  const observer = new IntersectionObserver((entries, currentObserver) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        currentObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  elements.forEach((element) => observer.observe(element));
}

function openInvitation() {
  const heroReveals = byId("wedding-cover").querySelectorAll(".reveal");
  heroReveals.forEach((element) => element.classList.remove("is-visible"));
  if (heroReveals.length) void heroReveals[0].offsetWidth;
  heroReveals.forEach((element) => element.classList.add("is-visible"));
  const opening = byId("opening");
  if (prefersReducedMotion()) {
    opening.classList.add("is-hidden");
  } else {
    opening.classList.add("is-opening");
    window.setTimeout(() => opening.classList.add("is-hidden"), 900);
  }
  startWeddingSong();
  playBell();
  byId("wedding-cover").scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth" });
}

// Use one persistent HTML5 audio instance for the full invitation session.
function startWeddingSong() {
  const audio = byId("wedding-song");
  if (!audio) return;
  if (!audio.paused) return;

  audio.play().then(() => {
    updateMusicToggle(true);
  }).catch((error) => {
    console.warn("Wedding song could not start:", error);
    updateMusicToggle(false);
    showWeddingSongError();
  });
}

function showWeddingSongError() {
  const message = window.location.protocol === "file:"
    ? "संगीत ऐकण्यासाठी आमंत्रण Live Server किंवा होस्ट केलेल्या वेबसाइटवरून उघडा."
    : "संगीत सुरू झाले नाही. कृपया पुन्हा प्रयत्न करा.";
  showToast(message);
}

function initializeWeddingSong() {
  const audio = byId("wedding-song");
  if (!audio) return;
  audio.volume = 0.8;
  audio.addEventListener("error", () => {
    console.warn("Wedding song could not be loaded.");
    showWeddingSongError();
  });
}

function updateMusicToggle(isPlaying) {
  const toggle = byId("music-toggle");
  if (!toggle) return;
  toggle.classList.add("is-visible");
  toggle.setAttribute("aria-pressed", String(isPlaying));
  toggle.setAttribute("aria-label", isPlaying ? "संगीत सुरू आहे" : "संगीत बंद आहे");
  toggle.classList.toggle("is-playing", isPlaying);
  toggle.querySelector(".music-toggle-icon").textContent = isPlaying ? "🔊" : "🔇";
  toggle.querySelector(".music-toggle-label").textContent = isPlaying ? "संगीत सुरू आहे" : "संगीत बंद आहे";
  toggle.classList.remove("is-toggling");
  void toggle.offsetWidth;
  toggle.classList.add("is-toggling");
}

function toggleWeddingSong() {
  const audio = byId("wedding-song");
  if (!audio) return;

  if (audio.paused) {
    audio.play().then(() => {
      updateMusicToggle(true);
    }).catch((error) => {
      console.warn("Wedding song could not resume:", error);
      updateMusicToggle(false);
      showWeddingSongError();
    });
  } else {
    audio.pause();
    updateMusicToggle(false);
  }
}

initializeWeddingSong();
renderInvitation();
renderDatePhotoGallery();
createOmParticles();
updateCountdown();
window.setInterval(updateCountdown, 1000);
revealOnScroll();
updateBellButtons();
byId("enter-invitation").addEventListener("click", openInvitation);
byId("music-toggle").addEventListener("click", toggleWeddingSong);
document.querySelectorAll(".bell-toggle").forEach((button) => button.addEventListener("click", () => {
  bellOn = !bellOn;
  updateBellButtons();
}));
byId("replay-button").addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? "auto" : "smooth" });
  byId("opening").classList.remove("is-opening");
  byId("opening").classList.remove("is-hidden");
});
byId("close-button").addEventListener("click", () => {
  window.close();
  window.setTimeout(() => {
    if (!window.closed) showToast("हे आमंत्रण बंद करण्यासाठी ब्राउझर टॅब बंद करा.");
  }, 100);
});
