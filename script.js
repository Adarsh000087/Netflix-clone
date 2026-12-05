/* ============================================================
   FILE 3: script.js  (BEHAVIOUR / DIMAAG)
   JS = website ka dimaag: data lana, cards banana, click, scroll,
   popup, episodes, resume (Continue Watching) - sab yahan hota hai.
   Yeh index.html ke <script src="script.js"> se load hoti hai.
   ============================================================ */


/* ------------------------------------------------------------
   STEP 0: TMDB API KEY (real movies + photos ke liye)
   TMDB ek free movie database hai. Key lene ka tarika:
   themoviedb.org par account banao -> Settings -> API -> "API Key (v3 auth)"
   Wahi key neeche "..." ke andar paste kar do.
   Key nahi daali to website DEMO mode mein chalegi (colorful cards, bina photo).
   ------------------------------------------------------------ */
const TMDB_KEY = "e692678ccf030fac4df5838598c9361b";

const API = "https://api.themoviedb.org/3";
const IMG = "https://image.tmdb.org/t/p/";
const hasKey = TMDB_KEY.trim() !== "" && TMDB_KEY !== "YAHAN_APNI_KEY_DALO";


/* ╔══════════════════════════════════════════════════════════╗
   ║ 🔗 LINK POINT #3 (part B) : JS ➜ HTML (elements pakadna)  ║
   ╚══════════════════════════════════════════════════════════╝
   JS ko HTML ke elements chahiye? Unhe id se PAKADNA padta hai.
   getElementById("navbar") -> HTML mein id="navbar" wala element.
   Yahan ke naam index.html ke id="..." se EXACT match hone chahiye.        */
const navbar      = document.getElementById("navbar");
const navLinks    = document.getElementById("navLinks");
const rowsBox     = document.getElementById("rows");
const searchBox   = document.getElementById("searchInput");
const hero        = document.getElementById("hero");
const heroTag     = document.getElementById("heroTag");
const heroTitle   = document.getElementById("heroTitle");
const heroMeta    = document.getElementById("heroMeta");
const heroDesc    = document.getElementById("heroDesc");
const heroDots    = document.getElementById("heroDots");
const heroPlayBtn = document.getElementById("heroPlayBtn");
const heroInfoBtn = document.getElementById("heroInfoBtn");
const notice      = document.getElementById("notice");

const modal       = document.getElementById("modal");
const modalClose  = document.getElementById("modalClose");
const modalBanner = document.getElementById("modalBanner");
const modalTitle  = document.getElementById("modalTitle");
const modalMeta   = document.getElementById("modalMeta");
const modalDesc   = document.getElementById("modalDesc");
const modalPlay   = document.getElementById("modalPlay");
const modalList   = document.getElementById("modalList");
const episodesBox = document.getElementById("episodesBox");
const seasonSelect= document.getElementById("seasonSelect");
const episodeList = document.getElementById("episodeList");

const player      = document.getElementById("player");
const playerClose = document.getElementById("playerClose");
const playerTitle = document.getElementById("playerTitle");
const playerSub   = document.getElementById("playerSub");
const playerToggle= document.getElementById("playerToggle");
const playerRange = document.getElementById("playerRange");
const playerPct   = document.getElementById("playerPct");


/* ------------------------------------------------------------
   STEP 1: DEMO DATA (jab API key na ho tab ke liye)
   [title, type, year, rating, description]
   ------------------------------------------------------------ */
