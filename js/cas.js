/* Pages des cas d'étude : #cas, #cas-campus, #cas-campus-3…
   Une question = la lire, s'entraîner, puis écrire sa réponse et comparer. */
(function () {
  'use strict';
  const N = window.NOYAU; const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const cle = (c, i) => c.id + '.' + (i + 1);
  const lire = (k) => (N.etat.cas = N.etat.cas || {})[k];
  const ecrire = (k, o) => { lire(k); N.etat.cas[k] = Object.assign(N.etat.cas[k] || {}, o); return N.sauver(); };
  const statut = (k) => { const r = lire(k); return !r ? 0 : N.casStatut(r.d); };
  const marque = (c, look) => c.e.replace(/\[(\w+):([^\]]+)\]/g, (_, k, t) => (look.includes(k) ? `<mark>${t}</mark>` : t));
  const fil = (c, i) => `<div class="fil"><a href="#accueil">Plan</a> › ${c ? '<a href="#cas">Cas d’étude</a>' : 'Cas d’étude'}${c ? ' › ' + (i === undefined ? c.t : `<a href="#cas-${c.id}">${c.t}</a>`) : ''}</div>`;
  const revoir = (l) => (l || []).map((id) => { const s = N.st[id]; return s ? `<a href="#station-${id.replace('.', '-')}">Étape ${id}, ${s.t}</a> (ch. ${s.ch}, p. ${s.pg})` : ''; }).join('<br>');
  const faits = (c) => c.q.filter((_, i) => { const r = lire(cle(c, i)); return r && Number.isFinite(r.d); }).length;
  const suivante = (c) => c.q.findIndex((_, i) => { const r = lire(cle(c, i)); return !(r && Number.isFinite(r.d)); });

  /* ---------- activités : chacune appelle fin(note) une seule fois, note = réussite du premier coup ---------- */
  const A = {};
  A.tri = (el, a, fin) => {
    const l = N.melange(a.items.map((_, j) => j)); let reste = l.length, bon = 0;
    el.innerHTML = l.map((j) => `<div class="tr" data-j="${j}"><p class="tx" id="t${j}">${a.items[j][0]}</p><div class="bt" role="group" aria-labelledby="t${j}">${a.cats.map((c, n) => `<button type="button" data-n="${n}" aria-pressed="false">${c}</button>`).join('')}</div><p class="rs" aria-live="polite"></p></div>`).join('');
    $$('.tr', el).forEach((z) => { const [, r, p] = a.items[+z.dataset.j]; let faux = 0, clos = false; $$('button', z).forEach((b) => b.addEventListener('click', () => {
      if (clos) return; const juste = +b.dataset.n === r;
      if (!juste) { faux++; b.classList.add('non'); b.disabled = true; if (faux < Math.min(2, a.cats.length - 1)) { $('.rs', z).textContent = 'Pas celui-là. Réessaie.'; return; } }
      clos = true; if (!faux) bon++; $$('button', z).forEach((x) => { if (+x.dataset.n === r) { x.classList.add('oui'); x.setAttribute('aria-pressed', 'true'); } else x.hidden = !x.classList.contains('non'); });
      $('.rs', z).innerHTML = `<b>${!faux ? 'Oui.' : juste ? 'Oui, cette fois.' : 'C’était « ' + a.cats[r] + ' ».'}</b> ${p}`; if (!--reste) fin(bon / l.length);
    })); });
  };
  A.assoc = (el, a, fin) => {
    const ch = N.melange(a.ch); let essai = 0, note = 0;
    el.innerHTML = `<form novalidate>${a.items.map((x, j) => `<div class="as2"><label for="s${j}">${x[0]}</label><select id="s${j}"><option value="">Choisir…</option>${ch.map((o) => `<option>${o}</option>`).join('')}</select><p class="rs"></p></div>`).join('')}<div class="row"><button class="plein">Vérifier</button><span class="ms" role="status"></span></div></form>`;
    $('form', el).addEventListener('submit', (e) => { e.preventDefault(); const z = $$('.as2', el); if (z.some((d) => !$('select', d).value)) { $('.ms', el).textContent = 'Il en reste à choisir.'; return; }
      essai++; let ok = 0; z.forEach((d, j) => { const s = $('select', d), b = s.value === a.items[j][1]; if (b) ok++; s.className = b ? 'oui' : 'non'; if (b || essai > 1) { s.disabled = true; $('.rs', d).innerHTML = (b ? '' : `<b>C’était : ${a.items[j][1]}.</b> `) + a.items[j][2]; } else $('.rs', d).textContent = 'Pas celui-là.'; });
      if (essai === 1) note = ok / z.length; if (ok === z.length || essai > 1) { $('.row', el).hidden = true; fin(note); } else $('.ms', el).textContent = `${ok} sur ${z.length}. Corrige les rouges, puis vérifie encore.`; });
  };
  A.multi = (el, a, fin) => {
    const l = N.melange(a.a.map((_, j) => j));
    el.innerHTML = `<form novalidate><div class="crit">${l.map((j) => `<label><input type="checkbox" data-j="${j}"> <span>${a.a[j][0]}<span class="rs"></span></span></label>`).join('')}</div><div class="row"><button class="plein">Vérifier</button></div></form>`;
    $('form', el).addEventListener('submit', (e) => { e.preventDefault(); let ok = 0; $$('input', el).forEach((x) => { const [, r, p] = a.a[+x.dataset.j], b = x.checked === !!r; if (b) ok++; x.disabled = true; const q = x.closest('label'); q.classList.add(b ? 'oui' : 'non'); $('.rs', q).innerHTML = ` <b>${r ? 'À prendre.' : 'À laisser.'}</b> ${p}`; }); $('.row', el).hidden = true; fin(Math.max(0, (ok / l.length) * 2 - 1)); });
  };
  A.choix = (el, a, fin) => {
    el.innerHTML = `<div class="choix" role="group">${N.melange(a.a.map((_, j) => j)).map((j) => `<button type="button" data-i="${j}">${a.a[j]}</button>`).join('')}</div><div aria-live="polite"></div>`;
    $$('button', el).forEach((b) => b.addEventListener('click', () => { const i = +b.dataset.i; $$('button', el).forEach((x) => { x.disabled = true; if (+x.dataset.i === 0) x.classList.add('bon'); else if (x === b) x.classList.add('faux'); }); el.lastElementChild.innerHTML = `<div class="retour ${i ? 'faux' : 'bon'}"><b class="t">${i ? 'Non.' : 'Oui.'}</b><p>${a.e}</p></div>`; fin(i ? 0 : 1); }));
  };
  A.ordre = (el, a, fin) => {
    let rang = [], essai = 0; const n = a.r.length;
    el.innerHTML = `<p class="mut pt" style="margin:0 0 8px">Appuie dans l’ordre. Appuie encore pour retirer.</p><ol class="ord rang" aria-label="Ton ordre"></ol><ul class="ord pool">${N.melange(a.r.map((_, j) => j)).map((j) => `<li><button type="button" data-i="${j}">${a.r[j]}</button></li>`).join('')}</ul><div class="row"><button type="button" class="plein" data-v>Vérifier</button><span class="ms" role="status"></span></div><div aria-live="polite"></div>`;
    const po = $('.pool', el), ra = $('.rang', el);
    $$('[data-i]', el).forEach((b) => b.addEventListener('click', () => { const j = +b.dataset.i, li = b.parentNode; b.classList.remove('non', 'oui'); if (li.parentNode === po) { ra.append(li); rang.push(j); } else { po.append(li); rang = rang.filter((x) => x !== j); } b.focus(); }));
    const bonne = (j, p) => j === p || (a.libre || []).some((g) => g.includes(j) && g.includes(p));
    $('[data-v]', el).addEventListener('click', () => { if (rang.length < n) { $('.ms', el).textContent = 'Place toutes les étapes.'; return; } essai++; const ok = rang.filter(bonne).length; $$('button', ra).forEach((b, p) => b.classList.add(bonne(+b.dataset.i, p) ? 'oui' : 'non'));
      if (ok < n && essai < 2) { $('.ms', el).textContent = `${ok} à la bonne place sur ${n}. Déplace les rouges.`; return; }
      $$('[data-i]', el).forEach((b) => (b.disabled = true)); $('[data-v]', el).parentNode.hidden = true; el.lastElementChild.innerHTML = `<div class="retour ${ok === n ? 'bon' : 'faux'}"><b class="t">${ok === n ? 'C’est le bon ordre.' : 'Le bon ordre :'}</b>${ok === n ? '' : `<ol>${a.r.map((x) => `<li>${x}</li>`).join('')}</ol>`}<p>${a.e}</p></div>`; fin(ok === n && essai === 1 ? 1 : ok === n ? 0.5 : 0); });
  };
  N.casNombre = (s, r) => { const t = String(s).trim(); const v = N.outils.nombre(/^\d{1,3}([.,]\d{3})+(?!\d)/.test(t) && r >= 1000 ? t.replace(/[.,]/g, '') : t); return v; };
  A.num = (el, a, fin) => {
    let i = 0, bon = 0; el.innerHTML = (a.avant || '') + '<div class="nb"></div>'; const z = $('.nb', el);
    const pas = (foc) => { const c = a.champs[i]; let essai = 0; const f = document.createElement('form'); f.noValidate = true; f.className = 'chp'; f.innerHTML = `<label for="n${i}">${c.q}</label><div class="num"><input type="text" inputmode="decimal" id="n${i}" autocomplete="off"><span>${c.u}</span><button class="plein">Vérifier</button></div><p class="rs" aria-live="polite"></p>`; z.append(f); const x = $('input', f); if (foc) x.focus({ preventScroll: true });
      f.addEventListener('submit', (e) => { e.preventDefault(); const v = N.casNombre(x.value, c.r); if (!Number.isFinite(v)) { $('.rs', f).textContent = 'Écris un nombre.'; return; } const ok = Math.abs(v - c.r) <= c.tol + 1e-9; essai++;
        if (!ok && essai < 2) { x.className = 'non'; $('.rs', f).innerHTML = `<b>Pas encore.</b> ${c.ind}`; x.select(); return; }
        if (ok && essai === 1) bon++; x.className = ok ? 'oui' : 'non'; x.disabled = true; $('button', f).hidden = true; $('.rs', f).innerHTML = `<b>${ok ? 'Juste.' : 'Voici le calcul.'}</b> ${c.sol}`; i++; if (i < a.champs.length) pas(true); else fin(bon / a.champs.length); }); };
    pas(false);
  };
  N.casActivites = A;

  /* ---------- une question ---------- */
  const question = (vue, c, i, o) => {
    const q = c.q[i], k = cle(c, i), r = lire(k) || {}; const seul = c.id === 'ferme'; const sv = c.q[i + 1];
    const aide = `<h3>En clair</h3><p>${q.clair}</p><h3>Où regarder</h3><p>${q.ou}</p>`;
    const rappel = `<h3>Rappel</h3><p>${q.rap}</p>${q.rv ? `<p class="pt">${revoir(q.rv)}</p>` : ''}${q.hors ? `<p class="hors">${q.hors}</p>` : ''}`;
    vue.innerHTML = `<section class="plaque band ck"><div class="in">${fil(c, i)}<h1>${i + 1}. ${q.t}</h1><ol class="rail" aria-label="Questions">${c.q.map((x, j) => `<li><a href="#cas-${c.id}-${j + 1}"${j === i ? ' aria-current="step"' : ''} aria-label="Question ${j + 1}, ${x.t} : ${N.STATUTS[statut(cle(c, j))]}" title="${x.t}"><b>${j + 1}</b></a></li>`).join('')}</ol></div></section>
      <section class="band"><div class="in lect"><div><p class="prof"><small>La question, mot pour mot</small>${q.prof}</p>${seul ? `<details id="ai"><summary>Je bloque sur la question</summary>${aide}</details><details><summary>Un rappel du cours</summary>${rappel}</details>` : aide + rappel}</div>
      <div class="enon" id="en"><h2>L’énoncé</h2><p>${marque(c, seul ? [] : q.look)}</p>${q.look.length ? '' : '<p class="mut pt">Rien de nouveau à y chercher pour cette question.</p>'}</div></div></section>
      <section class="band qz"><div class="in"><h2>À toi</h2>${q.sch ? `<div class="jeu" id="sc"></div>` : ''}<div id="acts"></div><div id="bl" aria-live="polite"></div></div></section>
      <section class="band"><div class="in copie"><h2>Ta réponse, comme sur la copie</h2><label for="tx">Écris-la avec tes mots, même trois lignes. Ensuite, compare.</label><textarea id="tx" maxlength="3000" rows="6"></textarea><p class="mut pt">Ton texte reste dans ce navigateur. Il n’est envoyé à personne.</p><div class="row"><button type="button" class="plein" id="cp">Comparer avec une réponse possible</button></div><div id="rp"></div><div class="row fin">${sv ? `<a class="btn" href="#cas-${c.id}-${i + 2}">Question ${i + 2} : ${sv.t}</a>` : `<a class="btn" href="#cas-${seul ? 'campus' : 'ferme'}">${seul ? 'Revoir le campus' : 'Passer à la ferme, à toi de jouer'}</a>`}<a class="btn" href="#cas-${c.id}">Toutes les questions</a></div></div></section>`;
    if (q.sch) o.arrets.push(N.monter($('#sc'), q.sch[0], q.sch[1]));
    const ai = $('#ai'); if (ai) ai.addEventListener('toggle', () => { $('#en p').innerHTML = marque(c, ai.open ? q.look : []); });
    /* activités : la suivante apparaît quand la précédente est finie */
    const notes = []; const t = q.act.length;
    const poser = (j) => { const a = q.act[j], d = document.createElement('div'); d.className = 'acti'; d.innerHTML = `<h3 tabindex="-1">${t > 1 ? `<small>${j + 1} sur ${t}</small>` : ''}${a.q}</h3><div class="corps"></div>`; $('#acts').append(d); let clos = false;
      A[a.y]($('.corps', d), a, (note) => { if (clos) return; clos = true; notes.push(note); if (j + 1 < t) { poser(j + 1); return; } const m = notes.reduce((x, y) => x + y, 0) / t; ecrire(k, { d: Math.round(m * 100) / 100 }); o.maj(); $('#bl').innerHTML = `<div class="retour ${m >= 0.8 ? 'bon' : m >= 0.5 ? 'moyen' : 'faux'}"><b class="t">${Math.round(m * 100)} % du premier coup.</b><p>${m >= 0.8 ? 'Tu peux écrire ta réponse, juste en dessous.' : m >= 0.5 ? 'L’essentiel est là. Relis les lignes rouges, puis écris ta réponse.' : 'Relis les explications, recommence, puis écris ta réponse.'}</p></div><div class="row"><button type="button" id="rc">Recommencer l’entraînement</button></div>`; $('#rc').addEventListener('click', () => { notes.length = 0; $('#acts').innerHTML = ''; $('#bl').innerHTML = ''; poser(0); $('#acts h3').focus(); }); }); };
    poser(0);
    /* texte personnel : enregistré ici seulement, sans déclencher d'envoi */
    const tx = $('#tx'); tx.value = r.t || ''; let att = 0; const garder = () => { clearTimeout(att); ecrire(k, { t: tx.value }); }; tx.addEventListener('input', () => { clearTimeout(att); att = setTimeout(garder, 400); }); tx.addEventListener('blur', garder); o.arrets.push(() => { if (tx.value !== ((lire(k) || {}).t || '')) garder(); });
    $('#cp').addEventListener('click', (e) => { e.currentTarget.parentNode.hidden = true; $('#rp').innerHTML = `<div class="sol dit"><h3 tabindex="-1">Une réponse possible</h3>${q.dit}</div>${q.plus ? `<div class="phrase"><b>Pour aller plus loin</b><p>${q.plus}</p></div>` : ''}<div class="crit"><b>Est-ce que ta réponse contient ça ?</b>${q.crit.map((x) => `<label><input type="checkbox"> <span>${x}</span></label>`).join('')}</div>`; $('#rp h3').focus({ preventScroll: true }); });
  };

  /* ---------- la page d'un cas ---------- */
  const liste = (c, o) => `<ul class="liste">${c.q.map((q, i) => { const s = statut(cle(c, i)); return `<li><a class="lg" href="#cas-${c.id}-${i + 1}"><span style="width:38px">${o.rond(s, i + 1)}</span><span><b>${q.t}</b><small>${q.prof}</small></span><span class="et s${s}">${s === 1 ? 'Commencé' : N.STATUTS[s]}</span></a></li>`; }).join('')}</ul>`;
  const unCas = (vue, c, o) => { const n = suivante(c), f = faits(c); vue.innerHTML = `<section class="plaque band ck"><div class="in">${fil(c)}<h1>${c.t}</h1><p>${c.sous}. ${c.but}</p><div class="row"><a class="btn jaune" href="#cas-${c.id}-${n < 0 ? 1 : n + 1}">${n < 0 ? 'Refaire depuis le début' : f ? 'Continuer à la question ' + (n + 1) : 'Commencer'}</a><a class="btn" href="reel.html#${c.id}">Voir en vrai, en 3D</a></div></div></section><section class="band"><div class="in lect inv"><div class="enon"><h2>L’énoncé</h2><p>${marque(c, [])}</p><p class="mut pt">Lis-le deux fois. Entoure les nombres et les verbes.</p></div><div><h2 style="margin-bottom:10px">Les ${c.q.length} questions</h2>${liste(c, o)}</div></div></section>`; };

  /* ---------- l'entrée ---------- */
  const entree = (vue, o) => {
    const [a, b] = N.cas; const q = a.q.map((x, i) => [x, [a, i], [b, i < 9 ? i : 10]]); q.splice(9, 0, [b.q[9], null, [b, 9]]);
    vue.innerHTML = `<section class="plaque band ck"><div class="in">${fil()}<h1>Cas d’étude</h1><p>Un client raconte son problème. Tu proposes la solution, et tu dis pourquoi.</p></div></section>
      <section class="band"><div class="in"><div class="deuxcas">${N.cas.map((c) => { const f = faits(c); return `<a class="carteC" href="#cas-${c.id}"><small>${c.sous}</small><b>${c.t}</b><span>${c.but}</span><span class="av">${f ? `${f} question${f > 1 ? 's' : ''} sur ${c.q.length}` : c.q.length + ' questions'}</span></a>`; }).join('')}</div><p class="mut pt" style="margin-top:14px">Deux cas inventés pour s’entraîner : ce n’est pas un sujet officiel. Les prix sont des exemples.</p></div></section>
      <section class="band ck envrai"><div class="in"><h2>L’atelier en vrai</h2><p>Les deux cas en 3D. Tu poses les capteurs, tu coupes Internet, tu mets de la fumée, et tu regardes les messages circuler.</p><div class="deuxcas"><a href="reel.html#campus"><img src="img/atelier-campus.webp" width="960" height="540" alt="" loading="lazy"><b>Entrer dans la salle de classe</b></a><a href="reel.html#ferme"><img src="img/atelier-ferme.webp" width="960" height="540" alt="" loading="lazy"><b>Entrer dans la ferme</b></a></div></div></section>
      <section class="band" style="background:var(--gris)"><div class="in"><div class="scene"><div class="jeu" id="s1"></div><div><h2>Edge, fog ou cloud ?</h2><p style="margin-top:12px">On ne choisit pas pour tout le projet. On choisit <b>pour chaque tâche</b>, avec trois questions, dans cet ordre.</p><ol class="ess"><li>Elle doit réagir même si tout est coupé ? <b>Edge.</b></li><li>Elle réunit plusieurs capteurs, ou doit marcher sans Internet ? <b>Fog.</b></li><li>Elle garde longtemps, ou se consulte de loin ? <b>Cloud.</b></li></ol><p>Si les trois servent, tu écris <b>hybride</b>, avec une raison par niveau.</p><p class="pt">${revoir(['4.1'])}</p></div></div></div></section>
      <section class="band"><div class="in"><div class="scene"><div class="jeu" id="s2"></div><div><h2>Quel matériel pour chaque couche ?</h2><p style="margin-top:12px">Suis le voyage d’<b>une seule mesure</b>, du capteur jusqu’à l’écran. À chaque couche, pose sa question.</p><ul class="ess"><li><b>Perception</b> : je mesure quoi ? j’agis sur quoi ?</li><li><b>Réseau</b> : c’est loin ? il y a du courant ?</li><li><b>Traitement</b> : qui décide ? qui garde ?</li><li><b>Application</b> : qui regarde ? qui commande ?</li></ul><p class="pt">${revoir(['1.5', '1.6'])}</p></div></div></div></section>
      <section class="band" style="background:var(--gris)"><div class="in" style="max-width:900px"><h2>Les questions qui reviennent, en clair</h2><p style="margin:10px 0 16px">Lis la question, dis à voix haute ce qu’elle demande, puis ouvre pour vérifier.</p>${q.map(([x, u, v]) => `<details><summary>${x.prof}</summary><p>${x.clair}</p><p class="pt">S’entraîner : ${u ? `<a href="#cas-campus-${u[1] + 1}">le campus</a> ou ` : ''}<a href="#cas-ferme-${v[1] + 1}">la ferme</a></p></details>`).join('')}
      <h2 style="margin:34px 0 10px">Les petites questions autour</h2>${N.casCourtes.map(([x, y, s]) => `<details><summary>${x}</summary><p>${y}</p><p class="pt">${revoir([s])}</p></details>`).join('')}</div></section>`;
    o.arrets.push(N.monter($('#s1'), 'casTri', 'Où va cette tâche ?')); o.arrets.push(N.monter($('#s2'), 'casTrajet', 'Essaie avec le TP4, que tu connais déjà.'));
  };

  N.pageCas = (vue, [id, n], o) => { const c = N.cas.find((x) => x.id === id); if (!c) return entree(vue, o); const i = parseInt(n, 10) - 1; return c.q[i] ? question(vue, c, i, o) : unCas(vue, c, o); };
  N.casFaits = () => N.cas.reduce((s, c) => s + faits(c), 0);
})();
