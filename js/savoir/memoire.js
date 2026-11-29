/* C2 — Mémoire : maîtrise 0-1 et révision espacée simple.
   Sauvegarde via LM.etat sous « savoir.* » si présent, sinon en mémoire. */
window.LM = window.LM || {};
(function () {
  "use strict";
  var S = (LM.savoir = LM.savoir || {});
  var mem = {};                       // repli si LM.etat n'existe pas
  var CLE_MEM = "savoir.memoire", CLE_FICHES = "savoir.fiches";
  // délais de révision (en minutes) selon la « boîte » : 0 = à revoir tout de suite
  var DELAIS = [0, 10, 60, 1440, 4320, 10080];

  function lire(chemin, defaut) {
    try { if (LM.etat && LM.etat.lire) return LM.etat.lire(chemin, defaut); } catch (e) {}
    return mem[chemin] === undefined ? defaut : mem[chemin];
  }
  function ecrire(chemin, valeur) {
    try { if (LM.etat && LM.etat.ecrire) { LM.etat.ecrire(chemin, valeur); return; } } catch (e) {}
    mem[chemin] = valeur;
  }
  function tout() { var m = lire(CLE_MEM, null); return m && typeof m === "object" ? m : {}; }
  function fiche(m, id) { return m[id] || { m: 0, b: 0, ok: 0, ko: 0, t: 0, r: 0 }; }
  function maintenant() { return Date.now(); }

  S.reussi = function (id) {
    if (!S.notion(id)) return 0;
    var m = tout(), f = fiche(m, id);
    f.ok++; f.b = Math.min(DELAIS.length - 1, f.b + 1);
    f.m = Math.min(1, f.m + (1 - f.m) * 0.35 + 0.02);
    f.t = maintenant(); f.r = f.t + DELAIS[f.b] * 60000;
    m[id] = f; ecrire(CLE_MEM, m);
    return f.m;
  };
  S.rate = function (id) {
    if (!S.notion(id)) return 0;
    var m = tout(), f = fiche(m, id);
    f.ko++; f.b = 0; f.m = f.m * 0.5;
    f.t = maintenant(); f.r = f.t;
    m[id] = f; ecrire(CLE_MEM, m);
    return f.m;
  };
  S.maitrise = function (id) { return fiche(tout(), id).m; };
  S.maitriseChapitre = function (ch) {
    var l = S.notions.filter(function (n) { return n.chapitre === ch; });
    if (!l.length) return 0;
    var m = tout(), s = 0;
    l.forEach(function (n) { s += fiche(m, n.id).m; });
    return s / l.length;
  };
  /* Les n notions à réviser en premier : jamais vues ou ratées d'abord, puis échéance dépassée, puis faible maîtrise. */
  S.aReviser = function (n, chapitre) {
    var m = tout(), now = maintenant();
    var l = S.notions.filter(function (x) { return !chapitre || x.chapitre === chapitre; }).map(function (x) {
      var f = fiche(m, x.id), vue = f.ok + f.ko > 0;
      var echu = !vue || f.r <= now;
      var score = (echu ? 0 : 10) + f.m * 5 + (f.ko && f.b === 0 ? -2 : 0) + (vue ? 0.5 : 0);
      return { id: x.id, score: score };
    });
    l.sort(function (a, b) { return a.score - b.score; });
    return l.slice(0, n === undefined ? l.length : n).map(function (x) { return x.id; });
  };
  S.reinitialiser = function () { ecrire(CLE_MEM, {}); ecrire(CLE_FICHES, {}); };

  /* Questions toutes prêtes : copies, réponses mélangées (sauf vrai/faux), bonne mise à jour. */
  function melanger(q) {
    var c = { id: q.id, notion: q.notion, type: q.type, enonce: q.enonce, explication: q.explication, fixe: q.fixe };
    if (q.fixe) { c.choix = q.choix.slice(); c.bonne = q.bonne; return c; }
    var idx = q.choix.map(function (_, i) { return i; });
    for (var i = idx.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = idx[i]; idx[i] = idx[j]; idx[j] = t; }
    c.choix = idx.map(function (i) { return q.choix[i]; });
    c.bonne = idx.indexOf(q.bonne);
    return c;
  }
  S.questions = function (id, n) {
    var l = (S._questionsDe ? S._questionsDe(id) : []).map(melanger);
    for (var i = l.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = l[i]; l[i] = l[j]; l[j] = t; }
    return n ? l.slice(0, n) : l;
  };
  S.notionsDuChapitre = function (ch) { return S.notions.filter(function (n) { return n.chapitre === ch; }); };

  /* Fiches du carnet. Si le carnet (carnet.js) est chargé, S.animerFiche joue l'animation « la fiche se recolle ». */
  S.estDebloquee = function (id) { var f = lire(CLE_FICHES, {}); return !!(f && f[id]); };
  /* Mode démo : la fiche est LISIBLE (affichage seulement), sans toucher à savoir.fiches (la vraie progression). */
  S.demo = function () { try { return !!(LM.profil && LM.profil.demo && LM.profil.demo()); } catch (e) { return false; } };
  S.ficheLisible = function (id) { return S.estDebloquee(id) || S.demo(); };
  S.nbDebloquees = function () { var f = lire(CLE_FICHES, {}) || {}; return S.notions.filter(function (n) { return f[n.id]; }).length; };
  S.ficheDebloquee = function (id) {
    var n = S.notion(id); if (!n) return null;
    var f = lire(CLE_FICHES, {}) || {};
    var nouvelle = !f[id];
    if (nouvelle) { f[id] = maintenant(); ecrire(CLE_FICHES, f); }
    if (nouvelle) {
      var fait = false;
      if (S.animerFiche) { try { fait = S.animerFiche(n) !== false; } catch (e) { fait = false; } }
      if (!fait && LM.ui && LM.ui.toast) { try { LM.ui.toast("Fiche débloquée : " + n.terme, "succes"); } catch (e) {} }
    }
    return n;
  };
  /* Pièces d'or : UNE seule caisse (LM.profil.ajouterOr). Repli : savoir.or si le profil n'existe pas.
     L'ancien total savoir.or est migré une seule fois vers la caisse du profil. */
  S.ficheAnimee = true;
  S.migrerOr = function () {
    if (!(LM.profil && LM.profil.ajouterOr)) return;
    var ancien = +lire("savoir.or", 0) || 0;
    if (ancien > 0 && !lire("savoir.orMigre", false)) {
      ecrire("savoir.orMigre", true); ecrire("savoir.or", 0);
      try { LM.profil.ajouterOr(ancien, "migration"); } catch (e) {}
    }
  };
  S.orTotal = function () {
    if (LM.profil && LM.profil.or) { S.migrerOr(); return LM.profil.or(); }
    return +lire("savoir.or", 0) || 0;
  };
  S.crediterOr = function (n) {
    if (!(n > 0)) return;
    if (LM.profil && LM.profil.ajouterOr) { S.migrerOr(); try { LM.profil.ajouterOr(n, "revision"); return; } catch (e) {} }
    try { LM.etat.ajouter("savoir.or", n); } catch (e2) {}
  };
})();
