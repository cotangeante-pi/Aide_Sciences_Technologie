/* jeu.js : l'objet global LM et la gestion des écrans (C1) */
window.LM = window.LM || {};
(function () {
  'use strict';
  LM.version = '1.0';
  LM.titre = 'Le Réveil de la Machine';

  /* --- petit bus d'événements : LM.sur('nom', fn), LM.emettre('nom', donnees) --- */
  var ecoutes = {};
  LM.sur = function (nom, fn) { (ecoutes[nom] = ecoutes[nom] || []).push(fn); };
  LM.hors = function (nom, fn) { ecoutes[nom] = (ecoutes[nom] || []).filter(function (f) { return f !== fn; }); };
  LM.emettre = function (nom, d) {
    (ecoutes[nom] || []).slice().forEach(function (f) { try { f(d); } catch (e) { console.error(e); } });
  };

  /* --- ajustement à la fenêtre : le jeu occupe toute la fenêtre ; tout ce qui est en rem (textes, boutons, panneaux)
         est mis à l'échelle selon la taille (référence 1366x768, de 1024x600 à 1920x1080 et plus). Les canvas sont fluides. --- */
  LM.ajuste = 1;
  LM.ajuster = function () {
    var w = window.innerWidth || 1366, h = window.innerHeight || 768;
    var f = Math.min(w / 1366, h / 768);
    f = Math.max(.72, Math.min(1.2, f));
    f = Math.round(f * 100) / 100;
    if (f > .95 && f < 1.05) f = 1;
    LM.ajuste = f;
    document.documentElement.style.setProperty('--ajuste', String(f));
    LM.emettre('ajuste', { w: w, h: h, f: f });
  };
  LM.ajuster();
  window.addEventListener('resize', function () { LM.ajuster(); });

  /* --- outils --- */
  LM.el = function (tag, classe, contenu) {
    var e = document.createElement(tag);
    if (classe) e.className = classe;
    if (contenu != null) { if (typeof contenu === 'string') e.textContent = contenu; else e.appendChild(contenu); }
    return e;
  };
  LM.animReduites = function () { return !!(LM.etat && LM.etat.lire('options.animationsReduites', false)); };
  LM.alea = function (a, b) { return a + Math.random() * (b - a); };
  LM.piocher = function (t) { return t[Math.floor(Math.random() * t.length)]; };

  /* --- écrans --- */
  var registre = {};
  var courant = null;      // { nom, racine, def }
  var precedent = null;    // nom de l'écran quitté
  var enTransition = false;
  var file = null;         // navigation demandée pendant une transition
  var volet = null;

  function racineJeu() { return document.getElementById('lm-jeu'); }

  LM.ecrans = {
    enregistrer: function (nom, def) {
      if (!def || typeof def.ouvrir !== 'function') throw new Error('Écran « ' + nom + ' » : ouvrir() manquant');
      registre[nom] = def;
    },
    existe: function (nom) { return !!registre[nom]; },
    courant: function () { return courant ? courant.nom : null; },
    precedent: function () { return precedent; },
    racine: function () { return courant ? courant.racine : null; },
    /* aller(nom, params, opts) : opts.sansTransition = true pour un changement immédiat */
    aller: function (nom, params, opts) {
      opts = opts || {};
      if (!registre[nom]) {
        console.warn('Écran inconnu : ' + nom);
        if (LM.ui && LM.ui.toast) LM.ui.toast('Cet écran arrive bientôt…', 'info');
        return false;
      }
      if (enTransition) { file = [nom, params, opts]; return true; }
      var reduit = LM.animReduites() || opts.sansTransition;
      var ancien = courant;
      enTransition = true;
      if (ancien && LM.audio && !reduit) LM.audio.jouer('page');

      function basculer() {
        if (ancien) {
          try { if (registre[ancien.nom].fermer) registre[ancien.nom].fermer(); } catch (e) { console.error(e); }
          if (ancien.racine.parentNode) ancien.racine.parentNode.removeChild(ancien.racine);
          precedent = ancien.nom;
        }
        var racine = LM.el('div', 'lm-ecran lm-ecran-' + nom);
        racine.setAttribute('data-ecran', nom);
        racineJeu().appendChild(racine);
        courant = { nom: nom, racine: racine, def: registre[nom] };
        if (!reduit) racine.classList.add('lm-entre');
        try { registre[nom].ouvrir(racine, params || {}); } catch (e) { console.error(e); }
        LM.emettre('ecran', nom);
      }
      function fini() {
        enTransition = false;
        if (courant) courant.racine.classList.remove('lm-entre');
        if (volet) volet.classList.remove('lm-actif');
        if (file) { var f = file; file = null; LM.ecrans.aller(f[0], f[1], f[2]); }
      }
      if (reduit) { basculer(); fini(); return true; }
      if (!volet) { volet = LM.el('div', 'lm-volet'); document.body.appendChild(volet); }
      var d = 450;
      volet.classList.remove('lm-actif'); void volet.offsetWidth; volet.classList.add('lm-actif');
      if (ancien) ancien.racine.classList.add('lm-sort');
      setTimeout(function () { basculer(); setTimeout(fini, d * 0.7); }, d * 0.6);
      return true;
    },
    /* retour : revient à l'écran précédent (ou à « accueil ») */
    retour: function (params) { return LM.ecrans.aller(precedent && precedent !== (courant && courant.nom) ? precedent : 'accueil', params); }
  };
})();