const demoRaw = [
  ["Stranger Things", "tv", "2016", "8.6", "Ek chhote se shehar mein ajeeb ghatnayein shuru hoti hain aur bachche ek dusri duniya ka raaz kholte hain."],
  ["Money Heist", "tv", "2017", "8.2", "Professor ki team Spain ke Royal Mint mein sabse bada heist plan karti hai."],
  ["Dark", "tv", "2017", "8.7", "Ek gaon, gayab bachche aur time travel ka uljha hua jaal."],
  ["Squid Game", "tv", "2021", "8.0", "Karze mein dube log ek jaanleva game mein hissa lete hain."],
  ["Mirzapur", "tv", "2018", "8.5", "Purvanchal ki ek gang ki satta ki ladai."],
  ["Panchayat", "tv", "2020", "8.9", "Ek engineer ko gaon ke panchayat office mein secretary ki naukri karni padti hai."],
  ["Breaking Bad", "tv", "2008", "9.5", "Ek chemistry teacher ek bade criminal mein badal jaata hai."],
  ["Inception", "movie", "2010", "8.8", "Sapnon ke andar sapne - ek chor ek idea plant karne nikalta hai."],
  ["Interstellar", "movie", "2014", "8.7", "Insaan ko bachane ke liye ek space mission naye grah dhoondhta hai."],
  ["The Dark Knight", "movie", "2008", "9.0", "Batman ka saamna Joker ke khatarnak khel se hota hai."],
  ["3 Idiots", "movie", "2009", "8.4", "Teen dosto ki college life aur sapno ka peecha karne ki kahani."],
  ["Dangal", "movie", "2016", "8.3", "Ek pehelwan apni betiyon ko world champion banata hai."],
  ["Oppenheimer", "movie", "2023", "8.1", "Atom bomb banane wale scientist ki kahani."],
  ["Avengers: Endgame", "movie", "2019", "8.4", "Avengers akhri baar Thanos ko rokne nikalte hain."],
  ["Gully Boy", "movie", "2019", "7.9", "Mumbai ki galiyon se ek rapper ka uthna."]
];
const demoItems = demoRaw.map(function (d, i) {
  return { id: "demo" + i, type: d[1], title: d[0], year: d[2], rating: d[3],
           overview: d[4], poster: null, backdrop: null };
});


/* ------------------------------------------------------------
   STEP 2: CHHOTE HELPER FUNCTIONS
   ------------------------------------------------------------ */

// Har title ke naam se ek alag colorful gradient banata hai (jab photo na ho)
function gradFor(text) {
  let h = 0;
  for (let i = 0; i < text.length; i++) h = (h * 31 + text.charCodeAt(i)) % 360;
  return "linear-gradient(135deg, hsl(" + h + ",70%,38%), hsl(" + ((h + 70) % 360) + ",75%,22%))";
}

// localStorage = browser ki chhoti memory (page band karne par bhi data bachta hai)
function load(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) || fallback; }
  catch (e) { return fallback; }
}
function save(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) {}
}

// TMDB se data mangwane wala function
async function tmdb(path) {
  const joiner = path.includes("?") ? "&" : "?";
  const res = await fetch(API + path + joiner + "api_key=" + TMDB_KEY + "&language=en-US");
  return res.json();
}

// TMDB ka data alag-alag shape mein aata hai; hum sabko ek jaisa bana lete hain
function normalize(r, forcedType) {
  const type = forcedType || r.media_type || (r.first_air_date ? "tv" : "movie");
  return {
    id: r.id,
    type: type,
    title: r.title || r.name || "Untitled",
    overview: r.overview || "Iska description abhi available nahi hai.",
    poster:   r.poster_path   ? IMG + "w342"   + r.poster_path   : null,
    backdrop: r.backdrop_path ? IMG + "w1280"  + r.backdrop_path : null,
    year: (r.release_date || r.first_air_date || "").slice(0, 4),
    rating: r.vote_average ? r.vote_average.toFixed(1) : "NR"
  };
}


/* ------------------------------------------------------------
   STEP 3: CATEGORIES (rows ki list)
   views = yeh row kis tab mein dikhegi (home / tv / movie)
   ------------------------------------------------------------ */
