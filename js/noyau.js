/* Noyau partagé par le site (index.html) et la page commune (ensemble.html) :
   progression, calcul de la maîtrise, bilan à copier, lien de partage. */
(function () {
  'use strict';
  const CLE = 'coaching-iot-v1';
  const N = (window.NOYAU = { chapitres: [], schemas: {} });

  /* ---------- petits outils ---------- */
  N.esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  N.fr = (x, d = 2) => (Number.isFinite(x) ? x.toLocaleString('fr-FR', { maximumFractionDigits: d }) : '–');
  N.jour = (d = new Date()) => Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 86400000);
  N.dateFr = (d = new Date()) => d.toLocaleDateString('fr-FR');
  N.melange = (t) => { const a = t.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  /* ---------- index du contenu ---------- */
  N.indexer = () => {
    N.stations = []; N.st = {}; N.items = {};
    for (const c of N.chapitres) {
      c.st.forEach((s, i) => {
        s.id = c.n + '.' + (i + 1); s.ch = c.n; s.i = i;
        N.stations.push(s); N.st[s.id] = s;
        const q = Object.assign(s.c, { id: s.id + 'c', s: s.id, ch: c.n, genre: 'etape', poids: 1 });
        N.items[q.id] = q;
      });
      c.qcm.forEach((q, i) => { Object.assign(q, { id: c.n + 'q' + (i + 1), ch: c.n, genre: 'qcm', poids: 1.5 }); N.items[q.id] = q; });
      c.exos.forEach((e, i) => { Object.assign(e, { id: c.n + 'e' + (i + 1), ch: c.n, genre: 'exo', poids: 1 + e.niv * 0.5 }); N.items[e.id] = e; });
    }
    N.parStation = {};
    for (const it of Object.values(N.items)) (N.parStation[it.s] = N.parStation[it.s] || []).push(it);
  };

  /* ---------- état enregistré dans le navigateur ---------- */
  const vide = () => ({ nom: '', rep: {}, vu: {}, mots: {}, cas: {} });
  N.lire = () => { try { return Object.assign(vide(), JSON.parse(localStorage.getItem(CLE) || '{}')); } catch (e) { return vide(); } };
  N.etat = N.lire();
  N.sauver = () => { try { localStorage.setItem(CLE, JSON.stringify(N.etat)); return true; } catch (e) { return false; } };
  N.effacer = () => { N.etat = vide(); try { localStorage.removeItem(CLE); } catch (e) {} };

  /* conf : 2 = sûr, 1 = j'hésite, 0 = au hasard. note : de 0 à 1 (fraction réussie). */
  const DELAIS = [0, 1, 3, 7, 16, 35];
  N.noter = (id, note, conf, choix) => {
    const r = N.etat.rep[id] || { n: 0, b: 0, p: note };
    r.n++; r.d = note; r.c = conf; r.j = N.jour();
    if (choix === undefined) delete r.a; else r.a = choix;
    if (note >= 0.99 && conf === 2) r.b = Math.min(DELAIS.length - 1, r.b + 1);
    else if (note >= 0.99) r.b = Math.max(1, r.b);
    else r.b = 0;
    r.du = r.j + DELAIS[r.b];
    N.etat.rep[id] = r;
    return N.sauver();
  };
  N.valeur = (r) => (r.d >= 0.99 ? (r.c === 2 ? 1 : r.c === 1 ? 0.7 : 0.35) : r.d * 0.8);

  /* ---------- maîtrise d'une étape ----------
     0 pas vu · 1 en cours (une seule réponse, juste) · 2 à revoir ensemble · 3 presque acquis · 4 acquis */
  N.maitrise = (sid, etat = N.etat) => {
    let p = 0, t = 0, nb = 0, piege = false;
    for (const it of N.parStation[sid] || []) {
      const r = etat.rep[it.id]; if (!r) continue;
      nb++; p += it.poids; t += it.poids * N.valeur(r);
      if (r.d < 0.5 && r.c === 2) piege = true;
    }
    if (!nb) return { s: etat.vu[sid] ? 1 : 0, note: 0, nb, piege };
    const note = t / p;
    let s = note < 0.5 ? 2 : note < 0.8 ? 3 : 4;
    if (piege && s === 4) s = 3;
    if (piege && note < 0.65) s = 2;
    if (nb === 1 && s === 4) s = 1;
    return { s, note, nb, piege };
  };
  /* cas d'étude : rangés à part, pour ne rien changer aux étapes ni aux anciens bilans */
  N.casStatut = (d) => (!Number.isFinite(d) ? 1 : d >= 0.8 ? 4 : d >= 0.5 ? 3 : 2);
  N.casNotes = (etat = N.etat) => { const o = {}; for (const [k, r] of Object.entries(etat.cas || {})) { const [c, n] = k.split('.'); if (r && Number.isFinite(r.d)) (o[c] = o[c] || {})[n] = Math.round(r.d * 20); } return o; };
  N.STATUTS = ['Pas encore vu', 'En cours', 'À revoir ensemble', 'Presque acquis', 'Acquis'];

  N.comptes = (n, etat = N.etat) => {
    const c = N.chapitres.find((x) => x.n === n); const r = etat.rep;
    const fait = (l) => l.filter((x) => r[x.id]);
    const ok = (l) => l.filter((x) => r[x.id] && r[x.id].d >= 0.99);
    const st = c.st.map((s) => s.c);
    return { st: fait(st).length, stT: st.length, q: fait(c.qcm).length, qOk: ok(c.qcm).length, qT: c.qcm.length, e: fait(c.exos).length, eOk: ok(c.exos).length, eT: c.exos.length };
  };
  N.avance = (n) => { const k = N.comptes(n); return (k.st + k.q + k.e) / (k.stT + k.qT + k.eT); };
  N.aReviser = () => { const j = N.jour(); return Object.keys(N.etat.rep).filter((id) => N.items[id] && N.etat.rep[id].du <= j).sort((a, b) => N.etat.rep[a].b - N.etat.rep[b].b || N.etat.rep[a].du - N.etat.rep[b].du); };

  /* ---------- code du bilan ---------- */
  const somme = (s) => { let h = 7; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return (h % 46656).toString(36).padStart(3, '0'); };
  const versB64 = (s) => { const o = new TextEncoder().encode(s); let b = ''; o.forEach((x) => (b += String.fromCharCode(x))); return btoa(b).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
  const deB64 = (s) => { const b = atob(s.replace(/-/g, '+').replace(/_/g, '/')); return new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(b, (c) => c.charCodeAt(0))); };

  N.resume = () => {
    const e = N.etat;
    const m = N.stations.map((s) => { const x = N.maitrise(s.id); return x.s + (x.nb ? Math.round(x.note * 9) : 0).toString() + (x.piege ? '!' : '.'); }).join('');
    const f = []; // réponses fausses : [question, réponse choisie, assurance]
    for (const [id, r] of Object.entries(e.rep)) if (N.items[id] && r.d < 0.99) f.push([id, r.a ?? -1, r.c ?? -1]);
    const k = N.chapitres.map((c) => { const x = N.comptes(c.n); return [x.st, x.q, x.qOk, x.e, x.eOk]; });
    const c = N.casNotes(); const r = { n: e.nom || 'Sans nom', j: N.jour(), m, f, k, t: e.mots };
    if (Object.keys(c).length) r.c = c; /* la note de chaque question, jamais le texte écrit */
    return r;
  };
  N.coder = () => {
    const corps = versB64(JSON.stringify(N.resume()));
    return 'IOT1.' + corps + '.' + somme(corps);
  };
  N.decoder = (code) => {
    const x = /^IOT1\.([A-Za-z0-9_-]+)\.([a-z0-9]{3})$/.exec(code.trim());
    if (!x || somme(x[1]) !== x[2]) throw new Error('code incomplet ou modifié');
    const o = JSON.parse(deB64(x[1]));
    const m = {}; const txt = String(o.m || '');
    N.stations.forEach((s, i) => { const p = txt.substr(i * 3, 3); m[s.id] = p.length === 3 ? { s: Math.min(4, +p[0] || 0), note: (+p[1] || 0) / 9, piege: p[2] === '!' } : { s: 0, note: 0, piege: false }; });
    const f = (Array.isArray(o.f) ? o.f : []).filter((z) => Array.isArray(z) && N.items[z[0]]);
    const cas = {}; if (o.c && typeof o.c === 'object') for (const [x, l] of Object.entries(o.c)) if (/^[a-z]{1,12}$/.test(x) && l && typeof l === 'object') { cas[x] = {}; for (const [n, v] of Object.entries(l)) if (/^\d{1,2}$/.test(n) && Number.isInteger(v) && v >= 0 && v <= 20) cas[x][n] = v / 20; }
    return { cas, nom: String(o.n || 'Sans nom').slice(0, 40), j: +o.j || 0, m, f, k: Array.isArray(o.k) ? o.k : [], mots: o.t && typeof o.t === 'object' ? o.t : {} };
  };

  /* ---------- texte du bilan, prêt pour WhatsApp ---------- */
  N.texteBilan = (n) => {
    const c = N.chapitres.find((x) => x.n === n); const k = N.comptes(n);
    const g = [[], [], [], [], []];
    c.st.forEach((s) => { const m = N.maitrise(s.id); g[m.s].push([s, m]); });
    const l = ['*Bilan IoT · ' + (N.etat.nom || 'Sans nom') + ' · Chapitre ' + n + ', ' + c.t + '*',
      N.dateFr() + ' · étapes ' + k.st + '/' + k.stT + ' · QCM ' + k.qOk + '/' + k.qT + ' · exercices ' + k.eOk + '/' + k.eT, ''];
    const liste = (titre, t) => { if (t.length) { l.push(titre); t.forEach(([s, m]) => l.push('• ' + s.id + ' ' + s.t + ' (p. ' + s.pg + ')' + (m.piege ? ' : faux mais « sûr »' : ''))); l.push(''); } };
    liste('🔴 À revoir ensemble', g[2]); liste('🟠 Presque acquis', g[3]);
    if (g[4].length) l.push('🟢 Acquis : ' + g[4].map(([s]) => s.id).join(', '));
    if (g[1].length) l.push('🔵 En cours : ' + g[1].map(([s]) => s.id).join(', '));
    if (g[0].length) l.push('⚪ Pas encore vu : ' + g[0].map(([s]) => s.id).join(', '));
    const mot = (N.etat.mots[n] || '').trim();
    if (mot) l.push('', '💬 Ce que je n’ai pas compris : « ' + mot + ' »');
    const u = window.location && /^http/.test(window.location.protocol) ? new URL('ensemble.html', window.location.href).href + '#' : '';
    l.push('', u ? 'Mes résultats en détail :' : 'Code à garder tel quel :', u + N.coder());
    return l.join('\n');
  };
})();
