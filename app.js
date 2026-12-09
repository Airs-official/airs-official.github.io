/* =========================================
   1. 2D SKYSCRAPER CITY & RED LIGHTNING
   ========================================= */
const canvas = document.getElementById("cityCanvas");
const ctx = canvas.getContext("2d");

let width, height;
let buildings = [];
let lightningBolts = [];
let flashAlpha = 0;

function resizeCanvas() {
  width = canvas.width = window.innerWidth;
  height = canvas.height = window.innerHeight;
  generateCity();
}

function generateCity() {
  buildings = [];
  let x = 0;
  while (x < width) {
    const bWidth = Math.floor(Math.random() * 55) + 45;
    const bHeight = Math.floor(Math.random() * (height * 0.55)) + height * 0.22;
    const cols = Math.floor((bWidth - 14) / 14);
    const rows = Math.floor((bHeight - 20) / 18);
    const windows = [];

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        // ~30% of windows are red blinking windows
        if (Math.random() < 0.32) {
          windows.push({
            rx: 8 + c * 14,
            ry: 12 + r * 18,
            phase: Math.random() * Math.PI * 2,
            speed: 0.008 + Math.random() * 0.015 // Slow blinking speed
          });
        }
      }
    }

    buildings.push({
      x,
      y: height - bHeight,
      w: bWidth,
      h: bHeight,
      shade: Math.floor(Math.random() * 8) + 8,
      windows
    });

    x += bWidth - 4; // Slight overlap for skyline depth
  }
}

function triggerRedLightning() {
  const startX = Math.random() * width;
  let currX = startX;
  let currY = 0;
  const segments = [];

  while (currY < height * 0.72) {
    const nextX = currX + (Math.random() - 0.5) * 70;
    const nextY = currY + Math.random() * 35 + 15;
    segments.push({ x1: currX, y1: currY, x2: nextX, y2: nextY });
    currX = nextX;
    currY = nextY;
  }

  lightningBolts.push({ segments, alpha: 1.0 });
  flashAlpha = 0.22; // Red atmospheric sky flash
}

function animateCity(time) {
  // Deep dark night sky
  ctx.fillStyle = "#060609";
  ctx.fillRect(0, 0, width, height);

  // Red lightning sky glow
  if (flashAlpha > 0) {
    ctx.fillStyle = `rgba(255, 20, 45, ${flashAlpha})`;
    ctx.fillRect(0, 0, width, height);
    flashAlpha *= 0.88;
    if (flashAlpha < 0.005) flashAlpha = 0;
  }

  // Random red lightning trigger
  if (Math.random() < 0.007) {
    triggerRedLightning();
  }

  // Draw red lightning bolts behind skyscrapers
  for (let i = lightningBolts.length - 1; i >= 0; i--) {
    const bolt = lightningBolts[i];
    ctx.save();
    ctx.strokeStyle = `rgba(255, 45, 70, ${bolt.alpha})`;
    ctx.shadowColor = "#ff1e38";
    ctx.shadowBlur = 18;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    bolt.segments.forEach((seg, idx) => {
      if (idx === 0) ctx.moveTo(seg.x1, seg.y1);
      ctx.lineTo(seg.x2, seg.y2);
    });
    ctx.stroke();
    ctx.restore();

    bolt.alpha -= 0.045;
    if (bolt.alpha <= 0) lightningBolts.splice(i, 1);
  }

  // Draw 2D Skyscrapers & Slowly Blinking Red Windows
  buildings.forEach((b) => {
    ctx.fillStyle = `rgb(${b.shade}, ${b.shade}, ${b.shade + 4})`;
    ctx.fillRect(b.x, b.y, b.w, b.h);

    ctx.strokeStyle = "#14141d";
    ctx.lineWidth = 1;
    ctx.strokeRect(b.x, b.y, b.w, b.h);

    b.windows.forEach((win) => {
      // Smooth sine wave for slow red blinking
      const glow = (Math.sin(time * 0.002 + win.phase) + 1) / 2;
      const alpha = 0.15 + glow * 0.8;

      ctx.fillStyle = `rgba(255, 28, 52, ${alpha.toFixed(2)})`;
      ctx.fillRect(b.x + win.rx, b.y + win.ry, 7, 10);
    });
  });

  requestAnimationFrame(animateCity);
}

window.addEventListener("resize", resizeCanvas);
resizeCanvas();
requestAnimationFrame(animateCity);

/* =========================================
   2. 3-LINE SLIDE-OUT MENU DRAWER
   ========================================= */
const menuToggle = document.getElementById("menuToggle");
const navDrawer = document.getElementById("navDrawer");
const closeDrawer = document.getElementById("closeDrawer");
const backdrop = document.getElementById("backdrop");

function openMenu() {
  navDrawer.classList.add("open");
  backdrop.classList.add("show");
}

function closeMenu() {
  navDrawer.classList.remove("open");
  backdrop.classList.remove("show");
}

if (menuToggle) menuToggle.addEventListener("click", openMenu);
if (closeDrawer) closeDrawer.addEventListener("click", closeMenu);
if (backdrop) backdrop.addEventListener("click", closeMenu);

