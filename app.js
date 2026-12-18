const C = window.CONFIG;
const root = document.documentElement;
const $ = id => document.getElementById(id);
const SI = "https://cdn.simpleicons.org/";

const svgUri = s => "data:image/svg+xml;utf8," + encodeURIComponent(s);

const DEFAULT_AVATAR = svgUri(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="#2a2a2e"/><circle cx="50" cy="38" r="17" fill="#8d8d96"/><path d="M16 94c3-24 17-34 34-34s31 10 34 34z" fill="#8d8d96"/></svg>'
);

const BUILTIN_ICONS = {
  controller: svgUri(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 34 20"><path fill="#1c1c1c" fill-rule="evenodd" d="M9 1.5h16c4.2 0 6.2 3 8 9.5l.8 4.2c.6 3.2-2.2 4.6-4.4 3.2l-4.2-3H9.8l-4.2 3c-2.2 1.4-5 0-4.4-3.2L2 11C3.8 4.5 5 1.5 9 1.5zM8.5 6.5h1.8v2.2h2.2v1.8h-2.2v2.2H8.5v-2.2H6.3V8.7h2.2zM22.5 7.5a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0-3 0zM26 10.5a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0-3 0z"/></svg>'
  ),
  music: svgUri(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M9 18V5l11-2v13"/><circle cx="6.5" cy="18" r="3" fill="#fff"/><circle cx="17.5" cy="16" r="3" fill="#fff"/></svg>'
  ),
  trophy: svgUri(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M12 2l2.9 6.3 6.8.7-5.1 4.6 1.5 6.8L12 17l-6.1 3.4 1.5-6.8L2.3 9l6.8-.7z" fill="#f5c518" stroke="#8a6a00" stroke-width="1"/></svg>'
  )
};

function setIcon(img, key) {
  const src = (C.icons && C.icons[key]) || "";
  img.addEventListener("error", () => {
    if (img.src !== BUILTIN_ICONS[key]) img.src = BUILTIN_ICONS[key];
  }, { once: true });
  img.src = src || BUILTIN_ICONS[key];
}

const live = {
  name: C.username,
  avatar: C.avatar || DEFAULT_AVATAR,
  status: C.fallbackStatus,
  bubble: C.bubble
};

function applyTheme() {
  const t = C.theme;
  const set = (k, v) => v && root.style.setProperty(k, v);
  set("--page-bg", t.pageBackground);
  set("--theme-top-bg", t.topBackground);
  set("--theme-border", t.border);
  set("--panel-bg", t.panel);
  set("--text-main", t.text);
  set("--text-dim", t.dimText);
  set("--bubble-text", t.bubbleText);
  if (t.accent) {
    set("--acc-a", t.accent[0]);
    set("--acc-b", t.accent[1]);
  }
  if (t.progress) {
    set("--prog-a", t.progress[0]);
    set("--prog-b", t.progress[1]);
  }
  document.title = C.title || live.name;
}

function applyFont() {
  const f = C.font || {};
  if (f.file && f.family) {
    const s = document.createElement("style");
    s.textContent = '@font-face{font-family:"' + f.family + '";src:url("' + f.file + '");}';
    document.head.appendChild(s);
  }
  if (f.family) document.body.style.fontFamily = '"' + f.family + '", sans-serif';
}

function paintProfile() {
  $("username").textContent = live.name;
  $("avatar").src = live.avatar;
  $("bubble").textContent = live.bubble;
  const colors = C.theme.status[live.status] || C.theme.status.offline;
  $("dot").style.background = "radial-gradient(circle at 30% 30%, " + colors[0] + ", " + colors[1] + ")";
}

$("avatar").addEventListener("error", () => {
  if ($("avatar").src !== DEFAULT_AVATAR) $("avatar").src = DEFAULT_AVATAR;
});

function buildStats() {
  const s = C.stats;
  $("levelLabel").textContent = s.levelLabel;
  $("trophiesLabel").textContent = s.trophiesLabel;
  $("levelNum").textContent = s.level;
  $("pct").textContent = s.levelPercent + "%";
  $("trophies").textContent = s.trophies;
  $("fill").style.width = Math.max(0, Math.min(100, s.levelPercent)) + "%";
  setIcon($("levelIcon"), "trophy");
}

