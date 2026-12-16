// One page app: the address after # decides what is shown.
const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const load = (k, d) => { try { return JSON.parse(localStorage.getItem("shivaplay." + k)) ?? d; } catch { return d; } };
const save = (k, v) => localStorage.setItem("shivaplay." + k, JSON.stringify(v));

const P = {
  menu: "M4 6h16M4 12h16M4 18h16", search: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM16 16l5 5", mic: "M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM5 11a7 7 0 0 0 14 0M12 18v3",
  bell: "M6 16V10a6 6 0 0 1 12 0v6l2 2H4zM10 21h4", plus: "M12 5v14M5 12h14", back: "M20 12H4M10 6l-6 6 6 6", home: "M4 11l8-7 8 7v9h-5v-6H9v6H4z",
  shorts: "M7 3h10v18H7zM10 9l5 3-5 3z", subs: "M5 8h14v12H5zM7 5h10M9 2h6M10 11l5 3-5 3z", you: "M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM4 21a8 8 0 0 1 16 0",
  history: "M4 12a8 8 0 1 0 3-6L4 8M4 3v5h5M12 8v5l3 2", later: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l4 2", like: "M7 11v9H4v-9zM7 11l4-8c2 0 3 1 2 4l-1 3h7c1 0 2 1 1 3l-2 6c0 .600-1 1-2 1H7",
  share: "M13 5l8 7-8 7v-4c-5 0-8 1-10 4 0-6 3-10 10-10z", trend: "M3 17l6-6 4 4 8-8M15 7h6v6", music: "M9 18V5l11-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0M20 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0", film: "M4 5h16v14H4zM8 5v14M16 5v14M4 12h16",
};
const icon = (n) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${P[n]}"/></svg>`;

const CHANNELS = [...new Set(VIDEOS.map((v) => v.channel))];
const video = (id) => VIDEOS.find((v) => v.id === id);
const channelPic = (c) => VIDEOS.find((v) => v.channel === c).pic;
const has = (k, id) => load(k, []).includes(id);
function flip(k, id) {
  const list = load(k, []);
  save(k, list.includes(id) ? list.filter((x) => x !== id) : [id, ...list]);
  return !list.includes(id);
}
let timer;
function toast(text) {
  $("#toast").textContent = text;
  $("#toast").className = "show";
  clearTimeout(timer);
  timer = setTimeout(() => ($("#toast").className = ""), 2200);
}

/* ---------- building blocks ---------- */
const thumb = (v) => `<a class="thumb" href="#/watch/${v.id}"><img src="${v.thumb}" alt="" loading="lazy">${v.time ? `<span>${v.time}</span>` : ""}</a>`;
const meta = (v) => `${v.views} views · ${v.age}`;
const card = (v) => `<article class="card">${thumb(v)}<div class="info"><a href="#/channel/${encodeURIComponent(v.channel)}"><img src="${v.pic}" alt="${esc(v.channel)}"></a>
  <div><a class="title" href="#/watch/${v.id}">${esc(v.title)}</a><a class="sub" href="#/channel/${encodeURIComponent(v.channel)}">${esc(v.channel)}</a><p class="sub">${meta(v)}</p></div>
  <button class="dots" data-later="${v.id}" aria-label="Save to Watch later">&#8942;</button></div></article>`;
const row = (v) => `<article class="row">${thumb(v)}<div><a class="title" href="#/watch/${v.id}">${esc(v.title)}</a><p class="sub">${esc(v.channel)}</p><p class="sub">${meta(v)}</p></div></article>`;
const grid = (list) => `<div class="grid">${list.map(card).join("")}</div>`;
const rows = (list, empty) => (list.length ? `<div class="rows">${list.map(row).join("")}</div>` : `<p class="empty">${empty}</p>`);
const subButton = (c) => `<button class="pill solid${has("subs", c) ? " done" : ""}" data-sub="${esc(c)}">${has("subs", c) ? "Subscribed" : "Subscribe"}</button>`;

