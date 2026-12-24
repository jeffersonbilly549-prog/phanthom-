// ==================== APP STATE ====================
const state = {
  currentUser: {
    username: "volt-x",
    bio: "CEO of glockfahm & PHANTHOM. Building creator tools.",
    avatar: null,
    badge: "platinum",
    links: [{ icon: "fa-brands fa-youtube", label: "@volt-x", url: "https://youtube.com" }]
  },
  takenUsernames: ["glockfahm", "volt-x", "tuffvamp", "admin", "phanthom"],
  creators: [
    { id: 1, username: "glockfahm", online: true, followsYou: true, youFollow: true, joined: "January 2025", nickname: "", story: "Welcome to PHANTHOM! Drop your best video URLs." },
    { id: 2, username: "tuff.vamp", online: true, followsYou: true, youFollow: false, joined: "March 2025", nickname: "", story: "Editing dark mode visuals all night." },
    { id: 3, username: "nova_beats", online: false, followsYou: false, youFollow: false, joined: "June 2025", nickname: "", story: null },
    { id: 4, username: "kairo123", online: true, followsYou: true, youFollow: true, joined: "August 2025", nickname: "", story: "Looking for a video editor collab!" }
  ],
  requests: [
    { id: 101, username: "shadow.fx", privateAccount: true, joined: "November 2025" }
  ],
  posts: [
    {
      title: "Building PHANTHOM Vision",
      author: "volt-x",
      views: "14.2K",
      music: "Midnight Pulse - Glockfahm",
      cover: "https://unsplash.com",
      link: "https://youtube.com",
      collab: "glockfahm"
    },
    {
      title: "Creator Collab Blueprint",
      author: "glockfahm",
      views: "8.9K",
      music: "Neon Drift - Volt-X",
      cover: "https://unsplash.com",
      link: "",
      collab: ""
    }
  ],
  chats: {
    1: [{ from: "them", text: "Yo! Ready to launch the next creator challenge on PHANTHOM?" }],
    4: [{ from: "them", text: "Just shared my latest video URL on the home grid!" }]
  },
  activeChatUserId: null,
  draftCreation: { type: "Post", mediaName: "", coverUrl: "" }
};

// ==================== AUTH & DICE USERNAME ====================
function startOnboarding(provider) {
  document.getElementById("auth-step-1").classList.add("hidden");
  document.getElementById("auth-step-2").classList.remove("hidden");
  document.getElementById("username-status").textContent = "Signed in via " + provider + ". Pick your unique username.";
}

function sendOTP() {
  const phone = document.getElementById("phone-input").value.trim();
  if (!phone) {
    alert("Enter your phone number first.");
    return;
  }
  document.getElementById("otp-box").classList.remove("hidden");
  alert("OTP sent! (Demo code: 123456)");
}

function verifyOTP() {
  if (document.getElementById("otp-input").value.trim().length >= 4) {
    startOnboarding("Phone OTP");
  } else {
    alert("Enter the OTP code sent to your phone.");
  }
}

function validateUsername() {
  const raw = document.getElementById("username-input").value.trim().toLowerCase();
  const status = document.getElementById("username-status");
  const btn = document.getElementById("enter-app-btn");
  const validFormat = /^[a-z0-9._]+$/.test(raw);

  if (!raw) {
    status.textContent = "";
    btn.disabled = true;
  } else if (!validFormat) {
    status.textContent = "Only letters, numbers, dots (.) and underscores (_) allowed—no spaces.";
    btn.disabled = true;
  } else if (state.takenUsernames.includes(raw)) {
    status.textContent = "@" + raw + " is already taken. Try another or roll the dice!";
    btn.disabled = true;
  } else {
    status.textContent = "@" + raw + " is available!";
    btn.disabled = false;
  }
}

function rollUsername() {
  const prefixes = ["tuff", "volt", "cyber", "glock", "nova", "dark", "vamp"];
  const suffixes = ["vamp", "hq", "123", "fx", "x", "creator", "99"];
  const seps = ["", ".", "_"];
  let candidate = "";
  do {
    const p = prefixes[Math.floor(Math.random() * prefixes.length)];
    const s = suffixes[Math.floor(Math.random() * suffixes.length)];
    const sep = seps[Math.floor(Math.random() * seps.length)];
    candidate = p + sep + s + Math.floor(Math.random() * 90 + 10);
  } while (state.takenUsernames.includes(candidate));

  document.getElementById("username-input").value = candidate;
  validateUsername();
}

function completeLogin() {
  state.currentUser.username = document.getElementById("username-input").value.trim().toLowerCase();
  document.getElementById("auth-screen").classList.add("hidden");
  document.getElementById("app-shell").classList.remove("hidden");
  renderAll();
}

// ==================== NAVIGATION ====================
function switchTab(viewId, navBtn) {
  document.querySelectorAll(".app-view").forEach(v => v.classList.remove("active"));
  document.getElementById(viewId).classList.add("active");
  document.querySelectorAll(".nav-item").forEach(b => b.classList.remove("active"));
  navBtn.classList.add("active");
}

