/* credits.js : écran des crédits (C1-5) */
window.LM = window.LM || {};
(function () {
  'use strict';
  var el = LM.el;

  function ouvrir(racine, params) {
    params = params || {};
    LM.ui.fond(racine);
    var ou = el('div', 'op-conteneur cr-conteneur');
    var tete = el('div', 'op-tete');
    tete.appendChild(LM.ui.bouton('Retour', function () { LM.ecrans.aller(params.retour || 'accueil'); }, { icone: 'retour', style: 'discret' }));
    tete.appendChild(el('h1', 'lm-titre', 'Crédits'));
    ou.appendChild(tete);

    var p = el('div', 'lm-panneau op-panneau cr-panneau');
    var t = el('div', 'cr-titre');
    t.appendChild(el('div', 'cr-t1', 'Le Réveil'));
    t.appendChild(el('div', 'cr-t2', 'de la Machine'));
    p.appendChild(t);
    p.appendChild(el('p', 'cr-sous', 'Un jeu de révision du cours « L\'univers technologique ».'));
    var liste = el('div', 'ac-credits');
    [['Conçu avec', 'le propriétaire du projet'],
     ['Équipe', 'le Chef et les Codeurs : noyau et interface, savoir et carnet, mécanismes et bac à sable, enquête et étages'],
     ['Contenu', 'le cours « L\'univers technologique », mot pour mot'],
     ['Technique', 'JavaScript écrit à la main · sons générés par le navigateur · aucun fichier externe'],
     ['Mascotte', 'BOULON, robot de maintenance (sec, mais sympa)']]
      .forEach(function (x, i) {
        var l = el('div', 'ac-cred-ligne cr-ligne'); l.style.animationDelay = (.25 + i * .12) + 's';
        l.appendChild(el('span', 'lm-etiquette', x[0])); l.appendChild(el('span', null, x[1])); liste.appendChild(l);
      });
    p.appendChild(liste);
    p.appendChild(el('p', 'lm-texte2 cr-fin', 'Version ' + LM.version + '. Merci d\'avoir réveillé La Machine.'));
    ou.appendChild(p);
    racine.appendChild(ou);
    LM.audio.jouer('allume');
    LM.robot.dire('Je ne figure pas dans les crédits en gras. Je note.', { humeur: 'ennuye', duree: 5000, position: 'droite' });

    var touche = function (e) { if (e.key === 'Escape' && !LM.ui.fenetresOuvertes()) LM.ecrans.aller(params.retour || 'accueil'); };
    document.addEventListener('keydown', touche);
    racine._touche = touche;
  }

  LM.ecrans.enregistrer('credits', {
    ouvrir: ouvrir,
    fermer: function () { var r = LM.ecrans.racine(); if (r && r._touche) document.removeEventListener('keydown', r._touche); LM.robot.taire(); }
  });

  var st = el('style');
  st.textContent =
    '.cr-titre{text-align:center;font-weight:900;text-transform:uppercase;line-height:1.05;margin-bottom:.6rem}' +
    '.cr-t1{font-size:2.4rem;letter-spacing:.1em;color:var(--cyan);text-shadow:0 0 18px rgba(53,224,255,.6)}' +
    '.cr-t2{font-size:1.6rem;letter-spacing:.07em;color:var(--orange);text-shadow:0 0 16px rgba(255,138,61,.6)}' +
    '.cr-sous{text-align:center;margin:.2rem 0 1.2rem;color:var(--texte2);font-size:1.05rem}' +
    '.cr-ligne{animation:lm-surgit .5s both}' +
    '.cr-fin{text-align:center;margin:1rem 0 0}' +
    '.ac-credits{display:flex;flex-direction:column;gap:.9rem}.ac-cred-ligne{display:flex;flex-direction:column;gap:.1rem;padding-bottom:.7rem;border-bottom:1px dashed rgba(43,110,166,.5)}';
  document.head.appendChild(st);
})();
