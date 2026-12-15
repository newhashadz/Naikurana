/* Naikurana site script: small, no framework. Respects reduced motion and Save-Data. */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const rm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const saveData = !!(navigator.connection && navigator.connection.saveData);
  const inr = (p) => '₹' + Math.round(p / 100).toLocaleString('en-IN');
  const toast = $('#toast'); let tt;
  const say = (m) => { if (!toast) return; toast.textContent = m; toast.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => toast.classList.remove('on'), 2800); };
  window.nkSay = say;

  /* ---------- cart (kept in the browser; prices always come from the server) ---------- */
  const CK = 'nk_cart';
  const cart = { get() { try { return JSON.parse(localStorage.getItem(CK) || '[]').filter((x) => /^NKR-\d{3}$/.test(x.sku) && x.qty > 0); } catch { return []; } },
    set(items) { localStorage.setItem(CK, JSON.stringify(items.slice(0, 10))); cart.paint(); },
    add(sku, qty = 1) { const it = cart.get(); const f = it.find((x) => x.sku === sku); if (f) f.qty = Math.min(10, f.qty + qty); else it.push({ sku, qty }); cart.set(it); },
    count() { return cart.get().reduce((a, b) => a + b.qty, 0); },
    paint() { const c = $('#cc'); if (c) { const n = cart.count(); c.textContent = n; c.parentElement.setAttribute('aria-label', `Cart, ${n} item${n === 1 ? '' : 's'}`); c.parentElement.classList.toggle('has', n > 0); } } };
  window.nkCart = cart; cart.paint();
  addEventListener('storage', (e) => e.key === CK && cart.paint());

  /* ---------- first-party events (no cookies; anonymous session id in sessionStorage) ---------- */
  let sid = sessionStorage.getItem('nk_sid'); if (!sid) { sid = Math.random().toString(36).slice(2) + Date.now().toString(36); sessionStorage.setItem('nk_sid', sid); }
  const utm = new URLSearchParams(location.search); ['utm_source', 'utm_medium', 'utm_campaign', 'src'].forEach((k) => utm.get(k) && sessionStorage.setItem('nk_' + k, utm.get(k)));
  const ev = (name, data = {}) => { try { const body = JSON.stringify({ name, path: location.pathname, sid, ref: document.referrer.slice(0, 200), src: sessionStorage.getItem('nk_utm_source') || sessionStorage.getItem('nk_src') || '', data }); navigator.sendBeacon ? navigator.sendBeacon('/api/events', new Blob([body], { type: 'application/json' })) : fetch('/api/events', { method: 'POST', body, headers: { 'content-type': 'application/json' }, keepalive: true }); } catch {} };
  window.nkEv = ev;
  if (!/^\/(admin|api)/.test(location.pathname)) ev('page_view');
  document.addEventListener('click', (e) => { const a = e.target.closest('[data-ev]'); if (a) ev(a.dataset.ev, { href: a.getAttribute('href') || '' }); });

  /* ---------- announcement rotation ---------- */
  const an = $$('.ann a'); let ai = 0;
  if (an.length > 1 && !rm) setInterval(() => { an[ai].classList.remove('on'); an[ai].tabIndex = -1; ai = (ai + 1) % an.length; an[ai].classList.add('on'); an[ai].tabIndex = 0; }, 5000);

  /* ---------- mobile menu ---------- */
  const hd = $('#hd'), mb = $('#mb');
  if (mb) { mb.addEventListener('click', () => { const o = hd.classList.toggle('open'); mb.setAttribute('aria-expanded', o); mb.setAttribute('aria-label', o ? 'Close menu' : 'Open menu'); mb.querySelector('use').setAttribute('href', '/icons.svg#' + (o ? 'i-x' : 'i-menu')); });
    $$('.mnav a').forEach((a) => a.addEventListener('click', () => { hd.classList.remove('open'); mb.setAttribute('aria-expanded', 'false'); mb.querySelector('use').setAttribute('href', '/icons.svg#i-menu'); })); }

  /* ---------- reveal on scroll ---------- */
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  $$('.rv,.vine').forEach((el) => io.observe(el));

  /* ---------- drifting pods: a few per light section, random timing, only while visible ---------- */
  if (!rm && !saveData) {
    const R = (a, b) => a + Math.random() * (b - a);
    $$('.drift').forEach((d) => {
      const n = +(d.dataset.n || 5), host = d.parentElement;
      const kinds = ['', '', 'sd', 'sp'];
      for (let i = 0; i < n; i++) {
        const el = document.createElement('i'); const k = kinds[Math.floor(Math.random() * kinds.length)]; if (k) el.className = k;
        const size = k === 'sp' ? R(46, 78) : k === 'sd' ? R(12, 20) : R(18, 30);
        el.style.cssText = `--x:${R(2, 96).toFixed(1)}%;--s:${size.toFixed(0)}px;--t:${R(18, 34).toFixed(1)}s;--dl:${R(-30, 0).toFixed(1)}s;--o:${R(.07, .15).toFixed(2)};--dx:${R(-50, 50).toFixed(0)}px;--r0:${R(-40, 40).toFixed(0)}deg;--r1:${R(120, 260).toFixed(0)}deg`;
        d.appendChild(el);
      }
      const setFall = () => d.style.setProperty('--fall', host.offsetHeight + 140 + 'px'); setFall(); addEventListener('resize', setFall, { passive: true });
      new IntersectionObserver(([e]) => d.classList.toggle('on', e.isIntersecting)).observe(host);
    });
  }

  /* ---------- lazy pod video ---------- */
  $$('video[data-lazy]').forEach((v) => {
    new IntersectionObserver(([e], o) => { if (e.isIntersecting) { if (v.dataset.poster) v.poster = v.dataset.poster; o.disconnect(); } }, { rootMargin: '600px' }).observe(v);
    if (rm || saveData) return;
    new IntersectionObserver(([e]) => { if (e.isIntersecting) { const s = v.querySelector('source'); if (s && s.dataset.src) { s.src = s.dataset.src; delete s.dataset.src; v.load(); } v.play().catch(() => {}); } else v.pause(); }, { rootMargin: '200px' }).observe(v);
  });
  /* YouTube: load the player only on click (privacy-enhanced domain) */
  $$('.vid button[data-yt]').forEach((b) => b.addEventListener('click', () => { const f = document.createElement('iframe'); f.src = `https://www.youtube-nocookie.com/embed/${b.dataset.yt}?autoplay=1&rel=0`; f.allow = 'autoplay; encrypted-media; picture-in-picture'; f.allowFullscreen = true; f.title = b.getAttribute('aria-label') || 'Video'; b.parentElement.replaceChildren(f); }));

  /* ---------- pack pickers (home, product cards, product page) ---------- */
  $$('form[data-pack]').forEach((f) => {
    const sync = () => { const r = f.querySelector('input[name=sku]:checked'); if (!r) return; const p = +r.dataset.price, d = +r.dataset.days, q = f.querySelector('[name=qty]'); const qty = q ? Math.max(1, +q.value || 1) : 1;
      const pe = f.querySelector('[data-price]'); if (pe) pe.textContent = inr(p * qty); const de = f.querySelector('[data-day]'); if (de) de.textContent = inr(p / d) + ' a day, incl. GST';
      const bn = f.querySelector('[data-buynow]'); if (bn) bn.href = `/checkout?sku=${r.value}&qty=${qty}`; };
    f.addEventListener('change', sync); f.addEventListener('input', sync); sync();
    $$('[data-q]', f).forEach((b) => b.addEventListener('click', () => { const q = f.querySelector('[name=qty]'); q.value = Math.min(10, Math.max(1, (+q.value || 1) + +b.dataset.q)); sync(); }));
    f.addEventListener('submit', (e) => { e.preventDefault(); const r = f.querySelector('input[name=sku]:checked'); const q = f.querySelector('[name=qty]'); cart.add(r.value, q ? Math.max(1, +q.value || 1) : 1); ev('add_to_cart', { sku: r.value }); say('Added to your cart.'); const go = f.querySelector('[data-after]'); if (go) go.hidden = false; });
  });
  const qp = new URLSearchParams(location.search).get('pack'); if (qp) { const r = $(`input[name=sku][value="${qp.replace(/[^A-Z0-9-]/g, '')}"]`); if (r) { r.checked = true; r.dispatchEvent(new Event('change', { bubbles: true })); } }

  /* ---------- AJAX forms (contact, leads, PIN check, reviews) ---------- */
  $$('form[data-ajax]').forEach((f) => f.addEventListener('submit', async (e) => {
    e.preventDefault(); const out = f.querySelector('.msg') || f.appendChild(Object.assign(document.createElement('p'), { className: 'msg', role: 'status' }));
    const btn = f.querySelector('[type=submit]'); if (btn) btn.disabled = true;
    try { const data = Object.fromEntries(new FormData(f)); data.path = location.pathname; data.sid = sid;
      const r = await fetch(f.action, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) }); const j = await r.json().catch(() => ({}));
      out.className = 'msg ' + (r.ok ? 'ok' : 'err'); out.textContent = j.message || (r.ok ? 'Thank you.' : 'Something went wrong. Please try again or WhatsApp us.');
      if (r.ok && f.dataset.ajax === 'reset') f.reset(); if (r.ok && f.dataset.ev) ev(f.dataset.ev);
    } catch { out.className = 'msg err'; out.textContent = 'Could not send. Please check your connection.'; }
    if (btn) btn.disabled = false;
  }));

  /* ---------- header shadow, buy bar, hero parallax, growing vine (home only) ---------- */
  const bar = $('#mbar'), hm = $('#hm'), fimg = $('#fimg'), fin = $('.final'), grow = $('#grow'), gp = $('#gp'), tip = grow && grow.querySelector('.tip'); let tk = 0;
  const frame = () => { tk = 0; const y = scrollY, vh = innerHeight, H = document.documentElement.scrollHeight - vh;
    hd && hd.classList.toggle('sc', y > 8); bar && bar.classList.toggle('on', y > vh * .8);
    if (rm) return;
    if (hm && y < vh * 1.2) { hm.style.setProperty('--py', (y * .28).toFixed(1) + 'px'); hm.style.setProperty('--by', (y * -.1).toFixed(1) + 'px'); hm.style.setProperty('--sy', (y * -.18).toFixed(1) + 'px'); }
    if (fin && fimg) { const r = fin.getBoundingClientRect(); if (r.top < vh && r.bottom > 0) fimg.style.setProperty('--fy', ((r.top - vh / 2) * -.12).toFixed(1) + 'px'); }
    if (grow && grow.offsetParent !== null) { const p = Math.min(1, Math.max(0, y / H)); gp.style.strokeDashoffset = (1 - p).toFixed(4); grow.classList.toggle('on', y > vh * .5); tip.style.setProperty('--gy', (p * grow.clientHeight - 8).toFixed(1) + 'px'); } };
  addEventListener('scroll', () => { if (!tk) tk = requestAnimationFrame(frame); }, { passive: true }); addEventListener('resize', frame); frame();

  /* ---------- on-site nudges, loaded after the page is idle ---------- */
  if (!/^\/(admin|checkout|order)/.test(location.pathname)) {
    const start = () => import('/js/nudges.js').then((m) => m.run({ ev, cart, say, sid })).catch(() => {});
    'requestIdleCallback' in window ? requestIdleCallback(() => setTimeout(start, 1200)) : setTimeout(start, 2500);
  }
})();
