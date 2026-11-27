/* etat.js : sauvegarde (localStorage, clé reveil-machine-v1) (C1) */
window.LM = window.LM || {};
(function () {
  'use strict';
  var CLE = 'reveil-machine-v1';
  var donnees = {};
  var stockage = true;
  var minuteur = null;
  var ecouteurs = [];

  function charger() {
    try {
      var t = window.localStorage.getItem(CLE);
      if (t) { var o = JSON.parse(t); if (o && typeof o === 'object' && !Array.isArray(o)) donnees = o; }
    } catch (e) { stockage = false; }
  }
  function morceaux(c) { return String(c).split('.').filter(function (x) { return x.length; }); }
  function copie(v) { return (v && typeof v === 'object') ? JSON.parse(JSON.stringify(v)) : v; }
  function sauver() {
    minuteur = null;
    try { window.localStorage.setItem(CLE, JSON.stringify(donnees)); stockage = true; } catch (e) { stockage = false; }
  }
  function planifier() { if (minuteur === null) minuteur = setTimeout(sauver, 250); }
  function prevenir(chemin, valeur) {
    ecouteurs.slice().forEach(function (f) { try { f(chemin, valeur); } catch (e) { console.error(e); } });
  }

  LM.etat = {
    /* lire('savoir.maitrise', {}) : renvoie une COPIE ; pour modifier, appeler ecrire() */
    lire: function (chemin, defaut) {
      var o = donnees, m = morceaux(chemin);
      for (var i = 0; i < m.length; i++) {
        if (o === null || typeof o !== 'object' || !(m[i] in o)) return defaut;
        o = o[m[i]];
      }
      return o === undefined ? defaut : copie(o);
    },
    /* ecrire('profil.pseudo', 'Alex') ; valeur undefined = supprimer */
    ecrire: function (chemin, valeur) {
      var m = morceaux(chemin);
      if (!m.length) return;
      var o = donnees;
      for (var i = 0; i < m.length - 1; i++) {
        if (o[m[i]] === null || typeof o[m[i]] !== 'object' || Array.isArray(o[m[i]]) && isNaN(m[i + 1])) o[m[i]] = {};
        o = o[m[i]];
      }
      if (valeur === undefined) delete o[m[m.length - 1]]; else o[m[m.length - 1]] = copie(valeur);
      planifier();
      prevenir(chemin, valeur);
    },
    /* ajouter('profil.pieces', 5) : ajoute à un nombre */
    ajouter: function (chemin, n) { var v = (LM.etat.lire(chemin, 0) || 0) + n; LM.etat.ecrire(chemin, v); return v; },
    /* effacer() : tout (sauf options si garderOptions) ; effacer('savoir') : un seul préfixe */
    effacer: function (prefixe, garderOptions) {
      if (prefixe) { LM.etat.ecrire(prefixe, undefined); }
      else {
        var opt = garderOptions ? donnees.options : undefined;
        donnees = {};
        if (opt) donnees.options = opt;
        planifier(); prevenir('', undefined);
      }
      sauver();
    },
    /* surChangement(fn(chemin, valeur)) */
    surChangement: function (fn) { ecouteurs.push(fn); },
    sauvegarderMaintenant: sauver,
    stockageDisponible: function () { return stockage; },
    exporter: function () { return JSON.stringify(donnees); },
    importer: function (texte) {
      try { var o = JSON.parse(texte); if (o && typeof o === 'object') { donnees = o; sauver(); prevenir('', undefined); return true; } } catch (e) {}
      return false;
    }
  };

  charger();
  window.addEventListener('beforeunload', function () { if (minuteur !== null) sauver(); });
  document.addEventListener('visibilitychange', function () { if (document.hidden && minuteur !== null) sauver(); });
})();
