(function () {
  const C = window.CHALLENGE;
  const tiers = C.tiers.slice().sort((a, b) => b.gmv - a.gmv || b.videos - a.videos); // highest first
  const $ = (id) => document.getElementById(id);
  const money = (n) => "$" + Math.round(n).toLocaleString("en-US");
  const money2 = (n) => "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const fmtDate = (s, opts) => new Date(s + "T12:00:00-08:00").toLocaleDateString("en-US", Object.assign({ timeZone: "America/Los_Angeles" }, opts));
  const clean = (s) => String(s || "").trim().replace(/^@+/, "").toLowerCase();

  let DATA = null;
  let loadFailed = false;          // { as_of, period_label, creators: [[handle, gmv, videos], ...] }
  let index = new Map();    // handle -> {gmv, videos}
  let tierCounts = {};      // tier name -> creators currently at that tier

  // ---------- Static page content ----------
  $("title").textContent = C.title;
  document.title = `${C.brand} ${C.title} — Check Your Progress`;
  $("dates").textContent = `${fmtDate(C.startDate, { month: "short", day: "numeric" })} – ${fmtDate(C.endDate, { month: "short", day: "numeric", year: "numeric" })}`;
  $("product").textContent = "Featured: " + C.product;

  const end = new Date(C.endDate + "T23:59:59-08:00");
  const start = new Date(C.startDate + "T00:00:00-08:00");
  const now = new Date();
  const daysLeft = Math.ceil((end - now) / 86400000);
  $("days-left").textContent =
    now < start ? `Starts ${fmtDate(C.startDate, { month: "short", day: "numeric" })}` :
    daysLeft > 1 ? `${daysLeft} days left` :
    daysLeft === 1 ? "Last day!" : "Challenge ended";

  const setLink = (id, url) => {
    const a = $(id);
    if (url) { a.href = url; }
    else { a.removeAttribute("href"); a.classList.add("soon"); a.textContent = "Link coming soon"; a.setAttribute("aria-disabled", "true"); }
  };
  setLink("sample-btn", C.sampleRequestUrl);
  setLink("brief-btn", C.briefUrl);

  // ---------- Top videos (TikTok embedded player) ----------
  const vids = (C.topVideos || []).map((v) => {
    const m = String(v.url || "").match(/@([^/?#]+)\/video\/(\d+)/);
    return m ? { handle: m[1], id: m[2], url: `https://www.tiktok.com/@${m[1]}/video/${m[2]}`, note: v.note || "" } : null;
  }).filter(Boolean);
  if (!vids.length) $("videos-card").remove();
  else $("videos").innerHTML = vids.map((v, i) => `
    <figure class="video">
      <div class="rank">#${i + 1}</div>
      <div class="frame">
        <iframe src="https://www.tiktok.com/player/v1/${v.id}?music_info=0&description=0&rel=0&timestamp=0&native_context_menu=0" loading="lazy"
          allow="fullscreen; encrypted-media; autoplay; picture-in-picture" allowfullscreen title="TikTok video by @${esc(v.handle)}"></iframe>
      </div>
      <figcaption>
        <a href="${esc(v.url)}" target="_blank" rel="noopener">@${esc(v.handle)}</a>
        ${v.note ? `<span>${esc(v.note)}</span>` : ""}
      </figcaption>
    </figure>`).join("");

  const fillList = (id, items) => { $(id).innerHTML = items.map((t) => `<li>${esc(t)}</li>`).join(""); };
  fillList("dos", C.dos || []);
  fillList("donts", C.donts || []);
  if (C.contactEmail) $("contact").innerHTML = `Questions? Email <a href="mailto:${esc(C.contactEmail)}">${esc(C.contactEmail)}</a>`;

  function esc(s) { return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }

  // ---------- Tier logic ----------
  function tierFor(c) { return tiers.find((t) => c.videos >= t.videos && c.gmv >= t.gmv) || null; }
  function nextTier(current) {
    if (!current) return tiers[tiers.length - 1];
    const i = tiers.indexOf(current);
    return i > 0 ? tiers[i - 1] : null;
  }

  function renderTable(current, target) {
    $("tier-table").querySelector("tbody").innerHTML = tiers.map((t) => {
      const cls = t === current ? "you" : t === target ? "target" : "";
      const tag = t === current ? '<span class="you-tag">YOU</span>' : t === target ? '<span class="target-tag">NEXT</span>' : "";
      const n = DATA ? (tierCounts[t.name] || 0) : null;
      const sub = n === null ? "" : `<span class="spots-sub">${Math.min(n, t.spots)} filled</span>`;
      return `<tr class="${cls}"><td><strong>${esc(t.name)}</strong>${tag}</td><td>${t.videos}+</td><td>${money(t.gmv)}+</td><td class="reward">${money(t.reward)}</td><td>${t.spots}${sub}</td></tr>`;
    }).join("");
  }
  renderTable(null, null);

  function bar(label, have, need, fmt) {
    const pct = Math.min(100, need ? (have / need) * 100 : 100);
    const done = have >= need;
    return `<div class="bar-row">
      <div class="bar-label"><span>${label}</span><span class="${done ? "done" : ""}">${fmt(have)} / ${fmt(need)}${done ? " ✓" : ""}</span></div>
      <div class="bar"><i class="${done ? "full" : ""}" style="width:${pct}%"></i></div>
    </div>`;
  }

  function renderResult(handle) {
    const box = $("result");
    box.hidden = false;
    const c = index.get(handle);
    if (!c) {
      const sugg = handle.length >= 2
        ? [...index.keys()].filter((h) => h.includes(handle) || handle.includes(h)).slice(0, 5)
        : [];
      box.innerHTML = `<div class="card notfound">
        <h3>We couldn't find @${esc(handle)}</h3>
        <p>Double-check the spelling of your TikTok handle. If you haven't posted a shoppable video or made a sale since ${fmtDate(C.startDate, { month: "short", day: "numeric" })}, you won't show up until the next data update — you're starting from 0 videos and $0 GMV.</p>
        <p>To unlock <strong>${esc(tiers[tiers.length - 1].name)}</strong> (${money(tiers[tiers.length - 1].reward)}), you need <strong>${tiers[tiers.length - 1].videos} videos</strong> and <strong>${money(tiers[tiers.length - 1].gmv)} GMV</strong>.</p>
        ${sugg.length ? `<p>Did you mean:</p><div class="suggest">${sugg.map((s) => `<button data-h="${esc(s)}">@${esc(s)}</button>`).join("")}</div>` : ""}
      </div>`;
      box.querySelectorAll(".suggest button").forEach((b) => b.addEventListener("click", () => { $("handle").value = b.dataset.h; lookup(); }));
      renderTable(null, null);
      return;
    }

    const cur = tierFor(c);
    const nxt = nextTier(cur);
    let currentHtml = cur
      ? `<div class="current"><span class="badge">${esc(cur.name)}</span><p>You've unlocked <strong>${money(cur.reward)}</strong>${nxt ? " — keep going!" : " — the top tier. Amazing work!"}</p></div>`
      : `<div class="current none"><span class="badge">No tier yet</span><p>You haven't unlocked a reward yet — here's what you need for ${esc(nxt.name)}.</p></div>`;

    let nextHtml = "";
    if (nxt) {
      const vGap = Math.max(0, nxt.videos - c.videos);
      const gGap = Math.max(0, nxt.gmv - c.gmv);
      const parts = [];
      if (vGap) parts.push(`<strong>${vGap} more video${vGap > 1 ? "s" : ""}</strong>`);
      if (gGap) parts.push(`<strong>${money(Math.ceil(gGap))} more GMV</strong>`);
      let blocker = "";
      if (vGap && !gGap) blocker = `You've already hit the GMV goal for ${esc(nxt.name)} — posting is the only thing holding you back.`;
      if (gGap && !vGap) blocker = `You've already posted enough videos for ${esc(nxt.name)} — now focus on driving sales.`;
      nextHtml = `<div class="next">
        <h3>Next up: ${esc(nxt.name)} · ${money(nxt.reward)}</h3>
        <p class="need">You need ${parts.join(" and ")}.</p>
        ${bar("🎥 Videos", c.videos, nxt.videos, (n) => n)}
        ${bar("💰 GMV", c.gmv, nxt.gmv, money)}
        ${blocker ? `<div class="blocker">${blocker}</div>` : ""}
      </div>`;
    }

    box.innerHTML = `<div class="card">
      <div class="r-head"><p class="r-handle">@${esc(handle)}</p><span class="r-asof">Data as of ${fmtDate(DATA.as_of, { month: "short", day: "numeric" })}</span></div>
      <div class="stats">
        <div class="stat"><div class="k">Videos</div><div class="v">${c.videos}</div></div>
        <div class="stat"><div class="k">GMV</div><div class="v">${money2(c.gmv)}</div></div>
      </div>
      ${currentHtml}
      ${nextHtml}
    </div>`;
    renderTable(cur, nxt);
  }

  function lookup(e) {
    if (e) e.preventDefault();
    const h = clean($("handle").value);
    if (!h) return;
    if (!DATA) { $("result").hidden = false; $("result").innerHTML = loadFailed ? `<div class="card"><p>Creator data isn't available right now. Please try again later.</p></div>` : `<div class="card"><p>Loading data… try again in a second.</p></div>`; return; }
    const url = new URL(location.href); url.searchParams.set("h", h); history.replaceState(null, "", url);
    renderResult(h);
    $("result").scrollIntoView({ behavior: "smooth", block: "start" });
  }
  $("search-form").addEventListener("submit", lookup);

  // ---------- Load data ----------
  function init(d) {
    DATA = d;
    index = new Map(d.creators.map(([h, g, v]) => [clean(h), { gmv: +g || 0, videos: +v || 0 }]));
    tierCounts = {};
    index.forEach((c) => { const t = tierFor(c); if (t) tierCounts[t.name] = (tierCounts[t.name] || 0) + 1; });
    $("asof").textContent = `Data updated through ${fmtDate(d.as_of, { month: "short", day: "numeric", year: "numeric" })} · updates weekly`;
    renderTable(null, null);
    const q = new URLSearchParams(location.search).get("h");
    if (q) { $("handle").value = clean(q); renderResult(clean(q)); }
  }

  if (window.CREATOR_DATA) init(window.CREATOR_DATA);
  else fetch("creators.json?v=" + Date.now())
    .then((r) => r.json())
    .then(init)
    .catch(() => { loadFailed = true; $("asof").textContent = "Couldn't load creator data. Please refresh the page."; });
})();
