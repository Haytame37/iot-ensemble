/* Cas d'étude : deux problèmes complets, question par question.
   Séparés des chapitres : la progression, la révision et les anciens bilans ne changent pas.
   e : énoncé, [clé:texte] = passage à surligner pour une question (look).
   Activités : tri, assoc, num, multi, choix (bonne réponse en premier), ordre. */
(function () {
  'use strict';
  const N = window.NOYAU;
  const NIV = ['Edge', 'Fog', 'Cloud'], COU = ['Perception', 'Réseau', 'Traitement', 'Application'], MSG = ['QoS 0', 'QoS 1', 'QoS 1 + RETAIN', 'QoS 1 + RETAIN + testament'];
  const STR = ['S · usurper', 'T · modifier', 'R · nier', 'I · espionner', 'D · bloquer', 'E · prendre des droits'];
  /* sur téléphone : serré = le tableau tient tel quel ; sinon chaque ligne devient une petite fiche */
  const tab = (t, l, serre) => `<div class="tb${serre ? ' serre' : ''}"><table><thead><tr>${t.map((x) => `<th scope="col">${x}</th>`).join('')}</tr></thead><tbody>${l.map((r) => `<tr>${r.map((x, i) => (i ? `<td data-t="${t[i]}">${x}</td>` : `<th scope="row">${x}</th>`)).join('')}</tr>`).join('')}</tbody></table></div>`;
  const ticket = (l, tot) => `<table class="ticket"><tbody>${l.map((r) => `<tr><td>${r[0]}</td><td>${r[1]} DH</td></tr>`).join('')}${tot ? `<tr><th scope="row">${tot[0]}</th><th>${tot[1]} DH</th></tr>` : ''}</tbody></table>`;
  const STRIDE = 'STRIDE, c’est une liste de six menaces, une par lettre. On la parcourt pour n’en oublier aucune : <b>S</b>poofing (usurper une identité), <b>T</b>ampering (modifier), <b>R</b>epudiation (nier), <b>I</b>nformation disclosure (espionner), <b>D</b>enial of service (bloquer), <b>E</b>levation of privilege (prendre des droits).';
  const HORS = 'Pas dans les quatre chapitres du cours. À vérifier avec le prof ou en classe.';

  N.cas = [
    { id: 'campus', t: 'Le campus intelligent', sous: 'On le fait ensemble', but: 'Chaque question est expliquée avant que tu répondes.',
      e: 'Une école veut rendre son campus intelligent. On équipe [n:10 salles] pour : [conso:réduire la consommation électrique (éclairage et ventilation automatiques selon la présence)], [temp:surveiller la température et l’humidité], et [fumee:alerter en cas de fumée ou de gaz]. [tdb:L’administration consulte un tableau de bord.] [hors:Les alarmes et l’automatisation doivent fonctionner même sans Internet.] [budget:Budget maximal : 20 000 DH.] [msg:Chaque salle envoie un message de 100 octets toutes les 30 s.]',
      q: [
        { t: 'Quoi installer ?', prof: 'Que doit-on installer ? (besoins et équipements)',
          clair: 'Le client dit ce qu’il <b>veut</b>. Toi, tu dis quel objet on <b>achète</b> pour chaque envie.',
          ou: 'Cherche les verbes : réduire, surveiller, alerter, consulter. Un verbe, un besoin. Le reste (10 salles, sans Internet, 20 000 DH) ce sont des contraintes.',
          look: ['conso', 'temp', 'fumee', 'tdb'], rap: 'Un <b>capteur</b> mesure le monde. Un <b>actionneur</b> agit dessus : il allume, il sonne, il ouvre.', rv: ['1.2', '3.5'],
          act: [
            { y: 'tri', q: 'D’abord, trie l’énoncé. Ce que le client veut obtenir, ou une limite à respecter ?', cats: ['Besoin', 'Contrainte'], items: [
              ['Éclairage et ventilation selon la présence', 0, 'Il faudra savoir s’il y a quelqu’un, puis commander la lampe.'], ['Même sans Internet', 1, 'Elle décide de la question 2 : où traiter les données.'], ['Surveiller la température et l’humidité', 0, 'Un capteur par salle.'], ['20 000 DH au maximum', 1, 'Elle se vérifie à la question 7.'], ['Alerter en cas de fumée', 0, 'Un capteur de gaz et de quoi faire du bruit.'], ['Un message de 100 octets toutes les 30 s', 1, 'Elle sert à la question 9 : le volume par jour.']] },
            { y: 'assoc', q: 'Maintenant, un équipement pour chaque besoin.', ch: ['DHT22', 'PIR', 'LDR', 'MQ-2', 'Module relais', 'Buzzer'], items: [
              ['Y a-t-il quelqu’un ?', 'PIR', 'Le PIR détecte un corps qui bouge.'], ['Fait-il déjà jour ?', 'LDR', 'La LDR change avec la lumière : inutile d’allumer en plein soleil.'], ['Température et humidité', 'DHT22', 'Un seul capteur donne les deux mesures.'], ['Fumée ou gaz', 'MQ-2', 'Il réagit à la fumée et à plusieurs gaz.'], ['Allumer la lampe et le ventilateur', 'Module relais', 'L’ESP32 ne peut pas alimenter une lampe : le relais sert d’interrupteur.'], ['Prévenir les gens dans la salle', 'Buzzer', 'Il sonne sur place, sans réseau.']] },
            { y: 'multi', q: 'Et pour faire marcher le tout, que faut-il encore ?', a: [['Un ESP32 par salle', 1, 'Il lit les capteurs et commande les relais.'], ['Des points d’accès Wi-Fi', 1, 'Les salles doivent joindre le réseau de l’école.'], ['Un seul Raspberry Pi pour tout le campus', 1, 'C’est le chef d’équipe local.'], ['Un Raspberry Pi dans chaque salle', 0, 'Trop cher et inutile : l’ESP32 suffit dans la salle.'], ['Une caméra par salle', 0, 'Personne ne l’a demandée, et elle filme des gens.']] }],
          dit: '<p><b>Dans chaque salle</b> : un ESP32, un DHT22 (température et humidité), un PIR (présence), une LDR (lumière), un MQ-2 (fumée et gaz), un module relais à deux canaux (lampe et ventilateur) et un buzzer.</p><p><b>Pour tout le campus</b> : des points d’accès Wi-Fi, un Raspberry Pi avec un broker Mosquitto, et un tableau de bord.</p>',
          crit: ['Chaque besoin de l’énoncé a son équipement', 'J’ai des capteurs <b>et</b> des actionneurs', 'J’ai séparé « par salle » et « pour le campus »'],
          plus: 'Le MQ-2 aide à prévenir, mais ce n’est pas un détecteur d’incendie certifié. Le dire sur ta copie montre que tu penses au vrai bâtiment.' },

        { t: 'Edge, fog ou cloud ?', prof: 'Edge, fog, cloud ou hybride ? Justifier.',
          clair: 'Pour chaque travail à faire : <b>qui</b> s’en occupe ? L’objet lui-même, la boîte d’à côté, ou un serveur loin d’ici ? Et <b>pourquoi</b> ?',
          ou: 'Cherche ce qui doit marcher quand quelque chose tombe en panne. Ici, une phrase entière le dit.',
          look: ['hors'], rap: '<b>Edge</b> : sur l’objet, tout de suite. <b>Fog</b> : une passerelle dans le bâtiment. <b>Cloud</b> : un serveur lointain, très puissant, qui a besoin d’Internet.', rv: ['4.1'],
          sch: ['casCoupureCampus', 'Coupe un lien, et regarde ce qui marche encore. Essaie aussi « Tout au cloud ».'],
          act: [
            { y: 'tri', q: 'Ne cherche pas une réponse pour tout le projet. Prends les tâches une par une.', cats: NIV, items: [
              ['Faire sonner l’alarme fumée', 0, 'Elle doit sonner même sans Wi-Fi. L’ESP32 décide seul.'], ['Éteindre la lampe quand la salle est vide', 0, 'Un capteur, une salle : pas besoin de demander à quelqu’un d’autre.'], ['Calculer la moyenne des 10 salles', 1, 'Il faut voir toutes les salles à la fois. Le Raspberry Pi les reçoit toutes.'], ['Afficher le tableau de bord pendant une coupure d’Internet', 1, 'Le Raspberry Pi est dans l’école : le réseau local suffit (p. 12).'], ['Garder deux ans de mesures et comparer les mois', 2, 'Beaucoup de stockage, et rien ne presse.'], ['Voir le campus depuis chez soi', 2, 'Il faut un serveur joignable par Internet.']] },
            { y: 'choix', q: 'Les trois niveaux servent. Quel mot écris-tu sur ta copie ?', a: ['Hybride', 'Edge', 'Fog', 'Cloud'], e: 'Hybride = plusieurs niveaux travaillent ensemble. Ce mot seul ne suffit pas : donne un travail et une raison à chaque niveau.' }],
          dit: '<p>Je choisis une architecture <b>hybride</b>.</p>' + tab(['Niveau', 'Son travail', 'Parce que'], [['Edge, ESP32', 'Alarme fumée, lampes', 'Réaction immédiate, même sans réseau'], ['Fog, Raspberry Pi', 'Broker, moyennes, tableau de bord local', 'Marche sans Internet, et réunit les 10 salles'], ['Cloud', 'Historique, statistiques, accès de loin', 'Grand stockage, et rien ne presse']]),
          crit: ['J’ai écrit « hybride »', 'Chaque niveau a <b>un travail</b>', 'Chaque niveau a <b>une raison</b>', 'J’ai cité « même sans Internet »'],
          plus: 'Le cours range une passerelle parfois dans l’edge (p. 8), parfois dans le fog (p. 11). Ce n’est donc pas le nom qui compte, c’est ta raison.' },

        { t: 'Les quatre couches', prof: 'Proposer une architecture IoT en couches, la justifier et donner un exemple de matériel par couche.',
          clair: 'Range tout ton matériel dans quatre tiroirs, du capteur jusqu’à l’écran. Pour chaque tiroir : un objet, et pourquoi lui.',
          ou: 'Suis une mesure : elle naît dans la salle, elle voyage, quelqu’un la traite, quelqu’un la regarde.',
          look: ['n', 'temp', 'tdb'], rap: 'Les quatre couches du cours (ch. 4, p. 2) : <b>Perception</b>, <b>Réseau</b>, <b>Traitement</b>, <b>Application</b>.', rv: ['1.5', '1.6'],
          act: [
            { y: 'tri', q: 'Dans quel tiroir ranges-tu chaque élément ?', cats: COU, items: [
              ['DHT22', 0, 'Il mesure.'], ['Module relais', 0, 'Il agit. Les actionneurs sont avec les capteurs.'], ['ESP32', 0, 'Le cours range les cartes en Perception (p. 2). Il fait aussi du traitement edge : écris-le, c’est un plus.'], ['Point d’accès Wi-Fi', 1, 'Il transporte, il ne décide rien.'], ['Raspberry Pi avec ses règles', 2, 'Il reçoit, trie, calcule et décide.'], ['Serveur cloud de l’historique', 2, 'Stocker et analyser, c’est du traitement.'], ['MQTT', 3, 'Le cours le classe en Application (p. 2) : le Wi-Fi transporte, MQTT organise les messages.'], ['Tableau de bord ThingsBoard', 3, 'C’est ce que la personne regarde.']] }],
          dit: tab(['Couche', 'Rôle', 'Matériel', 'Pourquoi'], [['Perception', 'Mesurer et agir', 'ESP32, DHT22, PIR, LDR, MQ-2, relais', 'Peu cher, Wi-Fi intégré'], ['Réseau', 'Transporter', 'Points d’accès Wi-Fi', 'Il y a du courant et des murs proches'], ['Traitement', 'Trier, décider, garder', 'Raspberry Pi (fog) et cloud', 'Un seul Pi suffit pour 10 salles'], ['Application', 'Montrer, alerter', 'ThingsBoard, avec MQTT', 'Libre, et s’installe sur place']]),
          crit: ['Les quatre couches, dans l’ordre', 'Un matériel précis par couche, pas « un capteur »', 'Une raison courte pour chaque choix'],
          plus: '« Justifier » veut dire ajouter « parce que ». Une ligne par couche suffit.' },

        { t: 'Le dessin', prof: 'Dessiner cette architecture.',
          clair: 'Quatre boîtes empilées, avec des flèches. Le correcteur doit tout comprendre <b>sans lire ton texte</b>.',
          ou: 'Reprends ta réponse à la question 3. Tu n’inventes rien de nouveau : tu dessines le tableau.',
          look: [], rap: 'Les mesures <b>montent</b> vers l’écran. Les ordres <b>descendent</b> vers les actionneurs.', rv: ['1.1', '1.5'],
          sch: ['casArchiCampus', 'Prends une feuille. Dessine chaque morceau avant de faire apparaître le suivant.'],
          act: [{ y: 'ordre', q: 'L’administration clique sur « éteindre ». Remets le trajet de l’ordre dans le sens.', r: ['Tableau de bord', 'Broker sur le Raspberry Pi', 'Point d’accès Wi-Fi', 'ESP32 de la salle', 'Relais de la lampe'], e: 'L’ordre descend : application, traitement, réseau, puis perception.' }],
          dit: '<p>Mon dessin, de bas en haut :</p><ol><li><b>Perception</b> : ESP32, DHT22, PIR, LDR, MQ-2, relais, buzzer, avec « × 10 salles ».</li><li><b>Réseau</b> : points d’accès Wi-Fi.</li><li><b>Traitement</b> : Raspberry Pi (broker, règles), relié au cloud (historique).</li><li><b>Application</b> : tableau de bord et alertes.</li></ol><p>Une flèche « mesures » qui monte, une flèche « ordres » qui descend.</p>',
          crit: ['Quatre boîtes avec leur nom', 'Du vrai matériel écrit <b>dans</b> les boîtes', 'Une flèche qui monte et une flèche qui descend, avec leur nom', 'Le nom du réseau est écrit'],
          plus: 'Le tableau de bord est à deux endroits : sur le Raspberry Pi (pour marcher sans Internet) et dans le cloud (pour le voir de loin).' },

        { t: 'Les échanges', prof: 'Dessiner les échanges (transactions) et les relations entre les éléments.',
          clair: 'Raconte une conversation : <b>qui</b> parle, <b>à qui</b>, et <b>dans quel ordre</b>. Une colonne par personnage, le temps descend.',
          ou: 'Choisis deux histoires simples : une mesure qui monte, puis un ordre qui descend.',
          look: ['conso', 'temp', 'tdb'], rap: 'En MQTT, personne ne se parle directement : tout passe par le <b>broker</b>. <b>QoS 0</b> : je lance, tant pis si ça se perd. <b>QoS 1</b> : je répète jusqu’à l’accusé de réception. <b>RETAIN</b> : le broker garde le dernier message. <b>Testament</b> : il l’annonce si l’objet disparaît.', rv: ['4.4', '4.5', '4.6'],
          sch: ['casEchangesCampus', 'À chaque message, touche en haut celui qui le reçoit.'],
          act: [
            { y: 'tri', q: 'Choisis les options de chaque topic. Demande-toi : et si ce message se perd ? Et si quelqu’un arrive après ?', cats: MSG, items: [
              ['<code>ecole/bloc1/salle3/temperature</code>', 0, 'Une mesure perdue, et la suivante arrive 30 s après.'], ['<code>ecole/bloc1/salle3/fumee/alerte</code>', 1, 'Une alerte doit arriver. La recevoir deux fois n’est pas grave.'], ['<code>ecole/bloc1/salle3/lampe/cmd</code>', 1, 'L’ordre doit arriver. Mais pas de RETAIN : un ESP32 qui redémarre rejouerait un vieil ordre.'], ['<code>ecole/bloc1/salle3/lampe/etat</code>', 2, 'Un écran qui s’ouvre doit savoir tout de suite si la lampe est allumée.'], ['<code>ecole/bloc1/salle3/statut</code>', 3, 'Si l’ESP32 disparaît, le broker publie « hors ligne » à sa place.']] },
            { y: 'choix', q: 'Quel filtre reçoit la température de toutes les salles, de tous les blocs ?', a: ['<code>ecole/+/+/temperature</code>', '<code>ecole/#/temperature</code>', '<code>ecole/+/temperature</code>', '<code>ecole/bloc1/+/temperature</code>'], e: 'Un <code>+</code> par niveau : un pour le bloc, un pour la salle. Le <code>#</code> se place seulement à la fin.' }],
          dit: '<p><b>Une mesure</b> : l’ESP32 publie <code>…/temperature</code> au broker. Le broker la transmet au tableau de bord, abonné à <code>ecole/#</code>.</p><p><b>Un ordre</b> : la personne clique, le tableau de bord publie <code>…/lampe/cmd</code>, le broker transmet à l’ESP32, qui publie ensuite <code>…/lampe/etat</code>.</p>' + tab(['Topic', 'QoS', 'RETAIN', 'Testament'], [['…/temperature', '0', 'non', 'non'], ['…/fumee/alerte', '1', 'non', 'non'], ['…/lampe/cmd', '1', 'non', 'non'], ['…/lampe/etat', '1', 'oui', 'non'], ['…/statut', '1', 'oui', 'oui']], 1) + '<p>Le testament de <code>statut</code> dit « hors ligne ».</p>',
          crit: ['Le broker est au milieu de chaque échange', 'Une mesure qui monte <b>et</b> un ordre qui descend', 'L’ESP32 confirme avec un topic « etat »', 'Une raison pour chaque QoS'],
          plus: 'Sépare toujours <code>cmd</code> (ce qu’on demande) et <code>etat</code> (ce qui est vrai). Sinon, l’écran affiche « éteinte » alors que la lampe brille encore.' },

        { t: 'Les connexions', prof: 'Quels modes de connexion utiliser ? Justifier.',
          clair: 'Pour chaque trait de ton dessin : c’est un fil, du Wi-Fi, autre chose ? Et pourquoi ?',
          ou: 'Pose deux questions à chaque trait : c’est loin ? il y a du courant ? Ici, tout est dans des salles.',
          look: ['n', 'msg'], rap: 'Le <b>Wi-Fi</b> porte beaucoup de données sur quelques dizaines de mètres, mais il consomme. <b>LoRaWAN</b> porte très loin avec très peu d’énergie, mais de tout petits messages.', rv: ['4.8'],
          act: [
            { y: 'tri', q: 'Quelle connexion pour chaque trait ?', cats: ['Fil (GPIO)', 'Wi-Fi', 'Ethernet', 'HTTPS'], items: [
              ['DHT22 → ESP32', 0, 'Quelques centimètres : un fil suffit.'], ['ESP32 → réseau de l’école', 1, 'Il est déjà dans la puce, et les salles ont du courant.'], ['Raspberry Pi → prise réseau', 2, 'Il ne bouge pas, et tout le monde dépend de lui : le câble est plus stable.'], ['Navigateur → tableau de bord', 3, 'C’est du web, et c’est chiffré. WebSocket sert ensuite au direct.']] },
            { y: 'choix', q: 'Pourquoi ne pas prendre LoRaWAN dans ce campus ?', a: ['Les salles sont proches et ont déjà du courant', 'LoRaWAN ne sait pas envoyer une température', 'LoRaWAN a besoin d’une carte SIM par salle', 'L’ESP32 ne fonctionne jamais avec LoRa'], e: 'LoRaWAN est utile dehors, loin, et sur batterie. Ici, il coûterait une passerelle de plus, sans rien apporter.' }],
          dit: '<ul><li><b>Capteurs vers ESP32</b> : broches GPIO et analogiques, car ils sont à quelques centimètres.</li><li><b>ESP32 vers Raspberry Pi</b> : Wi-Fi, car il est intégré et les salles ont du courant.</li><li><b>Raspberry Pi</b> : Ethernet, plus stable, puis Internet vers le cloud.</li><li><b>Messages</b> : MQTT. <b>Écran</b> : HTTPS et WebSocket.</li></ul><p>Pas de LoRaWAN : il sert surtout dehors, loin et sur batterie.</p>',
          crit: ['Un mode pour chaque trait du dessin', 'Une raison : distance, courant ou débit', 'J’ai dit pourquoi je refuse une autre solution'],
          plus: 'Ne mélange pas le chemin et la langue. Wi-Fi, Ethernet, 4G : le chemin. MQTT, HTTPS : la langue parlée dessus.' },

        { t: 'Le budget', prof: 'Détailler chaque couche : carte, nombre de capteurs et d’actionneurs. Vérifier le budget.',
          clair: 'Fais un ticket de caisse : combien de chaque objet, à quel prix. Puis compare le total au budget.',
          ou: 'Il faut le nombre de salles et le budget. Les prix ci-dessous sont des exemples : prends ceux de ton énoncé s’il en donne.',
          look: ['n', 'budget'], rap: 'Un objet par salle se multiplie par 10. Un objet pour tout le campus se compte <b>une seule fois</b>.', rv: ['1.6'],
          act: [
            { y: 'num', q: 'Le ticket d’une salle, puis du campus.', avant: '<div class="tickets">' + ticket([['ESP32', 80], ['DHT22', 50], ['PIR', 20], ['LDR et résistance', 5], ['MQ-2', 30], ['Relais à 2 canaux', 30], ['Buzzer', 5], ['Alimentation, boîtier, câbles', 100]], ['Une salle', '?']) + ticket([['10 salles', '?'], ['1 Raspberry Pi complet', '1 500'], ['3 points d’accès, 500 chacun', '?'], ['1 onduleur', 600]], ['Sous-total', '?']) + '</div>', champs: [
              { q: 'Une salle', u: 'DH', r: 320, tol: 0, ind: 'Additionne les huit lignes du premier ticket.', sol: '80 + 50 + 20 + 5 + 30 + 30 + 5 + 100 = 320 DH' },
              { q: 'Les 10 salles', u: 'DH', r: 3200, tol: 0, ind: 'Le prix d’une salle, dix fois.', sol: '320 × 10 = 3 200 DH' },
              { q: 'Le sous-total du campus', u: 'DH', r: 6800, tol: 0, ind: 'Les salles + le Raspberry Pi + 3 × 500 + l’onduleur.', sol: '3 200 + 1 500 + 1 500 + 600 = 6 800 DH' },
              { q: 'Le total, avec 20 % pour l’installation et les imprévus', u: 'DH', r: 8160, tol: 0, ind: '20 % de 6 800 = 1 360. Ajoute-les.', sol: '6 800 + 1 360 = 8 160 DH, bien sous 20 000 DH' }] },
            { y: 'num', q: 'Compte aussi le matériel.', champs: [
              { q: 'Nombre de capteurs dans tout le campus', u: 'capteurs', r: 40, tol: 0, ind: 'Par salle : DHT22, PIR, LDR, MQ-2.', sol: '4 par salle × 10 = 40 capteurs' },
              { q: 'Nombre de voies de relais', u: 'voies', r: 20, tol: 0, ind: 'Une pour la lampe, une pour le ventilateur.', sol: '2 par salle × 10 = 20 voies, plus 10 buzzers' }] }],
          dit: tab(['Par salle', 'Broche', 'Prix'], [['1 ESP32', '–', '80 DH'], ['1 DHT22', 'GPIO4', '50 DH'], ['1 PIR', 'GPIO27', '20 DH'], ['1 LDR et 10 kΩ', 'GPIO34', '5 DH'], ['1 MQ-2 et diviseur', 'GPIO35', '30 DH'], ['1 relais à 2 canaux', 'GPIO25, 26', '30 DH'], ['1 buzzer', 'GPIO33', '5 DH'], ['Alimentation, boîtier', '–', '100 DH']], 1) + '<p>Une salle : 320 DH. Dix salles : 3 200 DH. Avec le Raspberry Pi (1 500), 3 points d’accès (1 500) et l’onduleur (600) : 6 800 DH. Avec 20 % de réserve : <b>8 160 DH, inférieur à 20 000 DH</b>.</p><p>Total : 40 capteurs, 20 voies de relais, 10 buzzers.</p>',
          crit: ['Le calcul est visible, pas seulement le résultat', 'J’ai compté une réserve', 'J’ai écrit la conclusion : le budget est respecté', 'J’ai le nombre de capteurs et d’actionneurs'],
          plus: 'Le module MQ-2 est alimenté en 5 V. L’ESP32 accepte 3,3 V au maximum : il faut un diviseur de tension sur sa sortie (étape 3.4).' },

        { t: 'La sécurité', prof: 'Quelles mesures de sécurité : chiffrement, authentification, autres mécanismes ?',
          clair: 'Trois questions : qui peut <b>lire</b> ? <b>qui es-tu</b> ? qu’as-tu <b>le droit</b> de faire ?',
          ou: 'L’énoncé n’en parle pas. C’est à toi de regarder chaque trait de ton dessin et de te demander qui pourrait s’y glisser.',
          look: ['fumee', 'tdb'], rap: '<b>Chiffrement</b> : une enveloppe fermée. <b>Authentification</b> : la carte d’identité. <b>Autorisation</b> : la liste des portes que ta carte ouvre (ch. 4, p. 45).', rv: ['4.10', '1.8'],
          sch: ['casSecuriteCampus', 'Lance une attaque, puis active la protection qui la bloque.'],
          act: [{ y: 'tri', q: 'À quoi sert chaque mesure ?', cats: ['Chiffrement', 'Authentification', 'Autorisation', 'Réseau et objets'], items: [
            ['MQTT sur TLS, port 8883', 0, 'Sur le port 1883, tout circule en clair.'], ['HTTPS pour le tableau de bord', 0, 'Le mot de passe ne voyage plus en clair.'], ['Un mot de passe différent pour chaque ESP32', 1, 'Si une carte est volée, on coupe seulement celle-là.'], ['Un certificat X.509 par objet', 1, 'Une carte d’identité numérique, difficile à copier.'], ['La salle 3 publie seulement sur ses topics', 2, 'C’est une ACL : une liste de droits par topic.'], ['Un simple lecteur ne peut pas éteindre les lampes', 2, 'Il est connu, mais il n’a pas ce droit.'], ['Un réseau Wi-Fi réservé aux objets', 3, 'Un téléphone infecté ne voit pas les ESP32.'], ['Des mises à jour signées', 3, 'La carte refuse un programme qui ne vient pas de nous.']] }],
          dit: '<ul><li><b>Chiffrement</b> : MQTT sur TLS (port 8883), HTTPS, Wi-Fi en WPA2 ou WPA3.</li><li><b>Authentification</b> : un identifiant ou un certificat X.509 par objet, aucune connexion anonyme.</li><li><b>Autorisation</b> : des ACL par topic, et des rôles pour les personnes.</li><li><b>Autres</b> : réseau séparé pour les objets, pare-feu, mots de passe par défaut changés, mises à jour signées, sauvegardes et journaux.</li></ul>',
          crit: ['Les trois mots : chiffrement, authentification, autorisation', 'Un mécanisme précis pour chacun', 'Au moins une autre protection (réseau, mises à jour, journaux)'],
          plus: 'La présence dans les salles parle de personnes : cite la loi 09-08 (ch. 4, p. 75).' },

        { t: 'Le volume par jour', prof: 'Calculer le volume de données produit par jour et conclure.',
          clair: 'Combien de messages dans une journée ? Combien pèse un message ? Combien de salles ? Tu multiplies les trois.',
          ou: 'Une seule phrase contient tout : la taille et l’intervalle. Ajoute le nombre de salles.',
          look: ['n', 'msg'], rap: 'Une journée = 24 × 3 600 = <b>86 400 s</b>. 1 Mo = 1 000 000 octets.',
          act: [
            { y: 'num', q: 'Une multiplication à la fois.', champs: [
              { q: 'Messages d’une salle par jour', u: 'messages', r: 2880, tol: 0, ind: '86 400 s, un message toutes les 30 s.', sol: '86 400 ÷ 30 = 2 880 messages' },
              { q: 'Octets d’une salle par jour', u: 'octets', r: 288000, tol: 0, ind: 'Chaque message pèse 100 octets.', sol: '2 880 × 100 = 288 000 octets' },
              { q: 'Tout le campus, en Mo par jour', u: 'Mo', r: 2.88, tol: 0.011, ind: '10 salles, puis divise par 1 000 000.', sol: '288 000 × 10 = 2 880 000 octets = 2,88 Mo' }] },
            { y: 'choix', q: 'Que conclus-tu ?', a: ['C’est très peu : le Wi-Fi suffit largement', 'C’est énorme : il faut de la fibre optique', 'C’est trop : il faut supprimer des capteurs', 'On ne peut rien conclure sans le budget'], e: 'Une journée entière des 10 salles pèse à peu près comme une photo de téléphone. Un calcul sans conclusion perd des points.' }],
          dit: '<p>Messages par salle : 86 400 ÷ 30 = 2 880 par jour.</p><p>Volume : 2 880 × 100 × 10 = 2 880 000 octets, soit <b>2,88 Mo par jour</b> (sans compter les en-têtes).</p><p><b>Conclusion</b> : le volume est faible, le Wi-Fi suffit largement, et le stockage coûte peu.</p>',
          crit: ['86 400 ÷ 30 est écrit', 'L’unité est écrite à chaque ligne', 'Il y a une phrase de conclusion'],
          plus: 'Piège classique : oublier de multiplier par le nombre de salles.' },

        { t: 'Les menaces', prof: 'Modélisation des menaces : donner le schéma de flux avec les frontières de confiance et la matrice STRIDE.',
          clair: 'Dessine le trajet des données, marque les endroits où elles <b>changent de territoire</b>, puis imagine six mauvaises surprises.',
          ou: 'Reprends ton dessin de la question 4. Tu lui ajoutes seulement des traits rouges.',
          look: ['fumee', 'tdb'], rap: STRIDE, hors: HORS, rv: ['4.10'],
          sch: ['casFrontieresCampus', 'Touche les endroits où la donnée change de zone. Ensuite, lance les six menaces.'],
          act: [{ y: 'tri', q: 'Quelle lettre de STRIDE pour chaque histoire ?', cats: STR, items: [
            ['Un faux ESP32 envoie une fausse alerte fumée', 0, 'Il se fait passer pour un autre. Réponse : un certificat par objet.'], ['« Allumer » devient « éteindre » pendant le trajet', 1, 'Le message est changé. Réponse : TLS.'], ['Une personne éteint une salle, puis dit « ce n’est pas moi »', 2, 'Sans trace, on ne peut rien prouver. Réponse : comptes personnels et journaux datés.'], ['Un voisin lit le Wi-Fi et sait quelles salles sont vides', 3, 'Une information fuit. Réponse : WPA3 et TLS.'], ['Le broker reçoit un million de messages et ne répond plus', 4, 'Le service tombe. Réponse : pare-feu, limite de débit, et alarme locale sur l’ESP32.'], ['Un élève trouve comment devenir administrateur', 5, 'Il obtient plus de droits que prévu. Réponse : rôles et droits minimaux.']] }],
          dit: '<p><b>Schéma de flux</b> : salles → Raspberry Pi → cloud → utilisateurs. Trois frontières de confiance : entre les salles et le serveur, entre le serveur et le cloud, entre le cloud et les utilisateurs.</p>' + tab(['Menace', 'Exemple', 'Ce qui est touché', 'Protection'], [['Spoofing', 'Faux ESP32', 'Authentification', 'Certificat par objet'], ['Tampering', 'Ordre modifié', 'Intégrité', 'TLS, mises à jour signées'], ['Repudiation', '« Ce n’est pas moi »', 'Non-répudiation', 'Comptes personnels, journaux'], ['Information disclosure', 'Présence espionnée', 'Confidentialité', 'TLS, WPA3, ACL'], ['Denial of service', 'Broker saturé', 'Disponibilité', 'Pare-feu, règles locales'], ['Elevation of privilege', 'Élève administrateur', 'Autorisation', 'Rôles, droits minimaux']]),
          crit: ['Les zones et les flèches sont dessinées', 'Les frontières sont en rouge, entre deux zones', 'Les six lettres, avec un exemple <b>du campus</b>', 'Une protection par ligne'],
          plus: 'Un exemple général (« un pirate attaque ») ne vaut pas grand-chose. Prends un objet de l’énoncé : la fumée, la lampe, la présence.' },
      ] },

    { id: 'ferme', t: 'La ferme d’oliviers', sous: 'À toi de jouer', but: 'Même méthode, autre terrain. L’aide est cachée : ouvre-la seulement si tu bloques.',
      e: 'Une ferme d’oliviers de [ha:10 ha] est divisée en [n:10 parcelles]. [champ:Il n’y a ni Wi-Fi ni électricité dans les champs.] [local:Un local technique (électricité, couverture 4G parfois coupée) abrite la pompe et les vannes, en tête de réseau.] On veut [irr:irriguer automatiquement selon l’humidité du sol], [bassin:surveiller le bassin] et [dist:suivre la ferme à distance]. [budget:Budget : 25 000 DH.] [msg:Chaque nœud envoie 20 octets toutes les 15 min.]',
      q: [
        { t: 'Quoi installer ?', prof: 'Que doit-on installer ? (besoins et équipements)',
          clair: 'Un objet pour chaque verbe de l’énoncé. Puis ce qu’il faut pour le faire vivre dehors, sans prise de courant.',
          ou: 'Fais deux listes : ce qui est dans les champs, et ce qui est dans le local technique. Les vannes sont dans le local.',
          look: ['n', 'champ', 'local', 'irr', 'bassin', 'dist'], rap: 'Un <b>capteur</b> mesure, un <b>actionneur</b> agit. Ici, les deux ne sont pas au même endroit.', rv: ['1.2', '3.5'],
          act: [
            { y: 'assoc', q: 'Un équipement pour chaque besoin.', ch: ['Sonde d’humidité capacitive', 'Batterie et petit panneau solaire', 'Passerelle LoRaWAN', 'Modem 4G', 'Électrovanne', 'Capteur à ultrasons étanche'], items: [
              ['Savoir si le sol a soif', 'Sonde d’humidité capacitive', 'Elle s’abîme moins dans la terre qu’une sonde résistive.'], ['Nourrir un nœud sans électricité', 'Batterie et petit panneau solaire', 'Il n’y a aucune prise dans les champs.'], ['Recevoir les 10 parcelles', 'Passerelle LoRaWAN', 'Une seule antenne écoute toute la ferme.'], ['Parler à Internet depuis le local', 'Modem 4G', 'La 4G est le seul accès, et elle coupe parfois.'], ['Laisser passer l’eau d’une parcelle', 'Électrovanne', 'Une par parcelle, toutes dans le local.'], ['Connaître le niveau du bassin', 'Capteur à ultrasons étanche', 'Le principe de l’écho, comme le HC-SR04.']] },
            { y: 'choix', q: 'Comment commander les vannes ?', a: ['Par un ESP32 et des relais dans le local', 'Par un nœud LoRa solaire à chaque vanne', 'Par un long câble jusqu’à chaque parcelle', 'Par un téléphone posé dans le local technique'], e: 'L’énoncé dit que les vannes sont dans le local, avec du courant. Beaucoup de copies les mettent dans les champs.' }],
          dit: '<p><b>Dans les champs</b> : 10 nœuds autonomes (ESP32 avec LoRa, deux sondes d’humidité, une sonde de température DS18B20, batterie, petit panneau solaire, boîtier étanche).</p><p><b>Dans le local</b> : une passerelle LoRaWAN avec un Raspberry Pi, un modem 4G, un onduleur, un ESP32 avec relais pour les 10 vannes et la pompe.</p><p><b>Autour</b> : niveau du bassin, débit, pluie. Et un tableau de bord.</p>',
          crit: ['Deux listes : champs et local', 'J’ai pensé à l’énergie des nœuds', 'Les vannes sont dans le local', 'Le bassin n’est pas oublié'] },

        { t: 'Edge, fog ou cloud ?', prof: 'Edge, fog, cloud ou hybride ? Justifier.',
          clair: 'Pour chaque travail : le nœud, le local technique, ou un serveur lointain ? Et pourquoi ?',
          ou: 'Trois mots de l’énoncé décident presque tout : « 4G parfois coupée ».',
          look: ['local', 'irr', 'dist'], rap: 'Le fog continue de travailler quand Internet est coupé (ch. 4, p. 12).', rv: ['4.1'],
          sch: ['casCoupureFerme', 'Avant de couper un lien, dis à voix haute ce qui va s’arrêter.'],
          act: [
            { y: 'tri', q: 'Qui fait quoi ?', cats: NIV, items: [
              ['Se rendormir entre deux mesures', 0, 'Le nœud gère lui-même son énergie.'], ['Arrêter la pompe si elle tourne à vide', 0, 'C’est un arrêt de sécurité : il se fait sur place, tout de suite.'], ['Décider d’ouvrir la vanne 3', 1, 'Il faut la mesure d’un champ et la vanne du local. La passerelle voit les deux, même sans 4G.'], ['Garder les mesures pendant une coupure 4G', 1, 'Le Raspberry Pi les stocke, puis les envoie quand la 4G revient.'], ['Comparer avec les étés précédents', 2, 'Long historique, gros calcul, rien ne presse.'], ['Suivre la ferme depuis la ville', 2, 'Il faut un serveur joignable par Internet.']] },
            { y: 'choix', q: 'Pour irriguer pendant une coupure 4G, que faut-il sur le Raspberry Pi ?', a: ['Un serveur LoRaWAN, un broker et les règles', 'Seulement le concentrateur radio LoRaWAN', 'Une copie du tableau de bord, et rien d’autre', 'Un deuxième modem 4G, d’un autre opérateur'], e: 'Le concentrateur capte seulement la radio. C’est le serveur LoRaWAN (par exemple ChirpStack) qui déchiffre les mesures. S’il est dans le cloud, l’irrigation s’arrête avec la 4G.' }],
          dit: '<p>Je choisis une architecture <b>hybride</b>.</p>' + tab(['Niveau', 'Son travail', 'Parce que'], [['Edge, ESP32', 'Mesurer, dormir, arrêter la pompe en danger', 'Économie d’énergie, réaction immédiate'], ['Fog, Raspberry Pi', 'Décider l’irrigation, garder les mesures', 'L’irrigation continue pendant une coupure 4G'], ['Cloud', 'Historique, prévisions, suivi à distance', 'Grand stockage et gros calculs']]),
          crit: ['J’ai cité la 4G coupée', 'La décision d’irriguer est dans le local, pas dans le cloud', 'Un travail et une raison par niveau'],
          plus: 'Pour briller : écris que le serveur LoRaWAN tourne sur le Raspberry Pi. Sans lui, le fog ne peut pas lire les capteurs.' },

        { t: 'Les quatre couches', prof: 'Proposer une architecture IoT en couches, la justifier et donner un exemple de matériel par couche.',
          clair: 'Les quatre mêmes tiroirs que le campus, avec le matériel de la ferme.',
          ou: 'Suis l’humidité d’une parcelle jusqu’au téléphone.',
          look: ['champ', 'local', 'dist'], rap: 'Perception, Réseau, Traitement, Application (ch. 4, p. 2).', rv: ['1.5', '1.6'],
          act: [{ y: 'tri', q: 'Range le matériel de la ferme.', cats: COU, items: [
            ['Sonde d’humidité capacitive', 0, 'Elle mesure.'], ['Électrovanne', 0, 'Elle agit.'], ['ESP32 avec LoRa', 0, 'La carte du nœud. Elle fait aussi un peu d’edge.'], ['Concentrateur LoRaWAN (la radio)', 1, 'Il transporte. Il est dans la même boîte que le Raspberry Pi, mais c’est un autre rôle.'], ['Modem 4G', 1, 'Le chemin vers Internet.'], ['Raspberry Pi avec ses règles', 2, 'Il décide d’irriguer.'], ['Historique dans le cloud', 2, 'Il garde et il analyse.'], ['Application sur le téléphone', 3, 'C’est ce que l’agriculteur regarde.']] }],
          dit: tab(['Couche', 'Matériel', 'Pourquoi'], [['Perception', 'ESP32 LoRa, sonde capacitive, DS18B20, électrovannes', 'Peu cher, consomme très peu en veille'], ['Réseau', 'LoRaWAN dans les champs, 4G vers Internet', 'Longue portée, sans Wi-Fi'], ['Traitement', 'Raspberry Pi et cloud', 'Décide sur place, garde l’historique'], ['Application', 'ThingsBoard, téléphone', 'Alertes et commande à distance']]),
          crit: ['Quatre couches dans l’ordre', 'LoRaWAN <b>et</b> 4G dans Réseau', 'Un « parce que » par couche'] },

        { t: 'Le dessin', prof: 'Dessiner cette architecture.',
          clair: 'Quatre boîtes, deux flèches. Ajoute où se trouve chaque boîte : champs, local, loin.',
          ou: 'Ta réponse à la question 3 contient déjà tout.',
          look: [], rap: 'Les mesures montent, les ordres descendent.', rv: ['1.5'],
          sch: ['casArchiFerme', 'Dessine d’abord seul sur ta feuille. Puis fais apparaître les morceaux pour comparer.'],
          act: [{ y: 'ordre', q: 'Le sol de la parcelle 3 est sec, la 4G est coupée. Remets l’histoire dans l’ordre.', r: ['La sonde mesure 25 %', 'Le nœud envoie par LoRaWAN', 'Le Raspberry Pi compare à 30 %', 'L’ESP32 du local active le relais', 'La vanne 3 s’ouvre'], e: 'Le cloud n’apparaît nulle part : c’est pour cela que la coupure ne gêne pas.' }],
          dit: '<p>De bas en haut :</p><ol><li><b>Perception</b> : 10 nœuds sur batterie dans les champs ; relais, 10 vannes et la pompe dans le local.</li><li><b>Réseau</b> : LoRaWAN dans les champs, Wi-Fi dans le local, 4G vers Internet.</li><li><b>Traitement</b> : Raspberry Pi (serveur LoRaWAN, broker, règles), puis cloud.</li><li><b>Application</b> : tableau de bord et téléphone.</li></ol>',
          crit: ['Quatre boîtes nommées', 'Le local et les champs sont distingués', 'La flèche des ordres ne passe pas forcément par le cloud', 'LoRaWAN et 4G sont écrits sur les traits'] },

        { t: 'Les échanges', prof: 'Dessiner les échanges (transactions) et les relations entre les éléments.',
          clair: 'Raconte l’histoire d’un arrosage, du sol sec jusqu’à la vanne refermée.',
          ou: 'Le sol est mesuré dans les champs, la décision se prend dans le local. Le cloud est seulement informé.',
          look: ['local', 'irr', 'dist'], rap: 'QoS 1 : au moins une fois. RETAIN : le dernier message reste affiché. Testament : annoncé si le client disparaît.', rv: ['4.4', '4.5', '4.6'],
          sch: ['casEchangesFerme', 'Touche en haut celui qui reçoit le message, ou celui qui décide.'],
          act: [
            { y: 'tri', q: 'Les options de chaque topic.', cats: MSG, items: [
              ['<code>ferme/parcelle3/humidite</code>', 1, 'Un message toutes les 15 min, et il décide de l’eau : on ne veut pas le perdre.'], ['<code>ferme/parcelle3/vanne/cmd</code>', 1, 'L’ordre doit arriver, mais il ne doit pas rester affiché.'], ['<code>ferme/parcelle3/vanne/etat</code>', 2, 'Un téléphone qui s’ouvre voit tout de suite l’état de la vanne.'], ['<code>ferme/passerelle/statut</code>', 3, 'Le broker du cloud annonce « hors ligne » si la passerelle disparaît.']] },
            { y: 'choix', q: 'La vanne reçoit deux fois OUVRIR. Pourquoi est-ce sans danger ?', a: ['Une vanne déjà ouverte reste ouverte', 'Le broker efface toujours le deuxième message', 'La vanne compte les messages qu’elle reçoit', 'QoS 1 interdit de recevoir un message deux fois'], e: 'OUVRIR est un ordre « idempotent » : le répéter ne change rien. Avec « BASCULER », le doublon refermerait la vanne : il faudrait QoS 2 (ch. 4, p. 38).' }],
          dit: '<p>1. Nœud → passerelle : humidité 25 % (LoRaWAN).<br>2. La passerelle décide : 25 est plus petit que 30.<br>3. Passerelle → ESP32 des vannes : OUVRIR (MQTT, QoS 1).<br>4. ESP32 → passerelle : état « ouverte » (RETAIN).<br>5. Passerelle → cloud : mesure et état (MQTT sur TLS, par la 4G).<br>6. Plus tard, à 46 % : FERMER.</p>' + tab(['Topic', 'QoS', 'RETAIN', 'Testament'], [['…/humidite', '1', 'non', 'non'], ['…/vanne/cmd', '1', 'non', 'non'], ['…/vanne/etat', '1', 'oui', 'non'], ['…/statut', '1', 'oui', 'oui']], 1) + '<p>Le testament de <code>ferme/passerelle/statut</code> dit « hors ligne ».</p>',
          crit: ['La décision est prise par la passerelle', 'La vanne confirme son état', 'J’ai dessiné l’ouverture <b>et</b> la fermeture', 'Le cloud reçoit, il ne décide pas'],
          plus: 'MQTT commence à la passerelle. Dans les champs, c’est LoRaWAN qui parle : ne mets pas de QoS MQTT sur ce trait.' },

        { t: 'Les connexions', prof: 'Quels modes de connexion utiliser ? Justifier.',
          clair: 'Un mode pour chaque trait, et la raison : distance, courant ou débit.',
          ou: 'Dans les champs : loin, et sans courant. Dans le local : tout près, avec du courant.',
          look: ['ha', 'champ', 'local', 'msg'], rap: 'LoRaWAN : très loin, très peu d’énergie, tout petits messages. C’est exactement 20 octets toutes les 15 min.', rv: ['4.8'],
          act: [
            { y: 'tri', q: 'Quelle connexion pour chaque trait ?', cats: ['LoRaWAN', 'Wi-Fi', '4G', 'HTTPS'], items: [
              ['Nœud du champ → passerelle', 0, 'Loin, sur batterie, 20 octets : il est fait pour ça.'], ['Passerelle → ESP32 des vannes', 1, 'Les deux sont dans le local, avec du courant.'], ['Passerelle → cloud', 2, 'Le seul accès à Internet. MQTT sur TLS passe par-dessus.'], ['Téléphone → tableau de bord', 3, 'C’est du web chiffré.']] },
            { y: 'choix', q: 'Pourquoi pas Zigbee dans les champs ?', a: ['Portée courte : il faudrait des relais alimentés', 'Zigbee ne transporte pas de nombres', 'Zigbee exige une carte SIM par nœud', 'Zigbee est interdit en dehors des maisons'], e: 'Zigbee fait passer les messages de voisin en voisin. Dans 10 ha sans courant, il manquerait des voisins allumés.' }],
          dit: '<ul><li><b>Champs → passerelle</b> : LoRaWAN, car c’est loin, sur batterie, avec de petits messages.</li><li><b>Dans le local</b> : Wi-Fi et MQTT, car c’est proche et alimenté.</li><li><b>Local → cloud</b> : 4G, avec MQTT sur TLS.</li><li><b>Cloud → téléphone</b> : HTTPS et WebSocket.</li></ul><p>Ni Wi-Fi ni BLE dans les champs : portée trop courte.</p>',
          crit: ['LoRaWAN justifié par la distance <b>et</b> la batterie', 'Trois chemins différents, pas un seul', 'J’ai refusé au moins une solution, avec une raison'] },

        { t: 'Le budget', prof: 'Détailler chaque couche : carte, nombre de capteurs et d’actionneurs. Vérifier le budget.',
          clair: 'Un ticket par groupe : les nœuds, la passerelle, la commande, le reste. Puis le total.',
          ou: 'Ce qui est dans les champs se multiplie par 10. Ce qui est dans le local se compte une fois.',
          look: ['n', 'budget'], rap: 'Prix donnés comme exemples. La réserve se calcule sur le sous-total.', rv: ['1.6'],
          act: [
            { y: 'num', q: 'Remplis les « ? » dans l’ordre.', avant: '<div class="tickets">' + ticket([['ESP32 avec LoRa', 220], ['2 sondes d’humidité', 60], ['DS18B20', 40], ['Batterie', 100], ['Panneau solaire', 80], ['Boîtier étanche', 100]], ['Un nœud', '?']) + ticket([['Raspberry Pi', '1 500'], ['Concentrateur LoRaWAN', '1 500'], ['Modem 4G', 600], ['Onduleur', 600]], ['La passerelle', '?']) + ticket([['10 nœuds', '?'], ['La passerelle', '?'], ['Commande (vannes, relais, pompe)', '3 230'], ['Météo et bassin', 360], ['Câbles et installation', '1 500']], ['Sous-total', '?']) + '</div>', champs: [
              { q: 'Un nœud', u: 'DH', r: 600, tol: 0, ind: 'Le premier ticket.', sol: '220 + 60 + 40 + 100 + 80 + 100 = 600 DH' },
              { q: 'La passerelle', u: 'DH', r: 4200, tol: 0, ind: 'Le deuxième ticket.', sol: '1 500 + 1 500 + 600 + 600 = 4 200 DH' },
              { q: 'Le sous-total', u: 'DH', r: 15290, tol: 0, ind: 'N’oublie pas : 10 nœuds.', sol: '6 000 + 4 200 + 3 230 + 360 + 1 500 = 15 290 DH' },
              { q: 'Le total, avec 15 % de réserve', u: 'DH', r: 17583.5, tol: 1.5, ind: '15 % de 15 290 = 2 293,5.', sol: '15 290 + 2 294 = 17 584 DH environ, sous 25 000 DH' }] },
            { y: 'num', q: 'Compte le matériel. En plus des nœuds, il y a 4 capteurs : DHT22, pluie, niveau, débit.', champs: [
              { q: 'Nombre total de capteurs', u: 'capteurs', r: 34, tol: 0, ind: 'Chaque nœud porte 2 sondes d’humidité et 1 DS18B20.', sol: '10 × 3 + 4 = 34 capteurs' },
              { q: 'Nombre d’actionneurs', u: 'actionneurs', r: 11, tol: 0, ind: 'Une vanne par parcelle, et la pompe.', sol: '10 vannes + 1 pompe = 11' }] }],
          dit: tab(['Groupe', 'Détail', 'Prix'], [['10 nœuds', '600 DH chacun', '6 000 DH'], ['Passerelle', 'Raspberry Pi, radio, 4G, onduleur', '4 200 DH'], ['Commande', '10 vannes 2 500, ESP32 80, relais 200, alimentation 150, contacteur 300', '3 230 DH'], ['Météo et bassin', 'DHT22 50, pluie 30, niveau 80, débit 200', '360 DH'], ['Installation', 'Câbles et pose', '1 500 DH'], ['Réserve', '15 %', '2 294 DH']]) + '<p>Total : <b>17 584 DH, inférieur à 25 000 DH</b>. 34 capteurs, 10 vannes et 1 pompe.</p>',
          crit: ['Les nœuds sont multipliés par 10, le reste non', 'La réserve est calculée', 'La conclusion compare au budget', 'Le nombre de capteurs et d’actionneurs est écrit'],
          plus: 'La pompe passe par un contacteur, pas par un petit relais : elle consomme beaucoup trop (étape 3.8, la règle d’or du courant).' },

        { t: 'La sécurité', prof: 'Quelles mesures de sécurité : chiffrement, authentification, autres mécanismes ?',
          clair: 'Les trois questions du campus, plus une quatrième : que se passe-t-il si tout tombe en panne avec la vanne ouverte ?',
          ou: 'Regarde ce qui est dehors, sans surveillance, et ce qui peut inonder un champ.',
          look: ['champ', 'local', 'dist'], rap: '<b>Sécurité</b> : contre quelqu’un de mal intentionné. <b>Sûreté</b> : contre l’accident, même sans pirate.', rv: ['4.10', '1.8'],
          sch: ['casSecuriteFerme', 'Quelle protection bloque quelle attaque ? Devine avant d’activer.'],
          act: [{ y: 'tri', q: 'À quoi sert chaque mesure ?', cats: ['Chiffrement', 'Authentification', 'Autorisation', 'Sûreté'], items: [
            ['AES-128 dans LoRaWAN', 0, 'Les messages radio sont illisibles pour un voisin.'], ['MQTT sur TLS par la 4G', 0, 'Le trajet vers le cloud est fermé aussi.'], ['Une clé différente par nœud', 1, 'Un faux nœud ne peut pas rejoindre le réseau. Cette entrée avec clé s’appelle OTAA.'], ['Un certificat pour la passerelle', 1, 'Le cloud sait à qui il parle.'], ['Le compte « lecture » ne peut pas ouvrir les vannes', 2, 'Chacun son rôle.'], ['Des vannes fermées quand il n’y a plus de courant', 3, 'Une panne ne doit pas inonder la parcelle.'], ['Une durée maximale d’arrosage', 3, 'Si une sonde se trompe, l’eau s’arrête quand même.'], ['Une commande manuelle de secours', 3, 'L’agriculteur garde toujours la main.']] }],
          dit: '<ul><li><b>Chiffrement</b> : AES-128 dans LoRaWAN, TLS (port 8883) par la 4G, HTTPS pour l’écran.</li><li><b>Authentification</b> : une clé unique par nœud (activation OTAA), un certificat X.509 pour la passerelle.</li><li><b>Autorisation</b> : ACL par topic, rôles pour les personnes.</li><li><b>Autres</b> : pare-feu, boîtiers et local fermés à clé, mises à jour signées.</li><li><b>Sûreté</b> : vannes fermées sans courant, durée maximale, commande manuelle.</li></ul>',
          crit: ['Chiffrement sur la radio <b>et</b> sur la 4G', 'Une identité par nœud', 'Au moins une règle de sûreté'],
          plus: 'Le détail de LoRaWAN (AES-128, OTAA) n’est pas dans les quatre chapitres. Si tu l’oublies, écris au moins « chiffré, avec une clé par objet ».' },

        { t: 'Volume et batterie', prof: 'Calculer le volume quotidien des mesures et estimer l’autonomie d’un nœud : batterie 2 500 mAh, actif 3 s à 100 mA toutes les 15 min, veille 0,01 mA.',
          clair: 'Deux calculs. Combien de données par jour ? Et combien de temps la batterie tient, sachant que le nœud dort presque tout le temps ?',
          ou: 'La taille et l’intervalle sont dans l’énoncé. Les nombres de la batterie sont dans la question.',
          look: ['n', 'msg'], rap: 'Courant moyen = (courant actif × temps actif) ÷ période + veille. Autonomie = capacité ÷ courant moyen. 15 min = <b>900 s</b>.', hors: 'Ce calcul d’autonomie n’est pas dans les quatre chapitres, mais la formule tient en deux lignes.',
          sch: ['casBatterie', 'Déplace les curseurs. Qu’est-ce qui vide le plus la batterie ?'],
          act: [
            { y: 'num', q: 'Le volume.', champs: [
              { q: 'Messages d’un nœud par jour', u: 'messages', r: 96, tol: 0, ind: '24 h × 60 = 1 440 min, un message toutes les 15 min.', sol: '1 440 ÷ 15 = 96 messages' },
              { q: 'Toute la ferme, en ko par jour', u: 'ko', r: 19.2, tol: 0.05, ind: '96 × 20 octets × 10 nœuds, puis divise par 1 000.', sol: '96 × 20 × 10 = 19 200 octets = 19,2 ko' }] },
            { y: 'num', q: 'L’autonomie.', champs: [
              { q: 'Courant moyen', u: 'mA', r: 0.343, tol: 0.006, ind: '100 mA pendant 3 s, étalés sur 900 s. Puis ajoute la veille.', sol: '(100 × 3) ÷ 900 + 0,01 = 0,333 + 0,01 = 0,343 mA' },
              { q: 'Autonomie en heures', u: 'h', r: 7286, tol: 90, ind: '2 500 mAh divisés par le courant moyen.', sol: '2 500 ÷ 0,343 = 7 290 h environ' },
              { q: 'Autonomie en jours', u: 'jours', r: 303.6, tol: 5, ind: 'Divise par 24.', sol: '7 290 ÷ 24 = environ 300 jours' }] }],
          dit: '<p><b>Volume</b> : 96 messages × 20 octets × 10 nœuds = 19 200 octets, soit <b>19,2 ko par jour</b>. C’est très peu, donc adapté à LoRaWAN.</p><p><b>Courant moyen</b> : (100 × 3) ÷ 900 + 0,01 = 0,343 mA.</p><p><b>Autonomie</b> : 2 500 ÷ 0,343 = 7 290 h, soit <b>environ 300 jours</b>.</p><p><b>Conclusion</b> : valeur théorique. Une vraie carte consomme plus en veille, d’où le petit panneau solaire.</p>',
          crit: ['15 min converties en 900 s', 'La veille est ajoutée', 'Le résultat est en jours', 'J’ai écrit que c’est théorique'],
          plus: 'Piège : faire 2 500 ÷ 100 = 25 h. Ce serait vrai si le nœud ne dormait jamais.' },

        { t: 'La logique de la vanne', prof: 'Écrire la logique d’une vanne : ouvrir si humidité < 30 %, fermer si > 45 %.',
          clair: 'Trois cas : trop sec, assez mouillé, et <b>entre les deux</b>. C’est le troisième qui fait la question.',
          ou: 'La question donne deux seuils. Demande-toi pourquoi deux, et pas un seul.',
          look: ['irr'], rap: 'L’<b>hystérésis</b> : entre les deux seuils, on ne change rien. Comme le thermostat du cours (ch. 3, p. 72-73).', rv: ['3.10'],
          sch: ['casVanne', 'Fais glisser l’humidité. Puis simule trois jours avec un seuil, et avec deux.'],
          act: [
            { y: 'tri', q: 'Que fait la vanne ?', cats: ['Elle est ouverte', 'Elle est fermée'], items: [
              ['25 %, elle était fermée', 0, 'Plus petit que 30 : on ouvre.'], ['38 %, elle était ouverte', 0, 'Entre les deux : elle reste comme elle était.'], ['38 %, elle était fermée', 1, 'Entre les deux : elle reste comme elle était.'], ['50 %, elle était ouverte', 1, 'Plus grand que 45 : on ferme.']] },
            { y: 'ordre', q: 'Remets le programme dans l’ordre.', r: ['<code>bool ouverte = false;</code>', '<code>void regler(float h) {</code>', '<code>if (h &lt; 30) ouverte = true;</code>', '<code>if (h &gt; 45) ouverte = false;</code>', '<code>digitalWrite(VANNE, ouverte ? HIGH : LOW);</code>', '<code>}</code>'], libre: [[2, 3]], e: 'La variable est <b>avant</b> la fonction : elle garde sa valeur d’un passage à l’autre. Déclarée dedans, elle serait oubliée à chaque fois. L’ordre des deux <code>if</code> ne change rien.' }],
          dit: '<pre tabindex="0"><code>bool ouverte = false;   // gardée d’un passage à l’autre\n\nvoid regler(float h) {\n  if (h &lt; 30) ouverte = true;\n  if (h &gt; 45) ouverte = false;\n  digitalWrite(VANNE, ouverte ? HIGH : LOW);\n}</code></pre><p>Entre 30 et 45 %, la vanne garde son état : elle ne s’ouvre pas et ne se ferme pas sans arrêt.</p>',
          crit: ['Deux <code>if</code>, sans <code>else</code>', 'La variable est globale (ou <code>static</code>)', 'J’ai expliqué le cas entre 30 et 45', 'Le mot « hystérésis » est écrit'],
          plus: 'Beaucoup de modules relais s’activent avec LOW. Une phrase suffit : « si le relais est actif à l’état bas, j’inverse HIGH et LOW ».' },

        { t: 'Les menaces', prof: 'Modélisation des menaces : donner le schéma de flux avec les frontières de confiance et la matrice STRIDE.',
          clair: 'Le trajet des données, les changements de territoire en rouge, puis les six lettres avec des exemples de la ferme.',
          ou: 'Quatre zones : champs, local technique, cloud, utilisateurs.',
          look: ['champ', 'local', 'dist'], rap: STRIDE, hors: HORS, rv: ['4.10'],
          sch: ['casFrontieresFerme', 'Combien de frontières ? Dis un nombre, puis cherche-les.'],
          act: [{ y: 'tri', q: 'Quelle lettre pour chaque histoire ?', cats: STR, items: [
            ['Un faux nœud annonce un sol très sec', 0, 'Fausse identité. Réponse : une clé unique par nœud.'], ['FERMER devient OUVRIR pendant le trajet', 1, 'Le message est changé. Réponse : contrôle d’intégrité de LoRaWAN, TLS.'], ['Quelqu’un ouvre les vannes de loin, puis le nie', 2, 'Réponse : comptes personnels et journaux datés.'], ['Un concurrent lit les mesures de la ferme', 3, 'Réponse : AES-128 et TLS.'], ['Un brouilleur radio coupe les messages', 4, 'Réponse : durée maximale d’arrosage, commande manuelle.'], ['Un simple visiteur du site commande la pompe', 5, 'Réponse : rôles, ACL, droits minimaux.']] }],
          dit: '<p><b>Schéma de flux</b> : champs → local technique → cloud → utilisateurs, avec trois frontières de confiance.</p>' + tab(['Menace', 'Exemple', 'Ce qui est touché', 'Protection'], [['Spoofing', 'Faux nœud, sol sec', 'Authentification', 'Clé unique par nœud'], ['Tampering', 'Ordre de vanne modifié', 'Intégrité', 'LoRaWAN, TLS'], ['Repudiation', 'Nier avoir ouvert', 'Non-répudiation', 'Comptes personnels, journaux'], ['Information disclosure', 'Mesures interceptées', 'Confidentialité', 'AES-128, TLS'], ['Denial of service', 'Brouillage, 4G coupée', 'Disponibilité', 'Décision locale, commande manuelle'], ['Elevation of privilege', 'Visiteur qui pilote la pompe', 'Autorisation', 'Rôles, ACL']]),
          crit: ['Quatre zones et trois frontières', 'Six lignes, avec des exemples de la ferme', 'La propriété touchée est nommée', 'Une protection par ligne'] },
      ] },
  ];

  /* questions courtes qui peuvent accompagner un cas */
  N.casCourtes = [
    ['MQTT ou CoAP ?', 'MQTT : sur TCP, avec un broker, publier et s’abonner. CoAP : sur UDP, sans broker, question et réponse, encore plus léger.', '4.7'],
    ['DHT11 ou DHT22 ?', 'DHT22 : ±0,5 °C, de −40 à 80 °C. DHT11 : ±2 °C, de 0 à 50 °C, moins cher.', '3.5'],
    ['Pourquoi une diode sur un moteur ?', 'À la coupure, la bobine du moteur renvoie une forte tension. La diode de roue libre la laisse tourner en rond et protège le transistor.', '3.8'],
    ['Raspberry Pi ou ESP32 ?', 'Raspberry Pi : un vrai ordinateur, puissant, plus cher, il consomme plus. ESP32 : un microcontrôleur, peu cher, il peut dormir presque tout le temps.', '1.6'],
  ];
})();