function renderTile(a, acc) {
  a.textContent = "";
  const icon = acc.icon || "";

  const asText = label => {
    a.textContent = "";
    const d = document.createElement("div");
    d.className = "social-icon text";
    d.style.background = acc.color || "#333";
    d.textContent = label;
    a.appendChild(d);
  };

  const asGlyph = slug => {
    a.textContent = "";
    const g = document.createElement("img");
    g.className = "social-icon glyph";
    g.alt = acc.name;
    g.style.background = acc.color || "#333";
    g.addEventListener("error", () => asText(acc.name.slice(0, 3)), { once: true });
    g.src = SI + encodeURIComponent(slug) + "/ffffff";
    a.appendChild(g);
  };

  if (icon.startsWith("text:")) {
    asText(icon.slice(5));
    return;
  }
  const isFile = /^(https?:|data:|\/|\.\/|\.\.\/)/.test(icon) || /\.(png|jpe?g|gif|webp|svg)$/i.test(icon);
  if (!isFile) {
    asGlyph(icon || acc.fallback || acc.name.toLowerCase());
    return;
  }
  const img = document.createElement("img");
  img.className = "social-icon";
  img.alt = acc.name;
  img.addEventListener("error", () => {
    if (acc.fallback) asGlyph(acc.fallback);
    else asText(acc.name.slice(0, 3));
  }, { once: true });
  img.src = icon;
  a.appendChild(img);
}

function buildTile(acc) {
  const a = document.createElement("a");
  a.className = "social-link";
  a.href = acc.url || "#";
  a.target = "_blank";
  a.rel = "noopener noreferrer";
  a.title = acc.name;
  a.setAttribute("aria-label", acc.name);
  renderTile(a, acc);
  return a;
}

let pageIndex = 0;
let pageCount = 1;

function goTo(i) {
  pageIndex = (i + pageCount) % pageCount;
  $("pagesTrack").style.transform = "translateX(" + (-100 * pageIndex) + "%)";
  [...$("dots").children].forEach((d, n) => d.classList.toggle("active", n === pageIndex));
}

function buildAccounts() {
  const per = Math.max(1, C.accountsPerPage || 8);
  const pages = [];
  for (let i = 0; i < C.accounts.length; i += per) pages.push(C.accounts.slice(i, i + per));
  if (!pages.length) pages.push([]);
  pageCount = pages.length;
  pages.forEach(list => {
    const row = document.createElement("div");
    row.className = "trophy-row";
    list.forEach(acc => row.appendChild(buildTile(acc)));
    $("pagesTrack").appendChild(row);
  });
  const total = Math.max(pageCount, C.minDots || 0);
  for (let i = 0; i < total; i++) {
    const d = document.createElement("span");
    d.className = "dot";
    if (i < pageCount) {
      d.classList.add("clickable");
      d.addEventListener("click", () => goTo(i));
    }
    $("dots").appendChild(d);
  }
  goTo(0);
}

$("r1").addEventListener("click", () => {
  if (pageCount > 1) goTo(pageIndex + 1);
});
window.addEventListener("keydown", e => {
  if (pageCount < 2) return;
  if (e.key === "ArrowRight") goTo(pageIndex + 1);
  if (e.key === "ArrowLeft") goTo(pageIndex - 1);
});

let cycleTimer = null;
let cycleKey = "";

function setActivityDOM(act) {
  const controller = $("controllerIcon");
  const music = $("musicIcon");
  $("gameName").textContent = act.name;
  if (act.icon === "controller") {
    controller.style.display = "block";
    controller.style.opacity = "1";
    music.style.display = "none";
    music.style.opacity = "0";
  } else if (act.icon === "music") {
    controller.style.display = "none";
    controller.style.opacity = "0";
    music.style.display = "block";
    music.style.opacity = "1";
  } else {
    controller.style.display = "block";
    controller.style.opacity = "0";
    music.style.display = "none";
    music.style.opacity = "0";
  }
}

function showActivities(list) {
  const key = JSON.stringify(list);
  if (key === cycleKey) return;
  cycleKey = key;
  clearTimeout(cycleTimer);
  const name = $("gameName");
  const row = $("actRow");
  let index = 0;
  const step = () => {
    setActivityDOM(list[index % list.length]);
    name.style.transition = "none";
    name.style.transform = "translateX(0)";
    row.style.opacity = "1";
    cycleTimer = setTimeout(() => {
      let scrollMs = 0;
      let wait = 3000;
      const dist = name.scrollWidth - name.parentElement.clientWidth;
      if (dist > 0) {
        scrollMs = (dist / 40) * 1000;
        name.style.transition = "transform " + scrollMs + "ms linear";
        name.style.transform = "translateX(-" + dist + "px)";
        wait = 1000;
      }
      cycleTimer = setTimeout(() => {
        if (list.length > 1 || scrollMs > 0) {
          row.style.opacity = "0";
          cycleTimer = setTimeout(() => {
            if (list.length > 1) index++;
            step();
          }, 500);
        }
      }, scrollMs + wait);
    }, 1000);
  };
  step();
}

