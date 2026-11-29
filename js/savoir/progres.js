/* C2 — Écran « progres » : tableau de bord d'ingénieur (maîtrise, jauges par chapitre, À revoir, historique, conseils de BOULON).
   Params : { retour }. Lit savoir.memoire, savoir.sessions, savoir.or, savoir.records. */
window.LM = window.LM || {};
(function () {
  "use strict";
  var S = (LM.savoir = LM.savoir || {});
  var el = function (t, c, x) { return LM.el(t, c, x); };
  var NOMS = { 1: "Technologie", 2: "Conception", 3: "Forces et contraintes", 4: "Mouvements et liaisons", 5: "Système technologique", 6: "Composantes", 7: "Gamme de fabrication", 8: "Énergie", 9: "Machines simples", 10: "Transmission", 11: "Transformation" };
  var COUL = ["#35e0ff", "#ff8a3d", "#3dff9a", "#ffd23d", "#ff6fb1", "#9b8cff", "#35e0ff", "#ff8a3d", "#3dff9a", "#ffd23d", "#ff6fb1"];
  var SEUIL_MAITRISE = 0.7, SEUIL_FAIBLE = 0.45;
  var actif = null;

  function son(n) { try { LM.audio.jouer(n); } catch (e) {} }
  function ico(n) { try { return LM.ui.icone(n); } catch (e) { return el("span"); } }
  function reduit() { try { return LM.animReduites(); } catch (e) { return false; } }
  function lire(c, d) { try { return LM.etat.lire(c, d); } catch (e) { return d; } }
  function pct(x) { return Math.round(x * 100); }

  function memoire() { var m = lire("savoir.memoire", {}); return m && typeof m === "object" ? m : {}; }
  function calculer() {
    var mem = memoire(), R = { chapitres: [], faibles: [], maitrisees: [], vues: 0, global: 0 };
    var somme = 0;
    S.notions.forEach(function (n) {
      var m = S.maitrise(n.id), f = mem[n.id], vue = !!(f && (f.ok + f.ko) > 0);
      somme += m; if (vue) R.vues++;
      if (vue && m < SEUIL_FAIBLE) R.faibles.push({ n: n, m: m, ko: f.ko });
      if (m >= SEUIL_MAITRISE) R.maitrisees.push({ n: n, m: m });
    });
    R.global = S.notions.length ? somme / S.notions.length : 0;
    for (var c = 1; c <= 11; c++) {
      var l = S.notions.filter(function (n) { return n.chapitre === c; });
      R.chapitres.push({ c: c, m: S.maitriseChapitre(c), nb: l.length, ok: l.filter(function (n) { return S.maitrise(n.id) >= SEUIL_MAITRISE; }).length,
        vues: l.filter(function (n) { var f = mem[n.id]; return f && (f.ok + f.ko) > 0; }).length });
    }
    R.faibles.sort(function (a, b) { return a.m - b.m; });
    R.maitrisees.sort(function (a, b) { return b.m - a.m; });
    return R;
  }
  function rang(m) { return m >= 0.9 ? "Ingénieur en chef" : m >= 0.65 ? "Ingénieur" : m >= 0.35 ? "Technicien" : "Apprenti"; }
  function dateCourte(t) {
    var d = new Date(t), j = ["dim.", "lun.", "mar.", "mer.", "jeu.", "ven.", "sam."][d.getDay()];
    return j + " " + d.getDate() + "/" + (d.getMonth() + 1) + " · " + d.getHours() + " h " + (d.getMinutes() < 10 ? "0" : "") + d.getMinutes();
  }

  /* conseils de BOULON, selon les faiblesses */
  function conseil(R) {
    if (!R.vues) return { humeur: "malin", texte: "Aucune donnée pour l'instant. Lance une révision express : je regarde ça après.", chap: null };
    var vus = R.chapitres.filter(function (x) { return x.vues > 0; }).sort(function (a, b) { return a.m - b.m; });
    var jamais = R.chapitres.filter(function (x) { return x.vues === 0; });
    var pire = vus[0];
    if (pire && pire.m < 0.5) {
      var nom = NOMS[pire.c];
      return { humeur: "ennuye", texte: "« " + nom + " », c'est ton point faible (" + pct(pire.m) + " %). 10 minutes de révision express ?", chap: pire.c };
    }
    if (jamais.length) return { humeur: "surpris", texte: "Tu n'as pas encore touché à « " + NOMS[jamais[0].c] + " ». La Machine, elle, y a pensé.", chap: jamais[0].c };
    if (R.global >= 0.8) return { humeur: "content", texte: "Là, je suis impressionné. Il ne reste que quelques détails à polir.", chap: pire ? pire.c : null };
    return { humeur: "neutre", texte: "C'est solide. Pour passer au niveau suivant, vise « " + NOMS[pire.c] + " » (" + pct(pire.m) + " %).", chap: pire.c };
  }

  function construire(racine, params) {
    var inst = { minuteurs: [] };
    var retour = params.retour || (LM.ecrans.precedent() && LM.ecrans.precedent() !== "progres" ? LM.ecrans.precedent() : "hub");
    var R = calculer();
    LM.ui.fond(racine);
    var scene = el("div", "pg-ecran"); racine.appendChild(scene);
    function tempo(fn, ms) { var t = setTimeout(fn, ms); inst.minuteurs.push(t); }
    inst.arreter = function () { inst.minuteurs.forEach(clearTimeout); inst.minuteurs = []; };
    function sortir() { son("clic"); LM.ecrans.aller(retour); }
    inst.sortir = sortir;

    /* en-tête */
    var haut = el("div", "pg-haut");
    haut.appendChild(LM.ui.bouton("Retour", sortir, { icone: "retour", style: "discret" }));
    var tb = el("div", "pg-titre");
    tb.appendChild(el("h1", "lm-titre", "Tableau de bord"));
    tb.appendChild(el("span", "pg-sous", "Ta maîtrise du cours, chapitre par chapitre"));
    haut.appendChild(tb);
    var or = el("div", "pg-or"); or.appendChild(ico("piece")); or.appendChild(el("b", "lm-mono", String(LM.savoir.orTotal()))); or.appendChild(el("span", null, "pièces d'or"));
    haut.appendChild(or);
    haut.appendChild(LM.ui.bouton("Révision express", function () { LM.ecrans.aller("revision", { retour: "progres" }); }, { style: "principal", icone: "jouer" }));
    scene.appendChild(haut);

    var grille = el("div", "pg-grille"); scene.appendChild(grille);

    /* ---- colonne gauche : anneau + stats + BOULON */
    var g = el("div", "pg-col pg-col-g");
    var anneau = el("div", "pg-anneau lm-panneau");
    var NS = "http://www.w3.org/2000/svg", RAY = 74, CIRC = 2 * Math.PI * RAY;
    var svg = document.createElementNS(NS, "svg"); svg.setAttribute("viewBox", "0 0 190 190"); svg.setAttribute("class", "pg-anneau-svg");
    var defs = '<defs><linearGradient id="pgGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#35e0ff"/><stop offset="1" stop-color="#3dff9a"/></linearGradient></defs>';
    svg.innerHTML = defs + '<circle cx="95" cy="95" r="' + RAY + '" fill="none" stroke="rgba(53,224,255,.12)" stroke-width="14"/>' +
      '<circle cx="95" cy="95" r="86" fill="none" stroke="rgba(53,224,255,.25)" stroke-width="1" stroke-dasharray="2 6"/>';
    var arc = document.createElementNS(NS, "circle");
    arc.setAttribute("cx", 95); arc.setAttribute("cy", 95); arc.setAttribute("r", RAY); arc.setAttribute("fill", "none"); arc.setAttribute("stroke", "url(#pgGrad)");
    arc.setAttribute("stroke-width", 14); arc.setAttribute("stroke-linecap", "round"); arc.setAttribute("transform", "rotate(-90 95 95)");
    arc.setAttribute("stroke-dasharray", CIRC); arc.setAttribute("stroke-dashoffset", CIRC); arc.setAttribute("class", "pg-arc");
    svg.appendChild(arc);
    var centre = el("div", "pg-anneau-centre");
    var nombre = el("b", "pg-anneau-pct lm-mono", "0 %");
    centre.appendChild(nombre); centre.appendChild(el("span", "pg-anneau-lib", "maîtrise globale"));
    anneau.appendChild(svg); anneau.appendChild(centre);
    g.appendChild(anneau);
    var rg = el("div", "pg-rang"); rg.appendChild(el("span", "pg-lib", "Rang de savoir")); rg.appendChild(el("b", null, rang(R.global)));
    g.appendChild(rg);
    var st = el("div", "pg-stats");
    var nbSess = (lire("savoir.sessions", []) || []).length;
    [["Notions vues", R.vues + " / " + S.notions.length], ["Maîtrisées", String(R.maitrisees.length)], ["À revoir", String(R.faibles.length)], ["Révisions", String(nbSess)]].forEach(function (s) {
      var c = el("div", "pg-stat"); c.appendChild(el("b", "lm-mono", s[1])); c.appendChild(el("span", null, s[0])); st.appendChild(c);
    });
    g.appendChild(st);
    var cs = conseil(R);
    var bo = el("div", "pg-boulon lm-panneau");
    var rob = el("div", "pg-boulon-robot"); try { rob.appendChild(LM.robot.svg(cs.humeur, 76)); } catch (e) {}
    bo.appendChild(rob);
    var bb = el("div", "pg-boulon-bulle"); bb.appendChild(el("b", "pg-lib", "BOULON conseille"));
    var tx = el("p", null, cs.texte); bb.appendChild(tx);
    bb.appendChild(LM.ui.bouton(cs.chap ? "Réviser ce chapitre" : "Lancer une révision", function () { LM.ecrans.aller("revision", { retour: "progres", chapitres: cs.chap ? [cs.chap] : [] }); }, { style: "vert" }));
    bo.appendChild(bb);
    g.appendChild(bo);
    grille.appendChild(g);

    /* ---- colonne centrale : 11 jauges */
    var m = el("div", "pg-col pg-col-m lm-panneau");
    m.appendChild(el("h2", "lm-titre", "Les 11 chapitres"));
    var jauges = el("div", "pg-jauges"), barres = [];
    R.chapitres.forEach(function (x, i) {
      var b = el("button", "pg-jauge"); b.type = "button"; b.style.setProperty("--pg-c", COUL[i]);
      b.style.setProperty("--i", i);
      var tete = el("div", "pg-jauge-tete");
      tete.appendChild(el("i", "pg-jauge-num lm-mono", String(x.c)));
      tete.appendChild(el("span", "pg-jauge-nom", NOMS[x.c]));
      var vp = el("b", "pg-jauge-pct lm-mono", "0 %"); tete.appendChild(vp);
      b.appendChild(tete);
      var piste = el("div", "pg-piste"), rem = el("span"); piste.appendChild(rem);
      for (var k = 1; k < 10; k++) { var gr = el("i", "pg-grad"); gr.style.left = k * 10 + "%"; piste.appendChild(gr); }
      b.appendChild(piste);
      b.appendChild(el("span", "pg-jauge-sous", x.ok + " / " + x.nb + " notions maîtrisées" + (x.vues === 0 ? " · jamais révisé" : "")));
      b.addEventListener("click", function () { son("page"); LM.ecrans.aller("carnet", { retour: "progres", onglet: x.c }); });
      LM.ui.infobulle && LM.ui.infobulle(b, "Ouvrir le chapitre " + x.c + " dans le carnet");
      jauges.appendChild(b); barres.push({ rem: rem, vp: vp, m: x.m });
    });
    m.appendChild(jauges);
    grille.appendChild(m);

    /* ---- colonne droite : à revoir, maîtrisées, historique */
    var d = el("div", "pg-col pg-col-d");
    var pr = el("section", "pg-bloc lm-panneau");
    pr.appendChild(el("h2", "lm-titre lm-orange", "À revoir"));
    if (R.faibles.length) {
      var lst = el("div", "pg-liste");
      R.faibles.slice(0, 6).forEach(function (f) {
        var b = el("button", "pg-notion pg-faible"); b.type = "button"; b.style.setProperty("--pg-c", COUL[f.n.chapitre - 1]);
        b.appendChild(el("b", null, f.n.terme)); b.appendChild(el("span", "lm-mono", pct(f.m) + " %"));
        b.addEventListener("click", function () { son("page"); LM.ecrans.aller("carnet", { retour: "progres", notion: f.n.id }); });
        var rangee = el("div", "pg-faible-rangee"); rangee.appendChild(b);
        var go = el("button", "pg-serie"); go.type = "button"; go.setAttribute("aria-label", "Mini-série sur " + f.n.terme);
        go.appendChild(ico("jouer")); go.appendChild(el("span", null, "Réviser"));
        go.addEventListener("click", function () { son("clic"); LM.ecrans.aller("revision", { retour: "progres", notions: [f.n.id], passes: 2, auto: true }); });
        LM.ui.infobulle && LM.ui.infobulle(go, "Mini-série : quelques questions sur cette notion seulement");
        rangee.appendChild(go);
        lst.appendChild(rangee);
      });
      pr.appendChild(lst);
      if (R.faibles.length > 6) pr.appendChild(el("span", "pg-plus", "+ " + (R.faibles.length - 6) + " autres"));
    } else pr.appendChild(el("p", "pg-vide", R.vues ? "Rien de faible pour l'instant. Bravo !" : "Fais une révision express : les notions fragiles apparaîtront ici."));
    d.appendChild(pr);

    var ma = el("section", "pg-bloc lm-panneau");
    ma.appendChild(el("h2", "lm-titre", "Maîtrisées"));
    if (R.maitrisees.length) {
      var l2 = el("div", "pg-pastilles");
      R.maitrisees.slice(0, 10).forEach(function (f) {
        var b = el("button", "pg-notion pg-forte"); b.type = "button"; b.style.setProperty("--pg-c", COUL[f.n.chapitre - 1]);
        b.appendChild(ico("ok")); b.appendChild(document.createTextNode(f.n.terme));
        b.addEventListener("click", function () { son("page"); LM.ecrans.aller("carnet", { retour: "progres", notion: f.n.id }); });
        l2.appendChild(b);
      });
      ma.appendChild(l2);
      if (R.maitrisees.length > 10) ma.appendChild(el("span", "pg-plus", "+ " + (R.maitrisees.length - 10) + " autres"));
    } else ma.appendChild(el("p", "pg-vide", "Une notion devient « maîtrisée » à 70 %. Continue !"));
    d.appendChild(ma);

    var hi = el("section", "pg-bloc lm-panneau pg-histo");
    hi.appendChild(el("h2", "lm-titre", "Historique"));
    var h = (lire("savoir.sessions", []) || []).slice(-6).reverse();
    if (h.length) {
      var maxS = Math.max.apply(null, h.map(function (s) { return s.score; }).concat([1]));
      h.forEach(function (s) {
        var li = el("div", "pg-session");
        li.appendChild(el("span", "pg-session-date", dateCourte(s.t)));
        var mid = el("div", "pg-session-barre"), sp = el("span"); sp.style.width = (s.score / maxS * 100) + "%"; mid.appendChild(sp); li.appendChild(mid);
        li.appendChild(el("b", "lm-mono", String(s.score)));
        li.appendChild(el("span", "pg-session-prec lm-mono", s.precision + " % · " + s.duree + " min"));
        hi.appendChild(li);
      });
    } else hi.appendChild(el("p", "pg-vide", "Pas encore de séance. Ta première révision apparaîtra ici."));
    d.appendChild(hi);
    grille.appendChild(d);

    /* animation d'entrée : l'anneau et les jauges se remplissent */
    var t0 = Date.now(), dur = reduit() ? 1 : 1300;
    function etape() {
      var k = Math.min(1, (Date.now() - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      arc.setAttribute("stroke-dashoffset", CIRC * (1 - R.global * e));
      nombre.textContent = pct(R.global * e) + " %";
      barres.forEach(function (b, i) {
        var kk = Math.min(1, Math.max(0, ((Date.now() - t0) - i * 60) / dur)), ee = 1 - Math.pow(1 - kk, 3);
        b.rem.style.width = (b.m * ee * 100) + "%"; b.vp.textContent = pct(b.m * ee) + " %";
      });
      if (k < 1 || (Date.now() - t0) < dur + 11 * 60) inst.raf = requestAnimationFrame(etape);
    }
    inst.raf = requestAnimationFrame(etape);
    son("allume");

    inst.touche = function (e) { if (e.key === "Escape") { if (!(LM.ui.fenetresOuvertes && LM.ui.fenetresOuvertes())) sortir(); } };
    document.addEventListener("keydown", inst.touche);
    return inst;
  }

  LM.ecrans.enregistrer("progres", {
    ouvrir: function (racine, params) { actif = construire(racine, params || {}); },
    fermer: function () {
      if (actif) { actif.arreter(); if (actif.raf) cancelAnimationFrame(actif.raf); document.removeEventListener("keydown", actif.touche); }
      actif = null;
      if (LM.robot && LM.robot.taire) LM.robot.taire();
    }
  });
  S.ouvrirProgres = function (params) { LM.ecrans.aller("progres", params || {}); };
})();