/* ---------- pages ---------- */
function home() {
  const kinds = ["All", "Trailers", "Teasers", "Songs", ...CHANNELS.slice(0, 8)];
  view(`<div class="chips">${kinds.map((k, i) => `<button class="${i ? "" : "on"}" data-kind="${esc(k)}">${esc(k)}</button>`).join("")}</div><div id="list">${grid(VIDEOS)}</div>`);
  $$(".chips button").forEach((b) => (b.onclick = () => {
    $$(".chips button").forEach((x) => x.classList.toggle("on", x === b));
    const k = b.dataset.kind;
    $("#list").innerHTML = grid(k === "All" ? VIDEOS : VIDEOS.filter((v) => v.kind === k || v.channel === k));
  }));
}

function watch(id) {
  const v = video(id);
  if (!v) return view(`<p class="empty">This video is not available.</p>`);
  save("history", [id, ...load("history", []).filter((x) => x !== id)]);
  document.title = v.title + " - YouTube Clone";
  const next = [...VIDEOS.filter((x) => x !== v && x.kind === v.kind), ...VIDEOS.filter((x) => x.kind !== v.kind)];
  view(`<div class="watch"><section>
    <div class="player"><iframe src="https://www.youtube-nocookie.com/embed/${v.id}?autoplay=1" title="${esc(v.title)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe></div>
    <h1>${esc(v.title)}</h1>
    <div class="bar"><a class="who" href="#/channel/${encodeURIComponent(v.channel)}"><img src="${v.pic}" alt=""><b>${esc(v.channel)}</b></a>${subButton(v.channel)}
      <div class="actions">
        <button class="pill${has("liked", id) ? " done" : ""}" data-like="${id}">${icon("like")}<span>${has("liked", id) ? "Liked" : "Like"}</span></button>
        <button class="pill" id="share">${icon("share")}Share</button>
        <button class="pill${has("later", id) ? " done" : ""}" data-later="${id}">${icon("later")}Save</button>
      </div></div>
    <div class="about"><b>${meta(v)}</b><p>${esc(v.title)}</p><p>Video by ${esc(v.channel)}. It plays in the official embedded player.</p></div>
    <h2 id="total"></h2>
    <form id="write"><img src="icons/my-channel.png" alt=""><input placeholder="Add a comment..." aria-label="Comment" required maxlength="300"><button class="pill solid">Comment</button></form>
    <div id="comments"></div></section>
    <aside>${next.map(row).join("")}</aside></div>`);
  const draw = () => {
    const mine = load("comments", {})[id] || [];
    $("#total").textContent = `${mine.length} Comments`;
    $("#comments").innerHTML = mine.map((t, i) => `<div class="comment"><img src="icons/my-channel.png" alt=""><div><b>You</b><p>${esc(t)}</p><button data-del="${i}">Delete</button></div></div>`).join("");
    $$("[data-del]").forEach((b) => (b.onclick = () => {
      const all = load("comments", {});
      all[id].splice(+b.dataset.del, 1);
      save("comments", all); draw();
    }));
  };
  draw();
  $("#write").onsubmit = (e) => {
    e.preventDefault();
    const input = e.target.querySelector("input"), text = input.value.trim();
    if (!text) return;
    const all = load("comments", {});
    all[id] = [text, ...(all[id] || [])];
    save("comments", all); input.value = ""; draw();
  };
  $("#share").onclick = () => navigator.clipboard.writeText(location.href).then(() => toast("Link copied"), () => toast("Could not copy the link"));
}

function results(q) {
  const query = decodeURIComponent(q || "");
  $("#q").value = query;
  const found = VIDEOS.filter((v) => (v.title + " " + v.channel).toLowerCase().includes(query.toLowerCase()));
  view(rows(found, `No results for "${esc(query)}".`));
}

function channel(name) {
  const c = decodeURIComponent(name || ""), list = VIDEOS.filter((v) => v.channel === c);
  if (!list.length) return view(`<p class="empty">Channel not found.</p>`);
  view(`<div class="cover" style="background-image:url('${list[0].thumb}')"></div>
    <div class="profile"><img src="${list[0].pic}" alt=""><div><h1>${esc(c)}</h1><p class="sub">${list.length} video${list.length > 1 ? "s" : ""}</p>${subButton(c)}</div></div>
    <h2>Videos</h2>${grid(list)}`);
}