const categories = [
  { name: "Trending This Week",  path: "/trending/all/week",           type: null,    views: ["home"],          color: "#ff3d81" },
  { name: "Popular Movies",      path: "/movie/popular",               type: "movie", views: ["home", "movie"], color: "#22d3ee" },
  { name: "Popular TV Shows",    path: "/tv/popular",                  type: "tv",    views: ["home", "tv"],    color: "#fbbf24" },
  { name: "Top Rated Movies",    path: "/movie/top_rated",             type: "movie", views: ["home", "movie"], color: "#7c3aed" },
  { name: "Top Rated TV Shows",  path: "/tv/top_rated",                type: "tv",    views: ["tv"],            color: "#34d399" },
  { name: "Action Movies",       path: "/discover/movie?with_genres=28",  type: "movie", views: ["home", "movie"], color: "#f97316" },
  { name: "Comedy Movies",       path: "/discover/movie?with_genres=35",  type: "movie", views: ["home", "movie"], color: "#facc15" },
  { name: "Sci-Fi & Fantasy TV", path: "/discover/tv?with_genres=10765",  type: "tv",    views: ["home", "tv"],    color: "#a78bfa" },
  { name: "Horror Movies",       path: "/discover/movie?with_genres=27",  type: "movie", views: ["home", "movie"], color: "#ef4444" },
  { name: "Sci-Fi Movies",       path: "/discover/movie?with_genres=878", type: "movie", views: ["movie"],         color: "#38bdf8" }
];

const cache = {};                 // ek baar mangwaya data yahan yaad rakhte hain
let currentView = "home";         // abhi kaunsa tab khula hai
let heroItems = [];               // hero mein ghoomne wali movies
let heroIndex = 0;
let heroTimer = null;

async function getCategoryItems(cat) {
  if (cache[cat.name]) return cache[cat.name];

  let items;
  if (hasKey) {
    const data = await tmdb(cat.path);
    items = (data.results || [])
      .filter(function (r) { return r.media_type !== "person"; })
      .map(function (r) { return normalize(r, cat.type); })
      .filter(function (i) { return i.poster; });
  } else {
    // demo mode: apni list se filter karo
    items = demoItems.filter(function (i) { return cat.type === null || i.type === cat.type; });
  }
  cache[cat.name] = items;
  return items;
}


/* ------------------------------------------------------------
   STEP 4: CARD BANANA
   createElement = naya HTML element banata hai
   className     = style.css ki class laga deta hai
   appendChild   = element ko page mein daal deta hai
   ------------------------------------------------------------ */
function createCard(item, saved) {
  const card = document.createElement("div");
  card.className = "card";                      // <- style.css ki .card class

  if (item.poster) {
    const img = new Image();
    img.src = item.poster;
    img.alt = item.title;
    img.loading = "lazy";
    img.onerror = function () {                 // photo na khule to gradient dikhao
      img.remove();
      card.classList.add("no-img");
      card.style.background = gradFor(item.title);
    };
    card.appendChild(img);
  } else {
    card.classList.add("no-img");
    card.style.background = gradFor(item.title);
  }

  const label = document.createElement("div");
  label.className = "card-label";
  label.textContent = item.title;
  card.appendChild(label);

  const rate = document.createElement("span");
  rate.className = "badge";
  rate.textContent = "★ " + item.rating;
  card.appendChild(rate);

  if (item.type === "tv") {
    const tv = document.createElement("span");
    tv.className = "badge tv";
    tv.textContent = "TV";
    card.appendChild(tv);
  }

  // Continue Watching card: progress bar + "S1 E3" tag
  if (saved) {
    const tag = document.createElement("span");
    tag.className = "resume-tag";
    tag.textContent = saved.season ? "S" + saved.season + " E" + saved.episode : "Resume";
    card.appendChild(tag);

    const bar = document.createElement("div");
    bar.className = "progress";
    bar.innerHTML = "<span style='width:" + saved.progress + "%'></span>";
    card.appendChild(bar);
  }

  card.addEventListener("click", function () { openModal(item); });
  return card;
}


