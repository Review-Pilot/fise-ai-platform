/* Meta Pixel loader. Injected by the Worker only when the META_PIXEL_ID variable is set. */
(function () {
  "use strict";
  var s = document.currentScript;
  var id = s && s.getAttribute("data-pixel-id");
  if (!id || !/^\d{6,20}$/.test(id)) return;
  /* Standard Meta Pixel bootstrap */
  (function (f, b, e, v, n, t, s2) {
    if (f.fbq) return;
    n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
    if (!f._fbq) f._fbq = n;
    n.push = n; n.loaded = true; n.version = "2.0"; n.queue = [];
    t = b.createElement(e); t.async = true; t.src = v;
    s2 = b.getElementsByTagName(e)[0]; s2.parentNode.insertBefore(t, s2);
  })(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");
  fbq("init", id);
  fbq("track", "PageView");

  var path = location.pathname;

  /* Landing page: count a content view and every click on a sign-up button. */
  if (path === "/guesthouses") {
    fbq("track", "ViewContent", { content_name: "guesthouse_landing_page" });
    document.addEventListener("click", function (e) {
      var a = e.target && e.target.closest && e.target.closest("a[href*='mode=signup']");
      if (a) fbq("trackCustom", "SignupClick", { source: "guesthouses" });
    });
  }

  /* Sign-up conversion. Every sign-up method (email, Google, Microsoft and so on) lands on
     /dashboard, so we fire there. We only count accounts created in the last 30 minutes,
     and only once per browser, so returning users never count as a new sign-up. */
  if (path === "/dashboard" || path.indexOf("/dashboard/") === 0) {
    var KEY = "fise_signup_tracked";
    var done = false;
    try { done = !!localStorage.getItem(KEY); } catch (err) {}
    if (!done && window.fetch) {
      fetch("/api/account/profile", { headers: { accept: "application/json" }, credentials: "same-origin" })
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (d) {
          var created = d && d.account && Date.parse(d.account.created_at);
          if (!created || Date.now() - created > 30 * 60 * 1000) return;
          fbq("track", "CompleteRegistration", { content_name: "fise_free_signup", status: true }, { eventID: "reg-" + created });
          try { localStorage.setItem(KEY, String(created)); } catch (err) {}
        })
        .catch(function () {});
    }
  }
})();
