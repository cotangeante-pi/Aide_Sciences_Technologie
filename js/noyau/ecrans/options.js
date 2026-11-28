/* options.js : écran des options (C1) */
window.LM = window.LM || {};
(function () {
  'use strict';
  var el = LM.el;

  /* applique les options au document (appelé au démarrage et à chaque changement) */
  LM.appliquerOptions = function () {
    var racine = document.documentElement;
    var tailles = { normal: 1, grand: 1.125, 'tres-grand': 1.25 };
    racine.style.setProperty('--echelle', tailles[LM.etat.lire('options.tailleTexte', 'normal')] || 1);
    racine.classList.toggle('lm-reduit', LM.animReduites());
  };

  function ouvrir(racine, params) {
    LM.ui.fond(racine);
    var ou = el('div', 'op-conteneur');
    var tete = el('div', 'op-tete');
    tete.appendChild(LM.ui.bouton('Retour', function () { LM.ecrans.aller(params.retour || LM.ecrans.precedent() || 'accueil'); }, { icone: 'retour', style: 'discret' }));
    tete.appendChild(el('h1', 'lm-titre', 'Options'));
    ou.appendChild(tete);

    var p = el('div', 'lm-panneau op-panneau');
    p.appendChild(el('h2', 'lm-titre lm-orange', 'Son'));

    var vol = LM.ui.curseur(LM.audio.volume(), function (v) { LM.audio.volume(v); }, function () { LM.audio.jouer('dzing'); }, 'Volume');
    var zoneVol = el('div'); zoneVol.style.cssText = 'display:flex;align-items:center;gap:.8rem';
    var pct = el('span', 'lm-mono', Math.round(LM.audio.volume() * 100) + ' %'); pct.style.minWidth = '3.2em';
    vol.addEventListener('input', function () { pct.textContent = vol.value + ' %'; });
    zoneVol.appendChild(vol); zoneVol.appendChild(pct);
    p.appendChild(LM.ui.ligneReglage('Volume', 'Règle la puissance de tous les sons.', zoneVol));
    p.appendChild(LM.ui.ligneReglage('Sons', 'Coupe ou rallume tous les bruitages.',
      LM.ui.interrupteur(LM.audio.actif(), function (v) { LM.audio.actif(v); if (v) LM.audio.jouer('ok'); }, 'Sons')));

    p.appendChild(el('h2', 'lm-titre lm-orange', 'Affichage')).style.marginTop = '1.4rem';
    p.appendChild(LM.ui.ligneReglage('Réduire les animations', 'Moins de mouvements : pour un ordinateur lent ou pour le confort.',
      LM.ui.interrupteur(LM.animReduites(), function (v) { LM.etat.ecrire('options.animationsReduites', v); LM.appliquerOptions(); }, 'Réduire les animations')));
    p.appendChild(LM.ui.ligneReglage('Taille du texte', 'Agrandit les textes du jeu.',
      LM.ui.choix([{ valeur: 'normal', texte: 'Normal' }, { valeur: 'grand', texte: 'Grand' }, { valeur: 'tres-grand', texte: 'Très grand' }],
        LM.etat.lire('options.tailleTexte', 'normal'), function (v) { LM.etat.ecrire('options.tailleTexte', v); LM.appliquerOptions(); })));

    p.appendChild(el('h2', 'lm-titre lm-orange', 'Défi')).style.marginTop = '1.4rem';
    p.appendChild(LM.ui.ligneReglage('Mode sans indice', 'Plus de bouton d\'indice dans les enquêtes. En échange, les pièces d\'or des pannes sont doublées (×2) et tu gagnes des succès.',
      LM.ui.interrupteur(LM.profil.sansIndice(), function (v) { LM.profil.definirSansIndice(v); LM.audio.jouer(v ? 'allume' : 'clic'); if (v) LM.ui.toast('Mode sans indice activé : pièces d\'or ×2 !', 'succes', 3000); }, 'Mode sans indice')));

    p.appendChild(el('h2', 'lm-titre lm-orange', 'Présentation')).style.marginTop = '1.4rem';
    p.appendChild(LM.ui.ligneReglage('Tout débloquer (démo)', 'Pour montrer le jeu en classe : ouvre les six étages, le bac à sable et la relance sans les avoir réparés. Ta vraie progression n\'est pas modifiée.',
      LM.ui.interrupteur(LM.profil.demo(), function (v) { LM.profil.definirDemo(v); LM.audio.jouer(v ? 'allume' : 'clic'); LM.ui.toast(v ? 'Mode démo : tout est ouvert.' : 'Mode démo éteint.', v ? 'succes' : 'info', 2600); }, 'Tout débloquer (démo)')));

    p.appendChild(el('h2', 'lm-titre lm-orange', 'Sauvegarde')).style.marginTop = '1.4rem';
    var bEff = LM.ui.bouton('Effacer la sauvegarde', function () {
      LM.ui.confirmer({
        titre: 'Tout effacer ?', danger: true, oui: 'Oui, tout effacer', non: 'Non, garder',
        texte: 'Ta progression, tes pièces et ton carnet seront perdus pour toujours. Les options (son, texte) sont conservées. Cette action est définitive.'
      }, function () {
        LM.etat.effacer(null, true);
        LM.audio.jouer('casse');
        LM.ui.secousse(ou);
        LM.ui.toast('Sauvegarde effacée.', 'ok');
        LM.robot.dire('Mémoire vidée. Je ne me souviens plus de rien. Enfin, si : de tout.', { humeur: 'surpris', duree: 4200 });
      });
    }, { style: 'danger', icone: 'corbeille' });
    p.appendChild(LM.ui.ligneReglage('Effacer la sauvegarde', LM.etat.stockageDisponible() ? 'Recommence le jeu à zéro.' : 'Attention : ton navigateur bloque la sauvegarde.', bEff));
    ou.appendChild(p);
    racine.appendChild(ou);

    var touche = function (e) { if (e.key === 'Escape' && !LM.ui.fenetresOuvertes()) LM.ecrans.aller(params.retour || LM.ecrans.precedent() || 'accueil'); };
    document.addEventListener('keydown', touche);
    racine._touche = touche;
  }

  LM.ecrans.enregistrer('options', {
    ouvrir: ouvrir,
    fermer: function () { var r = LM.ecrans.racine(); if (r && r._touche) document.removeEventListener('keydown', r._touche); LM.robot.taire(); }
  });

  var st = el('style');
  st.textContent =
    '.op-conteneur{position:absolute;z-index:2;inset:0;display:flex;flex-direction:column;align-items:center;padding:2.2rem 1.5rem;overflow:auto}' +
    '.op-tete{width:min(720px,100%);display:flex;align-items:center;gap:1.5rem;margin-bottom:1.4rem}' +
    '.op-panneau{width:min(720px,100%);animation:lm-surgit .5s cubic-bezier(.2,1.1,.4,1) both}' +
    '.op-panneau>h2{margin-bottom:.2rem;font-size:1.05rem}';
  document.head.appendChild(st);
})();
