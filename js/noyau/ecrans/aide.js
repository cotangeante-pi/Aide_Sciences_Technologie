/* aide.js : « Comment jouer » — écran `aide` et fenêtre d'aide ouvrable de partout (touche H ou ?) (C1) */
window.LM = window.LM || {};
(function () {
  'use strict';
  var el = LM.el, NS = 'http://www.w3.org/2000/svg';

  /* ---------- illustrations (SVG 480x290, style plan technique) ---------- */
  var BASE = '<defs><pattern id="aq" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="#2b6ea6" stroke-opacity=".28"/></pattern></defs><rect width="480" height="290" rx="12" fill="#0e2a47"/><rect width="480" height="290" rx="12" fill="url(#aq)"/>';
  var C = '#35e0ff', O = '#ff8a3d', V = '#3dff9a', J = '#ffd23d', R = '#ff4d5e', T = '#e8f1ff';
  var ILLU = {
    fouille: BASE +
      '<rect x="20" y="30" width="300" height="230" rx="8" fill="#0b1220" stroke="#2b6ea6" stroke-width="2"/>' +
      '<rect x="30" y="215" width="280" height="8" fill="#2b6ea6"/>' +
      '<g stroke="' + T + '" stroke-width="2.5" fill="none" stroke-linecap="round"><path d="M50 140 Q95 125 130 150 T210 165" stroke="#8fa6c4" stroke-width="12"/><rect x="230" y="165" width="60" height="50" fill="#1c2a44"/><circle cx="85" cy="195" r="18" fill="#1c2a44"/><path d="M85 177v-6M85 219v6M67 195h-6M103 195h6"/></g>' +
      '<circle cx="150" cy="150" r="30" fill="none" stroke="' + J + '" stroke-width="3" stroke-dasharray="6 5"><animate attributeName="r" values="28;36;28" dur="1.6s" repeatCount="indefinite"/></circle>' +
      '<g transform="translate(150 150)"><circle r="22" fill="rgba(53,224,255,.16)" stroke="' + C + '" stroke-width="4"/><path d="M16 16l18 18" stroke="' + C + '" stroke-width="6" stroke-linecap="round"/><animateTransform attributeName="transform" type="translate" values="150 150;190 160;150 150" dur="4s" repeatCount="indefinite"/></g>' +
      '<rect x="335" y="30" width="125" height="230" rx="8" fill="rgba(0,0,0,.35)" stroke="#2b6ea6"/><text x="397" y="52" fill="' + O + '" font-size="12" text-anchor="middle" font-weight="700" letter-spacing="2">INDICES</text>' +
      '<g font-size="11" fill="' + T + '"><rect x="345" y="64" width="105" height="44" rx="6" fill="rgba(61,255,154,.14)" stroke="' + V + '"/><text x="353" y="82">Tige pliée</text><text x="353" y="98" fill="#9fb3cf">★ trouvé</text><rect x="345" y="118" width="105" height="44" rx="6" fill="rgba(0,0,0,.3)" stroke="#2b6ea6" stroke-dasharray="4 3"/><text x="353" y="144" fill="#9fb3cf">? ? ?</text><rect x="345" y="172" width="105" height="44" rx="6" fill="rgba(0,0,0,.3)" stroke="#2b6ea6" stroke-dasharray="4 3"/><text x="353" y="198" fill="#9fb3cf">? ? ?</text></g>' +
      '<text x="397" y="244" fill="' + C + '" font-size="11" text-anchor="middle">Scanner : forces</text>',
    tableau: BASE +
      '<g font-size="11" fill="' + T + '"><rect x="24" y="30" width="150" height="46" rx="6" fill="#1c2a44" stroke="' + C + '"/><text x="34" y="58">Tige pliée</text><rect x="24" y="110" width="150" height="46" rx="6" fill="#1c2a44" stroke="' + C + '"/><text x="34" y="138">Traces de rouille</text><rect x="24" y="190" width="150" height="46" rx="6" fill="#1c2a44" stroke="#6b7f9f" stroke-dasharray="4 3"/><text x="34" y="218" fill="#9fb3cf">Faux ami</text>' +
      '<rect x="306" y="50" width="150" height="54" rx="6" fill="#241a12" stroke="' + O + '"/><text x="316" y="72">Déformation</text><text x="316" y="90">permanente</text><rect x="306" y="150" width="150" height="54" rx="6" fill="#241a12" stroke="' + O + '"/><text x="316" y="172">Rupture</text></g>' +
      '<g stroke="' + R + '" stroke-width="3" fill="none" stroke-linecap="round"><path d="M174 53 Q240 53 306 77" stroke-dasharray="200" stroke-dashoffset="200"><animate attributeName="stroke-dashoffset" values="200;0;0;200" keyTimes="0;.3;.8;1" dur="4s" repeatCount="indefinite"/></path><path d="M174 133 Q240 150 306 177" stroke-dasharray="200" stroke-dashoffset="200"><animate attributeName="stroke-dashoffset" values="200;200;0;0;200" keyTimes="0;.2;.5;.8;1" dur="4s" repeatCount="indefinite"/></path></g>' +
      '<g fill="' + R + '"><circle cx="174" cy="53" r="6"/><circle cx="174" cy="133" r="6"/><circle cx="306" cy="77" r="6"/><circle cx="306" cy="177" r="6"/></g>' +
      '<text x="240" y="268" fill="' + J + '" font-size="12" text-anchor="middle">Un indice utile = un fil. Un faux ami = aucun fil.</text>',
    reparation: BASE +
      '<g font-size="12" fill="' + T + '" text-anchor="middle"><g><rect x="30" y="50" width="130" height="150" rx="10" fill="#1c2a44" stroke="#2b6ea6" stroke-width="2"/><rect x="62" y="80" width="66" height="14" fill="#c9a36b"/><text x="95" y="130">Bois</text><text x="95" y="150" fill="#9fb3cf" font-size="10">se rompt</text></g>' +
      '<g><rect x="175" y="40" width="130" height="170" rx="10" fill="rgba(61,255,154,.14)" stroke="' + V + '" stroke-width="3"><animate attributeName="stroke-opacity" values="1;.4;1" dur="1.6s" repeatCount="indefinite"/></rect><rect x="207" y="80" width="66" height="14" fill="#8fa6c4"/><text x="240" y="130">Acier</text><text x="240" y="150" fill="#9fb3cf" font-size="10">résiste</text><path d="M222 175l12 12 24-26" stroke="' + V + '" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>' +
      '<g><rect x="320" y="50" width="130" height="150" rx="10" fill="#1c2a44" stroke="#2b6ea6" stroke-width="2"/><path d="M352 90q31-18 62 0" stroke="#e8f1ff" stroke-width="12" fill="none"/><text x="385" y="130">Caoutchouc</text><text x="385" y="150" fill="#9fb3cf" font-size="10">trop mou</text></g></g>' +
      '<text x="240" y="245" fill="' + J + '" font-size="12" text-anchor="middle">Choisis le matériau, la liaison ou le mécanisme avec les mots du cours.</text>',
    banc: BASE +
      '<rect x="40" y="170" width="20" height="70" fill="#2b6ea6"/><rect x="420" y="170" width="20" height="70" fill="#2b6ea6"/>' +
      '<path d="M60 172 Q240 205 420 172" stroke="#8fa6c4" stroke-width="14" fill="none" stroke-linecap="round"><animate attributeName="d" values="M60 172 Q240 172 420 172;M60 172 Q240 215 420 172;M60 172 Q240 172 420 172" dur="3.5s" repeatCount="indefinite"/></path>' +
      '<g><path d="M240 60v70" stroke="' + R + '" stroke-width="5"/><path d="M226 120l14 18 14-18z" fill="' + R + '"/><rect x="215" y="30" width="50" height="30" rx="4" fill="#1c2a44" stroke="' + R + '"/><text x="240" y="50" fill="' + T + '" font-size="12" text-anchor="middle">80 kg</text><animateTransform attributeName="transform" type="translate" values="0 0;0 25;0 0" dur="3.5s" repeatCount="indefinite"/></g>' +
      '<g font-size="11" font-weight="700" text-anchor="middle"><rect x="40" y="40" width="110" height="26" rx="13" fill="rgba(61,255,154,.15)" stroke="' + V + '"/><text x="95" y="58" fill="' + V + '">ÉLASTIQUE</text><rect x="40" y="74" width="110" height="26" rx="13" fill="rgba(255,138,61,.15)" stroke="' + O + '"/><text x="95" y="92" fill="' + O + '">PERMANENTE</text><rect x="330" y="40" width="110" height="26" rx="13" fill="rgba(255,77,94,.15)" stroke="' + R + '"/><text x="385" y="58" fill="' + R + '">RUPTURE</text></g>' +
      '<text x="240" y="268" fill="' + J + '" font-size="12" text-anchor="middle">Si ça casse : replay au ralenti avec les forces en flèches.</text>',
    carnet: BASE +
      '<rect x="50" y="30" width="190" height="230" rx="6" fill="#f2ead2" stroke="#8a7a50" stroke-width="2"/><rect x="240" y="30" width="190" height="230" rx="6" fill="#ebe2c6" stroke="#8a7a50" stroke-width="2"/><path d="M240 30v230" stroke="#8a7a50" stroke-width="3"/>' +
      '<g stroke="#9aa3b5" stroke-width="1.5"><path d="M68 70h150M68 90h150M68 110h120M68 130h150M68 150h100"/><path d="M258 70h150M258 90h140M258 110h150"/></g>' +
      '<text x="68" y="55" fill="#1c2a44" font-size="14" font-weight="700">Flexion</text>' +
      '<g transform="rotate(-6 340 190)"><rect x="268" y="150" width="140" height="70" fill="#fff6a8" stroke="#c9b84a"/><text x="278" y="176" fill="#3a3320" font-size="12" font-weight="700">FICHE RECOLLÉE</text><text x="278" y="196" fill="#3a3320" font-size="11">Définition du cours</text><animateTransform attributeName="transform" type="rotate" values="-6 340 190;-3 340 190;-6 340 190" dur="3s" repeatCount="indefinite"/></g>' +
      '<g font-size="11" font-weight="700"><rect x="432" y="50" width="34" height="26" rx="4" fill="' + C + '"/><text x="449" y="68" fill="#07101e" text-anchor="middle">1-2</text><rect x="432" y="84" width="34" height="26" rx="4" fill="' + O + '"/><text x="449" y="102" fill="#07101e" text-anchor="middle">3</text><rect x="432" y="118" width="34" height="26" rx="4" fill="' + V + '"/><text x="449" y="136" fill="#07101e" text-anchor="middle">4,9</text></g>',
    revision: BASE +
      '<g transform="translate(100 120)"><circle r="62" fill="rgba(0,0,0,.35)" stroke="#2b6ea6" stroke-width="6"/><circle r="62" fill="none" stroke="' + C + '" stroke-width="6" stroke-linecap="round" stroke-dasharray="390" stroke-dashoffset="90" transform="rotate(-90)"><animate attributeName="stroke-dashoffset" values="0;390" dur="8s" repeatCount="indefinite"/></circle><text y="10" fill="' + T + '" font-size="30" text-anchor="middle" font-family="monospace" font-weight="700">2:41</text></g>' +
      '<g transform="translate(250 60)"><rect width="200" height="64" rx="10" fill="rgba(255,138,61,.14)" stroke="' + O + '" stroke-width="2"/><text x="14" y="28" fill="' + O + '" font-size="12" letter-spacing="2" font-weight="700">COMBO</text><text x="14" y="54" fill="' + T + '" font-size="26" font-weight="800" font-family="monospace">×3</text><rect x="90" y="40" width="96" height="10" rx="5" fill="rgba(0,0,0,.4)"/><rect x="90" y="40" width="64" height="10" rx="5" fill="' + O + '"><animate attributeName="width" values="20;96;20" dur="3s" repeatCount="indefinite"/></rect></g>' +
      '<g transform="translate(250 150)"><text y="0" fill="#9fb3cf" font-size="11" letter-spacing="2">PRESSION DE LA MACHINE</text><rect y="10" width="200" height="16" rx="8" fill="rgba(0,0,0,.4)" stroke="#2b6ea6"/><rect y="10" width="70" height="16" rx="8" fill="' + R + '"><animate attributeName="width" values="40;150;40" dur="5s" repeatCount="indefinite"/></rect><text y="52" fill="' + J + '" font-size="12">Juste : le combo monte. Faux : la pression monte.</text></g>' +
      '<text x="240" y="268" fill="' + V + '" font-size="12" text-anchor="middle">10 minutes, les notions les moins sues.</text>',
    recompenses: BASE +
      '<g transform="translate(110 100)"><circle r="46" fill="rgba(255,210,61,.14)" stroke="' + J + '" stroke-width="5"/><circle r="34" fill="none" stroke="' + J + '" stroke-width="2" stroke-dasharray="4 5"/><text y="12" fill="' + J + '" font-size="34" text-anchor="middle" font-weight="800">$</text><animateTransform attributeName="transform" type="translate" values="110 100;110 90;110 100" dur="2s" repeatCount="indefinite"/></g>' +
      '<g font-size="30" fill="' + J + '" text-anchor="middle"><text x="250" y="90">★</text><text x="290" y="90">★</text><text x="330" y="90" fill="#52627e">★</text></g>' +
      '<g transform="translate(380 70)"><path d="M0-30l26 10v20c0 18-12 30-26 36-14-6-26-18-26-36v-20z" fill="rgba(180,140,255,.18)" stroke="#b48cff" stroke-width="3"/><path d="M-12 4l12-7 12 7" fill="none" stroke="#b48cff" stroke-width="3" stroke-linecap="round"/></g>' +
      '<g font-size="12" fill="' + T + '"><text x="30" y="190">Étoiles : moins d\'erreurs et d\'indices = plus d\'étoiles.</text><text x="30" y="214">Pièces d\'or : 20 + 15 par étoile. ×2 en mode sans indice.</text><text x="30" y="238">Rangs : Apprenti, Technicien, Ingénieur, Ingénieur en chef.</text></g>'
  };

  var PAGES = [
    { id: 'fouille', titre: 'La fouille', sous: 'Trouve les indices', illu: 'fouille', couleur: C,
      etapes: ['Survole les objets de la scène : ceux qui cachent un indice réagissent.', 'Clique sur ce qui est louche pour zoomer et lire la remarque.', 'Le bouton Scanner montre les forces qui s\'exercent sur une pièce.', 'Tu peux demander un indice, mais ça coûte une étoile.'],
      boulon: 'Regarde les cercles jaunes. Et méfie-toi des objets innocents : certains sont des faux amis.' },
    { id: 'tableau', titre: 'Le tableau d\'enquête', sous: 'Relie les indices aux explications', illu: 'tableau', couleur: R,
      etapes: ['Tire un fil rouge depuis la punaise d\'un indice jusqu\'à l\'explication qu\'il prouve.', 'Ou clique l\'indice, puis l\'explication : même résultat.', 'Utilise les mots du cours : flexion, déformation permanente, liaison…', 'Un diagnostic faux ne bloque rien : BOULON explique pourquoi, tu réessaies.'],
      boulon: 'Un faux ami peut rester sans fil. C\'est même plutôt un bon signe.' },
    { id: 'reparation', titre: 'La réparation', sous: 'Choisis la bonne solution', illu: 'reparation', couleur: O,
      etapes: ['Selon la panne : choisis le matériau, la liaison ou le mécanisme.', 'Parfois, il faut remettre des cartes dans l\'ordre (gamme de fabrication).', 'Pour la centrale : reconstruis la chaîne de transformations de l\'énergie.', 'Une erreur te coûte une étoile, mais tu apprends pourquoi.'],
      boulon: 'Le matériau qui résiste le mieux n\'est pas toujours le meilleur choix. Lis le cahier des charges.' },
    { id: 'banc', titre: 'Le banc d\'essai', sous: 'Teste ta réparation', illu: 'banc', couleur: V,
      etapes: ['Compte à rebours, puis la charge monte : la jauge de force grimpe.', 'Résultat : ça tient, déformation élastique, déformation permanente ou rupture.', 'Si ça casse : replay au ralenti, avec les forces en flèches et le nom de la contrainte.', 'REFAIRE pour réessayer, REVOIR pour regarder encore le ralenti.'],
      boulon: 'Casser une pièce, c\'est la façon la plus rapide d\'apprendre ce qu\'est une rupture.' },
    { id: 'carnet', titre: 'Le carnet', sous: 'Les fiches de l\'ingénieure', illu: 'carnet', couleur: J,
      etapes: ['Chaque panne réparée recolle une fiche : la définition EXACTE du cours.', 'Les onglets classent les fiches par chapitre.', 'Les fiches non trouvées sont effacées : va les chercher dans les étages.', 'Les pages du journal racontent l\'histoire de l\'ingénieure.'],
      boulon: 'Relis le carnet avant la révision. C\'est de la triche légale.' },
    { id: 'revision', titre: 'La révision express', sous: 'Contre la montre', illu: 'revision', couleur: C,
      etapes: ['Choisis 3, 5 ou 10 minutes et les chapitres à réviser.', 'Réponds vite : les bonnes réponses montent le combo (jusqu\'à ×5).', 'Une erreur fait monter la pression de La Machine : à 100 %, c\'est fini.', 'Touches 1 à 4 pour répondre, Entrée pour continuer.'],
      boulon: 'La veille de l\'examen, c\'est ici que ça se passe. Pas devant ta série.' },
    { id: 'recompenses', titre: 'Étoiles, pièces et rangs', sous: 'Ce que tu gagnes', illu: 'recompenses', couleur: J,
      etapes: ['3 étoiles = aucune erreur et aucun indice demandé.', 'Les pièces d\'or s\'ajoutent à chaque panne réparée et à chaque révision.', 'Le mode sans indice (Options) double les pièces d\'or. Cache les boutons d\'indice.', 'Les succès se débloquent tout seuls : la vitrine est dans le menu du haut.'],
      boulon: 'Les chronos de chaque panne sont gardés : bats ton propre record.' },
    { id: 'clavier', titre: 'Raccourcis clavier', sous: 'Pour aller plus vite', illu: null, couleur: V,
      touches: [['H', '?', 'Ouvrir cette aide, de partout'], ['C', null, 'Ouvrir le carnet'], ['M', null, 'Couper ou rallumer le son'], ['1', '6', 'Aller à un étage (dans La Machine)'], ['0', null, 'Vue d\'ensemble de La Machine'], ['+', '−', 'Zoomer / dézoomer'], ['Échap', null, 'Fermer une fenêtre ou revenir'], ['1', '4', 'Répondre (révision et questions)'], ['Entrée', null, 'Continuer après une réponse'], ['←', '→', 'Tourner les pages du carnet et de l\'aide']],
      boulon: 'Tout se fait aussi à la souris. Le clavier, c\'est pour ceux qui aiment aller vite.' }
  ];

  function svg(html) { var s = document.createElementNS(NS, 'svg'); s.setAttribute('viewBox', '0 0 480 290'); s.setAttribute('class', 'ai-svg'); s.setAttribute('aria-hidden', 'true'); s.innerHTML = html; return s; }

  /* construit l'aide dans `conteneur` ; opt.fermer() = quitter ; renvoie { nettoyer() } */
  function construire(conteneur, opt) {
    opt = opt || {};
    var vues = {}, idx = 0, boite = el('div', 'ai-boite'); conteneur.appendChild(boite);
    var nav = el('nav', 'ai-nav'); nav.setAttribute('aria-label', 'Pages de l\'aide'); boite.appendChild(nav);
    var pagesBtn = [];
    PAGES.forEach(function (p, i) {
      var b = el('button', 'ai-nav-b'); b.type = 'button'; b.style.setProperty('--c', p.couleur);
      b.appendChild(el('span', 'ai-nav-n lm-mono', String(i + 1))); var t = el('span', 'ai-nav-t', p.titre); b.appendChild(t);
      b.addEventListener('click', function () { aller(i); }); pagesBtn.push(b); nav.appendChild(b);
    });
    var vue = el('div', 'ai-vue'); boite.appendChild(vue);
    var corps = el('div', 'ai-corps'); vue.appendChild(corps);
    var pied = el('div', 'ai-pied'); vue.appendChild(pied);
    var bPrec = LM.ui.bouton('Page précédente', function () { aller(idx - 1); }, { icone: 'retour', style: 'discret' });
    var points = el('div', 'ai-points');
    PAGES.forEach(function (p, i) { var d = el('button', 'ai-point'); d.type = 'button'; d.setAttribute('aria-label', 'Page ' + (i + 1)); d.addEventListener('click', function () { aller(i); }); points.appendChild(d); });
    var bSuiv = LM.ui.bouton('Page suivante', function () { aller(idx + 1); }, { style: 'principal', icone: 'continuer' });
    pied.appendChild(bPrec); pied.appendChild(points); pied.appendChild(bSuiv);

    function aller(i, muet) {
      if (i < 0 || i >= PAGES.length) { if (i >= PAGES.length && opt.fermer) { signalerComplete(); opt.fermer(); } return; }
      idx = i; vues[i] = true; var p = PAGES[i];
      corps.innerHTML = ''; corps.style.setProperty('--c', p.couleur);
      var haut = el('div', 'ai-haut'); haut.appendChild(el('small', 'lm-mono', 'PAGE ' + (i + 1) + ' / ' + PAGES.length)); haut.appendChild(el('h2', 'lm-titre', p.titre)); haut.appendChild(el('span', 'ai-sous', p.sous)); corps.appendChild(haut);
      var milieu = el('div', 'ai-milieu'); corps.appendChild(milieu);
      if (p.illu) { var cadre = el('div', 'ai-illu'); cadre.appendChild(svg(ILLU[p.illu])); milieu.appendChild(cadre); }
      else {
        var g = el('div', 'ai-touches'); milieu.appendChild(g);
        p.touches.forEach(function (t) {
          var l = el('div', 'ai-touche'), ks = el('span', 'ai-ks'); ks.appendChild(el('kbd', 'lm-mono', t[0])); if (t[1]) { ks.appendChild(el('span', 'ai-ou', t[0].length === 1 && /[0-9]/.test(t[0]) ? 'à' : 'ou')); ks.appendChild(el('kbd', 'lm-mono', t[1])); }
          l.appendChild(ks); l.appendChild(el('span', 'ai-tx', t[2])); g.appendChild(l);
        });
      }
      var tx = el('div', 'ai-texte'); milieu.appendChild(tx);
      if (p.etapes) { var ol = el('ol', 'ai-etapes'); p.etapes.forEach(function (e, k) { var li = el('li', null, e); li.style.animationDelay = (k * 90 + 120) + 'ms'; ol.appendChild(li); }); tx.appendChild(ol); }
      var bl = el('div', 'ai-boulon'); bl.appendChild(LM.robot.svg('malin', 54)); bl.appendChild(el('p', null, p.boulon)); (p.illu ? tx : corps).appendChild(bl);
      pagesBtn.forEach(function (b, k) { b.classList.toggle('ai-nav-actif', k === i); b.classList.toggle('ai-nav-vu', !!vues[k] && k !== i); });
      Array.prototype.forEach.call(points.children, function (d, k) { d.classList.toggle('ai-point-actif', k === i); d.classList.toggle('ai-point-vu', !!vues[k]); });
      bPrec.disabled = i === 0; bSuiv.lastChild.textContent = i === PAGES.length - 1 ? (opt.fermer ? 'Compris !' : 'Fin') : 'Page suivante';
      if (!muet) LM.audio.jouer('page');
      if (Object.keys(vues).length >= PAGES.length) signalerComplete();
    }
    var signale = false;
    function signalerComplete() { if (signale) return; signale = true; if (LM.succes) LM.succes.signaler('aide-complete'); }
    function touche(e) {
      if (e.target && /input|textarea|select/i.test(e.target.tagName)) return;
      if (e.key === 'ArrowRight') { aller(idx + 1); e.preventDefault(); e.stopPropagation(); }
      else if (e.key === 'ArrowLeft') { aller(idx - 1); e.preventDefault(); e.stopPropagation(); }
    }
    document.addEventListener('keydown', touche, true);
    aller(0, true);
    return { nettoyer: function () { document.removeEventListener('keydown', touche, true); }, aller: aller, page: function () { return idx; } };
  }

  /* écran `aide` : params { retour } */
  function ouvrir(racine, params) {
    LM.ui.fond(racine);
    var retour = (params && params.retour) || 'hub';
    var centre = el('div', 'ai-centre'); racine.appendChild(centre);
    var haut = el('div', 'ai-ecran-haut'); centre.appendChild(haut);
    haut.appendChild(LM.ui.bouton('Retour', function () { LM.ecrans.aller(retour); }, { icone: 'retour', style: 'discret' }));
    haut.appendChild(el('h1', 'lm-titre', 'Comment jouer'));
    haut.appendChild(LM.ui.bouton('Revoir l\'histoire', function () { LM.ecrans.aller('intro'); }, { style: 'discret' }));
    var pan = el('div', 'lm-panneau ai-panneau'); centre.appendChild(pan);
    var inst = construire(pan, { fermer: function () { LM.ecrans.aller(retour); } });
    var esc = function (e) { if (e.key === 'Escape' && !LM.ui.fenetresOuvertes()) LM.ecrans.aller(retour); };
    document.addEventListener('keydown', esc);
    racine._aide = { inst: inst, esc: esc };
    LM.audio.jouer('page');
  }
  LM.ecrans.enregistrer('aide', {
    ouvrir: ouvrir,
    fermer: function () { var r = LM.ecrans.racine(); if (r && r._aide) { r._aide.inst.nettoyer(); document.removeEventListener('keydown', r._aide.esc); } }
  });

  /* fenêtre d'aide, utilisable depuis n'importe quel écran (n'efface pas l'écran en cours) */
  var fenetre = null;
  function ouvrirFenetre() {
    if (fenetre || LM.ecrans.courant() === 'aide') return null;
    var zone = el('div', 'ai-fenetre-zone'), inst = null;
    var f = LM.ui.fenetre({ titre: 'Comment jouer', contenu: zone, large: true, surFermer: function () { if (inst) inst.nettoyer(); fenetre = null; } });
    f.element.classList.add('ai-fenetre'); f.corps.classList.add('ai-fenetre-corps');
    inst = construire(zone, { fermer: function () { f.fermer(); } });
    fenetre = f; return f;
  }
  LM.aide = { ouvrir: ouvrirFenetre, pages: PAGES };

  /* touche H ou ? partout (sauf dans le hub, qui a la sienne, et dans les champs de texte) */
  document.addEventListener('keydown', function (e) {
    if (e.target && /input|textarea|select/i.test(e.target.tagName)) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key !== 'h' && e.key !== 'H' && e.key !== '?') return;
    var ec = LM.ecrans.courant();
    if (ec === 'hub' || ec === 'aide' || ec === 'intro') return;
    if (LM.ui.fenetresOuvertes() > 0) return;
    e.preventDefault(); ouvrirFenetre();
  });

  var st = el('style');
  st.textContent =
    '.ai-centre{position:absolute;z-index:2;inset:0;display:flex;flex-direction:column;align-items:center;gap:.8rem;padding:1rem 1.2rem;overflow:auto}' +
    '.ai-ecran-haut{width:min(1100px,100%);display:flex;align-items:center;gap:1rem}.ai-ecran-haut h1{flex:1;margin:0}' +
    '.ai-panneau{width:min(1100px,100%);padding:0;overflow:hidden;animation:lm-surgit .5s ease-out both}' +
    '.ai-boite{display:flex;min-height:520px}' +
    '.ai-nav{flex:none;width:220px;display:flex;flex-direction:column;gap:.35rem;padding:.8rem;background:rgba(0,0,0,.3);border-right:1px solid var(--ligne)}' +
    '.ai-nav-b{display:flex;align-items:center;gap:.6rem;min-height:44px;padding:.3rem .6rem;border-radius:9px;border:1px solid transparent;background:transparent;color:var(--texte2);cursor:pointer;text-align:left;font-weight:700;font-size:.92rem;transition:background .15s,border-color .15s,color .15s}' +
    '.ai-nav-b:hover{background:rgba(255,255,255,.05);color:var(--texte)}.ai-nav-actif{background:color-mix(in srgb,var(--c) 18%,transparent);border-color:var(--c);color:var(--texte)}' +
    '.ai-nav-n{width:26px;height:26px;border-radius:7px;display:inline-flex;align-items:center;justify-content:center;flex:none;background:rgba(255,255,255,.08);font-size:.82rem}.ai-nav-actif .ai-nav-n{background:var(--c);color:#07101e}.ai-nav-vu .ai-nav-n{background:rgba(61,255,154,.25);color:var(--vert)}' +
    '.ai-vue{flex:1;min-width:0;display:flex;flex-direction:column}' +
    '.ai-corps{flex:1;padding:1.1rem 1.5rem .6rem;display:flex;flex-direction:column;gap:.8rem;animation:lm-fondu .3s ease-out both;min-height:0}' +
    '.ai-haut{display:flex;align-items:baseline;gap:.9rem;flex-wrap:wrap}.ai-haut small{color:var(--c);letter-spacing:.2em}.ai-haut h2{margin:0;font-size:1.5rem;color:var(--c)}.ai-sous{color:var(--texte2)}' +
    '.ai-milieu{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);gap:1.3rem;align-items:start}' +
    '.ai-illu{border:2px solid var(--c);border-radius:14px;overflow:hidden;box-shadow:0 0 22px color-mix(in srgb,var(--c) 28%,transparent);background:#0e2a47}.ai-svg{display:block;width:100%;height:auto}' +
    '.ai-texte{display:flex;flex-direction:column;gap:.9rem;min-width:0}' +
    '.ai-etapes{margin:0;padding:0;list-style:none;counter-reset:e;display:flex;flex-direction:column;gap:.55rem}' +
    '.ai-etapes li{counter-increment:e;position:relative;padding:.45rem .7rem .45rem 2.5rem;border-radius:9px;background:rgba(0,0,0,.25);border:1px solid rgba(43,110,166,.5);font-size:.98rem;line-height:1.35;animation:lm-surgit .45s ease-out both}' +
    '.ai-etapes li::before{content:counter(e);position:absolute;left:.55rem;top:50%;transform:translateY(-50%);width:1.5rem;height:1.5rem;border-radius:50%;background:var(--c);color:#07101e;font-weight:800;font-family:var(--mono);display:flex;align-items:center;justify-content:center;font-size:.85rem}' +
    '.ai-boulon{display:flex;align-items:center;gap:.7rem;padding:.6rem .8rem;border-radius:12px;background:rgba(255,138,61,.08);border:1px dashed var(--orange)}.ai-boulon p{margin:0;font-size:.92rem;font-style:italic;color:var(--texte)}.ai-boulon svg{flex:none}' +
    '.ai-touches{display:grid;grid-template-columns:1fr;gap:.4rem;grid-column:1/-1}' +
    '.ai-milieu:has(.ai-touches){grid-template-columns:1fr}' +
    '.ai-touche{display:flex;align-items:center;gap:1rem;padding:.35rem .7rem;border-radius:9px;background:rgba(0,0,0,.25);border:1px solid rgba(43,110,166,.5)}.ai-ks{display:flex;align-items:center;gap:.4rem;width:170px;flex:none}.ai-ou{color:var(--texte2);font-size:.8rem}' +
    '.ai-tx{font-size:.98rem}kbd{display:inline-flex;align-items:center;justify-content:center;min-width:2.1rem;height:2.1rem;padding:0 .5rem;border-radius:7px;border:1px solid var(--c);border-bottom-width:4px;background:rgba(255,255,255,.07);color:var(--texte);font-weight:800;font-size:.9rem}' +
    '.ai-pied{display:flex;align-items:center;justify-content:space-between;gap:1rem;padding:.7rem 1.2rem;border-top:1px solid var(--ligne)}' +
    '.ai-points{display:flex;gap:.45rem}.ai-point{width:14px;height:14px;border-radius:50%;border:2px solid var(--ligne);background:transparent;cursor:pointer;padding:0;transition:transform .15s,background .15s}.ai-point:hover{transform:scale(1.3)}.ai-point-vu{background:rgba(61,255,154,.5);border-color:var(--vert)}.ai-point-actif{background:var(--cyan);border-color:var(--cyan);transform:scale(1.25)}' +
    '.lm-fenetre.ai-fenetre{width:min(1040px,100%)}.ai-fenetre-corps{padding:0!important;overflow:auto}' +
    '.ai-fenetre .ai-boite{min-height:0}.ai-fenetre .ai-nav{width:180px}.ai-fenetre .ai-corps{padding:.8rem 1.1rem .4rem}' +
    '@media(max-width:900px){.ai-boite{flex-direction:column}.ai-nav{width:auto!important;flex-direction:row;overflow:auto}.ai-nav-t{display:none}.ai-milieu{grid-template-columns:1fr}}';
  document.head.appendChild(st);
})();