function fallbackList() {
  return [{ name: C.fallbackActivity, icon: C.fallbackIcon || "none" }];
}

function applyPresence(p) {
  if (!p || !p.discord_user) return;
  const u = p.discord_user;
  live.status = C.theme.status[p.discord_status] ? p.discord_status : "offline";
  if (C.useDiscordName) live.name = u.display_name || u.global_name || u.username || live.name;
  if (C.useDiscordAvatar && u.avatar) {
    const ext = u.avatar.startsWith("a_") ? "gif" : "png";
    live.avatar = "https://cdn.discordapp.com/avatars/" + (u.id || C.discordId) + "/" + u.avatar + "." + ext + "?size=256";
  }
  const acts = Array.isArray(p.activities) ? p.activities : [];
  let custom = null;
  let game = null;
  let listen = null;
  acts.forEach(a => {
    if (a.type === 4) custom = a;
    else if (a.type === 0) game = a;
    else if (a.type === 2) listen = a;
  });
  live.bubble = C.useDiscordCustomStatus && custom && custom.state ? custom.state : C.bubble;
  const list = [];
  if (C.showGames && game && game.name) list.push({ name: game.name, icon: "controller" });
  if (C.showMusic) {
    if (listen) {
      let title = listen.details || listen.name;
      if (C.showArtist && listen.state) title += " - " + listen.state;
      list.push({ name: title, icon: "music" });
    } else if (p.spotify && p.spotify.song) {
      let title = p.spotify.song;
      if (C.showArtist && p.spotify.artist) title += " - " + p.spotify.artist;
      list.push({ name: title, icon: "music" });
    }
  }
  paintProfile();
  showActivities(list.length ? list : fallbackList());
}

function connectDiscord() {
  if (!C.discordId) return;
  let beat = null;
  const open = () => {
    const ws = new WebSocket("wss://api.lanyard.rest/socket");
    ws.addEventListener("message", ev => {
      const msg = JSON.parse(ev.data);
      if (msg.op === 1) {
        ws.send(JSON.stringify({ op: 2, d: { subscribe_to_id: C.discordId } }));
        clearInterval(beat);
        beat = setInterval(() => ws.readyState === 1 && ws.send(JSON.stringify({ op: 3 })), msg.d.heartbeat_interval);
      }
      if (msg.op === 0) applyPresence(msg.d);
    });
    ws.addEventListener("close", () => {
      clearInterval(beat);
      setTimeout(open, 5000);
    });
    ws.addEventListener("error", () => ws.close());
  };
  open();
}

