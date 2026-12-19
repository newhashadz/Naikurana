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
  // Conversions. Each one is pushed to the Tag Manager dataLayer under its own event name, so every
  // goal has its own trigger in GTM. When GTM is on, GA4 conversion events come from GTM tags (not gtag
  // here) so nothing is counted twice. Meta Pixel and Clarity get them directly.
  const CONV = {
    wa_click: ['whatsapp_click', 'Contact'], phone_click: ['phone_click', 'Contact'], email_click: ['email_click', 'Contact'],
    lead: ['generate_lead', 'Lead'], contact_submit: ['contact_form_submit', 'Contact'], nudge_click: ['popup_click', null],
    add_to_cart: ['add_to_cart', 'AddToCart'], buy_now: ['buy_now_click', 'InitiateCheckout'], begin_checkout: ['begin_checkout', 'InitiateCheckout'],
    consult_book: ['consult_booking', 'Schedule'], purchase: ['purchase', 'Purchase'],
  };
  window.dataLayer = window.dataLayer || [];
  const evAll = (name, data = {}) => {
    ev(name, data); const m = CONV[name]; if (!m) return;
    const p = { nk_conversion: name, nk_page: location.pathname };
    if (data.value != null) { p.value = +data.value; p.currency = 'INR'; }
    if (data.order) p.transaction_id = String(data.order);
    if (data.sku) p.item_id = String(data.sku);
    if (data.kind) p.lead_source = String(data.kind);
    if (data.href) p.link_url = String(data.href).slice(0, 200);
    try {
      if (name === 'purchase') window.dataLayer.push({ ecommerce: null });
      window.dataLayer.push({ event: m[0], ...p, ...(name === 'purchase' ? { ecommerce: { transaction_id: p.transaction_id, value: p.value, currency: 'INR' } } : {}) });
      if (!window.nkGtm && window.gtag) gtag('event', m[0], p);
      if (window.fbq && m[1]) fbq('track', m[1], p.value != null ? { value: p.value, currency: 'INR' } : {});
      if (window.clarity) clarity('event', m[0]);
    } catch {}
  };
  window.nkEv = evAll;
  if (!/^\/(admin|api)/.test(location.pathname)) ev('page_view');
  document.addEventListener('click', (e) => {
    const a = e.target.closest('[data-ev]:not(form)'); if (a) return evAll(a.dataset.ev, { href: a.getAttribute('href') || '' });
    const l = e.target.closest('a[href]'); if (!l) return; const h = l.getAttribute('href') || '';
    if (/^https:\/\/(wa\.me|api\.whatsapp\.com)\//.test(h)) evAll('wa_click', { href: h });
    else if (h.startsWith('tel:')) evAll('phone_click', { href: h });
    else if (h.startsWith('mailto:')) evAll('email_click', { href: h });
    else if (l.hasAttribute('data-buynow')) evAll('buy_now', { href: h });
  });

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
  $$('.vid button[data-embed]').forEach((b) => b.addEventListener('click', () => { const u = b.dataset.embed; if (!/^https:\/\/(www\.youtube-nocookie\.com|www\.instagram\.com|www\.facebook\.com)\//.test(u)) return; const f = document.createElement('iframe'); f.src = u; f.allow = 'autoplay; encrypted-media; picture-in-picture; clipboard-write'; f.allowFullscreen = true; f.loading = 'lazy'; f.title = b.getAttribute('aria-label') || 'Video'; b.parentElement.querySelector('.plat')?.remove(); b.parentElement.replaceChildren(f); }));
  $$('.vid button[data-yt]').forEach((b) => b.addEventListener('click', () => { const f = document.createElement('iframe'); f.src = `https://www.youtube-nocookie.com/embed/${b.dataset.yt}?autoplay=1&rel=0`; f.allow = 'autoplay; encrypted-media; picture-in-picture'; f.allowFullscreen = true; f.title = b.getAttribute('aria-label') || 'Video'; b.parentElement.replaceChildren(f); }));

  /* ---------- pack pickers (home, product cards, product page) ---------- */
  $$('form[data-pack]').forEach((f) => {
    const sync = () => { const r = f.querySelector('input[name=sku]:checked'); if (!r) return; const p = +r.dataset.price, d = +r.dataset.days, q = f.querySelector('[name=qty]'); const qty = q ? Math.max(1, +q.value || 1) : 1;
      const pe = f.querySelector('[data-price]'); if (pe) pe.textContent = inr(p * qty); const de = f.querySelector('[data-day]'); if (de) de.textContent = inr(p / d) + ' a day, incl. GST';
      const bn = f.querySelector('[data-buynow]'); if (bn) bn.href = `/checkout?sku=${r.value}&qty=${qty}`; };
    f.addEventListener('change', sync); f.addEventListener('input', sync); sync();
    $$('[data-q]', f).forEach((b) => b.addEventListener('click', () => { const q = f.querySelector('[name=qty]'); q.value = Math.min(10, Math.max(1, (+q.value || 1) + +b.dataset.q)); sync(); }));
    f.addEventListener('submit', (e) => { e.preventDefault(); const r = f.querySelector('input[name=sku]:checked'); const q = f.querySelector('[name=qty]'); cart.add(r.value, q ? Math.max(1, +q.value || 1) : 1); evAll('add_to_cart', { sku: r.value }); say('Added to your cart.'); const go = f.querySelector('[data-after]'); if (go) go.hidden = false; });
  });
  const qp = new URLSearchParams(location.search).get('pack'); if (qp) { const r = $(`input[name=sku][value="${qp.replace(/[^A-Z0-9-]/g, '')}"]`); if (r) { r.checked = true; r.dispatchEvent(new Event('change', { bubbles: true })); } }

  /* ---------- AJAX forms (contact, leads, PIN check, reviews) ---------- */
  $$('form[data-ajax]').forEach((f) => f.addEventListener('submit', async (e) => {
    e.preventDefault(); const out = f.querySelector('.msg') || f.appendChild(Object.assign(document.createElement('p'), { className: 'msg', role: 'status' }));
    const btn = f.querySelector('[type=submit]'); if (btn) btn.disabled = true;
    try { const data = Object.fromEntries(new FormData(f)); data.path = location.pathname; data.sid = sid;
      const r = await fetch(f.action, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) }); const j = await r.json().catch(() => ({}));
      out.className = 'msg ' + (r.ok ? 'ok' : 'err'); out.textContent = j.message || (r.ok ? 'Thank you.' : 'Something went wrong. Please try again or WhatsApp us.');
      if (r.ok && f.dataset.ajax === 'reset') f.reset(); if (r.ok && f.dataset.ev) evAll(f.dataset.ev);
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

  /* ---------- shared smooth ticker: runs only while something is still settling ---------- */
  const tickers = new Set(); let running = 0;
  const loop = () => { let busy = false; tickers.forEach((f) => { if (f()) busy = true; }); running = busy ? requestAnimationFrame(loop) : 0; };
  const kick = () => { if (!running) running = requestAnimationFrame(loop); };
  const lerp = (a, b, k) => a + (b - a) * k, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const angLerp = (a, b, k) => { const d = ((b - a + 540) % 360) - 180; return a + d * k; };

  /* ---------- scroll story: pinned section, one pod walks the trail through the steps ---------- */
  if (!rm) $$('.story[data-story]').forEach((st) => {
    st.classList.add('live');
    const fg = st.querySelector('.tr-fg'), svg = st.querySelector('.trail'), stage = st.querySelector('.story-stage'), walker = st.querySelector('.walker');
    const pods = $$('.wp', st), steps = $$('.st', st), dots = $$('.story-dots i', st), n = steps.length;
    const L = fg.getTotalLength(), stops = [];
    for (let i = 0; i < n; i++) { const p = fg.getPointAtLength((i / Math.max(1, n - 1)) * L), c = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); c.setAttribute('cx', p.x); c.setAttribute('cy', p.y); c.setAttribute('r', 7); svg.append(c); stops.push(c); }
    let cur = 0, ang = 0, idx = -1;
    const target = () => { const r = st.getBoundingClientRect(), span = st.offsetHeight - innerHeight; return span > 0 ? clamp(-r.top / span, 0, 1) : 0; };
    const draw = () => {
      const t = target(); cur = Math.abs(t - cur) < .0004 ? t : lerp(cur, t, .12);
      fg.style.strokeDashoffset = (1 - cur).toFixed(4);
      const sx = stage.clientWidth / 400, sy = stage.clientHeight / 600, len = cur * L;
      const a = fg.getPointAtLength(len), b = fg.getPointAtLength(Math.min(L, len + 6)), c0 = fg.getPointAtLength(Math.max(0, len - 6));
      const head = Math.atan2((b.y - c0.y) * sy, (b.x - c0.x) * sx) * 180 / Math.PI - 90;
      const gait = Math.sin(len * .22) * 6; // the little side-to-side of an ant's walk
      ang = angLerp(ang, clamp(head, -38, 38) + gait, .18);
      walker.style.transform = `translate(${(a.x * sx - walker.offsetWidth / 2).toFixed(1)}px,${(a.y * sy - walker.offsetHeight * .45).toFixed(1)}px) rotate(${ang.toFixed(2)}deg)`;
      const i = Math.round(cur * (n - 1));
      if (i !== idx) { idx = i; steps.forEach((e, j) => e.classList.toggle('on', j === i)); pods.forEach((e, j) => e.classList.toggle('on', j === i)); dots.forEach((e, j) => e.classList.toggle('on', j === i)); }
      stops.forEach((c, j) => c.classList.toggle('past', cur >= j / Math.max(1, n - 1) - .002));
      return Math.abs(t - cur) > .0004;
    };
    tickers.add(() => { const r = st.getBoundingClientRect(); return r.bottom > -50 && r.top < innerHeight + 50 ? draw() : false; });
    addEventListener('resize', kick); requestAnimationFrame(draw);
  });

  /* ---------- wandering pods (home): each walks an ant-like path down the screen as you scroll ---------- */
  const wd = $('#wander');
  if (wd && !rm && !saveData) {
    const small = innerWidth < 720, N = clamp(+(wd.dataset.n || 6), 0, 8), count = small ? Math.min(3, N) : N, O = clamp(+(wd.dataset.o || .22), .05, .4) * (small ? .6 : 1);
    const seed0 = (Math.random() * 1e9) >>> 0;
    const rng = (seed) => () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
    let vw = innerWidth, vh = innerHeight, lanes = [];
    const setLanes = () => { vw = innerWidth; vh = innerHeight; const g = (vw - 1200) / 2;
      lanes = g >= 96 ? [[0, g + 70], [vw - g - 70, vw]] : [[0, vw]]; };
    setLanes();
    // an ant walk in a unit box: mostly downward, small random turns, now and then a sharper turn
    const walk = (seed) => { const r = rng(seed); let x = .15 + r() * .7, y = -.18, th = Math.PI / 2 + (r() - .5) * 1.2; const pts = [[x, y]];
      while (y < 1.18 && pts.length < 400) { th += (r() - .5) * .8; if (r() < .1) th += (r() - .5) * 2.4; th = clamp(th, .14 * Math.PI, .86 * Math.PI);
        x += Math.cos(th) * .05; y += Math.sin(th) * .035; if (x < 0 || x > 1) { th = Math.PI - th; x = clamp(x, 0, 1); } pts.push([x, y]); }
      const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
      return { pts, cum, len: cum.at(-1) }; };
    const at = (P, f) => { const d = f * P.len; let i = 1; while (i < P.cum.length - 1 && P.cum[i] < d) i++;
      const k = (d - P.cum[i - 1]) / Math.max(1e-6, P.cum[i] - P.cum[i - 1]), p0 = P.pts[Math.max(0, i - 2)], p1 = P.pts[i - 1], p2 = P.pts[i], p3 = P.pts[Math.min(P.pts.length - 1, i + 1)];
      const cr = (a, b, c, e) => .5 * (2 * b + (-a + c) * k + (2 * a - 5 * b + 4 * c - e) * k * k + (-a + 3 * b - 3 * c + e) * k * k * k); // Catmull-Rom
      return [cr(p0[0], p1[0], p2[0], p3[0]), cr(p0[1], p1[1], p2[1], p3[1])]; };
    const R0 = rng(seed0), pods = [];
    for (let i = 0; i < count; i++) {
      const im = new Image(); im.src = `/img/pods/pod-${(i % 6) + 1}.svg`; im.alt = ''; im.decoding = 'async';
      const w = small ? 44 + R0() * 14 : 70 + R0() * 34; im.width = Math.round(w); im.style.width = w.toFixed(0) + 'px'; wd.append(im);
      pods.push({ im, w, lane: i % lanes.length, rate: 1.4 + R0() * 1.3, off: R0(), spin: (R0() < .5 ? -1 : 1) * (90 + R0() * 140), cache: new Map(), k: null, x: 0, y: 0, a: 0, o: 0 });
    }
    const path = (p, k) => { let P = p.cache.get(k); if (!P) { P = walk((seed0 + 7919 * pods.indexOf(p) + 104729 * (k + 50)) >>> 0); p.cache.set(k, P); if (p.cache.size > 12) p.cache.delete(p.cache.keys().next().value); } return P; };
    const story = $('.story.live');
    const tick = () => {
      const H = Math.max(1, document.documentElement.scrollHeight - vh), u = scrollY / H; let busy = false;
      let dim = 1; if (story) { const r = story.getBoundingClientRect(); if (r.top < vh * .5 && r.bottom > vh * .5) dim = .25; }
      const top = .35 + .65 * Math.min(1, scrollY / (vh * .6));
      for (const p of pods) {
        const v = p.off + u * p.rate, k = Math.floor(v), f = v - k, P = path(p, k);
        const [nx, ny] = at(P, f), [bx, by] = at(P, Math.min(1, f + .004));
        const ln = lanes[p.lane % lanes.length], tx = ln[0] + nx * Math.max(0, ln[1] - ln[0] - p.w) , ty = ny * vh;
        const head = Math.atan2((by - ny) * vh, (bx - nx) * (ln[1] - ln[0])) * 180 / Math.PI - 90, ta = head * .6 + f * p.spin;
        const edge = clamp(Math.min((ny + .1) / .2, (1.1 - ny) / .2), 0, 1), to = O * edge * top * dim;
        if (p.k !== k) { p.k = k; p.x = tx; p.y = ty; p.a = ta; } // new lap: start fresh at the top, no jump across the screen
        p.x = lerp(p.x, tx, .14); p.y = lerp(p.y, ty, .14); p.a = angLerp(p.a, ta, .12); p.o = lerp(p.o, to, .16);
        if (Math.abs(p.x - tx) + Math.abs(p.y - ty) > .3 || Math.abs(p.o - to) > .004) busy = true;
        p.im.style.transform = `translate3d(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px,0) rotate(${p.a.toFixed(1)}deg)`; p.im.style.opacity = p.o.toFixed(3);
      }
      return busy;
    };
    tickers.add(tick); addEventListener('resize', () => { setLanes(); kick(); }, { passive: true });
    const sweep = () => { pods.forEach((p) => { p.k = null; }); kick(); }; sweep();
  }
  addEventListener('scroll', kick, { passive: true });

  /* ---------- on-site nudges, loaded after the page is idle ---------- */
  if (!/^\/(admin|checkout|order)/.test(location.pathname)) {
    const start = () => import('/js/nudges.js').then((m) => m.run({ ev: evAll, cart, say, sid })).catch(() => {});
    'requestIdleCallback' in window ? requestIdleCallback(() => setTimeout(start, 1200)) : setTimeout(start, 2500);
  }
})();
