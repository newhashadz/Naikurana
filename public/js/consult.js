(() => {
  const f = document.getElementById('bk'); if (!f) return;
  const $ = (s) => document.querySelector(s);
  const err = (m) => { const e = $('#be2'); e.hidden = !m; e.textContent = m || ''; };
  const showDay = () => { document.querySelectorAll('.slots').forEach((d) => (d.hidden = d.dataset.day !== f.day.value)); };
  f.addEventListener('change', (e) => { if (e.target.name === 'day') showDay();
    if (e.target.name === 'day') { const c = f.querySelector('input[name=slot]:checked'); if (c && !c.value.startsWith(f.day.value + '|')) c.checked = false; }
    const sl = f.querySelector('input[name=slot]:checked');
    $('#bs').textContent = sl ? sl.dataset.label + ', India time' : 'Choose a day and a part of the day.'; });
  let rz;
  const load = () => rz || (rz = new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'https://checkout.razorpay.com/v1/checkout.js'; s.onload = ok; s.onerror = no; document.head.append(s); }));
  f.addEventListener('submit', async (e) => {
    e.preventDefault(); err('');
    const sl = f.querySelector('input[name=slot]:checked');
    if (!sl) return err('Please choose morning, afternoon or evening.');
    if (!f.reportValidity()) return;
    if (!$('#bc').checked) return err('Please tick the box to continue.');
    const btn = $('#bb'); btn.disabled = true;
    const r = await fetch('/api/consult/book', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ day: sl.value.split('|')[0], period: sl.value.split('|')[1], mode: f.querySelector('input[name=mode]:checked').value, name: f.name.value, phone: f.phone.value, email: f.email.value, topic: f.topic.value, consent: true }) });
    const o = await r.json(); if (!r.ok) { btn.disabled = false; return err(o.message); }
    window.nkEv && nkEv('consult_book', { value: o.amount / 100 });
    const done = async (resp) => { const v = await fetch('/api/consult/verify', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ booking_no: o.booking_no, token: o.token, ...resp }) }); const j = await v.json(); if (v.ok) location.href = j.redirect; else { btn.disabled = false; err(j.message); } };
    if (o.key === 'rzp_test_mock') { const pid = `pay_mock_${o.rzp_order_id}_${o.amount}`; const k = await crypto.subtle.importKey('raw', new TextEncoder().encode('mock_secret_for_local_tests'), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']); const sg = [...new Uint8Array(await crypto.subtle.sign('HMAC', k, new TextEncoder().encode(o.rzp_order_id + '|' + pid)))].map((b) => b.toString(16).padStart(2, '0')).join(''); return done({ razorpay_payment_id: pid, razorpay_order_id: o.rzp_order_id, razorpay_signature: sg }); }
    await load();
    new Razorpay({ key: o.key, amount: o.amount, currency: 'INR', order_id: o.rzp_order_id, name: 'Naikurana', description: 'Doctor call ' + o.booking_no, prefill: o.prefill, theme: { color: '#173f2e' }, handler: done, modal: { ondismiss: () => { btn.disabled = false; err('Payment was not completed. Your slot is held for 20 minutes.'); } } }).open();
  });
})();