function shorts() {
  view(`<div class="shorts">${VIDEOS.map((v) => `<section><a class="short" href="#/watch/${v.id}" style="background-image:url('${v.thumb}')"><span><b>${esc(v.channel)}</b>${esc(v.title)}</span></a>
    <div><button class="icon${has("liked", v.id) ? " done" : ""}" data-like="${v.id}" aria-label="Like">${icon("like")}</button><button class="icon${has("later", v.id) ? " done" : ""}" data-later="${v.id}" aria-label="Save">${icon("later")}</button><img src="${v.pic}" alt=""></div></section>`).join("")}</div>`);
}

function subscriptions() {
  const subs = load("subs", []).filter((c) => CHANNELS.includes(c));
  view(`<h1>Subscriptions</h1>${subs.length ? `<div class="people">${subs.map((c) => `<a href="#/channel/${encodeURIComponent(c)}"><img src="${channelPic(c)}" alt="">${esc(c)}</a>`).join("")}</div>${grid(VIDEOS.filter((v) => subs.includes(v.channel)))}` : `<p class="empty">Subscribe to channels and their videos show up here.</p><h2>Channels</h2><div class="people">${CHANNELS.map((c) => `<div><a href="#/channel/${encodeURIComponent(c)}"><img src="${channelPic(c)}" alt="">${esc(c)}</a>${subButton(c)}</div>`).join("")}</div>`}`);
}

const LISTS = { history: ["Watch history", "Videos you watch show up here."], liked: ["Liked videos", "Videos you like show up here."], later: ["Watch later", "Save videos to watch them later."] };
function saved(key) {
  const list = load(key, []).map(video).filter(Boolean);
  view(`<div class="head"><h1>${LISTS[key][0]}</h1>${list.length ? `<button class="pill" id="clear">Clear all</button>` : ""}</div>${rows(list, LISTS[key][1])}`);
  if ($("#clear")) $("#clear").onclick = () => { save(key, []); saved(key); };
}

function you() {
  view(`<div class="profile"><img src="icons/my-channel.png" alt=""><div><h1>Shivamani</h1><p class="sub">@shivamani</p></div></div>
    ${Object.entries(LISTS).map(([k, [t, empty]]) => `<div class="head"><h2>${t}</h2><a href="#/${k}">View all</a></div>${grid(load(k, []).map(video).filter(Boolean).slice(0, 4))}${load(k, []).length ? "" : `<p class="sub">${empty}</p>`}`).join("")}
    <button class="pill" data-theme-toggle>Change theme</button>`);
}

const trending = () => view(`<h1>Trending</h1>${rows([...VIDEOS].sort((a, b) => parseFloat(b.views) * (b.views.endsWith("M") ? 1000 : 1) - parseFloat(a.views) * (a.views.endsWith("M") ? 1000 : 1)), "")}`);
const kind = (k) => view(`<h1>${k}</h1>${grid(VIDEOS.filter((v) => v.kind === k))}`);

/* ---------- shell ---------- */
const view = (html) => { $("#view").innerHTML = html; };
const link = ([href, ic, text]) => `<a href="#/${href}" data-page="${href}">${icon(ic)}<span>${text}</span></a>`;
const MAIN = [["", "home", "Home"], ["shorts", "shorts", "Shorts"], ["subscriptions", "subs", "Subscriptions"], ["you", "you", "You"]];
$("#side").innerHTML = `${MAIN.map(link).join("")}<hr>${[["history", "history", "History"], ["later", "later", "Watch later"], ["liked", "like", "Liked videos"]].map(link).join("")}
  <hr><h4>Explore</h4>${[["trending", "trend", "Trending"], ["songs", "music", "Music"], ["trailers", "film", "Movies"]].map(link).join("")}
  <hr><h4>Subscriptions</h4>${CHANNELS.slice(0, 7).map((c) => `<a class="chan" href="#/channel/${encodeURIComponent(c)}"><img src="${channelPic(c)}" alt=""><span>${esc(c)}</span></a>`).join("")}
  <hr><p>A practice video site by Shivamani Mokka. Videos belong to their channels.</p>`;
