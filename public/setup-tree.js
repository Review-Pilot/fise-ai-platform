(() => {
  const root = document.querySelector('[data-stree]');
  if (!root) return;
  let D;
  try { D = JSON.parse(root.dataset.stree); } catch (e) { return; }

  /* ---------- colour helpers ---------- */
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
  function hexToRgb(hex) {
    const h = /^#[0-9a-f]{6}$/i.test(hex) ? hex : '#1769e0';
    return { r: parseInt(h.slice(1, 3), 16), g: parseInt(h.slice(3, 5), 16), b: parseInt(h.slice(5, 7), 16) };
  }
  function rgbToHex(r, g, b) { return '#' + [r, g, b].map((v) => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join(''); }
  function rgbToHsl(r, g, b) {
    r /= 255; g /= 255; b /= 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2;
    let h = 0, s = 0;
    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
      h *= 60;
    }
    return { h: Math.round(h), s: Math.round(s * 100), l: Math.round(l * 100) };
  }
  function hslToRgb(h, s, l) {
    s /= 100; l /= 100;
    const k = (n) => (n + h / 30) % 12, a = s * Math.min(l, 1 - l);
    const f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
    return { r: Math.round(f(0) * 255), g: Math.round(f(8) * 255), b: Math.round(f(4) * 255) };
  }
  const hslToHex = (h, s, l) => { const c = hslToRgb(h, s, l); return rgbToHex(c.r, c.g, c.b); };

  /* ---------- state ---------- */
  const S = {
    v: null, name: D.name, nameChoice: 'mine', pq: true,
    colour: D.colour, hsl: rgbToHsl(...Object.values(hexToRgb(D.colour))), fmt: 'hex',
    pattern: 'circles', intensity: 55, gradient: true,
    launcher: 'chat', v2l: 'logo', bubble: false, size: 'large',
    voice: true, files: true, emoji: true
  };
  let idx = 0;
  let finishedUrl = '';

  function cfg(extra) {
    return Object.assign({
      widget_version: S.v || D.version, name: S.name, primary_colour: S.colour,
      popular_questions: D.questions, popular_questions_enabled: S.pq,
      header_pattern: S.pattern, pattern_intensity: S.intensity, header_gradient: S.gradient,
      launcher_style: S.launcher, v2_launcher: S.v2l,
      allow_files: S.files, allow_voice: S.voice, allow_emoji: S.emoji, show_help_bubble: S.bubble
    }, extra || {});
  }

  /* ---------- dom helpers ---------- */
  function h(tag, attrs, ...kids) {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v === false || v == null) continue;
      if (k === 'class') node.className = v;
      else if (k.startsWith('on')) node.addEventListener(k.slice(2), v);
      else node.setAttribute(k, v === true ? '' : v);
    }
    for (const kid of kids.flat()) if (kid != null && kid !== false) node.append(kid.nodeType ? kid : document.createTextNode(kid));
    return node;
  }

  /* ---------- live previews (real widget in an iframe) ---------- */
  function frame(c, mode, small) {
    const f = h('iframe', { class: 'stree-frame' + (small ? ' is-small' : ''), title: 'Live chatbot preview', 'aria-hidden': 'true', tabindex: '-1' });
    f._c = c; f._ready = false; f._dirty = false;
    f.addEventListener('load', () => { f._ready = true; if (f._dirty) post(f); });
    f.src = '/dashboard/setup-preview?bot=' + encodeURIComponent(D.bot) + '&mode=' + mode + '&o=' + encodeURIComponent(JSON.stringify(c));
    return f;
  }
  function post(f) {
    f._dirty = false;
    if (f._ready && f.contentWindow) f.contentWindow.postMessage({ fise: f._c }, location.origin);
  }
  let raf = 0; const pending = new Set();
  function setCfg(f, c) {
    f._c = c; f._dirty = true;
    pending.add(f);
    if (!raf) raf = requestAnimationFrame(() => { raf = 0; pending.forEach(post); pending.clear(); });
  }

  /* ---------- building blocks ---------- */
  function option({ label, sub, tag, on, shot, onPick }) {
    const btn = h('button', { type: 'button', class: 'stree-opt' + (on ? ' is-on' : ''), 'aria-pressed': on ? 'true' : 'false' },
      h('span', { class: 'stree-shot' }, shot),
      h('span', { class: 'stree-cap' },
        h('span', {}, h('strong', {}, label, tag ? h('span', { class: 'stree-tag' }, tag) : null), sub ? h('small', {}, sub) : null),
        h('span', { class: 'stree-tick', 'aria-hidden': 'true' })));
    btn.addEventListener('click', onPick);
    return btn;
  }
  function choose(group, btn) {
    group.querySelectorAll('.stree-opt').forEach((b) => { b.classList.toggle('is-on', b === btn); b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'); });
  }
  function toggle(label, sub, value, onChange) {
    const sw = h('button', { type: 'button', class: 'stree-switch', role: 'switch', 'aria-checked': value ? 'true' : 'false' },
      h('span', {}, h('strong', {}, label), h('small', {}, sub)), h('span', { class: 'stree-knob' }));
    sw.addEventListener('click', () => { const next = sw.getAttribute('aria-checked') !== 'true'; sw.setAttribute('aria-checked', next ? 'true' : 'false'); onChange(next); });
    return sw;
  }
  function pickAndGo(fn) { fn(); setTimeout(() => go(1), 320); }

  /* ---------- steps ---------- */
  function stepList() {
    const list = ['style', 'name', 'questions'];
    if (S.v === '1') list.push('colour', 'header');
    list.push('features', 'opener', 'view');
    return list;
  }

  const STEPS = {
    style() {
      const grid = h('div', { class: 'stree-opts' });
      const a = option({ label: 'Version 1', sub: 'Classic header with your own brand colour', on: S.v === '1', shot: frame(cfg({ widget_version: '1' }), 'panel') });
      const b = option({ label: 'Version 2', tag: 'Recommended', sub: 'Clean, modern and professional', on: S.v === '2', shot: frame(cfg({ widget_version: '2' }), 'panel') });
      a.onclick = () => pickAndGo(() => { S.v = '1'; choose(grid, a); });
      b.onclick = () => pickAndGo(() => { S.v = '2'; choose(grid, b); });
      grid.append(a, b);
      return { title: 'Which chatbot looks right for you?', sub: 'This is exactly what your visitors see the moment they open it. Pick the one you prefer.', body: grid };
    },
    name() {
      const grid = h('div', { class: 'stree-opts' });
      const a = option({ label: '“' + D.name + '”', sub: 'The name you gave us', on: S.nameChoice === 'mine', shot: frame(cfg({ name: D.name }), 'panel') });
      const b = option({ label: '“Assistant”', sub: 'A simple, neutral name', on: S.nameChoice === 'assistant', shot: frame(cfg({ name: 'Assistant' }), 'panel') });
      a.onclick = () => pickAndGo(() => { S.nameChoice = 'mine'; S.name = D.name; choose(grid, a); });
      b.onclick = () => pickAndGo(() => { S.nameChoice = 'assistant'; S.name = 'Assistant'; choose(grid, b); });
      grid.append(a, b);
      return { title: 'What should it be called?', sub: 'Visitors see this name at the top of every conversation.', body: grid };
    },
    questions() {
      const grid = h('div', { class: 'stree-opts' });
      const a = option({ label: 'With popular questions', sub: 'One tap to the most common answers', on: S.pq, shot: frame(cfg({ popular_questions_enabled: true }), 'panel') });
      const b = option({ label: 'Without', sub: 'A clean, open conversation', on: !S.pq, shot: frame(cfg({ popular_questions_enabled: false }), 'panel') });
      a.onclick = () => pickAndGo(() => { S.pq = true; choose(grid, a); });
      b.onclick = () => pickAndGo(() => { S.pq = false; choose(grid, b); });
      grid.append(a, b);
      return { title: 'Show popular questions?', sub: 'Quick-start buttons help visitors who are not sure what to ask. You can edit the questions any time.', body: grid };
    },
    colour() {
      const f = frame(cfg(), 'panel');
      const live = () => { S.colour = hslToHex(S.hsl.h, S.hsl.s, S.hsl.l); setCfg(f, cfg()); sync(); };
      const hue = h('input', { type: 'range', min: '0', max: '360', value: String(S.hsl.h), class: 'stree-range stree-hue', 'aria-label': 'Colour' });
      const shade = h('input', { type: 'range', min: '12', max: '88', value: String(clamp(S.hsl.l, 12, 88)), class: 'stree-range', 'aria-label': 'Shade' });
      const fields = h('div', {});
      const chip = h('div', { class: 'stree-chip' });
      const swatches = h('div', { class: 'stree-swatches' });
      const tabs = h('div', { class: 'stree-tabs', role: 'tablist' });
      const presets = ['#0a0a0a', '#1769e0', '#0f766e', '#15803d', '#d97706', '#dc2626', '#be185d', '#7c3aed'];
      function setFromHex(hex) {
        if (!/^#[0-9a-f]{6}$/i.test(hex)) return;
        const c = hexToRgb(hex); S.hsl = rgbToHsl(c.r, c.g, c.b); S.colour = hex.toLowerCase();
        hue.value = S.hsl.h; shade.value = clamp(S.hsl.l, 12, 88);
        setCfg(f, cfg()); sync(true);
      }
      function sync(skipFields) {
        const { h: hh, s, l } = S.hsl;
        shade.style.background = `linear-gradient(90deg,${hslToHex(hh, s, 12)},${hslToHex(hh, s, 50)},${hslToHex(hh, s, 88)})`;
        const c = hexToRgb(S.colour);
        const lum = (0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b) / 255;
        const light = lum > 0.72;
        chip.replaceChildren(h('b', { style: `background:${S.colour};color:${light ? '#0a0a0a' : '#fff'}` }, 'Aa'),
          h('span', {}, 'Text on your colour switches to ', h('strong', {}, light ? 'black' : 'white'), ' automatically so it is always easy to read.'));
        swatches.querySelectorAll('button').forEach((b) => b.classList.toggle('on', b.dataset.c === S.colour));
        tabs.querySelectorAll('button').forEach((b) => b.classList.toggle('on', b.dataset.f === S.fmt));
        if (!skipFields) renderFields();
      }
      function renderFields() {
        const c = hexToRgb(S.colour); fields.replaceChildren();
        if (S.fmt === 'hex') {
          const i = h('input', { value: S.colour, maxlength: '7', spellcheck: 'false', 'aria-label': 'Hex colour' });
          i.addEventListener('input', () => { let v = i.value.trim(); if (v[0] !== '#') v = '#' + v; setFromHex(v); });
          fields.append(h('div', { class: 'stree-fields hex' }, i));
        } else if (S.fmt === 'rgb') {
          const mk = (k, label) => { const i = h('input', { type: 'number', min: '0', max: '255', value: String(c[k]), 'aria-label': label }); i.addEventListener('input', () => { const n = { ...hexToRgb(S.colour), [k]: clamp(Number(i.value) || 0, 0, 255) }; setFromHex(rgbToHex(n.r, n.g, n.b)); }); return h('label', {}, label, i); };
          fields.append(h('div', { class: 'stree-fields' }, mk('r', 'R'), mk('g', 'G'), mk('b', 'B')));
        } else {
          const mk = (k, label, max) => { const i = h('input', { type: 'number', min: '0', max: String(max), value: String(S.hsl[k]), 'aria-label': label }); i.addEventListener('input', () => { S.hsl[k] = clamp(Number(i.value) || 0, 0, max); hue.value = S.hsl.h; shade.value = clamp(S.hsl.l, 12, 88); S.colour = hslToHex(S.hsl.h, S.hsl.s, S.hsl.l); setCfg(f, cfg()); sync(true); }); return h('label', {}, label, i); };
          fields.append(h('div', { class: 'stree-fields' }, mk('h', 'H', 360), mk('s', 'S %', 100), mk('l', 'L %', 100)));
        }
      }
      for (const [k, label] of [['hex', 'HEX'], ['rgb', 'RGB'], ['hsl', 'HSL']]) tabs.append(h('button', { type: 'button', 'data-f': k, role: 'tab', onclick: () => { S.fmt = k; sync(); } }, label));
      for (const c of presets) swatches.append(h('button', { type: 'button', 'data-c': c, style: 'background:' + c, 'aria-label': 'Use ' + c, onclick: () => setFromHex(c) }));
      hue.addEventListener('input', () => { S.hsl.h = Number(hue.value); if (S.hsl.s < 15) S.hsl.s = 70; live(); });
      shade.addEventListener('input', () => { S.hsl.l = Number(shade.value); live(); });
      sync();
      const controls = h('div', { class: 'stree-controls' },
        h('div', {}, h('span', { class: 'stree-lab' }, 'Colour'), hue),
        h('div', {}, h('span', { class: 'stree-lab' }, 'Shade'), shade),
        h('div', {}, h('span', { class: 'stree-lab' }, 'Quick picks'), swatches),
        h('div', {}, tabs, h('div', { style: 'height:10px' }), fields),
        chip);
      return { title: 'Pick your brand colour', sub: 'Slide across the rainbow, or type an exact code. The preview updates live.', body: h('div', { class: 'stree-split' }, h('div', { class: 'stree-stage' }, f), controls), cont: true };
    },
    header() {
      const f = frame(cfg(), 'panel');
      const update = () => setCfg(f, cfg());
      const pills = h('div', { class: 'stree-pills' });
      const names = { none: 'None', circles: 'Circles', pluses: 'Pluses', crosses: 'Crosses', lines: 'Lines' };
      for (const k of Object.keys(names)) pills.append(h('button', { type: 'button', class: 'stree-pill' + (S.pattern === k ? ' on' : ''), onclick: (e) => { S.pattern = k; pills.querySelectorAll('.stree-pill').forEach((p) => p.classList.toggle('on', p === e.currentTarget)); update(); } }, names[k]));
      const range = h('input', { type: 'range', min: '0', max: '100', step: '5', value: String(S.intensity), class: 'stree-range', style: 'background:linear-gradient(90deg,#e8e8ea,#0a0a0a)', 'aria-label': 'Shape strength' });
      range.addEventListener('input', () => { S.intensity = Number(range.value); update(); });
      const controls = h('div', { class: 'stree-controls' },
        h('div', {}, h('span', { class: 'stree-lab' }, 'Header shapes'), pills),
        h('div', {}, h('span', { class: 'stree-lab' }, 'Shape strength'), range),
        toggle('Soft gradient', 'A subtle glow across the header', S.gradient, (v) => { S.gradient = v; update(); }));
      return { title: 'Style the header', sub: 'Choose the shapes in the header and how strong they appear. Drag the slider to taste.', body: h('div', { class: 'stree-split' }, h('div', { class: 'stree-stage' }, f), controls), cont: true };
    },
    features() {
      const f = frame(cfg(), 'panel');
      const update = () => setCfg(f, cfg());
      const rows = [
        toggle('Voice messages', 'Visitors can record a question instead of typing', S.voice, (v) => { S.voice = v; update(); }),
        toggle('File attachments', 'Visitors can share a document or photo', S.files, (v) => { S.files = v; update(); })
      ];
      if (S.v === '1') rows.push(toggle('Emoji picker', 'A friendly emoji button in the message box', S.emoji, (v) => { S.emoji = v; update(); }));
      return { title: 'Add the extras', sub: 'Switch features on or off and watch the message box change.', body: h('div', { class: 'stree-split' }, h('div', { class: 'stree-stage' }, f), h('div', { class: 'stree-controls' }, rows)), cont: true };
    },
    opener() {
      const grid = h('div', { class: 'stree-opts is-small' });
      const frames = [];
      const mk = (label, sub, on, extra, apply) => {
        const f = frame(cfg(extra), 'launcher', true); frames.push([f, extra]);
        const o = option({ label, sub, on, shot: f });
        o.onclick = () => { apply(); choose(grid, o); };
        return o;
      };
      const refresh = () => frames.forEach(([f, extra]) => setCfg(f, cfg(extra)));
      if (S.v === '1') {
        grid.append(
          mk('Smiley chat bubble', 'Round and friendly', S.launcher === 'chat', { launcher_style: 'chat' }, () => { S.launcher = 'chat'; }),
          mk('Classic square', 'Rounded square with a message icon', S.launcher === 'classic', { launcher_style: 'classic' }, () => { S.launcher = 'classic'; }));
      } else {
        grid.append(
          mk('Gradient logo', 'The Fise icon', S.v2l === 'logo', { v2_launcher: 'logo' }, () => { S.v2l = 'logo'; }),
          mk('White smiley bubble', 'Light, clean and minimal', S.v2l === 'smiley_white', { v2_launcher: 'smiley_white' }, () => { S.v2l = 'smiley_white'; }),
          mk('Black smiley bubble', 'Bold and high contrast', S.v2l === 'smiley_black', { v2_launcher: 'smiley_black' }, () => { S.v2l = 'smiley_black'; }));
      }
      const bubble = toggle('Help bubble', 'Show “' + (S.v === '1' ? 'Need help with anything?' : 'Ask ' + S.name + ' for help') + '” above the button', S.bubble, (v) => { S.bubble = v; refresh(); });
      bubble.style.marginTop = '18px';
      return { title: 'Choose your chat button', sub: 'This is the button visitors click to open your chatbot on your website.', body: h('div', {}, grid, bubble), cont: true };
    },
    view() {
      const grid = h('div', { class: 'stree-opts is-small' });
      const dark = S.v === '2' ? S.v2l !== 'smiley_white' && S.v2l !== 'smiley_black' ? false : S.v2l === 'smiley_black' : false;
      const accent = S.v === '1' ? S.colour : (S.v2l === 'smiley_black' ? '#0a0a0a' : S.v2l === 'smiley_white' ? '#ffffff' : '#0a0a0a');
      const mk = (key, label, sub) => {
        const demo = h('span', { class: 'stree-demo is-' + key, style: '--ac:' + accent + ';--tc:' + (accent === '#ffffff' ? '#0a0a0a' : '#fff') },
          h('i', { class: 'd-l1' }), h('i', { class: 'd-l2' }), h('i', { class: 'd-l3' }),
          h('b', { class: 'd-launch' }),
          h('span', { class: 'd-panel' }, h('em', { class: 'd-head' }), h('u', {}), h('u', { class: 'short' }), h('u', { class: 'right' }), h('s', {})),
          h('svg', { class: 'd-cursor', viewBox: '0 0 24 24' }, ''));
        demo.querySelector('.d-cursor').innerHTML = '<path d="M5 3l14 8-6 2 4 7-3 1.5-4-7-5 4z" fill="#0a0a0a" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/>';
        const o = option({ label, sub, on: S.size === key, shot: demo });
        o.onclick = () => { S.size = key; choose(grid, o); };
        return o;
      };
      grid.append(
        mk('standard', 'To side', 'Opens as a tall panel in the corner'),
        mk('large', 'Center', 'Opens in the middle of the page'),
        mk('fullscreen', 'Fullscreen', 'Fills the whole screen'));
      return { title: 'How should it open?', sub: 'Pick the view visitors see when they click your chat button. They can still switch views from the menu inside the chat.', body: grid, cont: true, last: true };
    }
  };

  /* ---------- shell ---------- */
  function go(delta) {
    const list = stepList();
    idx = clamp(idx + delta, 0, list.length - 1);
    render();
  }

  function render() {
    const list = stepList();
    idx = clamp(idx, 0, list.length - 1);
    const key = list[idx];
    const step = STEPS[key]();
    root.replaceChildren();
    const top = h('div', { class: 'stree-top' },
      h('span', { class: 'stree-count' }, S.v ? `Step ${idx + 1} of ${list.length}` : 'Step 1'),
      S.v ? h('div', { class: 'stree-dots', 'aria-hidden': 'true' }, list.map((_, i) => h('i', { class: i <= idx ? 'on' : '' }))) : null);
    const foot = h('div', { class: 'stree-foot' });
    if (idx > 0) foot.append(h('button', { type: 'button', class: 'stree-btn ghost', onclick: () => go(-1) }, '← Back')); else foot.append(h('span'));
    if (step.last) foot.append(h('button', { type: 'button', class: 'stree-btn', onclick: (e) => finish(e.currentTarget) }, 'Finish and test my chatbot'));
    else if (step.cont) foot.append(h('button', { type: 'button', class: 'stree-btn', onclick: () => go(1) }, 'Continue →'));
    else if (idx < list.length - 1 && S.v && key !== 'style') foot.append(h('button', { type: 'button', class: 'stree-btn', onclick: () => go(1) }, 'Continue →'));
    else foot.append(h('span'));
    root.append(top, h('h3', {}, step.title), h('p', { class: 'stree-sub' }, step.sub), h('div', { id: 'stree-error' }), step.body, foot);
  }

  /* ---------- finish + live test ---------- */
  async function finish(btn) {
    btn.disabled = true; btn.textContent = 'Saving…';
    const fd = new FormData();
    const set = (k, v) => fd.set(k, v);
    set('name', S.name);
    set('greeting', D.greeting);
    set('instructions', D.instructions || '');
    set('popular_questions', D.questions.join('\n'));
    set('popular_questions_enabled', S.pq ? '1' : '0');
    set('widget_version', S.v || D.version);
    set('primary_colour', S.colour);
    set('answer_length', D.answerLength || 'short');
    set('formality', 'professional');
    set('default_size', S.size);
    set('launcher_style', S.launcher);
    set('v2_launcher', S.v2l);
    set('header_pattern', S.pattern);
    set('pattern_intensity', String(S.intensity));
    set('header_gradient', S.gradient ? '1' : '0');
    set('show_help_bubble', S.bubble ? '1' : '0');
    if (S.files) set('allow_files', '1');
    if (S.voice) set('allow_voice', '1');
    if (S.emoji && S.v === '1') set('allow_emoji', '1');
    try {
      const res = await fetch(D.finish, { method: 'POST', body: fd, credentials: 'same-origin' });
      const final = new URL(res.url, location.href);
      if (!res.ok || final.searchParams.get('error')) throw new Error(final.searchParams.get('error') || 'We could not save your chatbot. Please try again.');
      finishedUrl = final.pathname + final.search;
      showTest();
    } catch (err) {
      btn.disabled = false; btn.textContent = 'Finish and test my chatbot';
      const box = document.getElementById('stree-error');
      if (box) box.replaceChildren(h('p', { class: 'stree-error', role: 'alert' }, err.message || 'Something went wrong.'));
    }
  }

  function showTest() {
    root.replaceChildren(
      h('span', { class: 'stree-done' }, '✓ Your chatbot is ready'),
      h('h3', {}, 'Try it out right now'),
      h('p', { class: 'stree-sub' }, 'Ask it a question about your business. When you are happy, open your dashboard to get the install code.'),
      h('iframe', { class: 'stree-test', title: 'Test your chatbot', allow: 'microphone', src: '/widget/test?key=' + encodeURIComponent(D.key) + '&embed=1&studio=1' }),
      h('div', { class: 'stree-foot' }, h('span'), h('a', { class: 'stree-btn', href: finishedUrl || '/dashboard' }, 'Go to my dashboard →')));
  }

  render();
})();
