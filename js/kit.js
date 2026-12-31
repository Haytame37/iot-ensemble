/* Kit d'animation : dessine en SVG, fait voyager des paquets, et s'arrête proprement
   quand on change d'écran. Un schéma = une fonction N.schemas.nom = (k) => { ... } */
(function () {
  'use strict';
  const N = window.NOYAU;
  N.calme = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- dessin ---------- */
  const D = (N.D = {});
  D.T = (x, y, t, o = {}) => `<text x="${x}" y="${y}" font-size="${o.s || 16}" text-anchor="${o.a || 'middle'}" fill="${o.c || '#111418'}"${o.id ? ` id="${o.id}"` : ''}${o.k ? ` class="${o.k}"` : ''}${o.w ? ` style="font-weight:${o.w}"` : ''}${o.h ? ' paint-order="stroke" stroke="#fff" stroke-width="8" stroke-linejoin="round"' : ''}>${t}</text>`;
  D.B = (x, y, w, h, t, o = {}) => {
    const l = String(t).split('|'); const s = o.s || 16; const y0 = y + h / 2 - ((l.length - 1) * (s + 2)) / 2 + s * 0.35;
    return `<g${o.id ? ` id="${o.id}"` : ''}${o.k ? ` class="${o.k}"` : ''}${o.at || ''}><rect class="cadre" x="${x}" y="${y}" width="${w}" height="${h}" rx="${o.r ?? 9}" fill="${o.f || '#fff'}" stroke="${o.st || '#111418'}" stroke-width="${o.sw ?? 3}"/>${l.map((z, i) => D.T(x + w / 2, y0 + i * (s + 2), z, { s, c: o.c })).join('')}</g>`;
  };
  D.L = (d, o = {}) => `<path d="${d}" fill="none" stroke="${o.c || 'var(--l)'}" stroke-width="${o.w || 7}" stroke-linecap="round" stroke-linejoin="round"${o.t ? ` stroke-dasharray="${o.t}"` : ''}${o.id ? ` id="${o.id}"` : ''}${o.k ? ` class="${o.k}"` : ''}/>`;
  D.F = (x1, y1, x2, y2, o = {}) => { const a = Math.atan2(y2 - y1, x2 - x1); const p = (r, b) => `${(x2 - r * Math.cos(a + b)).toFixed(1)} ${(y2 - r * Math.sin(a + b)).toFixed(1)}`; return `<g${o.id ? ` id="${o.id}"` : ''}${o.k ? ` class="${o.k}"` : ''}><path d="M${x1} ${y1}L${p(6, 0)}" stroke="${o.c || '#111418'}" stroke-width="${o.w || 3}" fill="none"${o.t ? ` stroke-dasharray="${o.t}"` : ''}/><path d="M${x2} ${y2}L${p(12, 0.5)}L${p(12, -0.5)}Z" fill="${o.c || '#111418'}"/></g>`; };
  const g = (x, y, s, h, id, k) => `<g transform="translate(${x} ${y}) scale(${s || 1})"${id ? ` id="${id}"` : ''}${k ? ` class="${k}"` : ''}>${h}</g>`;
  const tr = 'stroke="#111418" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"';
  /* chaque icône tient dans une boîte de 50 × 50, coin en haut à gauche */
  D.I = {
    pc: (x, y, s) => g(x, y, s, `<rect x="2" y="6" width="46" height="31" rx="3" fill="#111418"/><rect x="6" y="10" width="38" height="23" fill="#dfe9ff"/><path d="M19 37h12l3 8H16z" fill="#111418"/>`),
    tel: (x, y, s) => g(x, y, s, `<rect x="13" y="2" width="25" height="45" rx="5" fill="#111418"/><rect x="16" y="7" width="19" height="32" fill="#dfe9ff"/><circle cx="25.500" cy="43" r="2" fill="#fff"/>`),
    serveur: (x, y, s) => g(x, y, s, `<rect x="9" y="3" width="32" height="44" rx="3" fill="#fff" ${tr}/><path d="M9 17h32M9 32h32" ${tr}/><circle cx="34" cy="10" r="2.500" fill="#22a653"/><circle cx="34" cy="25" r="2.500" fill="#22a653"/><circle cx="34" cy="40" r="2.500" fill="#22a653"/><path d="M15 10h11M15 25h11M15 40h11" ${tr}/>`),
    base: (x, y, s) => g(x, y, s, `<path d="M6 11v28c0 9 38 9 38 0V11" fill="#fff" ${tr}/><ellipse cx="25" cy="11" rx="19" ry="7" fill="#dfe9ff" ${tr}/><path d="M6 25c0 9 38 9 38 0" fill="none" ${tr}/>`),
    maison: (x, y, s) => g(x, y, s, `<path d="M8 24v22h34V24" fill="#fff" ${tr}/><path d="M3 26L25 6l22 20z" fill="#e8301c" ${tr}/><rect x="20" y="31" width="11" height="15" fill="#ffb400" ${tr}/>`),
    voiture: (x, y, s) => g(x, y, s, `<path d="M3 36v-9l8-3 6-10h17l8 10 6 3v9z" fill="#6fb4ff" ${tr}/><path d="M16 24l4-7h12l5 7z" fill="#fff" ${tr}/><circle cx="13" cy="37" r="5.500" fill="#111418"/><circle cx="37" cy="37" r="5.500" fill="#111418"/><circle cx="13" cy="37" r="2" fill="#fff"/><circle cx="37" cy="37" r="2" fill="#fff"/>`),
    usine: (x, y, s) => g(x, y, s, `<path d="M37 24V5h7v19" fill="#8b939c" ${tr}/><path d="M3 46V24l12 8v-8l12 8v-8l12 8v-8h8v22z" fill="#d7dbe0" ${tr}/><path d="M10 38h5M21 38h5M32 38h5" ${tr}/>`),
    dht: (x, y, s) => g(x, y, s, `<path d="M15 38v10M22 38v10M29 38v10M36 38v10" stroke="#8b939c" stroke-width="3"/><rect x="9" y="2" width="33" height="37" rx="4" fill="#3d9be9" ${tr}/><path d="M15 10h21M15 17h21M15 24h21M15 31h21" stroke="#fff" stroke-width="3" stroke-dasharray="4 3.500"/>`),
    esp: (x, y, s) => g(x, y, s, `<path d="M8 6v38M42 6v38" stroke="#c39a2b" stroke-width="5" stroke-dasharray="3 3"/><rect x="10" y="2" width="30" height="46" rx="3" fill="#23272e" stroke="#111418" stroke-width="2"/><rect x="14" y="12" width="22" height="19" rx="1.500" fill="#cfd4da"/><path d="M15 8h4v-3h4v3h4v-3h4v3h4" stroke="#e5b53a" stroke-width="2" fill="none"/><rect x="20" y="42" width="10" height="6" fill="#cfd4da"/>`),
    led: (x, y, s, id) => g(x, y, s, `<g id="${id || 'led'}"><circle class="halo" cx="25" cy="18" r="22" fill="#ff5a3d" opacity="0"/><path class="bulbe" d="M14 31V17a11 11 0 0122 0v14z" fill="#e5b1aa" ${tr}/><path d="M11 31h28" ${tr}/><path d="M20 31v16M30 31v12" ${tr}/></g>`),
    ventilo: (x, y, s, id) => g(x, y, s, `<circle cx="25" cy="25" r="22" fill="#fff" ${tr}/><g id="${id || 'vent'}"><path d="M25 25C20 8 34 6 32 14c-1 5-7 11-7 11zM25 25c17-5 19 9 11 7-5-1-11-7-11-7zM25 25c5 17-9 19-7 11 1-5 7-11 7-11zM25 25C8 30 6 16 14 18c5 1 11 7 11 7z" fill="#6fb4ff" ${tr} stroke-width="1.800"/></g><circle cx="25" cy="25" r="3.500" fill="#111418"/>`),
    frigo: (x, y, s) => g(x, y, s, `<rect x="10" y="2" width="30" height="45" rx="4" fill="#e6f3ff" ${tr}/><path d="M10 18h30M16 8v6M16 24v9" ${tr}/>`),
    goutte: (x, y, s) => g(x, y, s, `<path d="M25 4c8 13 14 19 14 27a14 14 0 01-28 0c0-8 6-14 14-27z" fill="#6fb4ff" ${tr}/>`),
    pirate: (x, y, s) => g(x, y, s, `<path d="M8 47c0-13 7-17 17-17s17 4 17 17z" fill="#111418"/><path d="M11 24C10 8 17 3 25 3s15 5 14 21c-3 9-25 9-28 0z" fill="#111418"/><path d="M16 18h18v8c-4 4-14 4-18 0z" fill="#ffd9b8"/><path d="M15 19h20v4H15z" fill="#e8301c"/>`),
    arbre: (x, y, s) => g(x, y, s, `<path d="M22 36h6v12h-6z" fill="#7b4a21"/><path d="M25 2L9 26h8L6 40h38L33 26h8z" fill="#1f8a4c" ${tr}/>`),
    pieton: (x, y, s) => g(x, y, s, `<circle cx="25" cy="9" r="6" fill="#111418"/><path d="M25 16v15M25 31l-8 15M25 31l8 15M14 24l11-5 11 6" stroke="#111418" stroke-width="5" stroke-linecap="round" fill="none"/>`),
  };
  D.nuage = (x, y, w, t, o = {}) => { const s = w / 100; return `<g${o.id ? ` id="${o.id}"` : ''}><path transform="translate(${x} ${y}) scale(${s})" d="M24 56C8 56 2 46 5 37c2-7 9-10 14-9C20 14 32 6 45 9c5-7 24-7 28 6 11-2 19 5 17 14 8 4 7 26-10 27z" fill="${o.f || '#dfe9ff'}" stroke="#111418" stroke-width="${3 / s}" stroke-linejoin="round"/>${String(t).split('|').map((z, i, a) => D.T(x + w / 2, y + 38 * s - (a.length - 1) * 9 + i * 18 + 3, z, { s: o.s || 16 })).join('')}</g>`; };
  D.allume = (svg, id, on) => { const e = svg.querySelector('#' + id); if (!e) return; e.querySelector('.halo').setAttribute('opacity', on ? '.45' : '0'); e.querySelector('.bulbe').setAttribute('fill', on ? '#ff3b1f' : '#e5b1aa'); };

  /* ---------- montage d'un schéma ---------- */
  N.monter = (el, nom, consigne) => {
    const ko = new Set(), io = new Set(), fo = new Set(); let vivant = true, jeton = 0;
    const k = { el, calme: N.calme };
    el.innerHTML = (consigne ? `<p class="consigne">${consigne}</p>` : '') + '<div class="sc"></div><div class="cmd"></div><p class="dire" aria-live="polite"></p>';
    k.$ = (s) => el.querySelector(s); k.$$ = (s) => [...el.querySelectorAll(s)];
    k.scene = (w, h, html, label) => { const z = k.$('.sc'); z.innerHTML = `<svg viewBox="0 0 ${w} ${h}" role="group" aria-label="${N.esc(label)}">${html}<g class="paquets"></g></svg>`; k.svg = z.firstChild; return k.svg; };
    k.cmd = (h) => { k.$('.cmd').insertAdjacentHTML('beforeend', h); };
    k.dire = (h) => { k.$('.dire').innerHTML = h; };
    k.apres = (ms, f) => { const id = setTimeout(() => { ko.delete(id); if (vivant) f(); }, ms); ko.add(id); return id; };
    k.chaque = (ms, f) => { const id = setInterval(f, ms); io.add(id); return id; };
    k.stopChaque = (id) => { clearInterval(id); io.delete(id); };
    k.image = (f) => { let id, t0 = 0, av = 0; const h = { stop() { cancelAnimationFrame(id); fo.delete(h); } }; const p = (t) => { if (!vivant) return; if (!t0) t0 = av = t; const r = f((t - t0) / 1000, Math.min(0.1, (t - av) / 1000)); av = t; if (r === false) h.stop(); else id = requestAnimationFrame(p); }; id = requestAnimationFrame(p); fo.add(h); return h; };
    k.clic = (s, f) => k.$$(s).forEach((b) => { b.addEventListener('click', () => f(b)); if (b.namespaceURI.endsWith('svg')) { b.setAttribute('tabindex', '0'); b.setAttribute('role', 'button'); b.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(b); } }); } });
    /* groupe de boutons à choix unique */
    k.groupe = (nomG, opts, cur, f) => { k.cmd(opts.map(([v, t]) => `<button type="button" data-${nomG}="${v}" aria-pressed="${v === cur}">${t}</button>`).join('')); const bs = k.$$(`[data-${nomG}]`); const sel = (v) => bs.forEach((b) => b.setAttribute('aria-pressed', b.getAttribute('data-' + nomG) === v)); bs.forEach((b) => b.addEventListener('click', () => { const v = b.getAttribute('data-' + nomG); sel(v); f(v); })); return sel; };
    k.bouton = (t, f, plein) => { const b = document.createElement('button'); b.type = 'button'; b.innerHTML = t; if (plein) b.className = 'plein'; b.addEventListener('click', () => f(b)); k.$('.cmd').append(b); return b; };
    /* séquence : une nouvelle séquence annule la précédente */
    k.seq = (f) => {
      const j = ++jeton; k.$$('.paquets').forEach((x) => (x.innerHTML = '')); const ok = () => vivant && j === jeton;
      const s = {
        ok,
        pause: (ms) => new Promise((r) => k.apres(N.calme ? Math.min(ms, 350) : ms, () => ok() && r())),
        paquet: (d, o = {}) => new Promise((r) => {
          const z = k.$('.paquets'); if (!z || !ok()) return;
          const t = String(o.t ?? ''); const w = Math.max(28, t.length * (o.s || 15) * 0.6 + 18);
          const e = document.createElementNS('http://www.w3.org/2000/svg', 'g');
          e.innerHTML = `<path d="${d}" fill="none" stroke="none"/><g><rect x="${-w / 2}" y="-14" width="${w}" height="28" rx="14" fill="${o.c || '#ffb400'}" stroke="#111418" stroke-width="2.6"/><text y="5" text-anchor="middle" font-size="${o.s || 15}" fill="${o.ct || '#111418'}">${N.esc(t)}</text></g>`;
          z.append(e); const p = e.firstChild, b = e.lastChild, L = p.getTotalLength(); const ms = N.calme ? 1 : (o.ms || Math.max(500, L * 5));
          const place = (f2) => { const q = p.getPointAtLength(L * f2); b.setAttribute('transform', `translate(${q.x} ${q.y})`); };
          place(0); const m = N.calme ? 1 : (o.jusque ?? 1);
          k.image((t2) => { if (!ok()) { e.remove(); return false; } const f2 = Math.min(m, (t2 * 1000) / ms); place(N.calme ? (o.jusque ?? 1) : f2); if (f2 >= m) { k.apres(N.calme ? 450 : 90, () => { if (!o.reste) e.remove(); if (ok()) r(e); }); return false; } });
        }),
      };
      return f(s);
    };
    k.annule = () => { jeton++; k.$$('.paquets').forEach((x) => (x.innerHTML = '')); };
    N.schemas[nom](k, D);
    return () => { vivant = false; ko.forEach(clearTimeout); io.forEach(clearInterval); fo.forEach((h) => h.stop()); };
  };
})();