function startAscii(A) {
  const canvas = $("bg-canvas");
  const ctx = canvas.getContext("2d");
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const pointer = { x: -9999, y: -9999 };
  let cols = 0, rows = 0, cw = 8, chh = 14;

  const size = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = innerWidth * dpr;
    canvas.height = innerHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.font = A.fontSize + 'px "JetBrains Mono", ui-monospace, Menlo, Consolas, monospace';
    ctx.textBaseline = "top";
    cw = ctx.measureText("M").width;
    chh = A.fontSize * 1.2;
    cols = Math.ceil(innerWidth / cw);
    rows = Math.ceil(innerHeight / chh);
  };

  const hash = (x, y) => {
    let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263)) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };

  const draw = t => {
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    const ramp = A.ramp;
    const last = ramp.length - 1;
    const tw = Math.floor(t * 0.8);
    for (let y = 0; y < rows; y++) {
      const ny = y / rows;
      for (let x = 0; x < cols; x++) {
        const nx = x / cols;
        const w1 = 0.46 + 0.1 * Math.sin(nx * 4.2 + t * 0.25) + 0.05 * Math.sin(nx * 9 - t * 0.4) - nx * 0.08;
        const d1 = ny - w1;
        const r1 = Math.exp(-d1 * d1 * 150);
        const w2 = w1 + 0.09 + 0.03 * Math.sin(nx * 6 + t * 0.3);
        const d2 = ny - w2;
        const r2 = Math.exp(-d2 * d2 * 340) * 0.7;
        const top = Math.max(0, 0.34 - ny) * 1.1 * (0.55 + 0.45 * Math.sin(nx * 2.4 + t * 0.12));
        let m = 0;
        if (A.mouseGlow) {
          const dx = x * cw - pointer.x;
          const dy = y * chh - pointer.y;
          m = Math.exp(-(dx * dx + dy * dy) / 9000);
        }
        const v = r1 * 0.95 + r2 * 0.6 + top * 0.55 + m * 0.7 + (hash(x, y) - 0.5) * 0.05;
        let ch = "";
        let alpha = 0;
        let mix = v > 0 ? Math.min(1, (r1 * 0.9 + m) / (v + 0.001)) : 0;
        if (A.stars && v < 0.22) {
          const s = hash(x + tw, y * 7 + 3);
          if (s > 0.9965) {
            ch = s > 0.9985 ? "*" : ".";
            alpha = 0.55;
            mix = 1;
          }
        }
        if (!ch) {
          const idx = Math.floor(Math.max(0, Math.min(0.999, v)) * ramp.length);
          if (idx <= 0) continue;
          ch = ramp[Math.min(idx, last)];
          alpha = 0.22 + 0.78 * Math.min(1, v);
        }
        const r = A.deep[0] + (A.glow[0] - A.deep[0]) * mix;
        const g = A.deep[1] + (A.glow[1] - A.deep[1]) * mix;
        const b = A.deep[2] + (A.glow[2] - A.deep[2]) * mix;
        ctx.fillStyle = "rgba(" + (r | 0) + "," + (g | 0) + "," + (b | 0) + "," + alpha.toFixed(2) + ")";
        ctx.fillText(ch, x * cw, y * chh);
      }
    }
  };

  let lastDraw = 0;
  const loop = now => {
    if (now - lastDraw >= 1000 / A.fps) {
      lastDraw = now;
      draw(now / 1000);
    }
    requestAnimationFrame(loop);
  };

  size();
  window.addEventListener("resize", () => {
    size();
    if (reduce) draw(2);
  });
  window.addEventListener("pointermove", e => {
    pointer.x = e.clientX;
    pointer.y = e.clientY;
  });
  window.addEventListener("pointerleave", () => {
    pointer.x = -9999;
    pointer.y = -9999;
  });
  document.fonts.ready.then(() => {
    size();
    if (reduce) draw(2);
    else requestAnimationFrame(loop);
  });
}

function applyBackground() {
  const b = C.background;
  if (b.type === "ascii") {
    startAscii(b.ascii);
    return;
  }
  $("bg-canvas").remove();
  if (b.type === "video") {
    const v = document.createElement("video");
    v.id = "bg-video";
    v.src = b.video;
    v.autoplay = true;
    v.muted = true;
    v.loop = true;
    v.playsInline = true;
    document.body.prepend(v);
  } else if (b.type === "image" && b.image) {
    document.body.style.backgroundImage = 'url("' + b.image + '")';
  }
}

function applyCursor() {
  const c = C.cursor;
  if (!c || !c.enabled) return;
  if (!window.matchMedia("(pointer: fine)").matches) return;
  const box = document.createElement("div");
  box.id = "cursor-container";
  box.style.visibility = "hidden";
  const img = document.createElement("img");
  img.alt = "Custom Cursor";
  img.className = "custom-cursor" + (c.spin ? " spin" : "");
  img.style.width = c.size + "px";
  img.addEventListener("load", () => {
    box.style.visibility = "visible";
    document.body.classList.add("hide-cursor");
  });
  img.addEventListener("error", () => box.remove());
  img.src = c.image;
  box.appendChild(img);
  document.body.appendChild(box);
  const half = c.size / 2;
  document.addEventListener("mousemove", e => {
    box.style.transform = "translate(" + (e.clientX - half) + "px," + (e.clientY - half) + "px)";
  });
}

function fit() {
  const el = $("profile");
  el.style.transform = "";
  const s = Math.min(1, (innerWidth - 16) / el.offsetWidth, (innerHeight - 16) / el.offsetHeight);
  if (s < 1) el.style.transform = "scale(" + s + ")";
}

applyTheme();
applyFont();
applyBackground();
applyCursor();
buildStats();
buildAccounts();
setIcon($("controllerIcon"), "controller");
setIcon($("musicIcon"), "music");
paintProfile();
showActivities(fallbackList());
connectDiscord();
fit();
window.addEventListener("resize", fit);
window.addEventListener("load", fit);
