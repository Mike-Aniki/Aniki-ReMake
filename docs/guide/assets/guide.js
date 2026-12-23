(() => {
  const B = document.body, $ = (q, e = document) => e.querySelector(q), $$ = (q, e = document) => [...e.querySelectorAll(q)];

  // Menu button on phones
  const mb = $('.mb');
  const menu = o => { B.classList.toggle('open', o); mb.textContent = o ? 'Close' : 'Menu'; mb.setAttribute('aria-expanded', o); };
  mb.onclick = () => menu(!B.classList.contains('open'));

  // A link to a folded answer opens it
  const target = () => {
    const e = document.getElementById(location.hash.slice(1));
    if (e && e.tagName === 'DETAILS') { e.open = true; e.scrollIntoView(); }
  };
  addEventListener('hashchange', target);
  target();
  $$('.mtoc a').forEach(a => a.addEventListener('click', () => { a.closest('.mtoc').open = false; }));

  // Keep the current page visible in the left menu
  const cur = $('.tree [aria-current]'), side = $('aside');
  if (cur && side.scrollHeight > side.clientHeight) side.scrollTop = cur.offsetTop - side.clientHeight / 2;

  // Search in titles and texts
  const s = $('.s'), r = $('.res'), low = x => x.toLowerCase().replace(/’/g, "'");
  const D = (window.GUIDE || []).map(x => ({ h: x[0], t: x[1], p: x[2], a: low(x[1]), b: low(x[2]), c: low(x[3]) }));
  const clear = () => { r.textContent = ''; };
  const find = () => {
    clear();
    const q = low(s.value).trim();
    if (!q) return;
    const words = q.split(/\s+/), found = [];
    for (const x of D) {
      let n = 0;
      for (const k of words) {
        const v = x.a.includes(k) ? (x.a.startsWith(k) ? 6 : 4) : x.b.includes(k) ? 2 : x.c.includes(k) ? 1 : 0;
        if (!v) { n = 0; break; }
        n += v;
      }
      if (!n) continue;
      if (x.a === q) n += 12; else if (x.a.includes(q)) n += 5; else if (x.c.includes(q)) n += 2;
      if (!x.p && x.a.includes(q)) n += 10;
      found.push([n, x]);
    }
    found.sort((a, b) => b[0] - a[0]);
    if (!found.length) {
      const p = document.createElement('p');
      p.textContent = 'No page found';
      r.append(p);
    }
    for (const [, x] of found.slice(0, 8)) {
      const a = document.createElement('a');
      a.href = x.h;
      a.append(x.t);
      if (x.p) { const m = document.createElement('small'); m.textContent = x.p; a.append(m); }
      r.append(a);
    }
  };
  s.addEventListener('input', find);
  s.addEventListener('focus', () => { if (!r.firstChild) find(); });

  document.addEventListener('click', e => {
    if (!e.target.closest('.sb')) clear();
    else if (e.target.closest('.res a')) { clear(); s.value = ''; menu(false); }
  });
  document.addEventListener('keydown', e => {
    const L = $$('.res a'), i = L.indexOf(document.activeElement);
    if (e.key === 'Escape') { if (r.firstChild) clear(); else menu(false); }
    else if (e.key === 'Enter' && e.target === s) { if (L[0]) L[0].click(); }
    else if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && L.length && (e.target === s || i >= 0)) {
      e.preventDefault();
      (L[i + (e.key === 'ArrowDown' ? 1 : -1)] || s).focus();
    } else if (e.key === '/' && e.target.tagName !== 'INPUT') { e.preventDefault(); s.focus(); }
  });
})();
