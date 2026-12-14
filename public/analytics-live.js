(() => {
  "use strict";
  const regionSel = "#an-live-region";
  const pad = (n) => String(n).padStart(2, "0");
  const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const startOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const sameDay = (a, b) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
  const fmtDay = (d) => d.toLocaleDateString("en-ZA", { day: "numeric", month: "short", year: "numeric" });

  /* ---------- Live updates: the server pushes an event the moment something happens ---------- */
  const live = document.querySelector("[data-an-live]");
  let refreshTimer = 0;
  let refreshing = false;
  let queued = false;
  async function refresh() {
    if (refreshing) { queued = true; return; }
    const current = document.querySelector(regionSel);
    if (!current) return;
    refreshing = true;
    try {
      const res = await fetch(location.pathname + location.search, { credentials: "same-origin", cache: "no-store" });
      if (res.ok && !res.redirected) {
        const doc = new DOMParser().parseFromString(await res.text(), "text/html");
        const next = doc.querySelector(regionSel);
        if (next) current.innerHTML = next.innerHTML;
      }
    } catch (e) { /* keep showing the last numbers */ }
    refreshing = false;
    if (queued) { queued = false; schedule(); }
  }
  function schedule() {
    clearTimeout(refreshTimer);
    refreshTimer = setTimeout(refresh, 150);
  }
  if ("EventSource" in window && live) {
    let opened = false;
    const source = new EventSource(location.pathname.replace(/\/$/, "") + "/stream");
    source.addEventListener("ready", () => {
      live.classList.add("is-on");
      if (opened) schedule(); // catch up on anything missed while reconnecting
      opened = true;
    });
    source.addEventListener("tick", schedule);
    source.addEventListener("error", () => live.classList.remove("is-on"));
    document.addEventListener("visibilitychange", () => { if (!document.hidden) schedule(); });
    window.addEventListener("pagehide", () => source.close());
  }

  /* ---------- Time frame picker ---------- */
  const root = document.querySelector("[data-an-picker]");
  if (!root) return;
  const btn = root.querySelector(".an-pick-btn");
  const pop = root.querySelector(".an-pop");
  const calHost = root.querySelector("[data-an-cal]");
  const now = new Date();
  const earliest = new Date(now.getTime() - 63e9);
  let start = new Date(root.dataset.from);
  let end = new Date(root.dataset.to);
  let picking = null; // first click of a new range
  let hover = null;
  let view = new Date(end.getFullYear(), end.getMonth(), 1);

  function open() {
    pop.hidden = false;
    btn.setAttribute("aria-expanded", "true");
    render();
  }
  function close() {
    pop.hidden = true;
    btn.setAttribute("aria-expanded", "false");
    picking = null;
    hover = null;
  }
  btn.addEventListener("click", () => (pop.hidden ? open() : close()));
  document.addEventListener("mousedown", (e) => { if (!pop.hidden && !root.contains(e.target)) close(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !pop.hidden) { close(); btn.focus(); } });

  function dayCells() {
    const first = new Date(view.getFullYear(), view.getMonth(), 1);
    const offset = (first.getDay() + 6) % 7; // Monday first
    const gridStart = new Date(first.getFullYear(), first.getMonth(), 1 - offset);
    return Array.from({ length: 42 }, (_, i) => new Date(gridStart.getFullYear(), gridStart.getMonth(), gridStart.getDate() + i));
  }
  function render() {
    const a = picking || startOfDay(start);
    const b = picking ? (hover || picking) : startOfDay(end);
    const lo = a <= b ? a : b;
    const hi = a <= b ? b : a;
    const today = startOfDay(now);
    const cells = dayCells().map((d) => {
      const out = d.getMonth() !== view.getMonth();
      const disabled = d > today || d < startOfDay(earliest);
      const edge = sameDay(d, lo) || sameDay(d, hi);
      const inRange = d >= lo && d <= hi;
      const cls = ["an-day", out ? "is-other" : "", edge ? "is-edge" : "", inRange && !edge ? "in-range" : "", sameDay(d, today) ? "is-today" : ""].filter(Boolean).join(" ");
      return '<button type="button" class="' + cls + '" data-d="' + d.getTime() + '"' + (disabled ? " disabled" : "") + ' aria-label="' + fmtDay(d) + '">' + d.getDate() + "</button>";
    }).join("");
    const canNext = new Date(view.getFullYear(), view.getMonth() + 1, 1) <= today;
    calHost.innerHTML =
      '<div class="an-cal-head"><button type="button" class="an-cal-nav" data-nav="-1" aria-label="Previous month">‹</button><strong>' + MONTHS[view.getMonth()] + " " + view.getFullYear() +
      '</strong><button type="button" class="an-cal-nav" data-nav="1" aria-label="Next month"' + (canNext ? "" : " disabled") + '>›</button></div>' +
      '<div class="an-dow"><span>Mo</span><span>Tu</span><span>We</span><span>Th</span><span>Fr</span><span>Sa</span><span>Su</span></div><div class="an-days">' + cells + "</div>" +
      '<div class="an-times"><label>Start time<input type="time" data-time="start" value="' + pad(start.getHours()) + ":" + pad(start.getMinutes()) + '"></label>' +
      '<label>End time<input type="time" data-time="end" value="' + pad(end.getHours()) + ":" + pad(end.getMinutes()) + '"></label></div>' +
      '<div class="an-cal-foot"><small>' + fmtDay(start) + (sameDay(start, end) ? "" : " – " + fmtDay(end)) + '</small><div><button type="button" class="an-btn" data-act="cancel">Cancel</button><button type="button" class="an-btn primary" data-act="apply"' + (picking ? " disabled" : "") + ">Apply</button></div></div>";
  }
  function withTime(day, value, fallbackEnd) {
    const m = /^(\d{1,2}):(\d{2})$/.exec(value || "");
    const d = new Date(day.getFullYear(), day.getMonth(), day.getDate(), m ? +m[1] : fallbackEnd ? 23 : 0, m ? +m[2] : fallbackEnd ? 59 : 0);
    return d;
  }
  function readTimes() {
    const s = calHost.querySelector('[data-time="start"]');
    const e = calHost.querySelector('[data-time="end"]');
    start = withTime(start, s && s.value, false);
    end = withTime(end, e && e.value, true);
  }
  calHost.addEventListener("click", (e) => {
    const nav = e.target.closest("[data-nav]");
    if (nav) { readTimes(); view = new Date(view.getFullYear(), view.getMonth() + +nav.dataset.nav, 1); render(); return; }
    const day = e.target.closest(".an-day");
    if (day && !day.disabled) {
      readTimes();
      const d = new Date(+day.dataset.d);
      if (!picking) {
        picking = d;
        hover = d;
        start = withTime(d, "00:00");
        end = withTime(d, "23:59");
      } else {
        const lo = d < picking ? d : picking;
        const hi = d < picking ? picking : d;
        picking = null;
        hover = null;
        start = withTime(lo, "00:00");
        end = withTime(hi, "23:59");
        if (sameDay(hi, now) && end > now) end = new Date(now);
      }
      render();
      return;
    }
    const act = e.target.closest("[data-act]");
    if (!act) return;
    if (act.dataset.act === "cancel") { close(); btn.focus(); return; }
    readTimes();
    if (end > now) end = new Date(now);
    if (!(end > start)) { end = new Date(start.getTime() + 6e4); }
    const q = new URLSearchParams({ from: start.toISOString(), to: end.toISOString() });
    location.assign(location.pathname + "?" + q.toString());
  });
  calHost.addEventListener("mouseover", (e) => {
    if (!picking) return;
    const day = e.target.closest(".an-day");
    if (!day || day.disabled) return;
    const t = new Date(+day.dataset.d);
    if (!hover || t.getTime() !== hover.getTime()) { hover = t; render(); }
  });
})();
