(() => {
  const baseEl = document.getElementById('fise-base');
  if (!baseEl) return;
  const base = JSON.parse(baseEl.textContent || '{}');
  const mode = document.body.dataset.mode === 'launcher' ? 'launcher' : 'panel';
  let over = {};
  try {
    const raw = new URL(location.href).searchParams.get('o');
    if (raw) over = JSON.parse(raw) || {};
  } catch (e) { over = {}; }

  // Previews must never steal focus from the controls in the parent page.
  HTMLElement.prototype.focus = function () {};

  function build() {
    const cfg = Object.assign({}, base, over);
    if (over.popular_questions_enabled === false) cfg.popular_questions = [];
    cfg.default_size = 'standard';
    cfg.lead_capture = false;
    return cfg;
  }

  const realFetch = window.fetch.bind(window);
  window.fetch = function (input, init) {
    const url = typeof input === 'string' ? input : (input && input.url) || '';
    if (url.indexOf('/api/widget/config') > -1) {
      return Promise.resolve(new Response(JSON.stringify(build()), { status: 200, headers: { 'content-type': 'application/json' } }));
    }
    return realFetch(input, init);
  };

  function settle(tries) {
    const host = document.getElementById('fise-chat-widget');
    const shadow = host && host.shadowRoot;
    const launcher = shadow && shadow.querySelector('.launcher');
    if (!launcher) {
      if (tries < 100) setTimeout(() => settle(tries + 1), 60);
      return;
    }
    if (mode === 'panel') launcher.click();
    document.documentElement.dataset.ready = '1';
  }

  function remount() {
    const old = document.getElementById('fise-chat-widget');
    if (old) old.remove();
    const script = document.querySelector('script[data-chatbot-key]');
    const mount = script && script.__fiseMount;
    if (!mount) return;
    const cfg = build();
    (cfg.widget_version === '2' ? mount.modern : mount.legacy)(cfg, script);
    settle(0);
  }

  window.addEventListener('message', (event) => {
    if (event.origin !== location.origin || !event.data || typeof event.data.fise !== 'object') return;
    over = event.data.fise || {};
    remount();
  });

  settle(0);
})();
