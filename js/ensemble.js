/* Page commune : lit les bilans (lien ou message collé) et classe les notions à revoir. */
(function () {
  'use strict';
  const N = window.NOYAU; N.indexer(); const CLE = 'coaching-iot-coach'; const $ = (s) => document.getElementById(s), esc = N.esc; let exemple = false;
  let L = []; try { L = JSON.parse(localStorage.getItem(CLE) || '[]'); } catch (e) {} if (!Array.isArray(L)) L = [];
  const sauver = () => { if (exemple) return; try { localStorage.setItem(CLE, JSON.stringify(L)); } catch (e) {} };
  const acquis = (p) => Object.values(p.m).filter((x) => x.s === 4).length;
  const lire = (x) => { try { return Object.assign(N.decoder(x.code), { code: x.code, avant: x.avant, id: x.id, quand: x.quand }); } catch (e) { return null; } };
  const ajouter = (txt) => {
    const c = txt.match(/IOT1\.[A-Za-z0-9_-]+(?:\.[a-z0-9]{3})?/g) || []; let ok = [], ko = 0;
    for (const code of c) { let p; try { p = N.decoder(code); } catch (e) { ko++; continue; } const i = L.findIndex((x) => { const y = lire(x); return y && y.nom.toLowerCase() === p.nom.toLowerCase(); }); const n = { code }; if (i >= 0 && L[i].id) n.id = L[i].id; if (i >= 0) { const v = lire(L[i]); n.avant = L[i].code === code ? L[i].avant : acquis(v); L[i] = n; } else L.push(n); ok.push(p.nom); }
    return { ok, ko, vu: c.length };
  };

  const plan = (P) => N.stations.map((s) => {
    const q = P.map((p) => ({ p, m: p.m[s.id], f: p.f.filter((z) => N.items[z[0]].s === s.id) })).filter((x) => x.m.s === 2 || x.m.s === 3);
    return { s, q, poids: q.reduce((a, x) => a + (x.m.s === 2 ? 3 : 1) + (x.m.piege ? 2 : 0), 0) };
  }).filter((x) => x.q.length).sort((a, b) => b.poids - a.poids || b.q.length - a.q.length);
  const sans = (h) => String(h).replace(/<[^>]+>/g, '');
  const erreur = (z) => { const it = N.items[z[0]]; if (it.genre === 'exo') return `Exercice « ${it.t} » : pas entièrement réussi`; const r = Number.isInteger(z[1]) && it.a[z[1]]; return `${it.q}<br><span class="mut">A répondu</span> <b>${r || '?'}</b>${z[2] === 2 ? ' <span class="et s2">en étant sûr</span>' : z[2] === 0 ? ' <span class="mut">(au hasard)</span>' : ''}`; };
  const texte = (pl, P) => ['*À revoir ensemble, IoT* · ' + N.dateFr(), ''].concat(pl.map((x, i) => `${i + 1}. ${x.s.id} ${x.s.t} (ch. ${x.s.ch}, p. ${x.s.pg}) : ${x.q.map((y) => y.p.nom).join(', ')}\n   Question de départ : ${sans(x.s.q)}`)).join('\n');

  /* cas d'étude : seulement si quelqu'un a commencé */
  const grilleCas = (P) => (!P.some((p) => Object.keys(p.cas || {}).length) ? '' : `<h2 style="margin:34px 0 10px">Les cas d’étude</h2><p class="mut pt">Réussite du premier coup, question par question.</p><div class="scroll" tabindex="0" role="region" aria-label="Cas d’étude, défile sur le côté"><table class="grille" style="min-width:${260 + P.length * 130}px"><thead><tr><th>Question</th>${P.map((p) => `<th scope="col">${esc(p.nom)}</th>`).join('')}</tr></thead><tbody>${N.cas.map((c) => `<tr class="tete"><th colspan="${P.length + 1}">${c.t}</th></tr>${c.q.map((q, i) => `<tr><th scope="row"><a href="index.html#cas-${c.id}-${i + 1}">${i + 1}. ${q.t}</a></th>${P.map((p) => { const d = ((p.cas || {})[c.id] || {})[i + 1]; return `<td><span class="et s${d === undefined ? 0 : N.casStatut(d)}">${d === undefined ? 'Pas encore vu' : Math.round(d * 100) + ' %'}</span></td>`; }).join('')}</tr>`).join('')}`).join('')}</tbody></table></div>`);
  const moment = (t) => { const d = new Date(t), h = d.getHours() + ' h ' + String(d.getMinutes()).padStart(2, '0'); return d.toDateString() === new Date().toDateString() ? 'aujourd’hui à ' + h : 'le ' + N.dateFr(d) + ' à ' + h; };

  const dess = () => {
    const P = L.map(lire).filter(Boolean); const z = $('res'); if (!P.length && cle()) { z.innerHTML = '<section class="band"><div class="in"><h2>Personne n’a encore répondu</h2><p style="margin-top:10px">Dès que quelqu’un commence et accepte le partage, son prénom apparaît ici.</p></div></section>'; return; } if (!P.length) { z.innerHTML = `<section class="band"><div class="in"><h2>Aucun bilan pour l’instant</h2><p style="margin-top:10px">Le bouton « Copier mon bilan » est dans l’onglet Bilan du site. Le message contient un lien : touche-le, et les résultats s’affichent ici. Pour voir à quoi ça ressemble, clique sur « Voir un exemple ».</p></div></section>`; return; }
    const pl = plan(P), ens = pl.filter((x) => x.q.length > 1), seul = pl.filter((x) => x.q.length === 1);
    const bloc = (x) => `<div class="prio c${x.s.ch}"><h3><span class="rond">${x.s.ch}</span>${x.s.id} ${x.s.t}</h3><div class="g"><div>${x.q.map((y) => `<p style="margin:0 0 4px"><b>${esc(y.p.nom)}</b> <span class="et s${y.m.s}">${N.STATUTS[y.m.s]}</span></p>${y.f.length ? `<ul style="margin-bottom:12px">${y.f.map((f) => `<li>${erreur(f)}</li>`).join('')}</ul>` : '<p class="mut">Réponses justes, mais avec hésitation.</p>'}`).join('')}</div><div><p><b>Question de départ :</b> ${x.s.q}</p><p><b>Phrase à retenir :</b> ${x.s.m}</p><p class="row"><a class="btn" href="index.html#station-${x.s.id.replace('.', '-')}">Ouvrir le schéma</a><span class="mut">Chapitre ${x.s.ch}, p. ${x.s.pg}</span></p></div></div></div>`;
    const mots = P.flatMap((p) => Object.entries(p.mots).filter(([, t]) => typeof t === 'string' && t.trim()).map(([c, t]) => `<li><b>${esc(p.nom)}</b>, chapitre ${esc(c)} : « ${esc(t)} »</li>`));
    z.innerHTML = `${exemple ? '<section class="band" style="background:var(--ambrec);padding-block:14px"><div class="in"><b>Exemple inventé.</b> Colle un vrai bilan pour le remplacer.</div></section>' : ''}
      <section class="band"><div class="in"><div class="chif" style="grid-template-columns:repeat(${Math.min(P.length, 4)},minmax(0,1fr))">${P.map((p, i) => `<div><b>${acquis(p)}<small style="font-size:.5em"> / ${N.stations.length}</small></b><span><b style="display:inline;font-size:17px;letter-spacing:0;color:var(--ink)">${esc(p.nom)}</b><br>étapes acquises${Number.isInteger(p.avant) ? ', avant : ' + p.avant : ''}<br>${p.quand ? 'dernier envoi ' + moment(p.quand) : 'bilan du ' + (p.j ? new Date(p.j * 86400000).toLocaleDateString('fr-FR', { timeZone: 'UTC' }) : '?')}<br><button type="button" data-x="${i}" style="min-height:44px;padding:6px 14px;font-size:15px;margin-top:8px">Retirer</button></span></div>`).join('')}</div>
      ${pl.length ? `<div class="row" style="justify-content:space-between"><h2>${ens.length ? 'À revoir ensemble' : 'À revoir à deux'}</h2><button type="button" id="cp">Copier cette liste</button></div>` : '<h2>Rien à revoir pour l’instant</h2><p style="margin-top:8px">Soit tout est acquis, soit il manque des réponses. Regarde la grille.</p>'}
      ${ens.map(bloc).join('')}${ens.length && seul.length ? '<h2 style="margin:34px 0 10px">À revoir à deux</h2>' : ''}${seul.map(bloc).join('')}
      ${mots.length ? `<h2 style="margin:34px 0 10px">Ce qui reste flou, avec vos mots</h2><ul>${mots.join('')}</ul>` : ''}
      ${grilleCas(P)}<h2 style="margin:34px 0 10px">La grille complète</h2><div class="scroll" tabindex="0" role="region" aria-label="Tableau, défile sur le côté"><table class="grille" style="min-width:${260 + P.length * 130}px"><thead><tr><th>Étape</th>${P.map((p) => `<th scope="col">${esc(p.nom)}</th>`).join('')}</tr></thead><tbody>${N.chapitres.map((c) => `<tr class="tete"><th colspan="${P.length + 1}">Chapitre ${c.n}, ${c.t}</th></tr>${c.st.map((s) => `<tr><th scope="row">${s.id} ${s.t}</th>${P.map((p) => `<td><span class="et s${p.m[s.id].s}">${N.STATUTS[p.m[s.id].s]}</span></td>`).join('')}</tr>`).join('')}`).join('')}</tbody></table></div></div></section>`;
    document.querySelectorAll('[data-x]').forEach((b) => b.addEventListener('click', () => { const code = P[+b.dataset.x].code, id = P[+b.dataset.x].id; if (id && !exemple) { const m = masques(); m[id] = code; poser(CLE_M, JSON.stringify(m)); } L = L.filter((x) => x.code !== code); sauver(); dess(); }));
    const cp = $('cp'); if (cp) cp.addEventListener('click', async () => { try { await navigator.clipboard.writeText(texte(pl, P)); cp.textContent = 'Liste copiée'; } catch (e) { $('zone').value = texte(pl, P); $('zone').focus(); $('zone').select(); cp.textContent = 'Liste placée dans la zone du haut'; } });
  };

  /* ---------- résultats automatiques, avec la clé privée ---------- */
  const CLE_L = 'iot-ensemble-cle', CLE_M = 'iot-ensemble-masques', SERVEUR = window.IOT_ENVOI || '';
  const poser = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
  const cle = () => { try { return (SERVEUR && localStorage.getItem(CLE_L)) || ''; } catch (e) { return ''; } };
  const masques = () => { try { return JSON.parse(localStorage.getItem(CLE_M) || '{}') || {}; } catch (e) { return {}; } };
  let charge = false;
  const actualiser = async (force) => {
    if (!cle() || charge || (exemple && !force)) return; charge = true; $('quand').textContent = 'Lecture…'; let r = null;
    try { r = await (await fetch(SERVEUR + '?cle=' + encodeURIComponent(cle()), { credentials: 'omit' })).json(); } catch (e) {}
    charge = false; if (!r || !r.ok) { $('quand').textContent = r && r.erreur === 'clé' ? 'Clé refusée : rouvre ton lien privé.' : 'Pas de connexion. Voici les derniers résultats connus.'; return; }
    if (exemple) { try { L = JSON.parse(localStorage.getItem(CLE) || '[]'); } catch (e) { L = []; } exemple = false; }
    const mq = masques();
    for (const x of r.personnes) {
      let p; try { p = N.decoder(x.code); } catch (e) { continue; } if (mq[x.id] === x.code) continue;
      let i = L.findIndex((y) => y.id === x.id); if (i < 0) i = L.findIndex((y) => { const z = !y.id && lire(y); return z && z.nom.toLowerCase() === p.nom.toLowerCase(); });
      const n = { code: x.code, id: x.id, quand: x.quand }; if (i < 0) { L.push(n); continue; }
      const v = lire(L[i]); n.avant = L[i].code === x.code ? L[i].avant : v ? acquis(v) : undefined; L[i] = n;
    }
    sauver(); dess(); $('quand').textContent = 'À jour, ' + moment(Date.now()).replace('aujourd’hui ', '') + '.';
  };
  const demarrer = () => { if (!cle()) return; $('auto').hidden = false; $('intro').textContent = 'Les résultats arrivent ici tout seuls. Commence par le haut de la liste.'; $('lz').textContent = 'Ajouter un bilan à la main (facultatif)'; $('pied').textContent = 'Cette page est protégée par ta clé, gardée dans ce navigateur. Sans elle, personne ne voit les résultats.'; dess(); actualiser(); };

  const recevoir = (t) => { const av = exemple ? L : null; if (exemple) { try { L = JSON.parse(localStorage.getItem(CLE) || '[]'); } catch (e) { L = []; } exemple = false; } const r = ajouter(t); if (!r.ok.length && av) { L = av; exemple = true; } $('ms').textContent = !r.vu ? 'Aucun bilan trouvé. Colle le message entier, jusqu’à la fin du lien.' : (r.ok.length ? 'Ajouté : ' + r.ok.join(', ') + '.' : '') + (r.ko ? ' ' + r.ko + ' bilan incomplet : il faut le message entier.' : ''); if (r.ok.length) { $('zone').value = ''; sauver(); } dess(); };
  $('aj').addEventListener('click', () => { const t = $('zone').value; if (t.trim()) recevoir(t); else $('ms').textContent = 'Colle d’abord un bilan.'; });
  /* lien reçu : ensemble.html#IOT1… ; on l'efface de l'adresse une fois lu */
  const lien = () => { const k = /^#cle=([A-Za-z0-9_-]{16,})$/.exec(location.hash); if (k) { poser(CLE_L, k[1]); history.replaceState(null, '', location.pathname); demarrer(); return; } if (!location.hash.startsWith('#IOT1.')) return; const c = location.hash.slice(1); history.replaceState(null, '', location.pathname); recevoir(c); };
  addEventListener('hashchange', lien);
  $('ex').addEventListener('click', () => { /* trois profils inventés, différents */
    const garde = N.etat; exemple = true; L = [['Exemple A', 0.86, [3, 4]], ['Exemple B', 0.7, [2, 3]], ['Exemple C', 0.78, [4]]].map(([nom, p, faible], g) => { N.etat = { nom, rep: {}, vu: {}, mots: g === 1 ? { 3: 'Je mélange R1 et R2 dans le diviseur.' } : {}, cas: g < 2 ? { 'campus.1': { d: 0.95 }, 'campus.2': { d: [0.9, 0.45][g] }, 'campus.3': { d: [0.6, 0.75][g] } } : {} }; let h = 11 + g * 7; const al = () => ((h = (h * 16807) % 2147483647), h / 2147483647); Object.values(N.items).forEach((it, i) => { if (al() < 0.12) return; const dur = ['3.4', '4.5', '4.6'].includes(it.s) ? 0.5 : faible.includes(it.ch) ? 0.12 : 0; const ok = al() < p - dur; const r = { n: 1, b: 0, p: 1, j: N.jour(), du: N.jour(), d: ok ? 1 : 0, c: al() < 0.7 ? 2 : 1 }; if (it.a) r.a = ok ? 0 : 1 + Math.floor(al() * 3); N.etat.rep[it.id] = r; }); return { code: N.coder() }; }); N.etat = garde; $('ms').textContent = ''; dess(); });
  $('act').addEventListener('click', () => actualiser(true)); setInterval(() => { if (document.visibilityState === 'visible') actualiser(); }, 60000); document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') actualiser(); });
  dess(); lien(); demarrer();
})();