/* ------------------------------------------------------------
   STEP 5: ROW BANANA (title + scroll hone wale cards + arrows)
   ------------------------------------------------------------ */
function createRow(title, items, color, saveMap) {
  const section = document.createElement("section");

  const h = document.createElement("h3");
  h.className = "row-title";
  h.textContent = title;
  h.style.setProperty("--accent", color);       // CSS variable JS se set kiya
  section.appendChild(h);

  const wrap = document.createElement("div");
  wrap.className = "row-wrap";

  const line = document.createElement("div");
  line.className = "row-cards";
  items.forEach(function (item) {
    line.appendChild(createCard(item, saveMap ? saveMap[item.id] : null));
  });

  const left = document.createElement("button");
  left.className = "arrow left";
  left.textContent = "‹";
  left.addEventListener("click", function () {
    line.scrollBy({ left: -line.clientWidth * 0.8, behavior: "smooth" });
  });

  const right = document.createElement("button");
  right.className = "arrow right";
  right.textContent = "›";
  right.addEventListener("click", function () {
    line.scrollBy({ left: line.clientWidth * 0.8, behavior: "smooth" });
  });

  wrap.appendChild(left);
  wrap.appendChild(line);
  wrap.appendChild(right);
  section.appendChild(wrap);
  return section;
}

// Grid (search results / My List ke liye)
function createGrid(title, items, color) {
  const section = document.createElement("section");
  const h = document.createElement("h3");
  h.className = "row-title";
  h.textContent = title;
  h.style.setProperty("--accent", color);
  section.appendChild(h);

  if (items.length === 0) {
    const p = document.createElement("p");
    p.className = "empty-msg";
    p.textContent = "Abhi yahan kuch nahi hai.";
    section.appendChild(p);
    return section;
  }
  const grid = document.createElement("div");
  grid.className = "grid";
  items.forEach(function (item) { grid.appendChild(createCard(item)); });
  section.appendChild(grid);
  return section;
}


/* ------------------------------------------------------------
   STEP 6: PAGE KE ROWS DIKHANA (tab ke hisaab se)
   ------------------------------------------------------------ */
async function renderView() {
  rowsBox.innerHTML = "";

  // My List tab
  if (currentView === "list") {
    rowsBox.appendChild(createGrid("My List", load("mylist", []), "#ff3d81"));
    return;
  }

  // Continue Watching row (sabse upar, sirf agar kuch adhura dekha ho)
  const cw = load("cw", {});
  const cwItems = Object.values(cw)
    .sort(function (a, b) { return b.time - a.time; })   // sabse recent pehle
    .map(function (e) { return e.item; });
  if (cwItems.length > 0 && currentView === "home") {
    rowsBox.appendChild(createRow("Continue Watching", cwItems, "#e50914", cw));
  }

  // Baaki sab rows
  const list = categories.filter(function (c) { return c.views.includes(currentView); });
  const results = await Promise.all(list.map(getCategoryItems));
  list.forEach(function (cat, i) {
    if (results[i].length > 0) {
      rowsBox.appendChild(createRow(cat.name, results[i], cat.color));
    }
  });
}


/* ------------------------------------------------------------
   STEP 7: HERO BANNER (poori screen wala, har 8 second mein badalta hai)
   ------------------------------------------------------------ */
function setHero(i) {
  heroIndex = i;
  const item = heroItems[i];

  /* 🔗 JS ➜ CSS: style.css mein background-image: var(--hero-img) likha tha.
     Yahan JS us CSS variable ki value bhar rahi hai. */
  const bg = item.backdrop ? "url(" + item.backdrop + ")" : gradFor(item.title);
  hero.style.setProperty("--hero-img", bg);

  heroTag.textContent   = item.type === "tv" ? "TV SERIES" : "MOVIE";
  heroTitle.textContent = item.title;
  heroMeta.textContent  = "★ " + item.rating + "   " + item.year;
  heroDesc.textContent  = item.overview;

  Array.from(heroDots.children).forEach(function (d, idx) {
    d.classList.toggle("on", idx === i);
  });
}

