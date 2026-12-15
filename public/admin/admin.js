// Naikurana admin helpers: confirm buttons, menu, media picker, page block editor. No dependencies.
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const csrf = $('meta[name=csrf]')?.content || '';
  const el = (tag, attrs = {}, ...kids) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v == null || v === false) continue;
      if (k === 'class') n.className = v; else if (k.startsWith('on')) n.addEventListener(k.slice(2), v); else if (k === 'value') n.value = v; else if (k === 'checked') n.checked = !!v; else n.setAttribute(k, v === true ? '' : v);
    }
    for (const c of kids.flat()) if (c != null && c !== false) n.append(c.nodeType ? c : String(c));
    return n;
  };

  // Ask before destructive actions
  document.addEventListener('submit', (e) => {
    const b = e.submitter || e.target.querySelector('[data-confirm]');
    const msg = (e.submitter && e.submitter.dataset.confirm) || e.target.dataset.confirm;
    if (msg && !window.confirm(msg)) e.preventDefault();
    else if (b && !e.defaultPrevented) setTimeout(() => { if (e.submitter) e.submitter.disabled = true; }, 0);
  });
  $('.menu')?.addEventListener('click', () => $('#side')?.classList.toggle('open'));

  // ── Media picker ──────────────────────────────────────────────
  let dlg;
  function pickMedia(onPick) {
    if (!dlg) {
      dlg = el('dialog', { class: 'picker' });
      document.body.append(dlg);
    }
    dlg.innerHTML = '';
    const grid = el('div', { class: 'pgrid' });
    const q = el('input', { type: 'search', placeholder: 'Search photos', class: 'inp' });
    const up = el('input', { type: 'file', accept: 'image/jpeg,image/png,image/webp', class: 'inp' });
    const alt = el('input', { placeholder: 'Describe the photo (alt text, required)', class: 'inp' });
    const col = el('select', { class: 'inp' }, ...['other', 'farm', 'founders', 'product-box', 'usage', 'process', 'lab', 'team', 'doctors', 'benefits', 'blog'].map((c) => el('option', { value: c }, c)));
    const msg = el('p', { class: 'muted' });
    const load = async () => {
      grid.textContent = 'Loading…';
      const r = await fetch('/api/admin/media?q=' + encodeURIComponent(q.value), { headers: { accept: 'application/json' } });
      const list = r.ok ? await r.json() : [];
      grid.textContent = '';
      if (!list.length) grid.append(el('p', { class: 'muted' }, 'No photos found.'));
      for (const m of list) grid.append(el('button', { type: 'button', class: 'pitem', title: m.alt || m.filename, onclick: () => { onPick(m); dlg.close(); } }, el('img', { src: m.thumb, alt: '', loading: 'lazy' }), el('span', {}, m.filename)));
    };
    let t; q.addEventListener('input', () => { clearTimeout(t); t = setTimeout(load, 250); });
    const doUpload = async () => {
      if (!up.files[0]) return (msg.textContent = 'Choose a photo first.');
      if (alt.value.trim().length < 4) return (msg.textContent = 'Please describe the photo in a few words. This helps Google and screen readers.');
      const fd = new FormData(); fd.append('file', up.files[0]); fd.append('alt', alt.value.trim()); fd.append('collection', col.value); fd.append('_csrf', csrf);
      msg.textContent = 'Uploading and making web sizes…';
      const r = await fetch('/api/admin/media', { method: 'POST', body: fd });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) return (msg.textContent = j.error || 'Upload failed.');
      msg.textContent = 'Uploaded.'; onPick(j); dlg.close();
    };
    dlg.append(
      el('div', { class: 'phead' }, el('h2', {}, 'Choose a photo'), el('button', { type: 'button', class: 'btn ghost sm', onclick: () => dlg.close() }, 'Close')),
      q, grid,
      el('details', { class: 'pup' }, el('summary', {}, 'Upload a new photo'), el('div', { class: 'f' }, up, alt, col, el('button', { type: 'button', class: 'btn sm', onclick: doUpload }, 'Upload'), msg)),
    );
    dlg.showModal(); load();
  }
  // Plain inputs with a "Choose" button
  $$('[data-pick]').forEach((inp) => {
    const prev = el('img', { class: 'pv', alt: '' });
    const set = (v) => { prev.src = v ? (/^[0-9a-f-]{36}$/.test(v) ? `/media/${v}/480.webp` : v.startsWith('/') ? v : `/img/${v}.webp`) : ''; prev.hidden = !v; };
    prev.onerror = () => { prev.hidden = true; };
    const btn = el('button', { type: 'button', class: 'btn ghost sm', onclick: () => pickMedia((m) => { if (inp.dataset.pick === 'append') { inp.value = (inp.value ? inp.value + ', ' : '') + m.id; } else { inp.value = m.id; set(m.id); } inp.dispatchEvent(new Event('input', { bubbles: true })); }) }, 'Choose photo');
    inp.after(btn, prev); if (inp.dataset.pick !== 'append') set(inp.value);
  });

  // ── Block editor ─────────────────────────────────────────────
  const root = $('#blocked');
  if (root) {
    const schema = JSON.parse($('#blocks-schema').textContent);
    const ta = $('#blocks-json');
    let blocks = [];
    try { blocks = JSON.parse(ta.value || '[]'); } catch { blocks = []; }
    const sync = () => { ta.value = JSON.stringify(blocks, null, 1); };
    const fieldLabel = (k) => k.replace(/_/g, ' ').replace(/^./, (c) => c.toUpperCase());
    const move = (arr, i, d) => { const j = i + d; if (j < 0 || j >= arr.length) return; [arr[i], arr[j]] = [arr[j], arr[i]]; };

    function input(obj, [key, type, extra]) {
      const id = 'f' + Math.random().toString(36).slice(2);
      const lab = el('label', { for: id }, fieldLabel(key));
      const set = (v) => { obj[key] = v; sync(); };
      if (type === 'bool') return el('label', { class: 'chk' }, el('input', { type: 'checkbox', checked: !!obj[key], onchange: (e) => set(e.target.checked) }), fieldLabel(key));
      if (type === 'select') return el('div', { class: 'fld' }, lab, el('select', { id, onchange: (e) => set(e.target.value) }, ...extra.map((o) => { const op = el('option', { value: o }, o || '(none)'); if ((obj[key] || '') === o) op.selected = true; return op; })));
      if (type === 'md' || type === 'textarea') return el('div', { class: 'fld' }, lab, el('textarea', { id, rows: type === 'md' && String(obj[key] || '').length > 300 ? 8 : 3, oninput: (e) => set(e.target.value) }, obj[key] || ''), type === 'md' ? el('small', {}, '**bold**, *italic*, [link text](/url), lines starting with "- " make a list. Shortcut links: wa:CODE opens WhatsApp.') : null);
      if (type === 'link') {
        const v = obj[key] && typeof obj[key] === 'object' ? obj[key] : {};
        const upd = (k2) => (e) => { const cur = obj[key] && typeof obj[key] === 'object' ? obj[key] : {}; cur[k2] = e.target.value; obj[key] = cur.label || cur.url ? cur : undefined; sync(); };
        return el('div', { class: 'fld' }, lab, el('div', { class: 'row2' }, el('input', { placeholder: 'Button text', value: v.label || '', oninput: upd('label') }), el('input', { placeholder: '/shop/naikurana or wa:CODE', value: v.url || '', oninput: upd('url') })));
      }
      if (type === 'image') {
        const i = el('input', { id, value: obj[key] || '', placeholder: 'Photo name or id', oninput: (e) => { set(e.target.value); pv(e.target.value); } });
        const prev = el('img', { class: 'pv', alt: '' }); prev.onerror = () => { prev.hidden = true; };
        const pv = (v) => { prev.hidden = !v; if (v) prev.src = /^[0-9a-f-]{36}$/.test(v) ? `/media/${v}/480.webp` : v.startsWith('/') ? v : `/img/${v}.webp`; };
        pv(obj[key]);
        return el('div', { class: 'fld' }, lab, el('div', { class: 'acts' }, i, el('button', { type: 'button', class: 'btn ghost sm', onclick: () => pickMedia((m) => { i.value = m.id; set(m.id); pv(m.id); }) }, 'Choose photo')), prev);
      }
      if (type === 'list') {
        if (!Array.isArray(obj[key])) obj[key] = [];
        const arr = obj[key];
        const wrap = el('div', { class: 'list' });
        const draw = () => {
          wrap.textContent = '';
          arr.forEach((item, i) => {
            wrap.append(el('div', { class: 'item' },
              el('div', { class: 'ih' }, el("b", {}, `${fieldLabel(key).replace(/s$/, "")} ${i + 1}`), el('span', { class: 'acts' },
                el('button', { type: 'button', class: 'mini', title: 'Move up', onclick: () => { move(arr, i, -1); sync(); draw(); } }, '↑'),
                el('button', { type: 'button', class: 'mini', title: 'Move down', onclick: () => { move(arr, i, 1); sync(); draw(); } }, '↓'),
                el('button', { type: 'button', class: 'mini danger', title: 'Remove', onclick: () => { if (confirm('Remove this item?')) { arr.splice(i, 1); sync(); draw(); } } }, '✕'))),
              ...extra.map((sf) => input(item, sf))));
          });
          wrap.append(el('button', { type: 'button', class: 'btn ghost sm', onclick: () => { arr.push({}); sync(); draw(); } }, `+ Add ${fieldLabel(key).toLowerCase().replace(/s$/, '')}`));
        };
        draw();
        return el('div', { class: 'fld' }, el('label', {}, fieldLabel(key)), wrap);
      }
      return el('div', { class: 'fld' }, lab, el('input', { id, value: obj[key] ?? '', oninput: (e) => set(e.target.value) }));
    }

    function render() {
      root.textContent = '';
      blocks.forEach((b, i) => {
        const def = schema[b.type];
        const d = el('details', { class: 'blk', open: blocks.length <= 3 || i === 0 || b._open ? true : null, ontoggle: (e) => { Object.defineProperty(b, '_open', { value: e.target.open, enumerable: false, writable: true, configurable: true }); } },
          el('summary', {}, el('span', { class: 'bt' }, `${i + 1}. ${def ? def.label : b.type}`, el('small', {}, String(b.heading || b.h1 || b.title || '').slice(0, 70))),
            el('span', { class: 'acts' },
              el('button', { type: 'button', class: 'mini', title: 'Move up', onclick: (e) => { e.preventDefault(); move(blocks, i, -1); sync(); render(); } }, '↑'),
              el('button', { type: 'button', class: 'mini', title: 'Move down', onclick: (e) => { e.preventDefault(); move(blocks, i, 1); sync(); render(); } }, '↓'),
              el('button', { type: 'button', class: 'mini', title: 'Duplicate', onclick: (e) => { e.preventDefault(); blocks.splice(i + 1, 0, structuredClone(b)); sync(); render(); } }, '⧉'),
              el('button', { type: 'button', class: 'mini danger', title: 'Delete section', onclick: (e) => { e.preventDefault(); if (confirm('Delete this section?')) { blocks.splice(i, 1); sync(); render(); } } }, '✕'))),
          el('div', { class: 'bd' }, def ? def.fields.map((fd) => input(b, fd)) : el('p', { class: 'muted' }, 'Unknown section type. Edit it in the JSON view.'),
            el('label', { class: 'chk' }, el('input', { type: 'checkbox', checked: !!b.hidden, onchange: (e) => { b.hidden = e.target.checked || undefined; sync(); } }), 'Hide this section')));
        root.append(d);
      });
      const sel = el('select', {}, ...Object.entries(schema).map(([k, v]) => el('option', { value: k }, v.label)));
      root.append(el('div', { class: 'acts addblk' }, sel, el('button', { type: 'button', class: 'btn sm', onclick: () => { blocks.push({ type: sel.value }); sync(); render(); root.lastElementChild.previousElementSibling?.setAttribute('open', ''); } }, '+ Add section')));
    }
    $('#json-toggle')?.addEventListener('click', () => {
      const show = ta.hidden; ta.hidden = !show;
      if (!show) { try { blocks = JSON.parse(ta.value || '[]'); render(); } catch { alert('The JSON has a mistake. Fix it before switching back.'); ta.hidden = false; } }
    });
    ta.addEventListener('change', () => { try { blocks = JSON.parse(ta.value); render(); } catch { /* fixed on save */ } });
    render(); sync();
  }

  // Character counters for SEO fields
  $$('[data-count]').forEach((i) => {
    const max = +i.dataset.count; const c = el('small', { class: 'cnt' });
    const upd = () => { c.textContent = `${i.value.length} / ${max}`; c.style.color = i.value.length > max ? 'var(--red)' : ''; };
    i.after(c); i.addEventListener('input', upd); upd();
  });
})();
