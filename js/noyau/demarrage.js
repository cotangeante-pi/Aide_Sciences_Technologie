/* demarrage.js : CHARGÉ EN DERNIER. Lance le jeu (C1) */
window.LM = window.LM || {};
(function () {
  'use strict';
  if (window.LM_VIEUX) return;   // navigateur trop ancien : le message reste affiché
  // « réduire les animations » : par défaut, suit le réglage du système
  if (LM.etat.lire('options.animationsReduites', null) === null && window.matchMedia) {
    try { if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) LM.etat.ecrire('options.animationsReduites', true); } catch (e) {}
  }
  LM.appliquerOptions();

  // touche M : coupe / rallume le son
  document.addEventListener('keydown', function (e) {
    if (e.target && /input|textarea|select/i.test(e.target.tagName)) return;
    if ((e.key === 'm' || e.key === 'M') && !e.ctrlKey && !e.metaKey && !e.altKey) {
      var v = !LM.audio.actif(); LM.audio.actif(v);
      LM.ui.toast(v ? 'Sons activés' : 'Sons coupés', 'info', 1500);
    }
  });

  // une erreur de script ne doit jamais laisser le joueur devant un écran vide
  window.addEventListener('error', function (e) { if (window.console) console.error('Erreur du jeu :', e.message); });

  var depart = (window.location.hash || '').replace('#', '');   // #hub, #options… (pratique pour les tests)
  LM.ecrans.aller(depart && LM.ecrans.existe(depart) ? depart : 'accueil', null, { sansTransition: true });
  LM.pret = true; window.LM_PRET = true;
  // retire l'écran de chargement (fondu)
  var chg = document.getElementById('lm-chargement');
  if (chg) { chg.classList.add('lm-chg-fin'); setTimeout(function () { if (chg.parentNode) chg.parentNode.removeChild(chg); }, 500); }
  LM.emettre('pret');
})();