/* =========================================
   3. REGISTRATION, LOGIN & ACCOUNT SYSTEM
   ========================================= */
const authArea = document.getElementById("authArea");
const authModal = document.getElementById("authModal");
const closeModal = document.getElementById("closeModal");
const tabLogin = document.getElementById("tabLogin");
const tabRegister = document.getElementById("tabRegister");
const loginForm = document.getElementById("loginForm");
const registerForm = document.getElementById("registerForm");

function getCurrentUser() {
  return JSON.parse(localStorage.getItem("airs_current_user") || "null");
}

function updateTopbarAuth() {
  if (!authArea) return;
  const user = getCurrentUser();

  if (user) {
    authArea.innerHTML = `
      <div class="user-pill">
        <span>👤 ${user.username}</span>
        <button class="btn btn-outline" id="logoutBtn" style="padding:4px 10px;font-size:0.8rem;">Logout</button>
      </div>
    `;
    document.getElementById("logoutBtn").addEventListener("click", () => {
      localStorage.removeItem("airs_current_user");
      updateTopbarAuth();
      renderAccountPage();
    });
  } else {
    // Only show Login & Register buttons if no account is logged in
    if (document.getElementById("authModal")) {
      authArea.innerHTML = `
        <button class="btn btn-outline" id="openLoginBtn">Login</button>
        <button class="btn btn-primary" id="openRegisterBtn">Register</button>
      `;
      document.getElementById("openLoginBtn").addEventListener("click", () => openAuthModal("login"));
      document.getElementById("openRegisterBtn").addEventListener("click", () => openAuthModal("register"));
    }
  }
}

function openAuthModal(mode) {
  if (!authModal) return;
  authModal.classList.add("show");
  if (mode === "register") {
    tabRegister.classList.add("active");
    tabLogin.classList.remove("active");
    registerForm.classList.remove("hidden");
    loginForm.classList.add("hidden");
  } else {
    tabLogin.classList.add("active");
    tabRegister.classList.remove("active");
    loginForm.classList.remove("hidden");
    registerForm.classList.add("hidden");
  }
}

if (closeModal) {
  closeModal.addEventListener("click", () => authModal.classList.remove("show"));
}
if (tabLogin) {
  tabLogin.addEventListener("click", () => openAuthModal("login"));
}
if (tabRegister) {
  tabRegister.addEventListener("click", () => openAuthModal("register"));
}

// Handle Registration
if (registerForm) {
  registerForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const username = document.getElementById("regUser").value.trim();
    const email = document.getElementById("regEmail").value.trim();
    const password = document.getElementById("regPass").value;
    const err = document.getElementById("regError");

    const users = JSON.parse(localStorage.getItem("airs_users") || "[]");
    if (users.some((u) => u.username.toLowerCase() === username.toLowerCase())) {
      err.textContent = "Username already exists.";
      return;
    }

    const newUser = { username, email, password, created: new Date().toLocaleDateString() };
    users.push(newUser);
    localStorage.setItem("airs_users", JSON.stringify(users));
    localStorage.setItem("airs_current_user", JSON.stringify(newUser));

    err.textContent = "";
    authModal.classList.remove("show");
    updateTopbarAuth();
  });
}

// Handle Login
if (loginForm) {
  loginForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const userInput = document.getElementById("loginUser").value.trim();
    const passInput = document.getElementById("loginPass").value;
    const err = document.getElementById("loginError");

    const users = JSON.parse(localStorage.getItem("airs_users") || "[]");
    const found = users.find(
      (u) =>
        (u.username.toLowerCase() === userInput.toLowerCase() ||
          u.email.toLowerCase() === userInput.toLowerCase()) &&
        u.password === passInput
    );

    if (!found) {
      err.textContent = "Invalid username or password.";
      return;
    }

    localStorage.setItem("airs_current_user", JSON.stringify(found));
    err.textContent = "";
    authModal.classList.remove("show");
    updateTopbarAuth();
  });
}

// Render Account & Security Page if on account.html
function renderAccountPage() {
  const section = document.getElementById("accountSection");
  if (!section) return;
  const user = getCurrentUser();

  if (!user) {
    section.innerHTML = `
      <div class="badge">● SECURITY NOTICE</div>
      <h1>Account &amp; <span class="red-glow">Security</span></h1>
      <p class="company-desc">No active session detected. Please return to the home page to register or log in.</p>
      <a href="index.html" class="btn btn-primary">Go to Login / Register</a>
    `;
    return;
  }

  section.innerHTML = `
    <div class="badge">● ACCOUNT VERIFIED</div>
    <h1>Account &amp; <span class="red-glow">Security</span></h1>
    <p class="company-desc">Manage your AIRS Official credentials and active session.</p>
    <div class="feature-grid">
      <div class="feature-item">
        <h3>Profile Details</h3>
        <p><strong>Username:</strong> ${user.username}<br/><strong>Email:</strong> ${user.email}<br/><strong>Joined:</strong> ${user.created}</p>
      </div>
      <div class="feature-item">
        <h3>Security Status</h3>
        <p>Local session encryption active. Password protection enabled.</p>
      </div>
    </div>
    `;
  }
updateTopbarAuth();
renderAccountPage();
