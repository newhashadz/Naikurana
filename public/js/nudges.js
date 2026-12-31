/* On-site nudges ("agentic" prompts). Rules are set in Admin → Nudges; this file only decides when to show them.
   One nudge per page view, never on checkout, respects frequency caps and reduced motion. */
export async function run({ ev, cart }) {
  const path = location.pathname;
  const r = await fetch('/api/nudges?path=' + encodeURIComponent(path)).catch(() => null);
  if (!r || !r.ok) return;
  const { nudges = [] } = await r.json();
  if (!nudges.length) return;
  const mobile = matchMedia('(max-width: 760px)').matches;
  const visits = +(localStorage.getItem('nk_visits') || 0);
  if (!sessionStorage.getItem('nk_counted')) { localStorage.setItem('nk_visits', visits + 1); sessionStorage.setItem('nk_counted', '1'); }
  const isNew = visits <= 1;
  const src = sessionStorage.getItem('nk_utm_source') || sessionStorage.getItem('nk_src') || '';
  const capKey = (n) => 'nk_ng_' + n.id;
  const capped = (n) => {
    if (n.frequency === 'always') return false;
    if (n.frequency === 'session') return !!sessionStorage.getItem(capKey(n));
    const t = +(localStorage.getItem(capKey(n)) || 0);
    return Date.now() - t < (n.frequency === 'day' ? 864e5 : 6048e5);
  };
  const markSeen = (n) => { sessionStorage.setItem(capKey(n), '1'); localStorage.setItem(capKey(n), String(Date.now())); };
  const eligible = nudges.filter((n) => (n.device === 'all' || (n.device === 'mobile') === mobile)
    && (n.audience === 'all' || (n.audience === 'new' && isNew) || (n.audience === 'returning' && !isNew) || (n.audience === 'utm' && n.utm_match && src.includes(n.utm_match)))
    && !capped(n) && (n.trigger !== 'cart' || (cart.count() > 0 && !path.startsWith('/cart'))));
  if (!eligible.length) return;
  let shown = false;
  const post = (id, action) => fetch('/api/nudges', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ id, action }), keepalive: true }).catch(() => {});

  const show = (n) => {
    if (shown || document.querySelector('.ndg.on')) return; shown = true; markSeen(n); post(n.id, 'view'); ev('nudge_view', { id: n.id });
    const el = document.createElement('div');
    el.className = `ndg ndg-${n.kind}`; el.setAttribute('role', n.kind === 'popup' ? 'dialog' : 'status');
    if (n.kind === 'popup') { el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-labelledby', 'ndg-t'); }
    const h = document.createElement('h3'); h.id = 'ndg-t'; h.textContent = n.title;
    const p = document.createElement('p'); p.textContent = n.body;
    const x = document.createElement('button'); x.className = 'x'; x.type = 'button'; x.setAttribute('aria-label', 'Close');
    x.innerHTML = '<svg class="ic" aria-hidden="true"><use href="/icons.svg#i-x"/></svg>';
    if (n.kind === 'popup') {
      const top = document.createElement('div'); top.className = 'top';
      top.innerHTML = '<span class="pod" aria-hidden="true"><img src="/img/pods/pod-6.svg" alt="" width="84" height="74"></span>';
      top.append(h); el.append(x, top, p); el.tabIndex = -1;
    } else el.append(x, h, p);
    if (n.collect_lead) {
      const f = document.createElement('form');
      f.innerHTML = '<label class="sr" for="ndg-p">WhatsApp number</label><input id="ndg-p" name="phone" inputmode="tel" autocomplete="tel" placeholder="WhatsApp number" required minlength="10" maxlength="15"><button class="btn b-main" type="submit"></button>';
      f.querySelector('button').textContent = n.cta_label || 'Send';
      f.addEventListener('submit', async (e) => {
        e.preventDefault();
        const res = await fetch('/api/leads', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ kind: 'popup', phone: f.phone.value, nudge_id: n.id, path, consent: true }) });
        const j = await res.json().catch(() => ({}));
        p.textContent = res.ok ? (j.message || 'Thank you. We will send it on WhatsApp shortly.') : (j.message || 'Please check the number and try again.');
        if (res.ok) { f.remove(); post(n.id, 'lead'); ev('lead', { kind: 'popup' }); }
      });
      const note = document.createElement('p'); note.className = 'fine'; note.innerHTML = 'We use your number only to send this. <a href="/policies/privacy">Privacy</a>';
      el.append(f, note);
    } else if (n.cta_url) {
      const c = document.createElement('div'); c.className = 'cta';
      const a = document.createElement('a'); a.className = 'btn ' + (n.kind === 'bar' ? 'b-white' : 'b-main'); a.href = n.cta_url; a.textContent = n.cta_label || 'Learn more';
      a.addEventListener('click', () => { post(n.id, 'click'); ev('nudge_click', { id: n.id }); });
      c.append(a); el.append(c);
    }
    let veil = null;
    if (n.kind === 'popup') { veil = document.createElement('div'); veil.className = 'ndg-veil'; document.body.append(veil); veil.addEventListener('click', () => close()); }
    document.body.append(el);
    const prev = document.activeElement;
    const close = () => { el.classList.remove('on'); veil && veil.classList.remove('on'); setTimeout(() => { el.remove(); veil && veil.remove(); }, 400); post(n.id, 'close'); prev && prev.focus && n.kind === 'popup' && prev.focus(); removeEventListener('keydown', esc); };
    const esc = (e) => e.key === 'Escape' && close();
    x.addEventListener('click', close); addEventListener('keydown', esc);
    requestAnimationFrame(() => requestAnimationFrame(() => { el.classList.add('on'); veil && veil.classList.add('on');
      // On phones focus the card, not the field, so the keyboard does not open by itself and cover the message.
      if (n.kind === 'popup') ((matchMedia('(pointer: fine)').matches && el.querySelector('input')) || el).focus({ preventScroll: true });
    }));
    if (n.kind === 'toast') setTimeout(() => el.isConnected && close(), 12000);
  };

  for (const n of eligible.sort((a, b) => b.priority - a.priority)) {
    const v = Math.max(0, +n.trigger_value || 0);
    if (n.trigger === 'time' || n.trigger === 'cart') setTimeout(() => show(n), (n.trigger === 'cart' ? Math.max(v, 4) : v) * 1000);
    else if (n.trigger === 'scroll') { const f = () => { const H = document.documentElement.scrollHeight - innerHeight; if (H > 0 && (scrollY / H) * 100 >= v) { removeEventListener('scroll', f); show(n); } }; addEventListener('scroll', f, { passive: true }); }
    else if (n.trigger === 'idle') { let t; const reset = () => { clearTimeout(t); t = setTimeout(() => show(n), Math.max(v, 10) * 1000); }; ['scroll', 'pointermove', 'keydown', 'touchstart'].forEach((e) => addEventListener(e, reset, { passive: true })); reset(); }
    else if (n.trigger === 'exit') {
      if (!mobile) document.addEventListener('mouseout', function f(e) { if (!e.relatedTarget && e.clientY < 8) { document.removeEventListener('mouseout', f); show(n); } });
      else { let last = scrollY, lastT = Date.now(); const f = () => { const dy = last - scrollY, dt = Date.now() - lastT; if (scrollY > 600 && dy > 220 && dt < 300) { removeEventListener('scroll', f); show(n); } last = scrollY; lastT = Date.now(); }; addEventListener('scroll', f, { passive: true }); }
    }
  }
}