function startHero(items) {
  heroItems = items.slice(0, 6);
  heroDots.innerHTML = "";
  heroItems.forEach(function (_, idx) {
    const d = document.createElement("span");
    d.className = "dot";
    d.addEventListener("click", function () { setHero(idx); });
    heroDots.appendChild(d);
  });
  setHero(0);
  clearInterval(heroTimer);
  heroTimer = setInterval(function () {
    setHero((heroIndex + 1) % heroItems.length);
  }, 8000);
}

heroPlayBtn.addEventListener("click", function () { startPlay(heroItems[heroIndex]); });
heroInfoBtn.addEventListener("click", function () { openModal(heroItems[heroIndex]); });


/* ------------------------------------------------------------
   STEP 8: MODAL (More Info popup) + SEASONS + EPISODES
   ------------------------------------------------------------ */
let modalItem = null;

function inMyList(item) {
  return load("mylist", []).some(function (x) { return String(x.id) === String(item.id); });
}

function refreshModalButtons() {
  const saved = load("cw", {})[modalItem.id];
  if (saved) {
    const where = saved.season ? " S" + saved.season + " E" + saved.episode : "";
    modalPlay.textContent = "▶ Resume" + where + " (" + saved.progress + "%)";
  } else {
    modalPlay.textContent = "▶ Play";
  }
  modalList.textContent = inMyList(modalItem) ? "✓ In My List" : "+ My List";
}

async function openModal(item) {
  modalItem = item;
  modalBanner.style.backgroundImage = item.backdrop ? "url(" + item.backdrop + ")"
                                    : item.poster   ? "url(" + item.poster + ")"
                                    : gradFor(item.title);
  modalTitle.textContent = item.title;
  modalMeta.textContent  = "★ " + item.rating + "   |   " + item.year + "   |   " + (item.type === "tv" ? "TV Series" : "Movie");
  modalDesc.textContent  = item.overview;
  refreshModalButtons();

  // 🔗 JS ➜ CSS: "show" class lagte hi style.css ka .modal.show chalu = popup dikhta hai
  modal.classList.add("show");
  modal.scrollTop = 0;

  if (item.type === "tv") {
    episodesBox.style.display = "block";
    await loadSeasons(item);
  } else {
    episodesBox.style.display = "none";
  }
}

function closeModal() { modal.classList.remove("show"); }

modalClose.addEventListener("click", closeModal);
modal.addEventListener("click", function (e) { if (e.target === modal) closeModal(); });

modalPlay.addEventListener("click", function () { startPlay(modalItem); });

modalList.addEventListener("click", function () {
  let list = load("mylist", []);
  if (inMyList(modalItem)) {
    list = list.filter(function (x) { return String(x.id) !== String(modalItem.id); });
  } else {
    list.push(modalItem);
  }
  save("mylist", list);
  refreshModalButtons();
  if (currentView === "list") renderView();
});

// ----- Seasons -----
async function loadSeasons(item) {
  seasonSelect.innerHTML = "";
  let seasonNumbers = [1, 2];                   // demo mode ke liye 2 seasons

  if (hasKey) {
    try {
      const d = await tmdb("/tv/" + item.id);
      seasonNumbers = (d.seasons || [])
        .filter(function (s) { return s.season_number > 0; })
        .map(function (s) { return s.season_number; });
    } catch (e) {}
  }
  if (seasonNumbers.length === 0) seasonNumbers = [1];

  seasonNumbers.forEach(function (n) {
    const o = document.createElement("option");
    o.value = n;
    o.textContent = "Season " + n;
    seasonSelect.appendChild(o);
  });

  // agar pehle adhura dekha tha to wahi season khulega
  const saved = load("cw", {})[item.id];
  if (saved && saved.season && seasonNumbers.includes(saved.season)) {
    seasonSelect.value = saved.season;
  }
  loadEpisodes(item, Number(seasonSelect.value));
}

