/* C2 — Écran « revision » : révision express (mini-jeu nerveux).
   Config (durée, chapitres) → jeu (chrono, combo, pression de La Machine) → résultats.
   Params : { retour, chapitres:[...], duree:3|5|10, notions:[ids] (série ciblée), auto:true (démarre tout de suite), passes:n }. Sauvegarde : savoir.or, savoir.sessions, savoir.records, savoir.revisions. */
window.LM = window.LM || {};
(function () {
  "use strict";
  var S = (LM.savoir = LM.savoir || {});
  var el = function (t, c, x) { return LM.el(t, c, x); };
  var NOMS = { 1: "Technologie", 2: "Conception", 3: "Forces", 4: "Mouvements", 5: "Système", 6: "Composantes", 7: "Fabrication", 8: "Énergie", 9: "Machines simples", 10: "Transmission", 11: "Transformation" };
  var COUL = ["#35e0ff", "#ff8a3d", "#3dff9a", "#ffd23d", "#ff6fb1", "#9b8cff", "#35e0ff", "#ff8a3d", "#3dff9a", "#ffd23d", "#ff6fb1"];
  var DUREES = [
    { min: 3, nom: "Éclair", desc: "Un coup de collier" },
    { min: 5, nom: "Standard", desc: "Le bon rythme" },
    { min: 10, nom: "Marathon", desc: "La veille de l'examen" }
  ];
  var actif = null;

  function son(n) { try { LM.audio.jouer(n); } catch (e) {} }
  function ico(n) { try { return LM.ui.icone(n); } catch (e) { return el("span"); } }
  function reduit() { try { return LM.animReduites(); } catch (e) { return false; } }
  function lire(c, d) { try { return LM.etat.lire(c, d); } catch (e) { return d; } }
  function ecrire(c, v) { try { LM.etat.ecrire(c, v); } catch (e) {} }
  function mmss(s) { s = Math.max(0, Math.ceil(s)); var m = Math.floor(s / 60), r = s % 60; return m + ":" + (r < 10 ? "0" : "") + r; }
  function melanger(t) { var a = t.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
  function chapitresFaibles(k) {
    var l = []; for (var c = 1; c <= 11; c++) l.push({ c: c, m: S.maitriseChapitre(c) });
    l.sort(function (a, b) { return a.m - b.m; });
    return l.slice(0, k).map(function (x) { return x.c; }).sort(function (a, b) { return a - b; });
  }
  S.chapitresFaibles = chapitresFaibles;

  function construire(racine, params) {
    var inst = { racine: racine, phase: "config", intervalle: null, minuteurs: [] };
    var retour = params.retour || (LM.ecrans.precedent() && LM.ecrans.precedent() !== "revision" ? LM.ecrans.precedent() : "hub");
    var choix = { duree: params.duree || 5, chapitres: (params.chapitres && params.chapitres.length ? params.chapitres : []).slice(),
      notions: (params.notions || []).filter(function (id) { return S.notion(id); }), passes: params.passes || 1 };
    if (!choix.notions.length) choix.notions = null;
    LM.ui.fond(racine);
    var scene = el("div", "rv-ecran"); racine.appendChild(scene);

    function tempo(fn, ms) { var t = setTimeout(function () { inst.minuteurs = inst.minuteurs.filter(function (x) { return x !== t; }); fn(); }, ms); inst.minuteurs.push(t); return t; }
    function viderTempos() { inst.minuteurs.forEach(clearTimeout); inst.minuteurs = []; }
    function arreter() { if (inst.intervalle) { clearInterval(inst.intervalle); inst.intervalle = null; } viderTempos(); }
    inst.arreter = arreter;
    function sortir() { arreter(); son("clic"); LM.ecrans.aller(retour); }
    function vers(nom, p) { arreter(); LM.ecrans.aller(nom, p); }

    /* =============================================================== CONFIG */
    function ecranConfig() {
      arreter(); inst.phase = "config"; inst.touche = configTouche;
      choix.notions = null;
      scene.innerHTML = "";
      var haut = el("div", "rv-haut");
      haut.appendChild(LM.ui.bouton("Retour", sortir, { icone: "retour", style: "discret" }));
      var tb = el("div", "rv-titre");
      tb.appendChild(el("h1", "lm-titre", "Révision express"));
      tb.appendChild(el("span", "rv-sous", "Des questions nerveuses sur les notions les moins sues. Garde le combo, calme La Machine."));
      haut.appendChild(tb);
      var or = el("div", "rv-or"); or.appendChild(ico("piece")); or.appendChild(el("b", "lm-mono", String(LM.savoir.orTotal())));
      LM.ui.infobulle && LM.ui.infobulle(or, "Tes pièces d'or de révision");
      haut.appendChild(or);
      scene.appendChild(haut);

      var corps = el("div", "rv-config");
      var p1 = el("section", "rv-bloc");
      p1.appendChild(el("h2", "lm-titre", "1. Choisis la durée"));
      var cartes = el("div", "rv-durees");
      DUREES.forEach(function (d) {
        var c = el("button", "rv-duree" + (choix.duree === d.min ? " rv-sel" : "")); c.type = "button";
        c.appendChild(el("span", "rv-duree-min lm-mono", String(d.min)));
        c.appendChild(el("span", "rv-duree-unite", "minutes"));
        c.appendChild(el("b", "rv-duree-nom", d.nom));
        c.appendChild(el("span", "rv-duree-desc", d.desc));
        var rec = lire("savoir.records.d" + d.min, 0);
        c.appendChild(el("span", "rv-duree-rec lm-mono", rec ? "Record : " + rec : "Pas encore de record"));
        c.addEventListener("click", function () { choix.duree = d.min; son("clic"); Array.prototype.forEach.call(cartes.children, function (x) { x.classList.remove("rv-sel"); }); c.classList.add("rv-sel"); });
        cartes.appendChild(c);
      });
      p1.appendChild(cartes);
      corps.appendChild(p1);

      var p2 = el("section", "rv-bloc");
      p2.appendChild(el("h2", "lm-titre", "2. Choisis les chapitres"));
      var chips = el("div", "rv-chips"), chipEls = {};
      function majChips() {
        var tous = !choix.chapitres.length;
        bTous.classList.toggle("rv-sel", tous);
        for (var c = 1; c <= 11; c++) chipEls[c].classList.toggle("rv-sel", choix.chapitres.indexOf(c) >= 0);
        info.textContent = tous ? "Tous les chapitres : les notions les moins sues passent en premier." : choix.chapitres.length + " chapitre" + (choix.chapitres.length > 1 ? "s" : "") + " choisi" + (choix.chapitres.length > 1 ? "s" : "") + ".";
      }
      var bTous = el("button", "rv-chip rv-chip-tous", "Tous"); bTous.type = "button";
      bTous.addEventListener("click", function () { son("clic"); choix.chapitres = []; majChips(); });
      chips.appendChild(bTous);
      for (var c = 1; c <= 11; c++) (function (c) {
        var b = el("button", "rv-chip"); b.type = "button"; b.style.setProperty("--rv-c", COUL[c - 1]);
        b.appendChild(el("i", "lm-mono", String(c))); b.appendChild(document.createTextNode(NOMS[c]));
        b.addEventListener("click", function () {
          son("clic"); var k = choix.chapitres.indexOf(c);
          if (k >= 0) choix.chapitres.splice(k, 1); else choix.chapitres.push(c);
          if (choix.chapitres.length === 11) choix.chapitres = [];
          majChips();
        });
        chipEls[c] = b; chips.appendChild(b);
      })(c);
      p2.appendChild(chips);
      var ligne = el("div", "rv-chips-bas");
      var info = el("span", "rv-info");
      var bFaible = LM.ui.bouton("Mes 3 points faibles", function () { choix.chapitres = chapitresFaibles(3); majChips(); }, { style: "discret" });
      ligne.appendChild(bFaible); ligne.appendChild(info);
      p2.appendChild(ligne);
      corps.appendChild(p2);
      majChips();

      var pied = el("div", "rv-pied");
      var go = LM.ui.bouton("Lancer la révision", function () { demarrer(); }, { style: "principal", grand: true, icone: "jouer" });
      go.classList.add("rv-go");
      pied.appendChild(go);
      pied.appendChild(el("span", "rv-aide", "Clavier : 1 à 4 pour répondre, Entrée pour continuer, Échap pour quitter."));
      corps.appendChild(pied);
      scene.appendChild(corps);
    }
    function configTouche(e) { if (e.key === "Enter") { e.preventDefault(); demarrer(); } else if (e.key === "Escape") sortir(); }

    /* ================================================================== JEU */
    var J = null;
    function poolDe() {
      if (choix.notions) return melanger(choix.notions);
      return S.aReviser().filter(function (id) { return !choix.chapitres.length || choix.chapitres.indexOf(S.notion(id).chapitre) >= 0; });
    }
    function demarrer() {
      arreter(); son("vrrr");
      var pool = poolDe();
      if (!pool.length) { LM.ui.toast("Aucune notion dans ces chapitres.", "erreur"); return; }
      J = { total: choix.duree * 60, reste: choix.duree * 60, score: 0, combo: 0, meilleur: 0, juste: 0, faux: 0, pression: 8,
        file: pool.slice(0, 40), recentes: [], dernierType: "", ratees: {}, vues: {}, courante: null, attente: false, pause: false, fini: false, t0: Date.now(), bonnes: 0, cible: null };
      if (choix.notions) { J.cible = {}; choix.notions.forEach(function (id) { J.cible[id] = choix.passes; }); }
      inst.phase = "jeu"; inst.touche = jeuTouche;
      construireJeu();
      compteARebours(function () { suivante(); inst.intervalle = setInterval(tic, 100); });
    }
    function mult() { return Math.min(5, 1 + Math.floor(J.combo / 3)); }

    var D = {};  // éléments du jeu
    function construireJeu() {
      scene.innerHTML = ""; scene.classList.remove("rv-alerte");
      var haut = el("div", "rv-hud");
      haut.appendChild(LM.ui.bouton("Quitter", demanderQuitter, { icone: "retour", style: "discret" }));
      var chr = el("div", "rv-chrono");
      D.chronoTxt = el("b", "rv-chrono-txt lm-mono", mmss(J.reste));
      var cb = el("div", "rv-chrono-barre"); D.chronoBarre = el("span"); cb.appendChild(D.chronoBarre);
      chr.appendChild(el("span", "rv-lib", "Temps")); chr.appendChild(D.chronoTxt); chr.appendChild(cb);
      haut.appendChild(chr);
      var sc = el("div", "rv-score"); sc.appendChild(el("span", "rv-lib", "Score")); D.score = el("b", "rv-score-val lm-mono", "0"); sc.appendChild(D.score);
      haut.appendChild(sc);
      var cm = el("div", "rv-combo"); D.combo = cm;
      D.comboTxt = el("b", "rv-combo-txt lm-mono", "COMBO 0"); D.comboMult = el("span", "rv-combo-mult lm-mono", "×1");
      var cbb = el("div", "rv-combo-barre"); D.comboBarre = el("span"); cbb.appendChild(D.comboBarre);
      cm.appendChild(D.comboTxt); cm.appendChild(D.comboMult); cm.appendChild(cbb);
      haut.appendChild(cm);
      scene.appendChild(haut);

      var pr = el("div", "rv-pression");
      pr.appendChild(el("span", "rv-lib", "Pression de La Machine"));
      var pb = el("div", "rv-pression-barre"); D.pBarre = el("span"); pb.appendChild(D.pBarre);
      for (var k = 1; k < 10; k++) { var t = el("i", "rv-graduation"); t.style.left = (k * 10) + "%"; pb.appendChild(t); }
      pr.appendChild(pb); D.pTxt = el("b", "rv-pression-txt lm-mono", "8 %"); pr.appendChild(D.pTxt);
      scene.appendChild(pr);

      var centre = el("div", "rv-centre"); D.centre = centre;
      D.carte = el("div", "rv-carte"); centre.appendChild(D.carte);
      D.flottants = el("div", "rv-flottants"); centre.appendChild(D.flottants);
      scene.appendChild(centre);

      var bas = el("div", "rv-bas");
      D.robot = el("div", "rv-robot");
      try { D.robot.appendChild(LM.robot.svg("neutre", 70)); } catch (e) {}
      D.bulle = el("div", "rv-bulle", "Prêt ? La Machine ne va pas attendre.");
      bas.appendChild(D.robot); bas.appendChild(D.bulle);
      D.suite = el("div", "rv-suite");
      D.btnSuite = LM.ui.bouton("Continuer (Entrée)", function () { continuer(); }, { style: "principal", grand: true });
      D.suite.appendChild(D.btnSuite); D.suite.style.visibility = "hidden";
      bas.appendChild(D.suite);
      scene.appendChild(bas);
      majHud();
    }
    function robotDit(texte, humeur) {
      if (!D.robot) return;
      D.robot.innerHTML = ""; try { D.robot.appendChild(LM.robot.svg(humeur || "neutre", 70)); } catch (e) {}
      D.bulle.textContent = texte;
    }
    var MOTS_OK = ["Bien vu !", "Propre.", "Exact !", "Ça tourne rond.", "Tu chauffes !", "Nickel.", "Précis comme un engrenage."];
    var MOTS_KO = ["Pas grave, regarde bien.", "Aïe. Lis la définition.", "Presque. Retiens celle-là.", "La Machine ricane. Reviens plus fort."];
    function compteARebours(fin) {
      J.pause = true;
      var voile = el("div", "rv-voile"); var n = el("b", "rv-voile-n lm-mono", "3"); voile.appendChild(n); voile.appendChild(el("span", "rv-voile-t", "Prépare-toi"));
      scene.appendChild(voile);
      var k = 3; son("tic");
      (function etape() {
        tempo(function () {
          k--;
          if (k > 0) { n.textContent = String(k); son("tic"); n.style.animation = "none"; void n.offsetWidth; n.style.animation = ""; etape(); }
          else { n.textContent = "GO !"; son("dzing"); tempo(function () { voile.remove(); J.pause = false; fin(); }, 450); }
        }, reduit() ? 400 : 700);
      })();
    }

    function suivante() {
      if (J.fini) return;
      if (!J.file.length) J.file = poolDe().slice(0, 40);
      var id = J.file.shift();
      var qs = S.questions(id);
      if (!qs.length) return suivante();
      var q = qs.filter(function (x) { return J.recentes.indexOf(x.id) < 0 && x.type !== J.dernierType; })[0]
        || qs.filter(function (x) { return J.recentes.indexOf(x.id) < 0; })[0] || qs[0];
      J.recentes.push(q.id); if (J.recentes.length > 25) J.recentes.shift();
      J.nq = (J.nq || 0) + 1; J.dernierType = q.type; J.courante = q; J.attente = false; J.tQ = Date.now();
      D.suite.style.visibility = "hidden";
      D.carte.className = "rv-carte"; D.carte.innerHTML = "";
      J.comp = S.poserQuestion(D.carte, q, repondu, { memoriser: false, explication: false });
      void D.carte.offsetWidth; D.carte.classList.add("rv-entre");
    }

    function repondu(r) {
      if (J.fini) return;
      var q = r.question, n = S.notion(q.notion), rapide = (Date.now() - J.tQ) / 1000;
      J.attente = true;
      var bouton = J.comp.boutons[r.choix];
      if (r.juste) {
        try { S.reussi(q.notion); } catch (e) {}
        J.combo++; J.juste++; J.meilleur = Math.max(J.meilleur, J.combo);
        var m = mult(), bonus = rapide < 4 ? 50 : rapide < 8 ? 25 : 0, pts = (100 + bonus) * m;
        J.score += pts;
        J.pression = Math.max(0, J.pression - 7 - (m - 1) * 1.5);
        flottant("+" + pts + (m > 1 ? "  ×" + m : ""), bouton, "rv-fl-ok");
        eclats(bouton, COUL[(n.chapitre - 1) % COUL.length]);
        flash("rv-flash-ok");
        if (J.combo > 0 && J.combo % 3 === 0) { son("dzing"); flottant("COMBO ×" + mult() + " !", D.combo, "rv-fl-combo"); D.combo.classList.remove("rv-combo-pop"); void D.combo.offsetWidth; D.combo.classList.add("rv-combo-pop"); }
        robotDit(LM.piocher(MOTS_OK), "content");
        majHud();
        if (J.cible && J.cible[q.notion] > 0) {
          J.cible[q.notion]--;
          if (!Object.keys(J.cible).some(function (k) { return J.cible[k] > 0; })) { J.attente = true; tempo(function () { fin("serie"); }, reduit() ? 400 : 900); return; }
          if (J.cible[q.notion] <= 0) J.file = J.file.filter(function (x) { return x !== q.notion; });
        }
        var jeton = J.nq; tempo(function () { if (jeton === J.nq) continuer(); }, reduit() ? 500 : 950);
      } else {
        try { S.rate(q.notion); } catch (e) {}
        J.faux++; var perdu = J.combo; J.combo = 0; J.pression = Math.min(100, J.pression + 16);
        J.ratees[q.notion] = (J.ratees[q.notion] || 0) + 1;
        flottant(perdu >= 3 ? "Combo perdu" : "Raté", bouton, "rv-fl-ko");
        flash("rv-flash-ko"); try { LM.ui.secousse(D.centre); } catch (e) {}
        robotDit(LM.piocher(MOTS_KO), "triste");
        D.carte.appendChild(S.blocExplication(q));
        D.suite.style.visibility = "visible"; J.pause = true;   // chrono en pause pendant l'explication
        J.file.splice(Math.min(J.file.length, 4), 0, q.notion);   // la notion revient vite
        majHud();
        tempo(function () { try { D.btnSuite.focus(); } catch (e) {} }, 50);
        if (J.pression >= 100) { fin("pression"); }
      }
    }
    function continuer() {
      if (inst.phase !== "jeu" || J.fini || !J.attente || J.enSortie) return;
      J.attente = false; J.pause = false;
      suivante();
    }

    function tic() {
      if (J.pause || J.fini || J.confirm) return;
      J.reste -= 0.1;
      J.pression = Math.min(100, J.pression + 0.1 * (0.55 + (choix.duree <= 3 ? 0.15 : 0)));
      majHud();
      if (J.pression >= 100) fin("pression");
      else if (J.reste <= 0) { J.reste = 0; majHud(); fin("temps"); }
    }
    function majHud() {
      D.chronoTxt.textContent = mmss(J.reste);
      D.chronoBarre.style.width = (J.reste / J.total * 100) + "%";
      D.chronoTxt.classList.toggle("rv-urgent", J.reste <= 20);
      D.score.textContent = String(J.score);
      D.comboTxt.textContent = "COMBO " + J.combo;
      D.comboMult.textContent = "×" + mult();
      D.combo.classList.toggle("rv-combo-chaud", J.combo >= 3);
      D.comboBarre.style.width = (mult() >= 5 ? 100 : (J.combo % 3) / 3 * 100) + "%";
      var p = Math.round(J.pression);
      D.pBarre.style.width = p + "%"; D.pBarre.style.background = p < 40 ? "var(--vert)" : p < 70 ? "var(--jaune)" : p < 85 ? "var(--orange)" : "var(--rouge)"; D.pTxt.textContent = p + " %";
      var danger = p >= 70;
      D.pBarre.parentNode.classList.toggle("rv-danger", danger);
      scene.classList.toggle("rv-alerte", danger);
    }
    function flottant(txt, ancre, cls) {
      var f = el("span", "rv-flottant " + cls, txt);
      var cr = D.centre.getBoundingClientRect(), ar = ancre.getBoundingClientRect();
      f.style.left = (ar.left - cr.left + ar.width / 2) + "px"; f.style.top = (ar.top - cr.top) + "px";
      D.flottants.appendChild(f); tempo(function () { f.remove(); }, 1400);
    }
    function eclats(ancre, couleur) {
      if (reduit()) return;
      var cr = D.centre.getBoundingClientRect(), ar = ancre.getBoundingClientRect();
      for (var i = 0; i < 12; i++) {
        var s = el("i", "rv-eclat"), a = (i / 12) * Math.PI * 2 + Math.random() * .4, d = 50 + Math.random() * 60;
        s.style.left = (ar.left - cr.left + ar.width / 2) + "px"; s.style.top = (ar.top - cr.top + ar.height / 2) + "px";
        s.style.setProperty("--dx", Math.cos(a) * d + "px"); s.style.setProperty("--dy", Math.sin(a) * d + "px"); s.style.background = couleur;
        D.flottants.appendChild(s); (function (s) { tempo(function () { s.remove(); }, 800); })(s);
      }
    }
    function flash(cls) { scene.classList.remove("rv-flash-ok", "rv-flash-ko"); void scene.offsetWidth; scene.classList.add(cls); }

    function demanderQuitter() {
      if (!J || J.fini) return;
      J.confirm = true;
      LM.ui.confirmer({ titre: "Quitter la révision ?", texte: "Ta partie en cours sera perdue (les notions déjà répondues restent comptées).", oui: "Quitter", non: "Continuer", danger: true },
        function () { J.confirm = false; sortir(); }, function () { J.confirm = false; });
    }
    function jeuTouche(e) {
      if (!J || J.fini) return;
      if (LM.ui.fenetresOuvertes && LM.ui.fenetresOuvertes()) return;
      if (e.key === "Escape") { demanderQuitter(); return; }
      if (J.pause && !J.attente) return;
      if (/^[1-9]$/.test(e.key)) { if (J.comp && !J.attente) { e.preventDefault(); J.comp.repondre(parseInt(e.key, 10) - 1); } }
      else if (e.key === "Enter" || e.key === " ") { if (J.attente) { e.preventDefault(); continuer(); } }
    }

    /* ============================================================ RÉSULTATS */
    function fin(raison) {
      if (J.fini) return; J.fini = true; arreter();
      var n = J.juste + J.faux, prec = n ? J.juste / n : 0;
      var cle = "savoir.records.d" + choix.duree, ancien = lire(cle, 0) || 0, record = !J.cible && n >= 3 && J.score > ancien;
      var or = Math.floor(J.score / 80) + (prec >= 0.8 && n >= 5 ? 5 : 0) + (record ? 10 : 0);
      if (n > 0) {
        if (record) ecrire(cle, J.score);
        var h = lire("savoir.sessions", []); if (!Array.isArray(h)) h = [];
        h.push({ t: Date.now(), duree: J.cible ? Math.max(1, Math.round((Date.now() - J.t0) / 60000)) : choix.duree, score: J.score, precision: Math.round(prec * 100), n: n, combo: J.meilleur, chapitres: choix.chapitres.slice() });
        ecrire("savoir.sessions", h.slice(-40));
        ecrire("savoir.revisions", (lire("savoir.revisions", 0) || 0) + 1);
        if (or > 0) { LM.savoir.crediterOr(or); }
      }
      var delai = (J.attente && raison === "pression") ? 1400 : 600;
      J.enSortie = true;
      tempo(function () { resultats(raison, n, prec, record, ancien, or); }, delai);
    }
    function resultats(raison, n, prec, record, ancien, or) {
      inst.phase = "resultats"; inst.touche = function (e) { if (e.key === "Enter") { e.preventDefault(); ecranConfig(); } else if (e.key === "Escape") sortir(); };
      scene.classList.remove("rv-alerte"); scene.innerHTML = "";
      son(raison === "pression" ? "casse" : "victoire");
      var haut = el("div", "rv-haut");
      var tb = el("div", "rv-titre");
      tb.appendChild(el("h1", "lm-titre " + (raison === "pression" ? "" : "lm-orange"), raison === "pression" ? "La Machine a pris le dessus" : raison === "serie" ? "Série réussie" : "Révision terminée"));
      tb.appendChild(el("span", "rv-sous", raison === "pression" ? "La pression a atteint 100 %. Mais tu as appris plein de choses, regarde." : raison === "serie" ? "Chaque notion visée a été réussie. Voici ce que ça donne." : "Le chrono est tombé à zéro. Voici ce que ça donne."));
      haut.appendChild(tb); scene.appendChild(haut);

      var corps = el("div", "rv-res");
      var gauche = el("div", "rv-res-g");
      var sc = el("div", "rv-res-score");
      sc.appendChild(el("span", "rv-lib", "Score final"));
      var val = el("b", "rv-res-val lm-mono", "0"); sc.appendChild(val);
      if (record) { var rb = el("span", "rv-record", "NOUVEAU RECORD !"); sc.appendChild(rb); }
      else if (ancien) sc.appendChild(el("span", "rv-res-rec lm-mono", "Record : " + ancien));
      gauche.appendChild(sc);
      var stats = el("div", "rv-stats");
      [["Précision", Math.round(prec * 100) + " %"], ["Réponses justes", J.juste + " / " + n], ["Meilleur combo", String(J.meilleur)], J.cible ? ["Série", choix.notions.length + " notion" + (choix.notions.length > 1 ? "s" : "")] : ["Durée", choix.duree + " min"]].forEach(function (s) {
        var c = el("div", "rv-stat"); c.appendChild(el("span", "rv-lib", s[0])); c.appendChild(el("b", "lm-mono", s[1])); stats.appendChild(c);
      });
      gauche.appendChild(stats);
      var orb = el("div", "rv-gain"); orb.appendChild(ico("piece")); orb.appendChild(el("b", "lm-mono", "+" + or)); orb.appendChild(el("span", null, "pièces d'or gagnées"));
      gauche.appendChild(orb);
      corps.appendChild(gauche);

      var droite = el("div", "rv-res-d");
      var ids = Object.keys(J.ratees);
      droite.appendChild(el("h2", "lm-titre", ids.length ? "À revoir (" + ids.length + ")" : "Zéro notion ratée"));
      if (ids.length) {
        var liste = el("div", "rv-ratees");
        ids.forEach(function (id) {
          var nn = S.notion(id), b = el("button", "rv-ratee"); b.type = "button"; b.style.setProperty("--rv-c", COUL[(nn.chapitre - 1) % COUL.length]);
          var tete = el("div", "rv-ratee-tete");
          tete.appendChild(el("b", null, nn.terme)); tete.appendChild(el("span", null, "Chap. " + nn.chapitre + " · raté " + J.ratees[id] + " fois"));
          b.appendChild(tete);
          b.appendChild(el("p", "rv-ratee-def", nn.definition));   // définition du cours, mot pour mot
          b.addEventListener("click", function () { vers("carnet", { retour: "revision", notion: id }); });
          liste.appendChild(b);
        });
        droite.appendChild(liste);
      } else droite.appendChild(el("p", "rv-res-texte", n ? "Impeccable : tout ce qu'on t'a demandé était juste." : "Tu n'as répondu à aucune question. La prochaine fois, lance-toi !"));
      var rb2 = el("div", "rv-robot-fin"); try { rb2.appendChild(LM.robot.svg(prec >= 0.8 ? "content" : prec >= 0.5 ? "neutre" : "malin", 64)); } catch (e) {}
      rb2.appendChild(el("div", "rv-bulle", prec >= 0.8 ? "Là, je suis impressionné. Presque." : prec >= 0.5 ? "Pas mal. Les notions rouges, on y retourne ?" : n ? "On a tous commencé quelque part. Même moi. Surtout moi." : "..."));
      droite.appendChild(rb2);
      corps.appendChild(droite);
      scene.appendChild(corps);

      var pied = el("div", "rv-pied rv-pied-res");
      if (ids.length) {
        var bErr = LM.ui.bouton("Rejouer seulement mes erreurs", function () { choix.notions = ids.slice(); choix.passes = 1; demarrer(); }, { style: "principal", grand: true, icone: "jouer" });
        bErr.classList.add("rv-rejouer-erreurs"); pied.appendChild(bErr);
        pied.appendChild(LM.ui.bouton("Rejouer", function () { ecranConfig(); }, { style: "discret", icone: "jouer" }));
      } else pied.appendChild(LM.ui.bouton("Rejouer", function () { ecranConfig(); }, { style: "principal", grand: true, icone: "jouer" }));
      if (ids.length) pied.appendChild(LM.ui.bouton("Réviser les ratées", function () { choix.chapitres = ids.map(function (i) { return S.notion(i).chapitre; }).filter(function (c, k, a) { return a.indexOf(c) === k; }).sort(function (a, b) { return a - b; }); ecranConfig(); }, { style: "discret" }));
      pied.appendChild(LM.ui.bouton("Mes progrès", function () { vers("progres", { retour: retour }); }, { style: "discret" }));
      pied.appendChild(LM.ui.bouton("Retour", sortir, { style: "discret", icone: "retour" }));
      scene.appendChild(pied);
      // le score monte
      var t0 = Date.now(), dur = reduit() ? 1 : 1100;
      var pas = setInterval(function () {
        var k = Math.min(1, (Date.now() - t0) / dur); val.textContent = String(Math.round(J.score * (1 - Math.pow(1 - k, 3))));
        if (k >= 1) { clearInterval(pas); }
      }, 30);
      inst.minuteurs.push(pas);
    }

    inst.touche = configTouche;
    inst.onKey = function (e) { if (inst.touche) inst.touche(e); };
    document.addEventListener("keydown", inst.onKey);
    if (choix.notions && params.auto) demarrer(); else ecranConfig();
    return inst;
  }

  LM.ecrans.enregistrer("revision", {
    ouvrir: function (racine, params) { actif = construire(racine, params || {}); },
    fermer: function () {
      if (actif) { actif.arreter(); document.removeEventListener("keydown", actif.onKey); }
      actif = null;
      if (LM.robot && LM.robot.taire) LM.robot.taire();
    }
  });
  S.ouvrirRevision = function (params) { LM.ecrans.aller("revision", params || {}); };
})();
