/* Schémas animés du chapitre 1 : introduction à l'IoT */
(function () {
  'use strict';
  const S = window.NOYAU.schemas;

  /* La chaîne du TP4, en version plan de métro (accueil et atelier) */
  S.chaine = (k, D) => {
    const { T, L, I } = D;
    const st = [
      ['dht', 60, 292, 'DHT11', 'Le <b>capteur</b> transforme la température de l’air en données. Sans lui, l’ordinateur ne sent rien.', '#station-3-7'],
      ['esp', 60, 172, 'ESP32', 'Le <b>microcontrôleur</b> lit le capteur toutes les 5 secondes, puis envoie la valeur par Wi-Fi.', '#station-2-3'],
      ['broker', 200, 70, 'HiveMQ', 'Le <b>broker</b> MQTT reçoit chaque message et le donne à ceux qui sont abonnés au bon <i>topic</i>.', '#station-4-4'],
      ['red', 340, 172, 'Node-RED', 'Le <b>tableau de bord</b> affiche la température. Son bouton envoie aussi des ordres.', '#station-4-10'],
      ['led', 200, 292, 'LED', 'L’<b>actionneur</b> transforme un ordre en action : ici, de la lumière.', '#station-3-8'],
    ];
    const pic = { dht: I.dht(-25, -25), esp: I.esp(-25, -25), broker: `<path d="M-21-10h42M-21 0h42M-21 10h42" stroke="#111418" stroke-width="4"/><circle cx="12" cy="-10" r="4" fill="#ffb400" stroke="#111418" stroke-width="2"/><circle cx="-10" cy="0" r="4" fill="#ffb400" stroke="#111418" stroke-width="2"/><circle cx="4" cy="10" r="4" fill="#ffb400" stroke="#111418" stroke-width="2"/>`, red: I.pc(-25, -25), led: I.led(-25, -25, 1, 'cl') };
    k.scene(400, 356,
      L('M60 292V172', { c: 'var(--l3)', w: 10 }) + L('M60 172L162 70H200', { c: 'var(--l1)', w: 10 }) + L('M200 70H238L340 172', { c: 'var(--l1)', w: 10 }) + L('M60 172L180 292H200', { c: 'var(--l2)', w: 10 })
      + T(330, 92, '24,0 °C', { s: 24, id: 'val' }) + T(92, 104, 'Wi-Fi', { s: 15, k: 't-m', a: 'end' }) +
      st.map(([id, x, y, n]) => `<g class="clic" data-s="${id}" aria-label="${n}"><circle class="cadre" cx="${x}" cy="${y}" r="39" fill="#fff" stroke="#111418" stroke-width="5"/><g transform="translate(${x} ${y})">${pic[id]}</g>${T(x + (id === 'red' ? 4 : 0), y + (id === 'broker' ? -47 : 60), n, { s: 17, h: 1 })}</g>`).join(''),
      'La chaîne du TP4 : DHT11, ESP32, broker HiveMQ, Node-RED et LED');
    k.svg.querySelector('[data-s=broker] text').setAttribute('y', 22);
    let t = 24, on = false;
    const mesure = () => k.seq(async (s) => {
      t = 22 + Math.random() * 5; const v = t.toFixed(1).replace('.', ',') + ' °C';
      k.dire('Le DHT11 mesure la pièce.'); await s.paquet('M60 292V172', { t: v });
      k.dire('L’ESP32 publie sur le topic <code>etudiantX/dht11/temp</code>.'); await s.paquet('M60 172L162 70H200', { t: v });
      k.dire('HiveMQ transmet le message à l’abonné : Node-RED.'); await s.paquet('M200 70H238L340 172', { t: v });
      k.svg.querySelector('#val').textContent = v; k.dire('Le tableau de bord affiche <b>' + v + '</b>. Le trajet a pris moins d’une seconde.');
    });
    const ordre = () => k.seq(async (s) => {
      on = !on; const m = on ? 'ON' : 'OFF';
      k.dire('Tu appuies sur le bouton du tableau de bord.'); await s.paquet('M340 172L238 70H200', { t: m, c: '#111418', ct: '#fff' });
      k.dire('HiveMQ transmet à l’ESP32, abonné au topic <code>etudiantX/led</code>.'); await s.paquet('M200 70H162L60 172', { t: m, c: '#111418', ct: '#fff' });
      await s.paquet('M60 172L180 292H200', { t: m, c: '#111418', ct: '#fff' }); D.allume(k.svg, 'cl', on);
      k.dire('La LED est <b>' + (on ? 'allumée' : 'éteinte') + '</b>. L’ordre a suivi le chemin inverse de la mesure.'); bo.textContent = on ? 'Éteindre la LED' : 'Allumer la LED';
    });
    k.bouton('Envoyer une mesure', mesure, true); const bo = k.bouton('Allumer la LED', ordre);
    k.clic('.clic', (b) => { const x = st.find((z) => z[0] === b.dataset.s); k.annule(); k.dire(x[4] + ` <a href="${x[5]}">Voir l’étape</a>`); });
    k.dire('Clique sur un arrêt pour savoir à quoi il sert, ou envoie une mesure.');
    if (!k.calme) k.apres(700, mesure);
  };

  /* 1.1 Avant / avec l'IoT */
  S.deuxMondes = (k, D) => {
    const { T, L, I } = D; const li = ['M75 90H305', 'M75 170H305', 'M75 250H305'];
    k.scene(400, 316, `<rect x="4" y="34" width="180" height="276" rx="12" fill="#dfe9ff"/><rect x="216" y="34" width="180" height="276" rx="12" fill="#ffe6cf"/>`
      + T(94, 22, 'Monde numérique') + T(306, 22, 'Monde physique')
      + `<g id="lk" opacity="0">${li.map((d) => L(d, { w: 6 })).join('')}</g>`
      + `<path id="mur" d="M200 34V310" stroke="#e8301c" stroke-width="16"/>`
      + I.pc(45, 62, 1.2) + I.serveur(45, 142, 1.2) + I.tel(45, 222, 1.2) + I.maison(280, 60, 1.2) + I.voiture(280, 140, 1.2) + I.usine(280, 220, 1.2),
      'Le monde numérique et le monde physique, séparés par un mur puis reliés');
    const mur = k.$('#mur'), lk = k.$('#lk');
    const f = (v) => {
      if (v === 'avant') { k.annule(); mur.setAttribute('stroke-dasharray', 'none'); lk.setAttribute('opacity', 0); k.dire('Un mur sépare les deux mondes. Pour savoir s’il fait froid dans la maison, il faut que <b>quelqu’un</b> regarde et tape la valeur.'); return; }
      mur.setAttribute('stroke-dasharray', '16 24'); lk.setAttribute('opacity', 1);
      k.dire('Le mur est percé : chaque objet peut <b>envoyer</b> des données et <b>recevoir</b> des ordres, sans humain au milieu.');
      k.seq(async (s) => { await s.paquet('M305 90H75', { t: '19 °C' }); await s.paquet('M75 90H305', { t: 'chauffe', c: '#111418', ct: '#fff' }); await s.paquet('M305 170H75', { t: 'position' }); await s.paquet('M305 250H75', { t: 'panne' }); await s.paquet('M75 250H305', { t: 'stop', c: '#111418', ct: '#fff' }); });
    };
    k.groupe('m', [['avant', 'Avant l’IoT'], ['apres', 'Avec l’IoT']], 'avant', f); f('avant');
  };

  /* 1.2 Capteur et actionneur : deux sens */
  S.deuxSens = (k, D) => {
    const { T, B, L, I } = D;
    k.scene(400, 300, `<rect x="4" y="52" width="104" height="196" rx="12" fill="#ffe6cf"/><rect x="292" y="52" width="104" height="196" rx="12" fill="#dfe9ff"/>`
      + T(56, 40, 'Physique', { s: 17 }) + T(344, 40, 'Numérique', { s: 17 })
      + L('M90 98H310', { w: 8 }) + L('M310 204H90', { w: 8, c: '#111418' })
      + I.maison(24, 72, 1.25) + I.led(28, 172, 1.15, 'l2') + I.pc(312, 118, 1.3)
      + B(136, 72, 128, 52, 'Capteur', { f: 'var(--l)', c: '#fff', s: 19 }) + B(136, 178, 128, 52, 'Actionneur', { f: '#111418', c: '#fff', s: 19 })
      + T(200, 58, 'je sens', { s: 16, k: 't-m' }) + T(200, 254, 'j’agis', { s: 16, k: 't-m' }) + T(344, 208, '', { s: 20, id: 'aff' }),
      'En haut, le capteur va du monde physique au monde numérique. En bas, l’actionneur fait le chemin inverse.');
    const aff = k.$('#aff');
    const mesurer = async (s) => {
      k.dire('Il fait 20 °C dans la pièce : c’est une <b>grandeur physique</b>.'); await s.paquet('M66 98H136', { t: '20 °C', ms: 1100 });
      k.dire('Le capteur la traduit en <b>signal électrique</b> : ici 20 mV.'); await s.paquet('M150 98H262', { t: '20 mV', c: '#fff', ms: 1500 });
      k.dire('Le signal est <b>numérisé</b> : l’ordinateur reçoit le nombre 20.'); await s.paquet('M264 98H330', { t: '20', ms: 1000 }); aff.textContent = '20'; await s.pause(700);
    };
    const agir = async (s) => {
      k.dire('L’ordinateur décide et envoie un <b>ordre</b>.'); await s.paquet('M330 204H264', { t: 'ON', c: '#ffb400' });
      k.dire('L’actionneur transforme l’ordre en <b>action physique</b>.'); await s.paquet('M262 204H150', { t: 'ON', ms: 1200 }); D.allume(k.svg, 'l2', true); await s.pause(500);
      k.dire('La lumière s’allume : l’état du monde physique a <b>changé</b>.');
    };
    const raz = () => { aff.textContent = ''; D.allume(k.svg, 'l2', false); };
    k.bouton('Mesurer', () => { raz(); k.seq(mesurer).then(() => k.dire('Physique → numérique : c’est le travail du <b>capteur</b>.')); }, true);
    k.bouton('Agir', () => { raz(); k.seq(agir); });
    k.bouton('La boucle entière', () => { raz(); k.seq(async (s) => { await mesurer(s); await agir(s); }); });
    k.dire('Deux flèches, deux sens. Commence par « Mesurer ».');
  };

  /* 1.3 Commander à distance */
  S.distance = (k, D) => {
    const { T, L, I, nuage, B } = D; let h = [0], ch = 'led';
    k.scene(400, 320, L('M45 78H345', { w: 7 }) + I.pc(8, 44, 1.35) + nuage(92, 42, 92, 'Internet', { f: '#ffd9b0', s: 15 }) + I.esp(200, 46, 1.25) + `<g id="rel">${B(276, 54, 54, 46, 'Relais', { s: 14 })}</g>`
      + `<g id="cled">${I.led(340, 44, 1.15, 'l3')}</g><g id="cfr" hidden>${I.frigo(340, 44, 1.15)}<circle id="fv" cx="378" cy="58" r="6" fill="#c3c8ce" stroke="#111418" stroke-width="2"/></g>`
      + T(232, 132, 'Système', { s: 15 }) + T(38, 132, 'Toi', { s: 15 })
      + `<path d="M62 168V284H388" fill="none" stroke="#111418" stroke-width="3"/>` + T(54, 204, '5 V', { a: 'end', s: 15 }) + T(54, 274, '0 V', { a: 'end', s: 15 }) + T(225, 308, 'temps', { s: 15, k: 't-m' })
      + `<path id="sig" fill="none" stroke="var(--l)" stroke-width="5" stroke-linejoin="round"/><g id="bits"></g>`,
      'Un ordinateur commande une LED à travers Internet ; en bas, la tension en fonction du temps');
    const trace = () => { const w = 40; const v = h.slice(-8); let d = ''; let b = ''; v.forEach((x, i) => { const y = x ? 199 : 269; d += (i ? 'L' : 'M') + (64 + i * w) + ' ' + y + 'L' + (64 + (i + 1) * w) + ' ' + y; b += T(64 + i * w + w / 2, 240, x, { s: 19, c: 'var(--l)' }); }); k.$('#sig').setAttribute('d', d); k.$('#bits').innerHTML = b; };
    const etat = (v) => { D.allume(k.svg, 'l3', v); k.$('#fv').setAttribute('fill', v ? '#22a653' : '#c3c8ce'); };
    const env = (v) => k.seq(async (s) => { k.dire('Tu envoies l’ordre <b>' + v + '</b> par Internet.'); await s.paquet('M45 78H232', { t: v, ms: 1300 }); h.push(v); trace(); k.dire(v ? 'État logique 1 : la broche passe à <b>5 V</b> (3,3 V sur un ESP).' : 'État logique 0 : la broche passe à <b>0 V</b>.'); await s.paquet('M232 78H345', { t: v ? '5 V' : '0 V', ms: 900 }); etat(v); k.dire(ch === 'led' ? (v ? 'La LED s’allume, à travers sa résistance.' : 'La LED s’éteint.') : v ? 'Le <b>relais</b> ferme le circuit : le petit signal commande un gros appareil.' : 'Le relais ouvre le circuit : l’appareil s’arrête.'); });
    k.bouton('Envoyer 1', () => env(1), true); k.bouton('Envoyer 0', () => env(0));
    k.groupe('c', [['led', 'Une LED'], ['frigo', 'Un gros appareil']], 'led', (v) => { ch = v; k.$('#cled').toggleAttribute('hidden', v !== 'led'); k.$('#cfr').toggleAttribute('hidden', v === 'led'); k.$('#rel').setAttribute('class', v === 'led' ? 'pale' : 'vif'); k.dire(v === 'led' ? 'Une LED consomme peu : une broche et une résistance suffisent.' : 'Un appareil consomme trop pour une broche : on ajoute un <b>relais</b>, un interrupteur commandé.'); });
    k.$('#rel').setAttribute('class', 'pale'); trace(); k.dire('Regarde la courbe du bas : un 0 ou un 1, c’est juste un niveau de tension.');
  };

  /* 1.4 Les cinq blocs */
  S.cinqBlocs = (k, D) => {
    const { T, B, F } = D; const off = new Set();
    const b = { cap: ['Capteurs', 78, 66, 102, 74, '#6fb4ff', 'il ne sent plus rien : aucune mesure n’arrive.'], act: ['Action-|neurs', 78, 150, 102, 74, '#ffb400', 'il mesure, mais il ne peut plus agir : ni LED, ni moteur.'], int: ['Intelli-|gence', 190, 66, 96, 74, '#ffd0e6', 'plus de traitement local : il ne sait plus quoi faire des mesures.'], ene: ['Énergie', 190, 150, 96, 74, '#bdf0cd', 'tout s’éteint. Aucun autre bloc ne marche sans elle.'], com: ['Commu-|nication', 296, 66, 98, 158, '#d9c8ff', 'il marche seul dans son coin. Ce n’est plus un objet <b>connecté</b>.'] };
    k.scene(400, 290, `<rect x="66" y="52" width="332" height="186" rx="16" fill="#111418"/>` + F(4, 120, 62, 120) + F(62, 172, 4, 172) + T(4, 104, 'mesure', { a: 'start', s: 15 }) + T(4, 196, 'action', { a: 'start', s: 15 }) + F(345, 50, 345, 14, { c: 'var(--l)' }) + T(330, 32, 'vers le réseau', { a: 'end', s: 15 })
      + Object.entries(b).map(([id, [t, x, y, w, h, f]]) => B(x, y, w, h, t, { f, k: 'clic', at: ` data-b="${id}" aria-label="${t.replace(/-\||\|/g, '')}"`, s: 17 })).join('') + T(232, 270, '', { s: 17, id: 'verd' }), 'Un objet connecté et ses cinq blocs');
    const maj = () => { const mort = off.has('ene'); k.$$('[data-b]').forEach((g) => { const x = off.has(g.dataset.b), r = g.querySelector('rect'); g.setAttribute('opacity', mort && !x ? 0.45 : 1); r.setAttribute('fill', x ? '#23272e' : b[g.dataset.b][5]); r.setAttribute('stroke', x ? '#9aa3ad' : '#111418'); r.setAttribute('stroke-dasharray', x ? '6 5' : 'none'); g.querySelectorAll('text').forEach((t) => t.setAttribute('fill', x ? '#c3c9d0' : '#111418')); }); k.$('#verd').textContent = off.size > 2 ? 'Il manque ' + off.size + ' blocs sur 5' : off.size ? 'Il manque : ' + [...off].map((x) => b[x][0].replace(/-\||\|/g, '')).join(', ') : 'Objet connecté complet'; };
    k.clic('[data-b]', (g) => { const id = g.dataset.b; if (off.has(id)) { off.delete(id); k.dire('Bloc remis : ' + b[id][0].replace(/-\|/g, '') + '.'); } else { off.add(id); k.dire('Sans <b>' + b[id][0].replace(/-\|/g, '').toLowerCase() + '</b> : ' + b[id][6]); } maj(); });
    k.bouton('Tout remettre', () => { off.clear(); maj(); k.dire('Les cinq blocs sont là : l’objet sent, réfléchit, agit et communique.'); });
    maj(); k.dire('Avant de cliquer, devine : que se passe-t-il si ce bloc disparaît ?');
  };

  /* 1.5 Infrastructure élémentaire */
  S.infra = (k, D) => {
    const { T, B, L, I, nuage } = D; let net = true, n = 0;
    k.scene(400, 330, L('M52 262V206M128 262V206M204 262V206M30 206H228L262 172V132', { w: 7 }) + L('M262 80V62L300 62H330', { w: 7, id: 'l1' }) + L('M350 88V158M350 200V250', { w: 7, c: '#111418' })
      + [1, 2, 3].map((i) => `<g>${I.esp(27 + (i - 1) * 76, 250, 1)}${T(52 + (i - 1) * 76, 320, 'Module ' + i, { s: 15 })}</g>`).join('') + T(24, 190, 'Réseau de collecte', { a: 'start', s: 16 })
      + nuage(200, 74, 116, 'Internet', { f: '#ffd9b0', id: 'net' }) + I.serveur(322, 34, 1.15) + T(350, 24, 'Serveur', { s: 16 }) + I.base(325, 148, 1.05) + T(318, 214, 'Base de', { a: 'end', s: 15 }) + T(318, 232, 'données', { a: 'end', s: 15 }) + I.pc(322, 244, 1.15) + T(350, 320, 'Contrôle', { s: 16 })
      + `<g id="croix" opacity="0"><path d="M232 78l52 52M284 78l-52 52" stroke="#e8301c" stroke-width="9" stroke-linecap="round"/></g>` + T(388, 180, '0', { s: 17, id: 'nb', a: 'end' }),
      'Des modules IoT reliés à un serveur par un réseau de collecte et Internet, avec une base de données et un poste de contrôle');
    const mes = () => k.seq(async (s) => { const i = Math.floor(Math.random() * 3); const x = 52 + i * 76; const v = 3 + i + ' °C'; k.dire('Le module ' + (i + 1) + ' envoie sa mesure sur le réseau de collecte.'); if (!net) { await s.paquet(`M${x} 262V206H228L262 172V132`, { t: v, jusque: 0.95, reste: true }); k.dire('Internet est coupé : la mesure <b>n’arrive pas</b> au serveur. D’où l’intérêt de garder un peu d’intelligence sur place (chapitre 4).'); return; } await s.paquet(`M${x} 262V206H228L262 172V100`, { t: v }); k.dire('Elle traverse Internet jusqu’au serveur.'); await s.paquet('M262 100V62H350', { t: v }); k.dire('Le serveur la <b>range</b> dans la base de données.'); await s.paquet('M350 62V172', { t: v }); n++; k.$('#nb').textContent = n; k.dire('Mesures en mémoire : <b>' + n + '</b>. Demain, on pourra encore les consulter.'); });
    k.bouton('Envoyer une mesure', mes, true);
    k.bouton('Consulter l’historique', () => k.seq(async (s) => { k.dire('Le poste de contrôle interroge le système.'); await s.paquet('M350 268V178', { t: '?', c: '#111418', ct: '#fff' }); await s.paquet('M350 178V268', { t: n + ' mesures' }); k.dire(n ? 'Réponse : ' + n + ' mesure(s). Le poste n’a <b>jamais</b> parlé au module directement.' : 'Rien pour l’instant : envoie d’abord une mesure.'); }));
    k.bouton('Couper Internet', (b) => { net = !net; k.annule(); k.$('#croix').setAttribute('opacity', net ? 0 : 1); b.textContent = net ? 'Couper Internet' : 'Rétablir Internet'; k.dire(net ? 'Internet est revenu.' : 'Internet est coupé. Envoie une mesure pour voir où elle s’arrête.'); });
    k.dire('Suis le trajet d’une mesure, de la carte jusqu’à la base de données.');
  };

  /* 1.6 Avec ou sans système d'exploitation : la balance */
  S.balance = (k, D) => {
    const { T, L } = D; const bes = [['vid', 'Analyser une vidéo', 'g', 'puissance de calcul élevée'], ['web', 'Plusieurs langages', 'g', 'système ouvert, langages multiples'], ['tps', 'Réagir très vite', 'd', 'pas de couche logicielle entre le programme et la broche'], ['prix', 'Coût très bas', 'd', 'un ESP8266 est donné à 2 € dans le cours'], ['cap', 'Brancher un capteur facilement', 'd', 'interfaçage aisé'], ['deb', 'Débuter rapidement', 'd', 'prise en main très rapide']]; const on = new Set(); let ang = 0, but = 0;
    k.scene(400, 300, `<path d="M200 74V256M150 262h100" stroke="#111418" stroke-width="9" stroke-linecap="round"/><g id="fl"><path d="M70 74H330" stroke="#111418" stroke-width="9" stroke-linecap="round"/></g><circle cx="200" cy="74" r="11" fill="#ffb400" stroke="#111418" stroke-width="4"/><g id="pg"><path d="M0 0L-52 82H52z" fill="none" stroke="#111418" stroke-width="3"/><path d="M-62 82H62q-10 26-62 26T-62 82z" fill="var(--l)" stroke="#111418" stroke-width="3"/><g id="wg"></g></g><g id="pd"><path d="M0 0L-52 82H52z" fill="none" stroke="#111418" stroke-width="3"/><path d="M-62 82H62q-10 26-62 26T-62 82z" fill="var(--l4)" stroke="#111418" stroke-width="3"/><g id="wd"></g></g>`
      + T(4, 20, 'Avec OS', { a: 'start', s: 19 }) + T(4, 40, 'Raspberry Pi', { a: 'start', s: 15, k: 't-m' }) + T(396, 20, 'Sans OS', { a: 'end', s: 19 }) + T(396, 40, 'Arduino, ESP8266', { a: 'end', s: 15, k: 't-m' }), 'Une balance entre les cartes avec système d’exploitation et sans système');
    const pose = () => { const r = (ang * Math.PI) / 180, c = Math.cos(r) * 130, s = Math.sin(r) * 130; k.$('#fl').setAttribute('transform', `rotate(${ang} 200 74)`); k.$('#pg').setAttribute('transform', `translate(${200 - c} ${74 - s})`); k.$('#pd').setAttribute('transform', `translate(${200 + c} ${74 + s})`); };
    const poids = (id, n) => { let h = ''; for (let i = 0; i < n; i++) h += `<rect x="${-46 + (i % 3) * 31}" y="${54 - Math.floor(i / 3) * 27}" width="29" height="26" rx="4" fill="#ffb400" stroke="#111418" stroke-width="3"/>`; k.$(id).innerHTML = h; };
    k.cmd(bes.map((b) => `<button type="button" data-x="${b[0]}" aria-pressed="false">${b[1]}</button>`).join(''));
    k.clic('[data-x]', (b) => { const x = bes.find((z) => z[0] === b.dataset.x); const mis = !on.has(x[0]); mis ? on.add(x[0]) : on.delete(x[0]); b.setAttribute('aria-pressed', mis); const g = bes.filter((z) => on.has(z[0]) && z[2] === 'g').length, d = bes.filter((z) => on.has(z[0]) && z[2] === 'd').length; poids('#wg', g); poids('#wd', d); but = Math.max(-14, Math.min(14, (d - g) * 5)); k.image((t, dt) => { ang += (but - ang) * Math.min(1, k.calme ? 1 : dt * 6); pose(); if (Math.abs(but - ang) < 0.05) { ang = but; pose(); return false; } }); k.dire((mis ? '« ' + x[1] + ' » pèse du côté <b>' + (x[2] === 'g' ? 'avec OS' : 'sans OS') + '</b> : ' + x[3] + '. ' : '') + (g || d ? (d > g ? 'Ton projet penche vers une carte <b>sans OS</b>.' : g > d ? 'Ton projet penche vers une carte <b>avec OS</b>.' : 'Égalité : souvent, on combine les deux.') : 'Ajoute un besoin.')); });
    pose(); k.dire('Choisis les besoins de ton projet : la balance penche vers la bonne famille de cartes.');
  };

  /* 1.7 Plusieurs capteurs valent mieux qu'un */
  S.foret = (k, D) => {
    const { T, I } = D; const pos = [[80, 66], [200, 48], [320, 72], [120, 170], [270, 176]]; let nb = 5, mode = 'calme';
    k.scene(400, 270, `<rect x="4" y="4" width="392" height="262" rx="14" fill="#dff4e6"/>` + [[8, 90], [30, 190], [150, 90], [230, 100], [345, 150], [190, 196], [350, 20], [120, 8], [255, 6]].map(([x, y]) => I.arbre(x, y, 0.9)).join('') + `<g id="feu"></g>` + pos.map(([x, y], i) => `<g id="c${i}"><rect x="${x - 34}" y="${y - 18}" width="68" height="36" rx="18" fill="#fff" stroke="#111418" stroke-width="3"/>${T(x, y + 6, '', { s: 17, id: 'v' + i })}</g>`).join(''), 'Cinq capteurs de température dans une forêt');
    const maj = () => {
      const v = pos.map((_, i) => 24 + ((i * 7) % 4)); if (mode === 'faux') v[0] = 95; if (mode === 'feu') { v[0] = 88; v[3] = 71; v[1] = 58; }
      k.$('#feu').innerHTML = mode === 'feu' ? `<g class="bat"><path d="M118 128c-26-10-22-38-4-56 0 14 12 14 12-4 22 20 26 46 4 60z" fill="#ff5a1f" stroke="#111418" stroke-width="3"/><path d="M120 124c-10-6-8-18 0-26 2 8 14 16 4 26z" fill="#ffb400"/></g>` : '';
      pos.forEach((_, i) => { const act = i < nb; k.$('#c' + i).setAttribute('opacity', act ? 1 : 0.12); k.$('#v' + i).textContent = v[i] + ' °C'; k.$('#c' + i + ' rect').setAttribute('fill', v[i] > 50 ? '#ffb3a6' : '#fff'); });
      const vus = v.slice(0, nb), haut = vus.filter((x) => x > 50).length;
      k.dire(!haut ? 'Tout va bien : les valeurs se ressemblent.' : nb === 1 ? 'Le seul capteur dit ' + v[0] + ' °C. Panne ou incendie ? <b>Impossible de savoir.</b>' : haut === 1 ? 'Un seul capteur sur 5 dit 95 °C, ses voisins sont normaux : c’est une <b>valeur aberrante</b>. Pas d’alerte.' : '<b>' + haut + ' capteurs voisins</b> montent ensemble : c’est un vrai départ de feu. Alerte !');
    };
    k.groupe('n', [['1', '1 capteur'], ['5', '5 capteurs']], '5', (v) => { nb = +v; maj(); }); k.groupe('s', [['calme', 'Temps calme'], ['faux', 'Capteur en panne'], ['feu', 'Vrai feu']], 'calme', (v) => { mode = v; maj(); }); maj();
  };

  /* 1.8 La sécurité */
  S.securite = (k, D) => {
    const { T, L, I } = D; let prot = false;
    const c = { maison: ['Maison', 'La serrure connectée s’ouvre : <b>cambriolage</b>.'], usine: ['Usine', 'La machine s’arrête, ou casse : <b>dégâts matériels et humains</b>.'], voiture: ['Véhicule', 'Quelqu’un d’autre conduit : <b>accident</b>.'] };
    k.scene(400, 300, L('M60 150H200', { c: '#e8301c' }) + L('M200 150L290 60H320M200 150H320M200 150L290 240H320', { w: 7 }) + I.pirate(18, 108, 1.6) + T(58, 214, 'Attaquant') + `<circle cx="200" cy="150" r="38" fill="#fff" stroke="#111418" stroke-width="5"/>` + I.esp(174, 124, 1.05) + T(200, 212, 'Objet') + `<g id="bou" opacity="0"><path d="M130 116l22 8v26c0 18-12 28-22 33-10-5-22-15-22-33v-26z" fill="#22a653" stroke="#111418" stroke-width="4"/><path d="M120 148l8 9 14-18" fill="none" stroke="#fff" stroke-width="5"/></g>`
      + Object.keys(c).map((x, i) => `<g id="z-${x}"><circle cx="340" cy="${60 + i * 90}" r="37" fill="#fff" stroke="#111418" stroke-width="4"/>${I[x](314, 32 + i * 90, 1.05)}</g>`).join(''), 'Un attaquant passe par un objet connecté pour agir sur une maison, une usine ou un véhicule');
    const att = (x) => k.seq(async (s) => { k.$$('[id^=z-]>circle').forEach((e) => e.setAttribute('fill', '#fff')); const y = { maison: 60, usine: 150, voiture: 240 }[x]; k.dire('L’attaquant vise l’objet…'); if (prot) { await s.paquet('M60 150H108', { t: 'piratage', c: '#e8301c', ct: '#fff', ms: 800 }); k.dire('<b>Bloqué</b> : l’objet demande une identité et chiffre ses échanges.'); return; } await s.paquet('M60 150H200', { t: 'piratage', c: '#e8301c', ct: '#fff' }); await s.paquet(y === 150 ? 'M200 150H340' : `M200 150L290 ${y}H340`, { t: 'ordre', c: '#e8301c', ct: '#fff' }); k.$('#z-' + x + ' circle').setAttribute('fill', '#ffb3a6'); k.dire(c[x][1] + ' Le risque va plus loin que le vol de données.'); });
    k.cmd(Object.entries(c).map(([x, [t]]) => `<button type="button" data-z="${x}">Attaquer : ${t.toLowerCase()}</button>`).join('')); k.clic('[data-z]', (b) => att(b.dataset.z));
    k.bouton('Protéger l’objet', (b) => { prot = !prot; k.annule(); k.$('#bou').setAttribute('opacity', prot ? 1 : 0); b.textContent = prot ? 'Retirer la protection' : 'Protéger l’objet'; k.dire(prot ? 'Protection active : mot de passe propre, chiffrement, contrôle d’accès. Attaque encore pour voir.' : 'Protection retirée.'); }, true);
    k.dire('Choisis une cible et regarde ce qui se passe dans le <b>monde réel</b>.');
  };
})();