function openModal(id) {
  if (id === "modal-settings-root") renderSettingsRoot();
  if (id === "modal-requests") renderRequestsModal();
  document.getElementById(id).classList.remove("hidden");
}

function closeModal(id) {
  document.getElementById(id).classList.add("hidden");
}

// ==================== HOME FEED ====================
function renderHome() {
  const grid = document.getElementById("home-feed-grid");
  grid.innerHTML = state.posts.map(p => `
    <div class="grid-card">
      <div class="grid-thumb">
        <span class="views-pill"><i class="fa-solid fa-eye"></i> ${p.views}</span>
        ${p.cover ? `<img src="${p.cover}" alt="${p.title}" />` : `<i class="fa-solid fa-play fa-2x" style="color:#38bdf8"></i>`}
      </div>
      <div class="grid-meta">
        <h4>${p.title || "Untitled Creator Post"}</h4>
        ${p.music ? `<span class="music-tag"><i class="fa-solid fa-music"></i> ${p.music}</span>` : ""}
        <span class="author-tag">@${p.author} ${p.collab ? `&bull; with @${p.collab}` : ""}</span>
      </div>
    </div>
  `).join("");
}

// ==================== CREATOR WIZARD (POST & STORY) ====================
function openCreatorChoice() {
  state.draftCreation = { type: "Post", mediaName: "", coverUrl: "" };
  goCreatorStep(0);
  openModal("modal-creator");
}

function selectCreateType(type) {
  state.draftCreation.type = type;
  document.getElementById("creator-step-title").textContent = "New " + type;
  goCreatorStep(1);
}

function goCreatorStep(step) {
  document.querySelectorAll(".creator-step").forEach(s => s.classList.add("hidden"));
  const target = document.getElementById("creator-step-" + step);
  if (target) target.classList.remove("hidden");
}

function handleMediaSelect(e) {
  const file = e.target.files[0];
  if (file) {
    state.draftCreation.mediaName = file.name;
    document.getElementById("selected-media-name").textContent = "Selected: " + file.name;
  }
}

function handleCoverSelect(e) {
  const file = e.target.files[0];
  if (file) {
    state.draftCreation.coverUrl = URL.createObjectURL(file);
    document.getElementById("cover-label").textContent = "Cover: " + file.name;
  }
}

function closeCreator() {
  closeModal("modal-creator");
}

function publishCreation() {
  const titleEl = document.getElementById("creator-title");
  const musicEl = document.getElementById("creator-music");
  const collabEl = document.getElementById("creator-collab");
  const linkEl = document.getElementById("creator-link");

  const title = (titleEl ? titleEl.value.trim() : "") || (state.currentUser.username + "'s " + state.draftCreation.type);
  const music = musicEl ? musicEl.value.trim() : "";
  const collab = collabEl ? collabEl.value.trim().replace("@", "") : "";
  const link = linkEl ? linkEl.value.trim() : "";

  if (state.draftCreation.type === "Story") {
    state.creators.unshift({
      id: Date.now(),
      username: state.currentUser.username,
      online: true,
      followsYou: true,
      youFollow: true,
      joined: "Today",
      nickname: "You",
      story: title + (music ? " 🎵 " + music : "")
    });
  } else {
    state.posts.unshift({
      title: title,
      author: state.currentUser.username,
      views: "1",
      music: music,
      cover: state.draftCreation.coverUrl || "https://unsplash.com",
      link: link,
      collab: collab
    });
  }

  closeCreator();
  renderAll();
}

// ==================== EXPLORE (MUTUAL FOLLOW -> MESSAGE) ====================
function renderExplore() {
  const q = document.getElementById("explore-search").value.trim().toLowerCase();
  const list = document.getElementById("explore-list");
  const filtered = state.creators.filter(c => c.username.toLowerCase().includes(q));

  list.innerHTML = filtered.map(c => {
    let btnText = "Follow";
    let btnClass = "follow-btn";
    if (c.youFollow && c.followsYou) {
      btnText = "Message";
      btnClass = "follow-btn message";
    } else if (c.youFollow) {
      btnText = "Following";
      btnClass = "follow-btn following";
    }

    return `
      <div class="user-row">
        <div class="user-left">
          <div class="avatar-sm">${c.username[0].toUpperCase()}</div>
          <div>
            <strong>@${c.username}</strong>
            <div style="font-size:0.75rem;color:var(--text-muted)">${c.followsYou ? "Follows you" : "Creator"}</div>
          </div>
        </div>
        <button class="${btnClass}" onclick="handleExploreAction(${c.id})">${btnText}</button>
      </div>
    `;
  }).join("");
}

function handleExploreAction(id) {
  const user = state.creators.find(c => c.id === id);
  if (!user) return;

  if (user.youFollow && user.followsYou) {
    openChatRoom(user.id);
  } else if (!user.youFollow) {
    user.youFollow = true;
    if (!user.followsYou) {
      setTimeout(() => {
        user.followsYou = true;
        renderExplore();
        renderInbox();
      }, 1500);
    }
    renderExplore();