$("#bottom").innerHTML = MAIN.map(link).join("");
for (const [id, name] of [["menu", "menu"], ["voice", "mic"], ["find", "search"]]) $("#" + id).innerHTML = icon(name);
$("#bell").insertAdjacentHTML("afterbegin", icon("bell"));
$("#create").innerHTML = icon("plus") + "<span>Create</span>";
$(".go").innerHTML = icon("search");
$(".back").innerHTML = icon("back");

const theme = (t) => { document.documentElement.dataset.theme = t; save("theme", t); };
theme(load("theme", matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark"));

const closeAll = () => { $("#pop").hidden = true; document.body.classList.remove("drawer", "searching"); };
$("#menu").onclick = () => document.body.classList.toggle(matchMedia("(min-width: 1200px)").matches ? "mini" : "drawer");
$("#shade").onclick = closeAll;
$("#find").onclick = () => { document.body.classList.add("searching"); $("#q").focus(); };
$(".back").onclick = closeAll;
$("#search").onsubmit = (e) => {
  e.preventDefault();
  const q = $("#q").value.trim();
  if (q) location.hash = "#/results/" + encodeURIComponent(q);
};
$("#voice").onclick = () => {
  const Speech = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Speech) return toast("Voice search is not supported in this browser");
  const r = new Speech();
  r.onresult = (e) => { $("#q").value = e.results[0][0].transcript; $("#search").requestSubmit(); };
  r.onerror = () => toast("Could not hear you");
  r.start();
  toast("Listening...");
};
function pop(name, html) {
  const open = $("#pop").hidden || $("#pop").dataset.name !== name;
  $("#pop").dataset.name = name;
  $("#pop").innerHTML = html;
  $("#pop").hidden = !open;
}
$("#create").onclick = () => pop("create", `<button data-demo>Upload video</button><button data-demo>Go live</button><button data-demo>Create post</button>`);
$("#bell").onclick = () => { pop("bell", `<b>Notifications</b>${VIDEOS.slice(0, 6).map(row).join("")}`); $("#bell sup")?.remove(); };
$("#account").onclick = () => pop("account", `<b>Shivamani</b><a href="#/you">Your channel</a><a href="#/history">History</a><a href="#/liked">Liked videos</a><button data-theme-toggle>Change theme</button>`);

document.addEventListener("click", (e) => {
  const t = e.target.closest("[data-like],[data-later],[data-sub],[data-demo],[data-theme-toggle]");
  if (!e.target.closest("#pop, .right")) $("#pop").hidden = true;
  if (!t) return;
  const d = t.dataset;
  if ("demo" in d) return toast("This is a demo, uploads are switched off");
  if ("themeToggle" in d) return theme(document.documentElement.dataset.theme === "dark" ? "light" : "dark");
  if ("sub" in d) {
    const on = flip("subs", d.sub);
    t.textContent = on ? "Subscribed" : "Subscribe";
    t.classList.toggle("done", on);
    return toast(on ? "Subscription added" : "Subscription removed");
  }
  const like = "like" in d, on = flip(like ? "liked" : "later", like ? d.like : d.later);
  if (!t.classList.contains("dots")) t.classList.toggle("done", on);
  if (like && t.querySelector("span")) t.querySelector("span").textContent = on ? "Liked" : "Like";
  toast(like ? (on ? "Added to Liked videos" : "Removed from Liked videos") : on ? "Saved to Watch later" : "Removed from Watch later");
});

const PAGES = { "": home, watch, results, channel, shorts, subscriptions, you, trending, history: () => saved("history"), liked: () => saved("liked"), later: () => saved("later"), songs: () => kind("Songs"), trailers: () => kind("Trailers") };
function route() {
  const [, page = "", arg] = location.hash.split("/");
  closeAll();
  document.title = "YouTube Clone";
  document.body.classList.toggle("watching", page === "watch");
  (PAGES[page] || home)(arg);
  $$("[data-page]").forEach((a) => a.classList.toggle("on", a.dataset.page === page));
  scrollTo(0, 0);
}
addEventListener("hashchange", route);
route();
