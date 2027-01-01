/* Le « cerveau » de l'atelier réel : la salle et la ferme simulées, sans aucun affichage.
   Chaque message met un vrai temps à voyager ; si un lien casse pendant le trajet, il se perd ou attend.
   La vue écoute les événements : vol (un message part), recit (ce qui vient de se passer), mqtt (journal), perdu. */
(function () {
  'use strict';
  const R = (window.REEL = window.REEL || {}); const C = (R.COUL = { mesure: '#0a5cff', ordre: '#c9107c', alerte: '#d8301b', etat: '#00767c' });
  const pc = (x) => Math.round(x) + ' %', deg = (x) => Math.round(x) + ' °C';

  class Base {
    constructor() { this.t = 0; this.sim = 9 * 3600; this.sec = 0; this.file = []; this.oreilles = []; this.no = 0; this.octets = 0; }
    sur(f) { this.oreilles.push(f); return this; }
    dit(type, o) { const ev = Object.assign({ type, t: this.t }, o); this.oreilles.forEach((f) => f(ev, this)); }
    dans(s, f) { this.file.push({ t: this.t + s, n: ++this.no, f }); }
    vol(de, a, txt, genre, s, suite, petit) { this.dit('vol', { id: ++this.no, de, a, txt, genre, s, petit: !!petit }); this.dans(s, suite); }
    recit(niv, couche, texte, o) { this.dit('recit', Object.assign({ niv, couche, texte }, o)); }
    tic(dt) { const fin = this.t + Math.min(dt, 0.25); for (;;) { let k = -1; this.file.forEach((x, i) => { if (x.t <= fin && (k < 0 || x.t < this.file[k].t || (x.t === this.file[k].t && x.n < this.file[k].n))) k = i; }); if (k < 0) break; const [x] = this.file.splice(k, 1); this.t = Math.max(this.t, x.t); x.f(); } this.t = fin; this.vivre(Math.min(dt, 0.25)); }
    /* fait défiler 24 h en 5 s : sert à compter les données */
    avancer(dt, vitesse) { const v = this.acc ? 86400 / 5 : vitesse; let d = dt * v; if (this.acc) { d = Math.min(d, this.acc.reste); this.acc.reste -= d; if (this.acc.reste <= 0) { const o = this.octets; this.acc = null; this.sim += d; this.sec += d; this.dans(0, () => this.dit('journee', { octets: this.parJour(), avant: o })); return; } } this.sim += d; this.sec += d; }
    heure() { const m = Math.floor(this.sim / 60) % 1440; return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); }
    mqtt(topic, val, o = {}) { this.dit('mqtt', { h: this.heure(), topic, val, qos: o.qos || 0, retain: !!o.retain, testament: !!o.testament, faux: !!o.faux }); }
  }

  /* ---------- le campus ---------- */
  const B = 'ecole/bloc1/salle3/'; const vide = () => ({ temp: null, pres: null, lampe: null, vent: null, alerte: false, statut: 'en ligne', maj: null, moy: null });
  R.Campus = class extends Base {
    constructor(o = {}) {
      super(); this.nom = 'campus'; this.parJour = () => (86400 / 30) * 100 * 10;
      this.e = Object.assign({ nuit: false, gens: false, chaud: false, fumee: false, temp: 24, lampe: false, vent: false, buzz: false, net: true, wifi: true, cert: false }, o.monde);
      const e = this.e; if (e.nuit) this.sim = 20.5 * 3600; this.esp = { pres: e.gens, sombre: e.nuit, temp: e.temp, fumee: false, manuel: null, lampe: e.lampe, vent: false, buzz: false, attente: new Map() };
      this.pi = { retenu: new Map(), attente: o.attente || 0, recus: 0 }; this.cloud = { n: 0 }; this.ecran = vide(); this.tel = vide(); this.hors = false;
      const d = { temp: deg(e.temp), pres: e.gens, lampe: e.lampe, vent: false }; Object.assign(this.ecran, d); Object.assign(this.tel, d); this.prochain = 1.2; this.dMoy = 9; this.petits = 2;
    }
    vivre(dt) {
      const e = this.e; this.avancer(dt, 5); this.octets = Math.floor(this.sec / 30) * 1000;
      const but = e.chaud ? (e.vent ? 25 : 32) : e.vent ? 22 : 23.6; e.temp += Math.sign(but - e.temp) * Math.min(Math.abs(but - e.temp), 0.55 * dt);
      if (this.acc) return;
      if ((this.prochain -= dt) <= 0) { this.prochain = 6; const v = e.temp; this.vol('dht', 'esp', deg(v), 'mesure', 0.5, () => { this.esp.temp = v; this.regles(); this.publier('temperature', deg(v), { qos: 0, genre: 'mesure' }); if (this.ecran.alerte && !this.esp.fumee) this.publier('fumee/alerte', 'rien', { qos: 1, genre: 'etat' }); }); }
      if ((this.petits -= dt) <= 0) { this.petits = 1.7; if (e.wifi) this.vol('salles', 'pi', '', 'mesure', 1.3, () => {}, true); }
      if ((this.dMoy -= dt) <= 0) { this.dMoy = 15; if (e.wifi) { this.ecran.moy = Math.round((e.temp + 9 * 23.4) / 1) / 10; } }
    }
    capter(c, txt, f, s = 0.55) { this.vol(c, 'esp', txt, 'mesure', s, () => { f(); this.regles(); }); }
    /* le programme de l'ESP32 : il ne demande rien à personne */
    regles() {
      const s = this.esp, e = this.e; const lampe = s.manuel !== null ? s.manuel : s.pres && s.sombre, vent = s.vent ? s.pres && s.temp > 26 : s.pres && s.temp >= 28;
      if (s.fumee !== s.buzz) { s.buzz = s.fumee; this.recit('edge', 'Perception', s.fumee ? '<b>L’ESP32 décide seul.</b> Fumée : il fait sonner le buzzer tout de suite, sans demander à personne.' : '<b>L’ESP32 décide seul.</b> Plus de fumée : il coupe le buzzer.'); this.vol('esp', 'buzzer', s.fumee ? 'sonne !' : 'stop', s.fumee ? 'alerte' : 'ordre', 0.25, () => (e.buzz = s.buzz)); this.publier('fumee/alerte', s.fumee ? 'FUMÉE' : 'rien', { qos: 1, genre: 'alerte' }); }
      if (lampe !== s.lampe) { s.lampe = lampe; this.recit('edge', 'Perception', s.manuel !== null ? '<b>L’ESP32 obéit à l’ordre reçu.</b> Il ' + (lampe ? 'allume' : 'éteint') + ' la lampe avec le relais.' : lampe ? '<b>L’ESP32 décide seul.</b> Quelqu’un est là (PIR) et il fait sombre (LDR) : il allume.' : '<b>L’ESP32 décide seul.</b> ' + (s.pres ? 'Il fait clair' : 'Plus personne') + ' : il éteint, pour économiser.'); this.vol('esp', 'relais', lampe ? 'allumer' : 'éteindre', 'ordre', 0.45, () => { e.lampe = s.lampe; this.publier('lampe/etat', s.lampe ? 'allumée' : 'éteinte', { qos: 1, retain: true, genre: 'etat' }); }); }
      if (vent !== s.vent) { s.vent = vent; this.recit('edge', 'Perception', vent ? '<b>L’ESP32 décide seul.</b> 28 °C et du monde : il lance le ventilateur.' : '<b>L’ESP32 décide seul.</b> ' + (s.pres ? 'Revenu à 26 °C' : 'Salle vide') + ' : il arrête le ventilateur.'); this.vol('esp', 'relais', vent ? 'ventiler' : 'arrêter', 'ordre', 0.45, () => { e.vent = s.vent; this.publier('ventilo/etat', s.vent ? 'en marche' : 'arrêté', { qos: 1, retain: true, genre: 'etat' }); }); }
    }
    rate(m) { if (m.qos === 0) { this.dit('perdu', { de: 'esp', txt: m.val }); this.recit('', 'Réseau', `<b>${m.val} : perdu.</b> QoS 0, on n’insiste pas. La prochaine mesure arrive bientôt.`, { calme: true }); } else { this.esp.attente.set(m.court, m); this.recit('', 'Réseau', `<b>« ${m.val} » attend dans l’ESP32.</b> QoS 1 : il le renverra au retour du Wi-Fi.`); } }
    publier(court, val, o) {
      const m = Object.assign({ court, topic: B + court, val }, o); if (!this.e.wifi) return this.rate(m);
      this.vol('esp', 'ap', val, m.genre, 0.8, () => { if (!this.e.wifi) return this.rate(m); this.vol('ap', 'pi', val, m.genre, 0.4, () => this.broker(m)); });
    }
    broker(m) {
      this.pi.recus++; this.mqtt(m.topic, m.val, m); if (m.retain) this.pi.retenu.set(m.court, m.val);
      if (m.testament) this.recit('fog', 'Traitement', '<b>Le broker publie le testament.</b> L’ESP32 ne répond plus : il annonce « hors ligne » à sa place.');
      else if (m.court === 'temperature') this.recit('fog', 'Traitement', `<b>Le Raspberry Pi reçoit ${m.val}.</b> Il l’affiche dans l’école${this.e.net ? ' et l’envoie au cloud' : ', et le garde : Internet est coupé'}.`, { calme: true });
      this.vol('pi', 'ecran', m.val, m.genre, 0.7, () => this.montrer(this.ecran, m));
      if (this.e.net) this.vol('pi', 'cloud', m.val, m.genre, 1, () => this.auCloud(m)); else { this.pi.attente++; this.dit('attente', { n: this.pi.attente }); }
    }
    auCloud(m) { if (!this.e.net) { this.pi.attente++; return; } this.cloud.n++; this.vol('cloud', 'tel', m.val, m.genre, 0.8, () => this.montrer(this.tel, m)); }
    montrer(x, m) { x.maj = this.t; const v = m.val; if (m.court === 'temperature') { x.temp = v; x.statut = 'en ligne'; } if (m.court === 'presence') x.pres = v === 'oui'; if (m.court === 'lampe/etat') x.lampe = v === 'allumée'; if (m.court === 'ventilo/etat') x.vent = v === 'en marche'; if (m.court === 'statut') x.statut = v; if (m.court === 'fumee/alerte') x.alerte = v === 'FUMÉE';
      if (x === this.ecran && m.court === 'fumee/alerte' && x.alerte) this.recit('', 'Application', '<b>L’écran de l’école passe au rouge.</b> « Fumée, salle 3 ».' + (m.faux ? ' Pourtant, la salle est calme : c’est un mensonge.' : '')); if (x === this.ecran && m.court === 'statut') this.recit('', 'Application', `<b>L’écran affiche « salle 3 ${v} ».</b>` + (v === 'hors ligne' ? ' Sans ça, on croirait encore l’ancienne température.' : '')); if (x === this.tel && m.court === 'lampe/etat') this.recit('cloud', 'Application', `<b>Le téléphone affiche « lampe ${v} ».</b> Il montre l’état confirmé par l’ESP32, pas l’ordre.`); }
    faire(a, v) {
      const e = this.e, s = this.esp;
      if (a === 'gens') { e.gens = !e.gens; const g = e.gens; this.dans(g ? 1.5 : 2.6, () => { if (e.gens !== g) return; this.capter('pir', g ? 'quelqu’un' : 'personne', () => { s.pres = g; if (!g) s.manuel = null; this.publier('presence', g ? 'oui' : 'non', { qos: 1, retain: true, genre: 'mesure' }); }); }); }
      if (a === 'nuit') { e.nuit = !e.nuit; this.sim = (e.nuit ? 20.5 : 9) * 3600; const n = e.nuit; this.dans(1, () => this.capter('ldr', n ? 'sombre' : 'clair', () => (s.sombre = n))); }
      if (a === 'chaud') e.chaud = !e.chaud;
      if (a === 'fumee') { e.fumee = !e.fumee; const f = e.fumee; this.dans(f ? 1.4 : 1, () => this.capter('mq2', f ? 'fumée !' : 'air propre', () => (s.fumee = f))); }
      if (a === 'net') { e.net = !e.net; if (!e.net) this.recit('', 'Réseau', '<b>Internet est coupé.</b> Regarde ce qui marche encore dans l’école.'); else { const n = this.pi.attente; this.pi.attente = 0; this.recit('', 'Réseau', '<b>Internet est revenu.</b>' + (n ? ` Le Raspberry Pi envoie les ${n} messages gardés.` : '')); if (n) this.vol('pi', 'cloud', n + ' messages', 'mesure', 1.4, () => { this.cloud.n += n; this.dit('vide', { n }); this.vol('cloud', 'tel', 'à jour', 'etat', 0.8, () => Object.assign(this.tel, this.ecran, { maj: this.t })); }); } }
      if (a === 'wifi') { e.wifi = !e.wifi; if (!e.wifi) { this.recit('', 'Réseau', '<b>Le Wi-Fi est coupé.</b> L’ESP32 est seul dans la salle. Le Raspberry Pi attend de ses nouvelles…'); this.dans(4, () => { if (e.wifi || this.hors) return; this.hors = true; this.broker({ court: 'statut', topic: B + 'statut', val: 'hors ligne', qos: 1, retain: true, testament: true, genre: 'alerte' }); }); } else { this.recit('', 'Réseau', '<b>Le Wi-Fi est revenu.</b> L’ESP32 dit « en ligne », puis renvoie ce qui attendait.'); this.dans(0.8, () => { this.hors = false; this.publier('statut', 'en ligne', { qos: 1, retain: true, genre: 'etat' }); const l = [...s.attente.values()]; s.attente.clear(); l.forEach((m, i) => this.dans(0.6 * (i + 1), () => this.publier(m.court, m.val, m))); }); } }
      if (a === 'lampe') { const src = v.src, val = v.val; const arrive = () => { this.mqtt(B + 'lampe/cmd', val, { qos: 1 }); this.recit('fog', 'Traitement', `<b>Le broker reçoit l’ordre « ${val} ».</b> Il le transmet à l’ESP32, abonné à <code>…/lampe/cmd</code>.`); if (!e.wifi) { this.recit('', 'Réseau', '<b>L’ordre est bloqué.</b> Sans Wi-Fi, il ne peut pas descendre jusqu’à la salle.'); return; } this.vol('pi', 'ap', val, 'ordre', 0.4, () => this.vol('ap', 'esp', val, 'ordre', 0.8, () => { s.manuel = val === 'allumer'; this.regles(); })); };
        if (src === 'ecran') this.vol('ecran', 'pi', val, 'ordre', 0.7, arrive); else this.vol('tel', 'cloud', val, 'ordre', 0.8, () => { if (!e.net) { this.recit('cloud', 'Réseau', '<b>L’ordre reste bloqué dans le cloud.</b> L’école n’a plus Internet.'); this.dit('perdu', { de: 'cloud', txt: val }); return; } this.vol('cloud', 'pi', val, 'ordre', 1, arrive); }); }
      if (a === 'pirate') this.vol('pirate', 'pi', 'FUMÉE ?!', 'alerte', 1.2, () => { if (e.cert) { this.recit('fog', 'Traitement', '<b>Le broker refuse.</b> Pas de certificat, pas d’entrée : la fausse alerte ne passe pas.'); this.dit('refus', {}); } else { this.recit('fog', 'Traitement', '<b>Le broker accepte.</b> Personne n’a vérifié qui parle.'); this.dit('dupe', {}); this.broker({ court: 'fumee/alerte', topic: B + 'fumee/alerte', val: 'FUMÉE', qos: 1, genre: 'alerte', faux: true }); } });
      if (a === 'cert') { e.cert = !e.cert; this.recit('', 'Traitement', e.cert ? '<b>Certificats activés.</b> Chaque objet doit prouver son identité.' : '<b>Certificats retirés.</b> N’importe qui peut parler au broker.'); }
      if (a === 'jour' && !this.acc) { this.acc = { reste: 86400 }; this.sec = 0; }
    }
  };

  /* ---------- la ferme ---------- */
  const F = 'ferme/parcelle3/', P = 2;
  R.Ferme = class extends Base {
    constructor(o = {}) {
      super(); this.nom = 'ferme'; this.parJour = () => 96 * 20 * 10;
      this.e = Object.assign({ meteo: 'normal', g4: true, radio: true, cle: false, duree: false, panne: false, bassin: 78, pompe: false, sol3: 38 }, o.monde); const e = this.e;
      e.sol = Array.from({ length: 10 }, (_, i) => (i === P ? e.sol3 : 36 + ((i * 7) % 11))); e.vannes = Array(10).fill(false); this.depuis = Array(10).fill(0); this.bloque = false;
      this.pass = { sol: e.sol.slice(), ordre: Array(10).fill(false), att: 0, recus: 0, vu: 0, silence: false }; this.cloud = { n: 0 }; this.tel = { sol: pc(e.sol3), vanne: false, bassin: pc(e.bassin), statut: 'en ligne', alerte: '', maj: null }; this.ecran = Object.assign({}, this.tel);
      if (o.ouverte) { e.vannes[P] = this.pass.ordre[P] = true; this.tel.vanne = this.ecran.vanne = true; e.pompe = true; }
      this.reveil = Array.from({ length: 10 }, (_, i) => 0.8 + ((i + 8) % 10) * 0.5);
    }
    mesure(i) { return i === P && this.e.panne ? 12 : this.e.sol[i]; }
    vivre(dt) {
      const e = this.e; this.avancer(dt, 180); this.octets = Math.floor(this.sec / 900) * 200; if (this.acc) return;
      const seche = { normal: 0.28, canicule: 1.15, pluie: 0.05 }[e.meteo]; let n = 0;
      for (let i = 0; i < 10; i++) { const o = e.vannes[i] && e.pompe; if (o) n++; e.sol[i] = Math.max(6, Math.min(72, e.sol[i] + dt * (-seche * (0.86 + 0.03 * i) + (o ? 2.5 : 0) + (e.meteo === 'pluie' ? 1.5 : 0)))); if (e.vannes[i]) this.depuis[i] += dt; }
      e.bassin = Math.max(0, Math.min(100, e.bassin - n * 0.05 * dt + (e.meteo === 'pluie' ? 0.5 * dt : e.bassin > 20 && e.bassin < 78 ? 0.12 * dt : 0)));
      /* edge : l'ESP32 du local protège la pompe et les champs, sans attendre personne */
      const ouverte = e.vannes.some(Boolean); if (e.pompe && e.bassin <= 5) { e.pompe = false; this.recit('edge', 'Perception', '<b>L’ESP32 du local arrête la pompe.</b> Le bassin est vide : il n’attend ni le cloud, ni le Raspberry Pi.'); this.vers('bassin/alerte', 'bassin vide', 'alerte', (x) => (x.alerte = 'Bassin vide')); } else if (!e.pompe && ouverte && e.bassin > 8) e.pompe = true; else if (e.pompe && !ouverte) e.pompe = false;
      if (e.duree) for (let i = 0; i < 10; i++) if (e.vannes[i] && this.depuis[i] > 14) { this.vanne(i, false); this.pass.ordre[i] = false; if (i === P) { this.bloque = true; this.dit('duree', {}); this.recit('edge', 'Perception', '<b>Durée maximale atteinte : la vanne se ferme.</b> La sonde demande encore de l’eau, mais l’ESP32 ne la croit plus.'); this.vers('vanne/etat', 'fermée', 'etat', (x) => { x.vanne = false; x.alerte = 'Sonde à vérifier'; }, true); } }
      for (let i = 0; i < 10; i++) if ((this.reveil[i] -= dt) <= 0) { this.reveil[i] = 5; this.envoyer(i); }
      if (!this.pass.silence && this.t - this.pass.vu > 11) { this.pass.silence = true; this.recit('fog', 'Traitement', '<b>Le Raspberry Pi n’entend plus la parcelle 3.</b> Il prévient, et il ne change rien à l’aveugle.'); this.vers('statut', 'parcelle 3 muette', 'alerte', (x) => (x.statut = 'parcelle 3 muette')); }
    }
    /* un nœud se réveille, mesure, envoie, se rendort */
    envoyer(i) { const e = this.e, v = this.mesure(i), x = i === P; this.dit('reveil', { i }); if (!e.radio) { if (x) { this.dit('perdu', { de: 'n2', txt: pc(v) }); this.recit('', 'Réseau', `<b>${pc(v)} : la radio est brouillée.</b> Le message n’arrive pas à la passerelle.`, { calme: true }); } return; }
      this.vol('n' + i, 'pass', x ? pc(v) : '', 'mesure', 1.1, () => { if (!e.radio) return; this.pass.recus++; this.pass.sol[i] = v; if (x) { this.pass.vu = this.t; if (this.pass.silence) { this.pass.silence = false; this.tel.statut = this.ecran.statut = 'en ligne'; } this.vers('humidite', pc(v), 'mesure', (q) => (q.sol = pc(v))); } this.decider(i, v); }, !x); }
    /* fog : la passerelle compare aux deux seuils */
    decider(i, h, faux) { const x = i === P, o = this.pass.ordre[i]; if (x && this.bloque) { if (this.e.panne) return; this.bloque = false; this.tel.alerte = this.ecran.alerte = ''; } const v = h < 30 ? true : h > 45 ? false : o; if (v === o) { if (x) this.recit('fog', 'Traitement', `<b>Le Raspberry Pi lit ${pc(h)}.</b> ` + (h < 30 ? 'Trop sec, la vanne est déjà ouverte.' : h > 45 ? 'Assez d’eau, la vanne reste fermée.' : `Entre 30 et 45 % : il ne change rien, la vanne reste ${o ? 'ouverte' : 'fermée'}.`), { calme: true }); return; }
      if (x) this.recit('fog', 'Traitement', v ? `<b>Le Raspberry Pi décide.</b> ${pc(h)}, c’est moins que 30 % : il faut ouvrir.` : `<b>Le Raspberry Pi décide.</b> ${pc(h)}, c’est plus que 45 % : on ferme.`); this.ordre(i, v); }
    ordre(i, v) { const x = i === P; this.pass.ordre[i] = v; if (x) this.mqtt(F + 'vanne/cmd', v ? 'OUVRIR' : 'FERMER', { qos: 1 }); this.vol('pass', 'espv', x ? (v ? 'OUVRIR' : 'FERMER') : '', 'ordre', 0.6, () => { this.vanne(i, v); if (x) { this.recit('edge', 'Perception', `<b>L’ESP32 du local active le relais.</b> La vanne 3 s’${v ? 'ouvre, l’eau part vers la parcelle' : 'est fermée'}.`); this.vers('vanne/etat', v ? 'ouverte' : 'fermée', 'etat', (q) => (q.vanne = v), true); } }, !x); }
    vanne(i, v) { this.e.vannes[i] = v; this.depuis[i] = 0; }
    /* vers l'écran du local, puis vers le cloud si la 4G marche */
    vers(court, val, genre, f, retain) { this.mqtt(court === 'statut' || court === 'bassin/alerte' ? 'ferme/' + court : F + court, val, { qos: 1, retain }); f(this.ecran); this.ecran.bassin = pc(this.e.bassin); if (!this.e.g4) { this.pass.att++; this.dit('attente', { n: this.pass.att }); return; }
      this.vol('pass', 'cloud', val, genre, 1, () => { if (!this.e.g4) { this.pass.att++; return; } this.cloud.n++; this.vol('cloud', 'tel', val, genre, 0.8, () => { f(this.tel); this.tel.bassin = pc(this.e.bassin); this.tel.maj = this.t; }); }); }
    faire(a, v) {
      const e = this.e;
      if (a === 'canicule' || a === 'pluie') { e.meteo = e.meteo === a ? 'normal' : a; this.recit('', 'Perception', e.meteo === 'canicule' ? '<b>Canicule.</b> La terre sèche quatre fois plus vite. Regarde sa couleur.' : e.meteo === 'pluie' ? '<b>Il pleut.</b> Les sondes vont le dire toutes seules.' : '<b>Le temps redevient normal.</b>'); }
      if (a === 'g4') { e.g4 = !e.g4; if (!e.g4) this.recit('', 'Réseau', '<b>La 4G est coupée.</b> Le cloud et le téléphone ne savent plus rien. Et les vannes ?'); else { const n = this.pass.att; this.pass.att = 0; this.recit('', 'Réseau', '<b>La 4G est revenue.</b>' + (n ? ` Le Raspberry Pi envoie les ${n} messages gardés.` : '')); if (n) this.vol('pass', 'cloud', n + ' messages', 'mesure', 1.4, () => { this.cloud.n += n; this.dit('vide', { n }); this.vol('cloud', 'tel', 'à jour', 'etat', 0.8, () => Object.assign(this.tel, this.ecran, { maj: this.t })); }); } }
      if (a === 'radio') { e.radio = !e.radio; this.recit('', 'Réseau', e.radio ? '<b>Le brouilleur est parti.</b> Les nœuds se font de nouveau entendre.' : '<b>Un brouilleur couvre la radio.</b> Les nœuds parlent, la passerelle n’entend rien.'); }
      if (a === 'panne') { e.panne = !e.panne; this.recit('', 'Perception', e.panne ? '<b>La sonde de la parcelle 3 est cassée.</b> Elle répond toujours 12 %, même sous l’eau.' : '<b>La sonde est réparée.</b>'); }
      if (a === 'duree') { e.duree = !e.duree; this.recit('edge', 'Perception', e.duree ? '<b>Durée maximale activée.</b> Aucune vanne ne reste ouverte trop longtemps, quoi que dise la sonde.' : '<b>Durée maximale retirée.</b>'); }
      if (a === 'vider') { e.bassin = e.bassin > 20 ? 4 : 78; if (e.bassin > 20) this.tel.alerte = this.ecran.alerte = ''; this.recit('', 'Perception', e.bassin > 20 ? '<b>Le bassin est rempli.</b>' : '<b>Le bassin est presque vide.</b>'); }
      if (a === 'tel') { const val = v.val; this.vol('tel', 'cloud', val, 'ordre', 0.8, () => { if (!e.g4) { this.recit('cloud', 'Réseau', '<b>L’ordre reste bloqué dans le cloud.</b> La ferme n’a plus la 4G.'); this.dit('perdu', { de: 'cloud', txt: val }); return; } this.vol('cloud', 'pass', val, 'ordre', 1, () => { this.recit('fog', 'Traitement', `<b>La passerelle reçoit « ${val} ».</b> Elle transmet à l’ESP32 des vannes.`); this.dit('ordreTel', {}); this.ordre(P, val === 'OUVRIR'); }); }); }
      if (a === 'pirate') this.vol('pirate', 'pass', '5 % ?!', 'alerte', 1.2, () => { if (e.cle) { this.recit('fog', 'Traitement', '<b>La passerelle refuse.</b> Ce nœud n’a pas de clé : son message est jeté.'); this.dit('refus', {}); } else { this.recit('fog', 'Traitement', '<b>La passerelle croit le faux nœud.</b> « Sol à 5 % » : elle va arroser pour rien.'); this.dit('dupe', {}); this.pass.sol[P] = 5; this.decider(P, 5, true); } });
      if (a === 'cle') { e.cle = !e.cle; this.recit('', 'Traitement', e.cle ? '<b>Une clé par nœud.</b> La passerelle vérifie qui parle.' : '<b>Clés retirées.</b> N’importe quel nœud peut parler.'); }
      if (a === 'jour' && !this.acc) { this.acc = { reste: 86400 }; this.sec = 0; }
    }
  };
})();