seasonSelect.addEventListener("change", function () {
  loadEpisodes(modalItem, Number(seasonSelect.value));
});

// ----- Episodes -----
async function loadEpisodes(item, season) {
  episodeList.innerHTML = "<p class='empty-msg'>Episodes load ho rahe hain...</p>";
  let episodes = [];

  if (hasKey) {
    try {
      const d = await tmdb("/tv/" + item.id + "/season/" + season);
      episodes = d.episodes || [];
    } catch (e) {}
  } else {
    for (let n = 1; n <= 6; n++) {
      episodes.push({ episode_number: n, name: "Episode " + n, runtime: 45,
                      overview: "Demo episode - real episodes ke liye TMDB key lagao.", still_path: null });
    }
  }

  episodeList.innerHTML = "";
  const saved = load("cw", {})[item.id];

  episodes.forEach(function (ep) {
    const row = document.createElement("div");
    row.className = "ep";

    const num = document.createElement("div");
    num.className = "ep-num";
    num.textContent = ep.episode_number;

    const img = document.createElement("img");
    img.className = "ep-img";
    img.alt = "";
    if (ep.still_path) img.src = IMG + "w300" + ep.still_path;

    const info = document.createElement("div");
    info.className = "ep-info";
    info.innerHTML = "<h5></h5><p></p>";
    info.querySelector("h5").textContent = ep.name + (ep.runtime ? "  ·  " + ep.runtime + "m" : "");
    info.querySelector("p").textContent  = ep.overview || "Description available nahi hai.";

    row.appendChild(num);
    row.appendChild(img);
    row.appendChild(info);

    // Agar yeh wahi episode hai jo adhura dekha tha, to progress bar dikhao
    if (saved && saved.season === season && saved.episode === ep.episode_number) {
      const bar = document.createElement("div");
      bar.className = "progress";
      bar.innerHTML = "<span style='width:" + saved.progress + "%'></span>";
      row.appendChild(bar);
    }

    row.addEventListener("click", function () {
      const resume = (saved && saved.season === season && saved.episode === ep.episode_number) ? saved.progress : 0;
      openPlayer(item, season, ep.episode_number, ep.name, resume);
    });
    episodeList.appendChild(row);
  });
}


/* ------------------------------------------------------------
   STEP 9: PLAYER + RESUME (Continue Watching)
   Asli video nahi hai (copyright), yeh ek demo player hai jo har second
   1% aage badhta hai. Close karte hi progress save ho jaata hai -
   isi se "Resume" kaam karta hai.
   ------------------------------------------------------------ */
let cur = null;          // abhi kya chal raha hai
let playing = false;
let ticker = null;

// Play dabane par: adhura dekha ho to wahi se, warna shuru se
function startPlay(item) {
  const saved = load("cw", {})[item.id];
  if (item.type === "tv") {
    if (saved) openPlayer(item, saved.season, saved.episode, saved.epName, saved.progress);
    else       openPlayer(item, 1, 1, "Episode 1", 0);
  } else {
    openPlayer(item, null, null, "", saved ? saved.progress : 0);
  }
}

function openPlayer(item, season, episode, epName, startAt) {
  cur = { item: item, season: season, episode: episode, epName: epName, progress: startAt || 0 };
  player.style.backgroundImage = item.backdrop ? "url(" + item.backdrop + ")"
                               : item.poster   ? "url(" + item.poster + ")"
                               : gradFor(item.title);
  playerTitle.textContent = item.title;
  playerSub.textContent = season ? "Season " + season + " · Episode " + episode + " · " + epName
                                 : (startAt > 0 ? "Wahi se shuru jahan chhoda tha" : "Now playing");
  updatePlayerUI();
  player.classList.add("show");
  closeModal();
  play();
}

