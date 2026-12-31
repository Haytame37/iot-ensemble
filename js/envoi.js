/* Partage automatique : après chaque réponse, envoie le dernier état à la feuille de résultats.
   Seulement si la personne a accepté. Sans connexion, on garde tout et on réessaie. */
(function () {
  'use strict';
  const N = window.NOYAU, URL_ENVOI = window.IOT_ENVOI || ''; const brut = N.sauver; let minuteur = 0, encours = false, essais = 0; const suivre = [];
  const E = (N.envoi = { possible: /^https?:\/\//.test(URL_ENVOI), etat: 'attente' });
  E.actif = () => E.possible && N.etat.partage === true && !!N.etat.nom;
  E.suivre = (f) => { suivre.length = 0; suivre.push(f); };
  const dire = (x) => { E.etat = x; suivre.forEach((f) => f()); };
  const signature = () => { const o = N.resume(); delete o.j; return JSON.stringify(o); };
  const enAttente = () => E.actif() && signature() !== N.etat.envoye;
  const corps = () => {
    if (!N.etat.ident) { const o = new Uint8Array(8); crypto.getRandomValues(o); N.etat.ident = 'p' + [...o].map((x) => x.toString(16).padStart(2, '0')).join(''); brut(); }
    const m = N.stations.map((s) => [s, N.maitrise(s.id).s]);
    return JSON.stringify({ id: N.etat.ident, nom: N.etat.nom, code: N.coder(), acquis: m.filter((x) => x[1] === 4).length, revoir: m.filter((x) => x[1] === 2).map((x) => x[0].id + ' ' + x[0].t).join(' ; '), flou: Object.entries(N.etat.mots).filter((x) => x[1].trim()).map((x) => 'Ch. ' + x[0] + ' : ' + x[1].trim()).join(' | ') });
  };
  const plus = (ms) => { clearTimeout(minuteur); minuteur = setTimeout(E.maintenant, ms); };
  E.maintenant = async () => {
    clearTimeout(minuteur); if (encours || !enAttente()) return; encours = true; const s = signature(); let ok = false;
    try { const r = await fetch(URL_ENVOI, { method: 'POST', credentials: 'omit', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: corps() }); ok = (await r.json()).ok === true; } catch (e) {}
    encours = false;
    if (ok) { essais = 0; N.etat.envoye = s; N.etat.envoyeA = Date.now(); brut(); dire('fait'); if (enAttente()) plus(3000); } else { essais++; dire('echec'); plus(Math.min(120000, 5000 * 2 ** Math.min(essais, 5))); }
  };
  N.sauver = () => { const r = brut(); if (enAttente()) plus(2500); return r; };
  if (!E.possible) return;
  addEventListener('online', () => { essais = 0; E.maintenant(); });
  /* page fermée juste après une réponse : le navigateur envoie quand même ; au retour, on vérifie */
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && !encours && enAttente() && navigator.sendBeacon) navigator.sendBeacon(URL_ENVOI, new Blob([corps()], { type: 'text/plain;charset=utf-8' })); else if (document.visibilityState === 'visible') E.maintenant(); });
  addEventListener('load', () => plus(1500));
})();
