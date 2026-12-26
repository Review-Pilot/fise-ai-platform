// Blog, help centre and legal pages: one article or topic at a time, search, contents lists and reading progress.
{
  const page = document.querySelector('main').dataset.page, calm = fise.still ? 'auto' : 'smooth';
  const hash = () => { try { return decodeURIComponent(location.hash.slice(1)); } catch { return ''; } };

  // Contents list beside articles and legal pages.
  $$('.cols').forEach(c => { const toc = c.querySelector('.toc'); c.querySelectorAll('.prose>h2,.prose>h3').forEach(h => { const b = document.createElement('button'); b.type = 'button'; b.textContent = h.textContent; b.onclick = () => h.scrollIntoView({ behavior: calm }); toc.append(b); }); });

  // Links to an article or topic on this page change what is shown instead of scrolling to it.
  const route = show => {
    document.addEventListener('click', e => {
      const a = e.target.closest('a[href*="#"]'); if (!a || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const url = new URL(a.href); if (url.origin !== location.origin || url.pathname !== location.pathname) return;
      e.preventDefault(); if (location.hash !== url.hash) history.pushState(null, '', url.hash); show(false);
    }, true);
    addEventListener('popstate', () => show(false)); show(true);
  };

  if (page === 'blog') {
    const articles = $$('.read'), title = document.title;
    const progress = () => { const a = articles.find(x => !x.hidden); $('#meter').style.transform = `scaleX(${a ? Math.min(1, scrollY / Math.max(1, a.offsetHeight + a.offsetTop - innerHeight)) : 0})`; };
    addEventListener('scroll', progress, { passive: true });

    // The install article shows one platform's recording at a time.
    const wide = matchMedia('(max-width:720px)'), cut = () => $$('.blog-video video').forEach(v => ['src', 'poster'].forEach(k => { const to = v.getAttribute(k).replace(/(-m)?\.(mp4|jpg)$/, (wide.matches ? '-m' : '') + '.$2'); if (to !== v.getAttribute(k)) v.setAttribute(k, to); }));
    cut(); wide.addEventListener('change', cut);
    const guide = $('#install-your-chatbot .prose');
    if (guide) {
      const groups = [...guide.querySelectorAll('h3')].map(h => { const d = document.createElement('div'), own = []; h.before(d); let n = h; while (n && (n === h || /FIGURE|OL/.test(n.tagName))) { own.push(n); n = n.nextElementSibling; } d.append(...own); return [h.textContent, d]; });
      const bar = document.createElement('div'); bar.className = 'pick'; groups[0][1].before(bar);
      const pick = i => { groups.forEach(([, d], k) => { d.hidden = k !== i; if (k !== i) d.querySelector('video')?.pause(); }); [...bar.children].forEach((b, k) => b.setAttribute('aria-pressed', k === i)); };
      groups.forEach(([name], i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = name; b.onclick = () => pick(i); bar.append(b); }); pick(0);
    }

    route(first => {
      const open = articles.find(a => a.id === hash()), changed = articles.some(a => !a.hidden) !== !!open;
      articles.forEach(a => { a.hidden = a !== open; if (a !== open) a.querySelectorAll('video').forEach(v => v.pause()); });
      $('#subhero').hidden = $('#list').hidden = !!open; $('#article').hidden = !open; document.title = open ? open.querySelector('h2').textContent + ' | Fise AI' : title;
      if (open || changed && !first) scrollTo({ top: 0, behavior: 'instant' }); progress();
    });
  }

  if (page === 'help') {
    const topics = $$('.mod'), links = $$('#side a'), search = $('#hsearch'), guides = $$('.mod details').map(d => ({ d, text: d.textContent.toLowerCase() }));
    const topic = id => { topics.forEach(m => m.hidden = m.id !== id); links.forEach(a => a.hash === '#' + id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')); };
    const find = () => { // looks through every guide, not just the open topic
      const words = search.value.trim().toLowerCase().split(/\s+/).filter(Boolean); let n = 0;
      guides.forEach(g => { const hit = words.every(w => g.text.includes(w)); g.d.hidden = !hit; g.d.open = words.length > 0 && hit && n < 1; if (hit) n++; });
      if (words.length) { topics.forEach(m => m.hidden = !m.querySelector('details:not([hidden])')); links.forEach(a => a.removeAttribute('aria-current')); } else topic(topics[0].id);
      $('#hnone').hidden = n > 0;
    };
    search.oninput = find;
    route(first => {
      const id = hash() === 'install' ? 'connecting' : hash(), known = topics.some(m => m.id === id); // the footer's install guide link
      search.value = ''; find(); topic(known ? id : topics[0].id);
      if (known) $('.help').scrollIntoView({ behavior: first ? 'instant' : calm });
    });
  }
}
