/* Checkout: prices come from the server; the payment is confirmed on the server (signature + Razorpay API). */
(() => {
  const $ = (s) => document.querySelector(s);
  const f = $('#co'); if (!f) return;
  const inr = (p) => '₹' + (p / 100).toLocaleString('en-IN');
  const qs = new URLSearchParams(location.search);
  let items = qs.get('sku') ? [{ sku: qs.get('sku'), qty: Math.max(1, Math.min(10, +qs.get('qty') || 1)) }] : (window.nkCart ? nkCart.get() : []);
  const idem = sessionStorage.getItem('nk_idem') || (crypto.randomUUID ? crypto.randomUUID().replace(/-/g, '') : String(Date.now()) + Math.random().toString(36).slice(2, 12));
  sessionStorage.setItem('nk_idem', idem);
  const saved = JSON.parse(localStorage.getItem('nk_addr') || '{}');
  ['name', 'phone', 'email', 'line1', 'line2', 'city', 'pincode', 'state'].forEach((k) => { if (saved[k] && f[k]) f[k].value = saved[k]; });
  let coupon = '';
  const err = (m, field) => { const e = $('#er'); e.hidden = !m; e.textContent = m || ''; if (field && f[field]) { f[field].focus(); f[field].setAttribute('aria-invalid', 'true'); } };
  const quote = async () => {
    if (!items.length) { $('#ol').innerHTML = '<li>Your cart is empty. <a class="lnk-u" href="/shop/naikurana">Choose a pack</a>.</li>'; $('#pay').disabled = true; return null; }
    const r = await fetch('/api/cart/quote', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ items, state: f.state.value, pincode: f.pincode.value, coupon, phone: f.phone.value }) });
    const q = await r.json();
    if (q.gone) { items = items.filter((x) => x.sku !== q.gone); if (window.nkCart) nkCart.set(nkCart.get().filter((x) => x.sku !== q.gone)); const next = await quote(); err(q.error); return next; }
    $('#ol').innerHTML = ''; (q.lines || []).forEach((l) => { const li = document.createElement('li'); li.style.cssText = 'display:flex;justify-content:space-between;gap:10px'; const a = document.createElement('span'); a.textContent = `${l.name} × ${l.qty}`; const b = document.createElement('b'); b.textContent = inr(l.total); li.append(a, b); $('#ol').append(li); });
    $('#st').textContent = inr(q.subtotal || 0); $('#dc').textContent = q.discount ? '−' + inr(q.discount) : '–';
    $('#sh').textContent = f.state.value ? (q.ok ? (q.shipping ? inr(q.shipping) : 'Free') : '–') : 'Enter state'; $('#tt').textContent = inr(q.total || q.subtotal || 0);
    $('#cm').textContent = coupon ? (q.couponError || (q.coupon ? `${q.coupon.code} applied${q.coupon.description ? ': ' + q.coupon.description : ''}` : '')) : '';
    $('#cm').style.color = q.couponError ? '#8a2219' : 'var(--leaf)';
    err(q.ok ? '' : q.error, q.field);
    if (q.offline) { $('#pay').disabled = true; err('Online payment is not switched on yet. Please order on WhatsApp.'); }
    return q;
  };
  f.state.addEventListener('change', quote); f.pincode.addEventListener('change', quote);
  $('#ap').addEventListener('click', () => { coupon = f.coupon.value.trim().toUpperCase(); quote(); });
  f.addEventListener('input', (e) => e.target.removeAttribute('aria-invalid'));
  quote();
  let rzpLoaded = null;
  const loadRzp = () => rzpLoaded || (rzpLoaded = new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'https://checkout.razorpay.com/v1/checkout.js'; s.onload = ok; s.onerror = no; document.head.append(s); }));
  f.addEventListener('focusin', () => loadRzp().catch(() => {}), { once: true });
  f.addEventListener('submit', async (e) => {
    e.preventDefault(); err('');
    if (!f.reportValidity()) return;
    if (!$('#consent').checked) return err('Please tick the safety confirmation.', 'consent');
    const btn = $('#pay'); btn.disabled = true; btn.textContent = 'Starting payment…';
    const data = { items, idem, coupon, consent: true, marketing: $('#mkt').checked, gstin: f.gstin.value, gift_note: f.gift_note.value, src: sessionStorage.getItem('nk_src') || sessionStorage.getItem('nk_utm_source') || '',
      contact: { name: f.name.value, phone: f.phone.value, email: f.email.value }, ship: { line1: f.line1.value, line2: f.line2.value, city: f.city.value, state: f.state.value, pincode: f.pincode.value },
      utm: { source: sessionStorage.getItem('nk_utm_source') || '', medium: sessionStorage.getItem('nk_utm_medium') || '', campaign: sessionStorage.getItem('nk_utm_campaign') || '' } };
    localStorage.setItem('nk_addr', JSON.stringify({ name: f.name.value, phone: f.phone.value, email: f.email.value, line1: f.line1.value, line2: f.line2.value, city: f.city.value, pincode: f.pincode.value, state: f.state.value }));
    const reset = () => { btn.disabled = false; btn.innerHTML = '<svg class="ic"><use href="/icons.svg#i-lock"/></svg>Pay securely'; };
    try {
      const r = await fetch('/api/checkout/create-order', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) });
      const o = await r.json();
      if (!r.ok) { reset(); return err(o.message, o.field); }
      window.nkEv && nkEv('begin_checkout', { order: o.order_no, value: o.amount / 100 });
      const done = async (resp) => {
        btn.textContent = 'Confirming payment…';
        const v = await fetch('/api/checkout/verify', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ order_no: o.order_no, token: o.token, ...resp }) });
        const j = await v.json();
        if (v.ok) { if (!qs.get('sku')) nkCart.set([]); sessionStorage.removeItem('nk_idem'); location.href = j.redirect; }
        else { reset(); err(j.message); }
      };
      if (o.key === 'rzp_test_mock') { // local test mode only
        return done({ razorpay_payment_id: `pay_mock_${o.rzp_order_id}_${o.amount}`, razorpay_order_id: o.rzp_order_id, razorpay_signature: await mockSig(o.rzp_order_id, `pay_mock_${o.rzp_order_id}_${o.amount}`) });
      }
      await loadRzp();
      const rz = new Razorpay({ key: o.key, amount: o.amount, currency: 'INR', order_id: o.rzp_order_id, name: 'Naikurana', description: 'Order ' + o.order_no, image: '/apple-touch-icon.png',
        prefill: o.prefill, notes: { order_no: o.order_no }, theme: { color: '#173f2e' }, handler: done, modal: { ondismiss: () => { reset(); err('Payment was not completed. You can try again.'); } } });
      rz.on('payment.failed', (x) => { err((x.error && x.error.description) || 'Payment failed. Please try again or use another method.'); });
      rz.open();
    } catch { reset(); err('Could not connect. Please check your internet and try again.'); }
  });
  async function mockSig(oid, pid) { const k = await crypto.subtle.importKey('raw', new TextEncoder().encode('mock_secret_for_local_tests'), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']); const s = await crypto.subtle.sign('HMAC', k, new TextEncoder().encode(oid + '|' + pid)); return [...new Uint8Array(s)].map((b) => b.toString(16).padStart(2, '0')).join(''); }
})();