function updatePlayerUI() {
  playerRange.value = cur.progress;
  playerPct.textContent = Math.round(cur.progress) + "%";
}

function play() {
  playing = true;
  playerToggle.textContent = "⏸";
  clearInterval(ticker);
  ticker = setInterval(function () {
    cur.progress = Math.min(100, cur.progress + 1);
    updatePlayerUI();
    if (cur.progress >= 100) pause();
  }, 1000);
}

function pause() {
  playing = false;
  playerToggle.textContent = "▶";
  clearInterval(ticker);
}

playerToggle.addEventListener("click", function () { playing ? pause() : play(); });

playerRange.addEventListener("input", function () {       // slider kheenchne par
  cur.progress = Number(playerRange.value);
  updatePlayerUI();
});

function closePlayer() {
  if (!cur) return;
  pause();
  const all = load("cw", {});
  if (cur.progress >= 98) {
    delete all[cur.item.id];                  // poora dekh liya = Continue Watching se hata do
  } else if (cur.progress > 1) {
    all[cur.item.id] = {
      item: cur.item, season: cur.season, episode: cur.episode, epName: cur.epName,
      progress: Math.round(cur.progress), time: Date.now()
    };
  }
  save("cw", all);
  player.classList.remove("show");
  cur = null;
  renderView();                               // Continue Watching row update karo
}

playerClose.addEventListener("click", closePlayer);

document.addEventListener("keydown", function (e) {
  if (e.key === "Escape") {
    if (player.classList.contains("show")) closePlayer();
    else closeModal();
  }
});


/* ------------------------------------------------------------
   STEP 10: NAVBAR - scroll color + tabs + search
   ------------------------------------------------------------ */
window.addEventListener("scroll", function () {
  // 🔗 JS ➜ CSS: class add/remove, design CSS khud badalti hai
  navbar.classList.toggle("scrolled", window.scrollY > 60);
});

navLinks.addEventListener("click", function (e) {
  const link = e.target.closest("a");
  if (!link) return;
  e.preventDefault();
  Array.from(navLinks.children).forEach(function (a) { a.classList.remove("active"); });
  link.classList.add("active");
  currentView = link.dataset.view;              // HTML ke data-view="..." se value mili
  searchBox.value = "";
  renderView();
  window.scrollTo({ top: 0, behavior: "smooth" });
});

let searchTimer = null;
searchBox.addEventListener("input", function () {
  clearTimeout(searchTimer);                    // har key par nahi, ruk kar search karo
  searchTimer = setTimeout(runSearch, 400);
});

async function runSearch() {
  const text = searchBox.value.trim();
  if (text === "") { renderView(); return; }

  let found;
  if (hasKey) {
    const d = await tmdb("/search/multi?query=" + encodeURIComponent(text));
    found = (d.results || [])
      .filter(function (r) { return r.media_type === "movie" || r.media_type === "tv"; })
      .map(function (r) { return normalize(r); })
      .filter(function (i) { return i.poster; });
  } else {
    found = demoItems.filter(function (i) { return i.title.toLowerCase().includes(text.toLowerCase()); });
  }
  rowsBox.innerHTML = "";
  rowsBox.appendChild(createGrid('Search: "' + text + '"', found, "#22d3ee"));
}


/* ------------------------------------------------------------
   STEP 11: START - page khulte hi yeh chalega
   ------------------------------------------------------------ */
async function init() {
  if (!hasKey) {
    notice.textContent = "Demo mode: real posters ke liye script.js mein TMDB API key daalo (click to close)";
    notice.classList.add("show");
    notice.addEventListener("click", function () { notice.classList.remove("show"); });
  }

  // Hero ke liye trending items
  let trending = await getCategoryItems(categories[0]);
  if (hasKey) trending = trending.filter(function (i) { return i.backdrop; });
  startHero(trending.length ? trending : demoItems);

  renderView();
}

init();