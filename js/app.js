/* Pages du site : plan, lignes, étapes, QCM, exercices, bilan, révision. */
(function () {
  'use strict';
  const N = window.NOYAU, vue = document.getElementById('vue'); N.indexer();
  const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
  const ch = (n) => N.chapitres.find((c) => c.n === +n); const lien = (s) => '#station-' + s.id.replace('.', '-');
  let arrets = []; /* fonctions qui stoppent les animations en cours */
  const stop = () => { arrets.forEach((f) => f()); arrets = []; };
  const toast = (t) => { $$('.toast').forEach((x) => x.remove()); const d = document.createElement('div'); d.className = 'toast'; d.setAttribute('role', 'status'); d.textContent = t; document.body.append(d); setTimeout(() => d.remove(), 2600); };

  /* ---------- petits morceaux ---------- */
  const COCHE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 13l5 5L20 6" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>', CROIX = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="4" stroke-linecap="round"/></svg>';
  const rond = (s, t) => { const f = ['#fff', '#fff', '#d8301b', '#ffc02e', '#1f9d50'][s]; const d = s === 0 ? `<text x="19" y="25" text-anchor="middle" font-size="16" fill="#4c535c">${t}</text>` : s === 1 ? '<circle cx="19" cy="19" r="7.500" fill="var(--l)"/>' : s === 2 ? '<path d="M19 10v11M19 27v.5" stroke="#fff" stroke-width="4.500" stroke-linecap="round"/>' : s === 3 ? '<path d="M12 19h14" stroke="#111418" stroke-width="4.500" stroke-linecap="round"/>' : '<path d="M11.500 19.500l5 5L27 13.500" fill="none" stroke="#fff" stroke-width="4.500" stroke-linecap="round" stroke-linejoin="round"/>'; return `<svg viewBox="0 0 38 38" aria-hidden="true"><circle cx="19" cy="19" r="16" fill="${f}" stroke="#111418" stroke-width="4"/>${d}</svg>`; };
  const et = (m) => `<span class="et s${m.s}">${N.STATUTS[m.s]}</span>`;
  const page = (c, p) => `Chapitre ${c}, p. ${p}`;
  const suivante = () => N.stations.find((s) => !N.etat.rep[s.id + 'c']);
  const fil = (c, t) => `<div class="fil"><a href="#accueil">Plan</a> › ${t ? `<a href="#ligne-${c.n}">Ligne ${c.n}</a> › ${t}` : 'Ligne ' + c.n}</div>`;
  const legende = () => `<ul class="leg c1">${N.STATUTS.map((t, i) => `<li>${rond(i, '')}${t}</li>`).join('')}</ul>`;

  /* ---------- partage automatique, seulement avec accord ---------- */
  const ACCORD = 'Partager mes réponses avec la personne qui m’a envoyé ce site, pour choisir quoi revoir ensemble.';
  const heure = (t) => { const d = new Date(t), h = d.getHours() + ' h ' + String(d.getMinutes()).padStart(2, '0'); return d.toDateString() === new Date().toDateString() ? 'à ' + h : 'le ' + N.dateFr(d) + ' à ' + h; };
  const partager = (oui) => { N.etat.partage = !!oui; N.sauver(); if (oui) N.envoi.maintenant(); };
  const texteEnvoi = () => (N.etat.partage !== true ? (N.etat.envoyeA ? 'Partage arrêté. Ce qui a déjà été envoyé reste visible.' : 'Tes réponses restent dans ce navigateur.') : !N.etat.nom ? 'Écris ton prénom pour commencer le partage.' : N.envoi.etat === 'echec' ? 'Pas de connexion : tes réponses partiront dès qu’elle revient.' : N.etat.envoyeA ? 'Dernier envoi ' + heure(N.etat.envoyeA) + '.' : 'Premier envoi dans quelques secondes.');
  if (N.envoi.possible) $('#vie').textContent = 'Ta progression est gardée dans ce navigateur. Si tu as accepté le partage, ton prénom et tes résultats sont aussi envoyés à la personne qui t’a donné ce lien, et à elle seule. Tu peux arrêter dans l’onglet Bilan.';

  /* ---------- une question à choix ---------- */
  const question = (el, it, o = {}) => {
    const ordre = N.melange(it.a.map((_, i) => i)); let choix = -1;
    el.innerHTML = `<p class="enonce" id="q-${it.id}">${it.q}</p><div class="choix" role="radiogroup" aria-labelledby="q-${it.id}">${ordre.map((i) => `<button type="button" role="radio" aria-checked="false" data-i="${i}">${it.a[i]}</button>`).join('')}</div><div class="sur"><span>Choisis, puis valide en disant la vérité :</span><button type="button" class="plein" data-c="2" disabled>C’est sûr</button><button type="button" data-c="1" disabled>J’hésite</button><button type="button" data-c="0" disabled>Au hasard</button></div><div class="ret" aria-live="polite"></div>`;
    const bs = $$('.choix button', el), vs = $$('[data-c]', el);
    bs.forEach((b, k) => { b.addEventListener('click', () => { choix = +b.dataset.i; bs.forEach((x) => x.setAttribute('aria-checked', x === b)); vs.forEach((x) => (x.disabled = false)); }); b.addEventListener('keydown', (e) => { const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); bs[(k + d + bs.length) % bs.length].focus(); } }); });
    vs.forEach((v) => v.addEventListener('click', () => {
      const c = +v.dataset.c, ok = choix === 0; N.noter(it.id, ok ? 1 : 0, c, choix); maj();
      bs.forEach((b) => { b.disabled = true; const i = +b.dataset.i; if (i === 0) { b.classList.add('bon'); b.insertAdjacentHTML('afterbegin', COCHE); } else if (i === choix) { b.classList.add('faux'); b.insertAdjacentHTML('afterbegin', CROIX); } });
      $('.sur', el).hidden = true; const t = ok ? (c === 2 ? 'Juste.' : c === 1 ? 'Juste, malgré ton hésitation.' : 'Juste, mais au hasard : ça ne compte pas encore comme acquis.') : c === 2 ? 'Faux, alors que tu étais sûr de toi. C’est l’erreur la plus utile à corriger.' : 'Faux.';
      $('.ret', el).innerHTML = `<div class="retour ${ok ? (c === 2 ? 'bon' : 'moyen') : 'faux'}"><b class="t">${t}</b><p>${it.e}</p><p class="pt mut">${page(it.ch, it.pg)}${o.ici ? '' : ` · <a href="${lien(N.st[it.s])}">Revoir l’étape ${it.s}, ${N.st[it.s].t}</a>`}</p></div><div class="row act"></div>`;
      if (o.fin) o.fin($('.act', el), ok);
    }));
  };

  /* ---------- enchaîner plusieurs questions ---------- */
  const enchainer = (el, ids, fin) => {
    let i = 0, bon = 0; const t = ids.length;
    const pas = () => { if (i >= t) return fin(bon, t); const it = N.items[ids[i]]; el.innerHTML = `<p class="mut" style="margin:0"><b>Question ${i + 1} sur ${t}</b> · ${N.st[it.s].t}</p><div class="jauge" aria-hidden="true"><i style="width:${(i / t) * 100}%"></i></div><div class="bq"></div>`; question($('.bq', el), it, { fin: (z, ok) => { if (ok) bon++; i++; z.innerHTML = `<button type="button" class="plein">${i < t ? 'Question suivante' : 'Voir le résultat'}</button>`; const b = $('button', z); b.addEventListener('click', () => { pas(); el.scrollIntoView({ block: 'start' }); const f = $('.choix button, h2', el); if (f) f.focus({ preventScroll: true }); }); b.focus({ preventScroll: true }); } }); };
    pas();
  };

  /* ---------- accueil ---------- */
  const P = {};
  P.accueil = () => {
    const nom = N.etat.nom, sv = suivante(); const r = N.aReviser().length;
    vue.innerHTML = `<section class="hero band"><div class="in"><div><h1>L’IoT, étape par étape</h1><p>Quatre lignes, une par chapitre. À chaque étape : un schéma qui bouge, puis une question. Le plan retient ce que tu maîtrises.</p>
      ${nom ? `<p><b>${sv ? 'On continue, ' + N.esc(nom) + ' ?' : 'Bravo ' + N.esc(nom) + ', toutes les étapes sont faites.'}</b></p><div class="row"><a class="btn plein" href="${sv ? lien(sv) : '#revision'}">${sv ? 'Étape ' + sv.id + ' : ' + sv.t : 'Réviser'}</a>${r ? `<a class="btn" href="#revision">${r} à réviser</a>` : ''}</div>` : `<form id="fn"><label for="nom">Ton prénom, pour ton bilan</label><input type="text" id="nom" maxlength="30" autocomplete="given-name" required><button class="plein">Commencer</button>${N.envoi.possible ? `<label class="accord"><input type="checkbox" id="pa" checked><span>${ACCORD}</span></label>` : ''}</form>`}${nom && N.envoi.possible && N.etat.partage === undefined ? `<div class="nouv" id="nv"><p><b>Nouveau : le partage automatique.</b> ${ACCORD.replace('Partager mes réponses', 'Tu peux partager tes réponses').replace('qui m’a envoyé', 'qui t’a envoyé')}</p><div class="row"><button type="button" class="plein" id="oui">D’accord</button><button type="button" id="non">Non merci</button></div></div>` : ''}</div>
      <div class="quai"><div class="jeu c1" style="border:0;padding:0" id="hs"></div></div></div></section>
      <section class="band"><div class="in"><h2 style="margin-bottom:12px">Le plan du réseau</h2>${legende()}
      ${N.chapitres.map((c) => { const k = N.comptes(c.n); return `<div class="ligne c${c.n}"><header><a href="#ligne-${c.n}" class="row"><span class="rond">${c.n}</span><h3>${c.t}</h3></a><span class="mut pt">QCM ${k.qOk}/${k.qT} · exercices ${k.eOk}/${k.eT}</span></header><ol class="arrets">${c.st.map((s) => { const m = N.maitrise(s.id); return `<li><a href="${lien(s)}" title="${s.t}" aria-label="Étape ${s.id}, ${s.t} : ${N.STATUTS[m.s]}"><div class="arret">${rond(m.s, s.i + 1)}</div><span>${s.t}</span></a></li>`; }).join('')}</ol></div>`; }).join('')}</div></section>
      <section class="band plaque ck"><div class="in"><h2>Là où les quatre lignes se croisent</h2><p>Un client, un problème, et une solution à proposer : un cas complet mélange les quatre chapitres. Il y en a deux, guidés question par question.</p><div class="row"><a class="btn jaune" href="#cas">${N.casFaits() ? 'Continuer les cas d’étude' : 'Ouvrir les cas d’étude'}</a><a class="btn" href="reel.html">Voir en vrai, en 3D</a></div></div></section>
      <section class="band" style="background:var(--gris)"><div class="in"><h2 style="margin-bottom:16px">Comment t’en servir</h2><div class="deux" style="grid-template-columns:repeat(auto-fit,minmax(240px,1fr))"><div><h3>Devine, puis clique</h3><p>Avant chaque bouton, essaie de prévoir ce qui va se passer. C’est cet effort qui fait retenir.</p></div><div><h3>Dis si tu es sûr</h3><p>« Au hasard » n’est pas une mauvaise note. Ça montre exactement quoi revoir ensemble.</p></div><div>${N.envoi.possible ? '<h3>On en reparle ensemble</h3><p>Tes réponses sont partagées toutes seules, si tu l’acceptes. On revoit ensemble seulement ce qui bloque.</p>' : '<h3>Partage ton bilan</h3><p>À la fin d’un chapitre, partage-le. On revoit ensemble seulement ce qui bloque.</p>'}</div></div></div></section>`;
    arrets.push(N.monter($('#hs'), 'chaine'));
    const f = $('#fn'); if (f) f.addEventListener('submit', (e) => { e.preventDefault(); const v = $('#nom').value.trim(); if (!v) return; N.etat.nom = v; if ($('#pa')) N.etat.partage = $('#pa').checked; if (!N.sauver()) toast('Ce navigateur bloque l’enregistrement : garde l’onglet ouvert.'); location.hash = '#station-1-1'; });
    if ($('#nv')) for (const [b, x] of [['#oui', true], ['#non', false]]) $(b).addEventListener('click', () => { partager(x); $('#nv').remove(); toast(x ? 'Merci. Le partage est activé.' : 'D’accord, rien n’est envoyé.'); });
  };

  /* ---------- une ligne (chapitre) ---------- */
  P.ligne = (n) => {
    const c = ch(n); if (!c) return P.accueil(); const k = N.comptes(c.n); const nv = ['', 'Simple', 'Moyen', 'Difficile'];
    vue.innerHTML = `<section class="plaque band"><div class="in">${fil(c)}<h1>${c.t}</h1><p>${c.but}</p></div></section>
      <section class="band"><div class="in deux"><div><h2 style="margin-bottom:12px">Les étapes</h2><ol class="liste">${c.st.map((s) => { const m = N.maitrise(s.id); return `<li><a class="lg" href="${lien(s)}"><span style="width:38px">${rond(m.s, s.i + 1)}</span><span><b>${s.t}</b><small>${s.q}</small></span>${et(m)}</a></li>`; }).join('')}</ol></div>
      <div><h2 style="margin-bottom:12px">Ensuite</h2><div class="suite"><a class="btn plein" href="#qcm-${c.n}">QCM du chapitre <span>${k.q}/${k.qT}</span></a><a class="btn" href="#exos-${c.n}">Exercices <span>${k.eOk}/${k.eT} réussis</span></a><a class="btn" href="#bilan-${c.n}">Mon bilan</a></div>
      <h2 style="margin:30px 0 8px">Les phrases à retenir</h2><p class="mut">Dis la phrase à voix haute, puis ouvre pour vérifier.</p>${c.st.map((s) => `<details><summary>${s.t}</summary><p><b>${s.m}</b></p></details>`).join('')}</div></div></section>`;
  };

  /* ---------- une étape ---------- */
  P.station = (n, i) => {
    const c = ch(n), s = c && c.st[i - 1]; if (!s) return P.accueil(); const sv = c.st[+i]; if (!N.etat.vu[s.id]) { N.etat.vu[s.id] = 1; N.sauver(); }
    vue.innerHTML = `<section class="plaque band" style="padding-block:18px 22px"><div class="in">${fil(c, 'Étape ' + s.id)}<ol class="rail">${c.st.map((x, j) => `<li><a href="${lien(x)}" aria-label="Étape ${x.id}, ${x.t}" title="${x.t}"${x === s ? ' aria-current="step"' : ''}><b>${j + 1}</b></a></li>`).join('')}</ol><h1>${s.t}</h1><p>${s.q}</p></div></section>
      <section class="band"><div class="in scene"><div class="jeu" id="sch"></div><div><h2 style="margin-bottom:12px">L’essentiel</h2><ul class="ess">${s.r.map((x) => `<li>${x}</li>`).join('')}</ul><div class="phrase"><b>À retenir</b><span>${s.m}</span></div><div class="tp"><b>Dans la vraie vie</b>${s.tp}</div>${s.plus ? `<details><summary>À savoir aussi</summary><ul>${s.plus.map((x) => `<li>${x}</li>`).join('')}</ul></details>` : ''}<p class="mut pt" style="margin-top:12px">${page(c.n, s.pg)}</p></div></div></section>
      <section class="qz band"><div class="in"><h2>À toi</h2><div id="qs"></div></div></section>`;
    arrets.push(N.monter($('#sch'), s.sch, s.act));
    question($('#qs'), s.c, { ici: true, fin: (z, ok) => { z.innerHTML = (sv ? `<a class="btn plein" href="${lien(sv)}">Étape suivante : ${sv.t}</a>` : `<a class="btn plein" href="#qcm-${c.n}">Terminus. Passer au QCM</a>`) + (ok ? '' : '<button type="button" id="re">Revoir le schéma</button>'); const re = $('#re'); if (re) re.addEventListener('click', () => $('#sch').scrollIntoView({ block: 'center' })); } });
  };

  /* ---------- QCM ---------- */
  P.qcm = (n) => {
    const c = ch(n); if (!c) return P.accueil();
    vue.innerHTML = `<section class="plaque band"><div class="in">${fil(c, 'QCM')}<h1>QCM : ${c.court}</h1></div></section><section class="qz band"><div class="in" id="zq"></div></section>`; const z = $('#zq');
    const resume = () => { const k = N.comptes(c.n); const err = c.qcm.filter((q) => N.etat.rep[q.id] && N.etat.rep[q.id].d < 0.99); z.innerHTML = `<h2 tabindex="-1">${k.qOk} juste${k.qOk > 1 ? 's' : ''} sur ${k.qT}</h2><p class="mut" style="margin-top:8px">${err.length ? 'Voici les points à revoir. Repasse par l’étape avant de refaire la question.' : 'Aucune erreur. Passe aux exercices.'}</p><ul class="liste" style="margin:14px 0 20px">${err.map((q) => `<li><a class="lg" href="${lien(N.st[q.s])}"><span style="width:38px">${rond(N.maitrise(q.s).s, '')}</span><span><b>${N.st[q.s].t}</b><small>${q.q}</small></span></a></li>`).join('')}</ul><div class="row">${err.length ? '<button type="button" class="plein" id="re">Refaire mes erreurs</button>' : ''}<a class="btn${err.length ? '' : ' plein'}" href="#exos-${c.n}">Exercices</a><a class="btn" href="#bilan-${c.n}">Mon bilan</a><button type="button" id="tt">Tout refaire</button></div>`; const re = $('#re', z); if (re) re.addEventListener('click', () => enchainer(z, N.melange(err.map((q) => q.id)), resume)); $('#tt', z).addEventListener('click', () => enchainer(z, N.melange(c.qcm.map((q) => q.id)), resume)); };
    const reste = c.qcm.filter((q) => !N.etat.rep[q.id]).map((q) => q.id); reste.length ? enchainer(z, N.melange(reste), resume) : resume();
  };

  /* ---------- exercices ---------- */
  P.exos = (n) => {
    const c = ch(n); if (!c) return P.accueil(); const t = ['', 'Simple', 'Moyen', 'Difficile'], d = ['', 'Appliquer directement la notion.', 'Faire un calcul ou un choix justifié.', 'Rédiger, coder ou combiner plusieurs notions.'];
    vue.innerHTML = `<section class="plaque band"><div class="in">${fil(c, 'Exercices')}<h1>Exercices : ${c.court}</h1><p>${c.n === 3 ? 'Les 17 exercices du cours, avec corrigé détaillé.' : 'Du plus simple au plus difficile, avec corrigé détaillé.'} Prends une feuille.</p></div></section><section class="band"><div class="in">${[1, 2, 3].map((v) => `<div class="niv"><h2>${t[v]}</h2><span class="mut">${d[v]}</span></div><ul class="liste">${c.exos.filter((e) => e.niv === v).map((e) => { const r = N.etat.rep[e.id]; const s = !r ? 0 : r.d >= 0.99 ? 4 : r.d >= 0.5 ? 3 : 2; return `<li><a class="lg" href="#exo-${e.id}"><span style="width:38px">${rond(s, '')}</span><span><b>${e.t}</b><small>${e.src ? e.src + ' · ' : ''}${N.st[e.s].t}</small></span><span class="et s${s}">${!r ? 'À faire' : Math.round(r.d * 100) + ' %'}</span></a></li>`; }).join('')}</ul>`).join('')}</div></section>`;
  };

  const nombre = (s) => { const m = String(s).replace(/[−–]/g, '-').replace(/[\s\u00a0\u202f]/g, '').replace(',', '.').match(/^-?\d*\.?\d+/); return m ? parseFloat(m[0]) : NaN; };
  const memeTexte = (s, r) => { const a = String(s).trim().replace(/^[`"'«\s]+|[`"'»\s]+$/g, ''); const h = (x) => x.toUpperCase().replace(/0X|[\s,]/g, ''); return r.some((x) => a === x || (/^[0-9A-Fx ]+$/i.test(x) && h(a) === h(x))); };
  N.outils = { nombre, memeTexte };

  P.exo = (id) => {
    const e = N.items[id]; if (!e || e.genre !== 'exo') return P.accueil(); const c = ch(e.ch), l = c.exos.slice().sort((a, b) => a.niv - b.niv), sv = l[l.indexOf(e) + 1]; let indice = false; const rep = {};
    vue.innerHTML = `<section class="plaque band"><div class="in">${fil(c, `<a href="#exos-${c.n}">Exercices</a>`)}<h1>${e.t}</h1><p>${['', 'Simple', 'Moyen', 'Difficile'][e.niv]}${e.src ? ' · ' + e.src : ''} · p. ${e.pg}</p></div></section><section class="band"><div class="in" style="max-width:860px"><div style="font-size:18px">${e.txt.startsWith('<pre') ? e.txt : `<p>${e.txt}</p>`}</div>${e.don ? `<div class="don"><b>Données</b><ul>${e.don.map((x) => `<li>${x}</li>`).join('')}</ul></div>` : ''}<form id="fe" novalidate>${e.parts.map((p, i) => `<div class="part" data-p="${i}">${champ(p, i)}</div>`).join('')}<div id="in" class="retour moyen" hidden></div><div class="row" id="ac"><button class="plein">Vérifier</button>${e.ind ? '<button type="button" id="bi">Un indice</button>' : ''}<button type="button" id="bn">Je ne sais pas, montre le corrigé</button></div></form><div id="fi" aria-live="polite"></div></div></section>`;
    function champ(p, i) {
      const q = `<div class="lab" id="l${i}">${p.q}</div>`;
      if (p.y === 'num') return `<label for="c${i}">${p.q}</label><div class="num"><input type="text" inputmode="text" id="c${i}" autocomplete="off"><span>${p.u || ''}</span></div>`;
      if (p.y === 'texte') return `<label for="c${i}">${p.q}</label><input type="text" class="mono" id="c${i}" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" style="max-width:420px">`;
      if (p.y === 'choix') return q + `<div class="choix" role="radiogroup" aria-labelledby="l${i}">${N.melange(p.a.map((_, j) => j)).map((j) => `<button type="button" role="radio" aria-checked="false" data-i="${j}">${p.a[j]}</button>`).join('')}</div>`;
      if (p.y === 'multi') return q + `<div class="crit">${N.melange(p.a.map((_, j) => j)).map((j) => `<label for="c${i}-${j}"><input type="checkbox" id="c${i}-${j}" data-i="${j}"> <span>${p.a[j][0]}</span></label>`).join('')}</div>`;
      if (p.y === 'assoc') return q + p.items.map((x, j) => `<div class="as"><label for="c${i}-${j}">${x[0]}</label><select id="c${i}-${j}"><option value="">Choisir…</option>${p.ch.map((o) => `<option>${o}</option>`).join('')}</select></div>`).join('');
      if (p.y === 'ordre') return q + `<p class="mut pt" style="margin:0 0 8px">Appuie sur les étapes dans l’ordre. Appuie encore pour retirer.</p><ol class="ord rang" aria-label="Ton ordre"></ol><ul class="ord pool">${N.melange(p.r.map((_, j) => j)).map((j) => `<li><button type="button" data-i="${j}">${p.r[j]}</button></li>`).join('')}</ul>`;
      return `<label for="c${i}">${p.q}</label><textarea id="c${i}" class="mono" spellcheck="false" placeholder="Écris ici, ou sur papier"></textarea>`;
    }
    e.parts.forEach((p, i) => { const z = $(`[data-p="${i}"]`); if (p.y === 'choix') $$('.choix button', z).forEach((b) => b.addEventListener('click', () => { rep[i] = +b.dataset.i; $$('.choix button', z).forEach((x) => x.setAttribute('aria-checked', x === b)); })); if (p.y === 'ordre') { rep[i] = []; const po = $('.pool', z), ra = $('.rang', z); $$('button', z).forEach((b) => b.addEventListener('click', () => { const j = +b.dataset.i, li = b.parentNode; if (li.parentNode === po) { ra.append(li); rep[i].push(j); } else { po.append(li); rep[i] = rep[i].filter((x) => x !== j); } b.focus(); })); } });
    if (e.ind) $('#bi').addEventListener('click', () => { indice = true; $('#in').hidden = false; $('#in').innerHTML = `<b>Indice.</b> ${e.ind}`; $('#bi').disabled = true; });
    const corrige = (passe) => {
      const notes = e.parts.map((p, i) => {
        const z = $(`[data-p="${i}"]`); let n = 0, plus = ''; $$('input,select,textarea,button', z).forEach((x) => (x.disabled = true));
        if (p.y === 'num') { const v = nombre($('#c' + i).value); n = Number.isFinite(v) && Math.abs(v - p.r) <= p.tol + 1e-9 ? 1 : 0; }
        if (p.y === 'texte') n = memeTexte($('#c' + i).value, p.r) ? 1 : 0;
        if (p.y === 'choix') { n = rep[i] === 0 ? 1 : 0; $$('.choix button', z).forEach((b) => { if (+b.dataset.i === 0) b.classList.add('bon'); else if (+b.dataset.i === rep[i]) b.classList.add('faux'); }); }
        if (p.y === 'multi') { const ok = p.a.filter((x, j) => $(`#c${i}-${j}`).checked === !!x[1]).length; n = ok === p.a.length ? 1 : Math.max(0, (ok / p.a.length) * 2 - 1); $$('.crit label', z).forEach((l) => { const j = +$('input', l).dataset.i; if (p.a[j][1]) l.style.color = 'var(--vert)'; }); }
        if (p.y === 'assoc') { let ok = 0; p.items.forEach((x, j) => { const s = $(`#c${i}-${j}`); const b = s.value === x[1]; if (b) ok++; s.style.borderColor = b ? 'var(--vert)' : 'var(--rouge)'; s.style.background = b ? 'var(--vertc)' : 'var(--rougec)'; if (!b) { s.insertAdjacentHTML('afterend', `<span style="grid-column:-2/-1;font-weight:700;color:var(--vert)">${x[1]}</span>`); } }); n = ok / p.items.length; }
        if (p.y === 'ordre') { n = rep[i].length === p.r.length && rep[i].every((x, j) => x === j) ? 1 : 0; }
        if (p.y === 'libre') { z.insertAdjacentHTML('beforeend', `<div class="sol">${p.sol}</div>${passe ? '' : `<div class="crit" style="margin-top:10px"><b>Compare, puis coche ce que ta réponse contient :</b>${p.crit.map((x, j) => `<label for="k${i}-${j}"><input type="checkbox" id="k${i}-${j}"> <span>${x}</span></label>`).join('')}</div>`}`); return null; }
        z.insertAdjacentHTML('beforeend', `<p class="verd ${n === 1 ? 'bon' : 'faux'}">${n === 1 ? 'Juste' : n > 0 ? 'En partie juste' : 'À revoir'}</p><div class="sol"><p>${p.sol}</p></div>`); return n;
      });
      const fin = () => { const tt = notes.map((n, i) => (n === null ? (passe ? 0 : $$(`[id^="k${i}-"]`).filter((x) => x.checked).length / e.parts[i].crit.length) : n)); const note = passe ? 0 : tt.reduce((a, b) => a + b, 0) / tt.length; N.noter(e.id, note, note >= 0.99 && !indice ? 2 : 1); maj(); $$('.crit input').forEach((x) => (x.disabled = true)); $('#fi').innerHTML = `<div class="retour ${note >= 0.99 ? 'bon' : note >= 0.5 ? 'moyen' : 'faux'}" style="margin-top:16px"><b class="t">${passe ? 'Corrigé lu. Il reviendra dans ta révision.' : note >= 0.99 ? 'Exercice réussi.' : 'Réussi à ' + Math.round(note * 100) + ' %.'}</b><p>${note >= 0.99 ? '' : `<a href="${lien(N.st[e.s])}">Revoir l’étape ${e.s}, ${N.st[e.s].t}</a>`}</p></div><div class="row">${sv ? `<a class="btn plein" href="#exo-${sv.id}">Suivant : ${sv.t}</a>` : `<a class="btn plein" href="#bilan-${c.n}">Voir mon bilan</a>`}<button type="button" id="rc">Recommencer</button><a class="btn" href="#exos-${c.n}">Tous les exercices</a></div>`; $('#rc').addEventListener('click', aller); $('#fi').scrollIntoView({ block: 'nearest' }); };
      $('#ac').hidden = true; if (notes.includes(null) && !passe) { $('#fi').innerHTML = '<div class="row" style="margin-top:16px"><button type="button" class="plein" id="en">Enregistrer mon résultat</button></div>'; $('#en').addEventListener('click', fin); } else fin();
    };
    $('#fe').addEventListener('submit', (x) => { x.preventDefault(); corrige(false); }); $('#bn').addEventListener('click', () => corrige(true));
  };

  /* ---------- bilan ---------- */
  P.bilan = (n) => {
    const act = n ? +n : (() => { const l = Object.entries(N.etat.rep).filter(([id]) => N.items[id]).sort((a, b) => b[1].j - a[1].j); const v = {}; l.forEach(([id]) => (v[N.items[id].ch] = (v[N.items[id].ch] || 0) + 1)); return +(Object.entries(v).sort((a, b) => b[1] - a[1])[0] || [1])[0]; })();
    const c = ch(act); if (!c) return P.accueil(); const k = N.comptes(act); const g = [[], [], [], [], []]; c.st.forEach((s) => { const m = N.maitrise(s.id); g[m.s].push([s, m]); }); const gagne = k.st === k.stT && k.q === k.qT && k.qOk / k.qT >= 0.8;
    vue.innerHTML = `<section class="plaque band c${act}"><div class="in"><div class="fil"><a href="#accueil">Plan</a> › Bilan</div><h1>${N.etat.nom ? 'Le bilan de ' + N.esc(N.etat.nom) : 'Mon bilan'}</h1><div class="row" role="group" aria-label="Chapitre">${N.chapitres.map((x) => `<a class="btn" href="#bilan-${x.n}"${x.n === act ? ' aria-current="page" style="background:#ffb400"' : ''}>Ligne ${x.n}</a>`).join('')}</div></div></section>
      <section class="band c${act}"><div class="in deux"><div>${gagne ? `<div class="badge"><svg viewBox="0 0 92 92" aria-hidden="true"><circle cx="46" cy="46" r="42" fill="var(--l)" stroke="#111418" stroke-width="5"/><path d="M4 46h84" stroke="#111418" stroke-width="28"/><text x="46" y="53" text-anchor="middle" font-size="18" fill="#fff">Terminus</text><text x="46" y="27" text-anchor="middle" font-size="19" fill="#fff">${act}</text></svg><div><h3>Terminus de la ligne ${act}</h3><p style="margin:0">Toutes les étapes faites, et au moins 80 % au QCM.</p></div></div>` : ''}
      <h2 style="margin-bottom:10px">${c.t}</h2><div class="chif"><div><b>${k.st}/${k.stT}</b><span>étapes faites</span></div><div><b>${k.qOk}/${k.qT}</b><span>justes au QCM</span></div><div><b>${k.eOk}/${k.eT}</b><span>exercices réussis</span></div></div>
      ${[2, 3, 1, 4, 0].filter((s) => g[s].length).map((s) => `<h3 style="margin:18px 0 4px">${N.STATUTS[s]}</h3><ul class="liste">${g[s].map(([x, m]) => `<li><a class="lg" href="${lien(x)}"><span style="width:38px">${rond(s, x.i + 1)}</span><span><b>${x.t}</b>${m.piege ? '<small>Une réponse fausse, donnée comme sûre</small>' : ''}</span></a></li>`).join('')}</ul>`).join('')}</div>
      <div><h2 style="margin-bottom:10px">À partager</h2>${N.envoi.possible ? `<div class="don"><label class="accord" style="margin:0"><input type="checkbox" id="pa"${N.etat.partage === true ? ' checked' : ''}><span>${ACCORD}</span></label><p id="ee" role="status" style="margin:8px 0 0;font-weight:700"></p></div>` : ''}${N.etat.nom ? '' : '<label for="nb">Ton prénom</label><input type="text" id="nb" maxlength="30" style="margin:6px 0 14px">'}<label for="mot">Ce que je n’ai pas compris, avec mes mots</label><textarea id="mot" maxlength="280" style="margin:6px 0 14px" placeholder="Exemple : je confonds R1 et R2 dans le diviseur."></textarea><div class="row" style="margin-bottom:14px"><button type="button" class="plein" id="cp">Copier mon bilan</button><a class="btn" id="wa" target="_blank" rel="noopener">Ouvrir WhatsApp</a></div><div class="bil" id="tx" tabindex="0" aria-label="Texte du bilan"></div><p class="mut pt" style="margin-top:10px">Le lien de la fin contient tes résultats des quatre chapitres. Ne le coupe pas.</p></div></div></section>`;
    const mj = () => { const t = N.texteBilan(act); $('#tx').textContent = t; $('#wa').href = 'https://wa.me/?text=' + encodeURIComponent(t); }; $('#mot').value = N.etat.mots[act] || ''; $('#mot').addEventListener('input', (e) => { N.etat.mots[act] = e.target.value; N.sauver(); mj(); }); const nb = $('#nb'); if (nb) nb.addEventListener('input', () => { N.etat.nom = nb.value.trim(); N.sauver(); mj(); }); mj();
    if ($('#ee')) { const ee = () => { const x = $('#ee'); if (x) x.textContent = texteEnvoi(); }; ee(); N.envoi.suivre(ee); $('#pa').addEventListener('change', (e) => { partager(e.target.checked); ee(); }); }
    $('#cp').addEventListener('click', async () => { const t = $('#tx').textContent; try { await navigator.clipboard.writeText(t); toast('Bilan copié. Colle-le dans WhatsApp.'); } catch (x) { const r = document.createRange(); r.selectNodeContents($('#tx')); const s = getSelection(); s.removeAllRanges(); s.addRange(r); let ok = false; try { ok = document.execCommand('copy'); } catch (y) {} toast(ok ? 'Bilan copié. Colle-le dans WhatsApp.' : 'Texte sélectionné : copie-le avec un appui long.'); } });
  };

  /* ---------- révision espacée ---------- */
  P.revision = () => {
    const l = N.aReviser(), q = l.filter((id) => N.items[id].genre !== 'exo'), x = l.filter((id) => N.items[id].genre === 'exo'); const fait = Object.keys(N.etat.rep).length;
    vue.innerHTML = `<section class="plaque band c1" style="background:var(--noir)"><div class="in"><div class="fil"><a href="#accueil">Plan</a> › Révision</div><h1>Révision du jour</h1><p>Une réponse sûre et juste revient après 1, 3, 7, 16, puis 35 jours. Une erreur revient tout de suite.</p></div></section><section class="qz band c1"><div class="in" id="zr"></div></section>`; const z = $('#zr');
    const exo = () => (x.length ? `<h3 style="margin:22px 0 6px">Exercices à refaire</h3><ul class="liste">${x.map((id) => `<li><a class="lg" href="#exo-${id}"><span class="rond c${N.items[id].ch}" style="background:var(--l)">${N.items[id].ch}</span><span><b>${N.items[id].t}</b><small>${N.st[N.items[id].s].t}</small></span></a></li>`).join('')}</ul>` : '');
    if (!fait) { z.innerHTML = '<h2>Rien à réviser pour l’instant</h2><p style="margin-top:10px">Fais une première étape. Tes erreurs viendront ici toutes seules.</p><a class="btn plein" href="#station-1-1">Commencer par l’étape 1.1</a>'; return; }
    if (!q.length) { const p = Math.min(...Object.values(N.etat.rep).map((r) => r.du)) - N.jour(); z.innerHTML = `<h2>${x.length ? 'Il reste des exercices' : 'Tout est à jour'}</h2>${x.length ? '' : `<p style="margin-top:10px">Prochaine révision ${p <= 1 ? 'demain' : 'dans ' + p + ' jours'}.</p>`}${exo()}`; return; }
    z.innerHTML = `<h2>${q.length} question${q.length > 1 ? 's' : ''} à revoir</h2><p style="margin:10px 0 16px">Par paquets de dix au maximum, tous chapitres mélangés.</p><button type="button" class="plein" id="go">Commencer</button>${exo()}`; $('#go').addEventListener('click', () => enchainer(z, N.melange(q.slice(0, 10)), (b, t) => { const r = N.aReviser().length; z.innerHTML = `<h2 tabindex="-1">${b} juste${b > 1 ? 's' : ''} sur ${t}</h2><p style="margin:10px 0 16px">${r ? 'Encore ' + r + ' à revoir.' : 'Révision terminée pour aujourd’hui.'}</p><div class="row">${r ? '<button type="button" class="plein" id="en">Continuer</button>' : ''}<a class="btn" href="#accueil">Retour au plan</a></div>`; const e = $('#en'); if (e) e.addEventListener('click', aller); }));
  };

  /* ---------- atelier ---------- */
  P.atelier = (x) => { const T = [['chaine', 'La chaîne vivante'], ['assemble', 'Assemble ta chaîne'], ['froid', 'La chambre froide']]; const a = T.find((t) => t[0] === x) || T[1];
    vue.innerHTML = `<section class="plaque band c1" style="background:var(--noir)"><div class="in"><div class="fil"><a href="#accueil">Plan</a> › Atelier</div><h1>L’atelier</h1><p>Pour relier les quatre chapitres entre eux.</p><div class="row">${T.map((t) => `<a class="btn" href="#atelier-${t[0]}"${t === a ? ' aria-current="page" style="background:#ffb400"' : ''}>${t[1]}</a>`).join('')}</div></div></section><section class="band c1"><div class="in" id="za"></div></section>`;
    if (a[0] === 'chaine') { $('#za').innerHTML = '<div class="jeu" style="max-width:640px;margin:0 auto" id="zc"></div>'; arrets.push(N.monter($('#zc'), 'chaine', 'La chaîne du TP4, du capteur à l’écran, puis de l’écran à la LED.')); } else arrets.push(N.ateliers[a[0]]($('#za'))); };

  /* ---------- cas d'étude (js/cas.js) ---------- */
  P.cas = (...a) => N.pageCas(vue, a, { arrets, rond, maj });

  /* ---------- routage ---------- */
  const maj = () => { const r = N.aReviser().length, e = $('#nrev'); e.hidden = !r; e.textContent = r > 99 ? '99+' : r; e.setAttribute('aria-label', r + ' à réviser'); };
  let premier = true;
  function aller() {
    stop(); const h = decodeURIComponent(location.hash.slice(1)) || 'accueil'; if (h === 'vue') return; const [r, ...a] = h.split('-'); (P[r] || P.accueil)(...a);
    vue.className = /^(ligne|station|qcm|exos)$/.test(r) && a[0] ? 'c' + a[0] : r === 'exo' && a[0] ? 'c' + a[0][0] : r === 'cas' ? 'ck' : '';
    const act = { revision: 'revision', atelier: 'atelier', cas: 'cas', bilan: 'bilan' }[r] || 'accueil'; $$('.haut nav a').forEach((x) => (x.dataset.n === act ? x.setAttribute('aria-current', 'page') : x.removeAttribute('aria-current')));
    const t = $('h1', vue); document.title = (r === 'accueil' || !t ? '' : t.textContent + ' · ') + 'IoT ensemble'; maj(); if (!premier) { scrollTo(0, 0); if (t) { t.tabIndex = -1; t.style.outline = 'none'; t.style.boxShadow = 'none'; t.focus({ preventScroll: true }); } } premier = false;
  }
  addEventListener('hashchange', aller); let sur = 0;
  $('#raz').addEventListener('click', (e) => { const b = e.currentTarget; if (Date.now() - sur < 5000) { N.effacer(); sur = 0; b.textContent = 'Effacer ma progression'; toast('Progression effacée.'); location.hash === '#accueil' || !location.hash ? aller() : (location.hash = '#accueil'); return; } sur = Date.now(); b.textContent = 'Tout effacer ? Appuie encore pour confirmer'; setTimeout(() => (b.textContent = 'Effacer ma progression'), 5000); });
  aller();
})();
