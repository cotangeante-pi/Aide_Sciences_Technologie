/* C2 — Écran « carnet » : le carnet d'ingénieur (pages à tourner, onglets, journal de l'ingénieure)
   + animation LM.savoir.ficheDebloquee (la fiche vole et se recolle). Raccourci clavier : C. */
window.LM = window.LM || {};
(function () {
  "use strict";
  var S = (LM.savoir = LM.savoir || {});
  var el = function (t, c, x) { return LM.el(t, c, x); };

  var NOMS_COURTS = { 1: "Technologie", 2: "Conception", 3: "Forces", 4: "Mouvements", 5: "Système", 6: "Composantes", 7: "Fabrication", 8: "Énergie", 9: "Machines simples", 10: "Transmission", 11: "Transformation" };
  var COULEURS = ["#35e0ff", "#ff8a3d", "#3dff9a", "#ffd23d", "#ff6fb1", "#9b8cff", "#35e0ff", "#ff8a3d", "#3dff9a", "#ffd23d", "#ff6fb1", "#b6ff5c"];
  var ETAGES = ["Le quai de chargement", "La presse", "Le bras articulé", "La chaîne de montage", "La centrale", "La salle des engrenages"];
  var DOODLES = ["c9-plan-incline", "c3-flexion", "c9-poulie", "c5-systeme", "c8-electrique", "c10-engrenages"];

  var actif = null;          // l'instance du carnet ouverte (ou null)

  function svgIcone(nom) { try { return LM.ui.icone(nom); } catch (e) { return el("span"); } }
  function son(n) { try { LM.audio.jouer(n); } catch (e) {} }
  function reduit() { try { return LM.animReduites(); } catch (e) { return false; } }
  function etroit() { return window.innerWidth < 600; }
  function pct(x) { return Math.round(x * 100); }
  function sansAccent(t) { return String(t).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, ""); }

  /* ------------------------------------------------------------------ pages */
  function barreMaitrise(m) {
    var b = el("div", "cn-maitrise");
    b.appendChild(el("span", "cn-mait-titre", "Maîtrise"));
    var barre = el("div", "cn-mait-barre"), s = el("span"); s.style.width = pct(m) + "%"; barre.appendChild(s); b.appendChild(barre);
    b.appendChild(el("span", "cn-mait-pct lm-mono", pct(m) + " %"));
    var etoiles = el("span", "cn-etoiles");
    [0.34, 0.67, 0.9].forEach(function (seuil) { var e = el("span", m >= seuil ? "on" : "", "★"); etoiles.appendChild(e); });
    b.appendChild(etoiles);
    return b;
  }

  function ficheDebloquee(n, rang, total, mini) {
    var p = el("div", "cn-page cn-fiche" + (mini ? " cn-mini" : ""));
    p.setAttribute("data-notion", n.id);
    var couleur = COULEURS[(n.chapitre - 1) % COULEURS.length];
    p.style.setProperty("--cn-c", couleur);
    p.appendChild(el("i", "cn-scotch"));
    var int = el("div", "cn-int");
    var etq = el("div", "cn-chap-etiq");
    etq.appendChild(el("b", null, "Chapitre " + n.chapitre));
    etq.appendChild(document.createTextNode(" · " + n.partie));
    int.appendChild(etq);
    int.appendChild(el("h2", "cn-terme", n.terme));
    int.appendChild(el("p", "cn-def", n.definition));
    var ch = n.chaine || n.liste;
    if (ch && !mini) {
      var chips = el("div", "cn-chips");
      ch.forEach(function (t, i) { chips.appendChild(el("span", "cn-chip", t)); if (n.chaine && i < ch.length - 1) chips.appendChild(el("span", "cn-chip-fl", "→")); });
      int.appendChild(chips);
    }
    var rangee = el("div", "cn-rangee");
    var croq = el("div", "cn-croquis"); croq.innerHTML = S.schemaSvg ? S.schemaSvg(n.id) : ""; croq.appendChild(el("span", "cn-coin")); rangee.appendChild(croq);
    if (n.exemple) {
      var ex = el("div", "cn-exemple"); ex.appendChild(el("b", null, "Exemple")); ex.appendChild(el("span", null, n.exemple)); rangee.appendChild(ex);
    }
    int.appendChild(rangee);
    if (!mini) {
      int.appendChild(barreMaitrise(S.maitrise(n.id)));
      if (rang) p.appendChild(el("span", "cn-num lm-mono", "fiche " + rang + " / " + total));
    }
    p.appendChild(int);
    return p;
  }

  function ficheVerrouillee(n, rang, total) {
    var p = el("div", "cn-page cn-fiche cn-verrou");
    p.style.setProperty("--cn-c", COULEURS[(n.chapitre - 1) % COULEURS.length]);
    p.appendChild(el("i", "cn-scotch"));
    var int = el("div", "cn-int");
    var etq = el("div", "cn-chap-etiq"); etq.appendChild(el("b", null, "Chapitre " + n.chapitre)); etq.appendChild(document.createTextNode(" · " + n.partie)); int.appendChild(etq);
    var t = el("h2", "cn-terme", "???"); int.appendChild(t);
    var l = el("div", "cn-fausses"); [92, 100, 78].forEach(function (w) { var s = el("span"); s.style.width = w + "%"; l.appendChild(s); }); int.appendChild(l);
    var rangee = el("div", "cn-rangee");
    var croq = el("div", "cn-croquis cn-silhouette"); croq.innerHTML = S.schemaSvg ? S.schemaSvg(n.id) : ""; croq.appendChild(el("span", "cn-coin"));
    var cad = el("span", "cn-cadenas"); cad.appendChild(svgIcone("cadenas")); croq.appendChild(cad);
    rangee.appendChild(croq);
    var ex = el("div", "cn-exemple cn-ex-vide"); ex.appendChild(el("b", null, "Fiche à découvrir")); ex.appendChild(el("span", null, "Répare les pannes de l'étage pour coller cette fiche ici.")); rangee.appendChild(ex);
    int.appendChild(rangee);
    int.appendChild(el("div", "cn-indice", "Cette notion t'attend dans l'enquête…"));
    p.appendChild(int);
    p.appendChild(el("span", "cn-num lm-mono", "fiche " + rang + " / " + total));
    return p;
  }

  function pageVide(chapitre) {
    var p = el("div", "cn-page cn-vide");
    var int = el("div", "cn-int");
    var d = el("div", "cn-gribouillis");
    d.innerHTML = '<svg viewBox="0 0 200 120" class="cn-svg"><path d="M20 90 q30-60 60-20 t60-10 t40-30" fill="none" stroke="#35e0ff" stroke-width="2" stroke-dasharray="5 5" stroke-linecap="round"/><circle cx="150" cy="30" r="12" fill="none" stroke="#ff8a3d" stroke-width="2"/><text x="100" y="112" fill="#9fb3cf" font-size="11" text-anchor="middle" font-family="Segoe Print,Bradley Hand,Comic Sans MS,cursive">fin du chapitre ' + chapitre + '</text></svg>';
    int.appendChild(d);
    p.appendChild(int);
    return p;
  }

  function pageHistoire(i) {
    var h = S.histoire[i], lisible = S.pageHistoireLisible(i);
    var p = el("div", "cn-page cn-histoire" + (lisible ? "" : " cn-verrou"));
    p.style.setProperty("--cn-c", COULEURS[i + 1]);
    p.appendChild(el("i", "cn-scotch"));
    var int = el("div", "cn-int");
    var etq = el("div", "cn-chap-etiq"); etq.appendChild(el("b", null, "Page " + (i + 1) + " / " + S.histoire.length)); etq.appendChild(document.createTextNode(" · " + ETAGES[i])); int.appendChild(etq);
    if (lisible) {
      int.appendChild(el("h2", "cn-terme", h.titre));
      int.appendChild(el("div", "cn-date lm-mono", h.date));
      h.texte.forEach(function (t) { int.appendChild(el("p", "cn-journal", t)); });
      var bas = el("div", "cn-rangee cn-rangee-histoire");
      var croq = el("div", "cn-croquis cn-petit"); croq.innerHTML = S.schemaSvg(DOODLES[i]); croq.appendChild(el("span", "cn-coin")); bas.appendChild(croq);
      var ann = el("div", "cn-annotation", h.note); bas.appendChild(ann);
      int.appendChild(bas);
    } else {
      int.appendChild(el("h2", "cn-terme", "Page effacée"));
      var l = el("div", "cn-fausses"); [96, 88, 100, 70, 94, 60].forEach(function (w) { var s = el("span"); s.style.width = w + "%"; l.appendChild(s); }); int.appendChild(l);
      var cad = el("div", "cn-gros-cadenas"); cad.appendChild(svgIcone("cadenas")); int.appendChild(cad);
      int.appendChild(el("div", "cn-indice", i === 0 ? "" : "Colle une fiche de l'étage « " + ETAGES[i - 1] + " » pour que l'encre revienne."));
    }
    p.appendChild(int);
    return p;
  }

  /* ----------------------------------------------------------------- écran */
  function construire(racine, params) {
    var inst = { racine: racine, onglet: 1, spread: 0, tournant: false, recherche: "", pages: {} };
    var retour = params.retour || (LM.ecrans.precedent() && LM.ecrans.precedent() !== "carnet" ? LM.ecrans.precedent() : "hub");
    inst.retour = retour;
    LM.ui.fond(racine);

    var tout = el("div", "cn-ecran"); racine.appendChild(tout);

    /* en-tête */
    var haut = el("div", "cn-haut");
    haut.appendChild(LM.ui.bouton("Retour", function () { sortir(); }, { icone: "retour", style: "discret" }));
    var titre = el("div", "cn-titre-bloc");
    titre.appendChild(el("h1", "lm-titre", "Carnet de l'inventeur"));
    titre.appendChild(el("span", "cn-sous", "Touche C : ouvrir ou fermer le carnet n'importe où"));
    haut.appendChild(titre);
    var compteur = el("div", "cn-compteur");
    var cLigne = el("div", "cn-compteur-ligne");
    var cTexte = el("span", "cn-compteur-texte"); cLigne.appendChild(svgIcone("livre")); cLigne.appendChild(cTexte);
    var cBarre = LM.ui.barre(0, { orange: true }); compteur.appendChild(cLigne); compteur.appendChild(cBarre);
    haut.appendChild(compteur);
    var rech = el("label", "cn-recherche");
    var champ = el("input"); champ.type = "search"; champ.placeholder = "Chercher une fiche…"; champ.setAttribute("aria-label", "Chercher une fiche"); champ.autocomplete = "off";
    rech.appendChild(champ);
    haut.appendChild(rech);
    tout.appendChild(haut);

    /* zone centrale : onglets + livre */
    var zone = el("div", "cn-zone");
    var onglets = el("nav", "cn-onglets"); onglets.setAttribute("aria-label", "Chapitres");
    zone.appendChild(onglets);
    var cadre = el("div", "cn-cadre");
    var livre = el("div", "cn-livre");
    var gauche = el("div", "cn-moitie cn-g"), droite = el("div", "cn-moitie cn-d");
    var reliure = el("div", "cn-reliure");
    livre.appendChild(gauche); livre.appendChild(droite); livre.appendChild(reliure);
    cadre.appendChild(livre);
    var panneauRech = el("div", "cn-resultats lm-cache");
    cadre.appendChild(panneauRech);
    zone.appendChild(cadre);
    tout.appendChild(zone);

    /* pied : navigation */
    var pied = el("div", "cn-pied");
    var bPrec = LM.ui.bouton("Page précédente", function () { tourner(-1); }, { style: "discret", icone: "retour", son: "page" });
    var bSuiv = LM.ui.bouton("Page suivante", function () { tourner(1); }, { style: "principal", son: "page" });
    var indic = el("div", "cn-indic lm-mono");
    var pastilles = el("div", "cn-pastilles");
    var milieu = el("div", "cn-milieu"); milieu.appendChild(indic); milieu.appendChild(pastilles);
    pied.appendChild(bPrec); pied.appendChild(milieu); pied.appendChild(bSuiv);
    tout.appendChild(pied);

    /* données par onglet */
    function notionsDe(o) { return o === "journal" ? [] : S.notions.filter(function (n) { return n.chapitre === o; }); }
    function nbSpreads() { return inst.onglet === "journal" ? Math.ceil(S.histoire.length / 2) : Math.ceil(notionsDe(inst.onglet).length / 2); }
    function rangGlobal(n) { return S.notions.indexOf(n) + 1; }

    function pageNum(cote) { // cote 0 = gauche, 1 = droite : renvoie un Node
      var i = inst.spread * 2 + cote;
      if (inst.onglet === "journal") return i < S.histoire.length ? pageHistoire(i) : pageVide("journal");
      var l = notionsDe(inst.onglet);
      if (i >= l.length) return pageVide(inst.onglet);
      var n = l[i];
      return S.ficheLisible(n.id) ? ficheDebloquee(n, rangGlobal(n), S.notions.length) : ficheVerrouillee(n, rangGlobal(n), S.notions.length);
    }
    function poser(moitie, node) { moitie.textContent = ""; moitie.appendChild(node); }

    function majCompteur() {
      var demo = S.demo(), tot = S.notions.length, nb = demo ? tot : S.nbDebloquees();
      cTexte.innerHTML = "Fiches trouvées <b class=\"lm-mono\">" + nb + "/" + tot + "</b>" + (demo ? " <span class=\"cn-demo\">MODE DÉMO</span>" : "");
      cBarre.regler(tot ? nb / tot : 0);
    }
    function majOnglets() {
      onglets.textContent = "";
      var f = (LM.etat && LM.etat.lire) ? LM.etat.lire("savoir.fiches", {}) || {} : {};
      var demo = S.demo();
      function ajouter(cle, num, nom, couleur, reste) {
        var b = el("button", "cn-onglet" + (inst.onglet === cle ? " cn-actif" : ""));
        b.type = "button"; b.style.setProperty("--cn-c", couleur);
        b.appendChild(el("span", "cn-onglet-num lm-mono", num));
        b.appendChild(el("span", "cn-onglet-nom", nom));
        if (reste) b.appendChild(el("span", "cn-onglet-cpt lm-mono", reste));
        b.setAttribute("aria-label", (cle === "journal" ? "Journal de l'ingénieure" : "Chapitre " + cle + " " + nom));
        b.addEventListener("click", function () { choisirOnglet(cle); });
        onglets.appendChild(b);
      }
      for (var c = 1; c <= 11; c++) {
        var l = notionsDe(c), nb = l.filter(function (n) { return demo || f[n.id]; }).length;
        ajouter(c, String(c), NOMS_COURTS[c], COULEURS[c - 1], nb + "/" + l.length);
      }
      var lues = S.histoire.filter(function (h, i) { return S.pageHistoireLisible(i); }).length;
      ajouter("journal", "✎", "Journal", "#ff6fb1", lues + "/" + S.histoire.length);
    }
    function majPied() {
      var n = nbSpreads(), s = inst.spread;
      indic.textContent = "Pages " + (s * 2 + 1) + "-" + (s * 2 + 2) + "  ·  double page " + (s + 1) + "/" + n;
      bPrec.disabled = s <= 0; bSuiv.disabled = s >= n - 1;
      pastilles.textContent = "";
      for (var i = 0; i < n; i++) (function (i) {
        var b = el("button", "cn-pastille" + (i === s ? " cn-actif" : "")); b.type = "button"; b.setAttribute("aria-label", "Double page " + (i + 1));
        b.addEventListener("click", function () { aller(i); }); pastilles.appendChild(b);
      })(i);
    }
    function dessiner() {
      poser(gauche, pageNum(0)); poser(droite, pageNum(1));
      majOnglets(); majPied(); majCompteur();
    }

    /* tourner une page (animation 3D) */
    function feuille(sens, ancienNode, nouveauNode) {
      var f = el("div", "cn-feuille cn-feuille-" + (sens > 0 ? "d" : "g"));
      var av = el("div", "cn-face cn-av"), ar = el("div", "cn-face cn-ar");
      av.appendChild(ancienNode); ar.appendChild(nouveauNode);
      f.appendChild(av); f.appendChild(ar);
      return f;
    }
    function aller(i, instant) {
      var n = nbSpreads(); i = Math.max(0, Math.min(n - 1, i));
      if (i === inst.spread || inst.tournant) return;
      var sens = i > inst.spread ? 1 : -1;
      if (instant || reduit() || etroit()) { inst.spread = i; dessiner(); return; }
      inst.tournant = true; son("page");
      var vieuxG = pageNum(0), vieuxD = pageNum(1);
      inst.spread = i;
      var nvG = pageNum(0), nvD = pageNum(1);
      var f;
      if (sens > 0) {            // feuille de droite vers la gauche
        poser(droite, nvD);
        f = feuille(1, vieuxD, nvG);
        droite.appendChild(f);
      } else {                   // feuille de gauche vers la droite
        poser(gauche, nvG);
        f = feuille(-1, vieuxG, nvD);
        gauche.appendChild(f);
      }
      majOnglets(); majPied(); majCompteur();
      var anim = f.animate([{ transform: "perspective(2200px) rotateY(0deg)" }, { transform: "perspective(2200px) rotateY(" + (sens > 0 ? -180 : 180) + "deg)" }], { duration: 640, easing: "cubic-bezier(.5,.05,.3,1)", fill: "forwards" });
      var fini = function () { if (!inst.tournant) return; inst.tournant = false; if (f.parentNode) f.parentNode.removeChild(f); poser(sens > 0 ? gauche : droite, sens > 0 ? nvG : nvD); };
      anim.onfinish = fini; setTimeout(fini, 900);
    }
    function tourner(d) { aller(inst.spread + d); }
    function choisirOnglet(cle, spread, instant) {
      if (inst.tournant) return;
      quitterRecherche();
      if (cle === inst.onglet && spread === undefined) { son("clic"); return; }
      son("page");
      inst.onglet = cle; inst.spread = spread || 0;
      dessiner();
      if (!instant && !reduit()) { livre.classList.remove("cn-secoue"); void livre.offsetWidth; livre.classList.add("cn-secoue"); }
    }
    function allerNotion(id, instant) {
      var n = S.notion(id); if (!n) return;
      var l = notionsDe(n.chapitre), k = l.indexOf(n);
      if (inst.onglet !== n.chapitre) { inst.tournant = false; inst.onglet = n.chapitre; inst.spread = Math.floor(k / 2); quitterRecherche(); dessiner(); }
      else { quitterRecherche(); inst.tournant = false; aller(Math.floor(k / 2), instant); }
    }

    /* recherche */
    function quitterRecherche() { if (inst.recherche) { inst.recherche = ""; champ.value = ""; } panneauRech.classList.add("lm-cache"); livre.classList.remove("cn-cache"); }
    function chercher() {
      var q = sansAccent(champ.value.trim());
      inst.recherche = q;
      if (!q) { panneauRech.classList.add("lm-cache"); livre.classList.remove("cn-cache"); return; }
      var res = S.notions.filter(function (n) { return S.ficheLisible(n.id) && sansAccent(n.terme + " " + n.definition + " " + (n.exemple || "")).indexOf(q) >= 0; });
      panneauRech.textContent = ""; panneauRech.classList.remove("lm-cache"); livre.classList.add("cn-cache");
      panneauRech.appendChild(el("h2", "cn-terme", res.length ? res.length + " fiche" + (res.length > 1 ? "s" : "") + " trouvée" + (res.length > 1 ? "s" : "") : "Aucune fiche trouvée"));
      if (!res.length) panneauRech.appendChild(el("p", "cn-journal", "Essaie un autre mot. Seules les fiches déjà collées dans le carnet sont cherchées."));
      var g = el("div", "cn-res-grille");
      res.forEach(function (n) {
        var b = el("button", "cn-res"); b.type = "button"; b.style.setProperty("--cn-c", COULEURS[(n.chapitre - 1) % COULEURS.length]);
        b.appendChild(el("b", null, n.terme)); b.appendChild(el("small", "lm-mono", "chap. " + n.chapitre)); b.appendChild(el("span", null, n.definition.length > 90 ? n.definition.slice(0, 88) + "…" : n.definition));
        b.addEventListener("click", function () { son("clic"); allerNotion(n.id); });
        g.appendChild(b);
      });
      panneauRech.appendChild(g);
    }
    champ.addEventListener("input", chercher);
    champ.addEventListener("keydown", function (e) { if (e.key === "Escape") { e.stopPropagation(); quitterRecherche(); champ.blur(); } });

    function sortir() { son("clic"); LM.ecrans.aller(inst.retour); }
    inst.sortir = sortir;
    inst.touche = function (e) {
      if (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
      if (LM.ui.fenetresOuvertes && LM.ui.fenetresOuvertes()) return;
      if (e.key === "ArrowRight" || e.key === "PageDown") { tourner(1); e.preventDefault(); }
      else if (e.key === "ArrowLeft" || e.key === "PageUp") { tourner(-1); e.preventDefault(); }
      else if (e.key === "Escape") { sortir(); }
    };
    document.addEventListener("keydown", inst.touche);
    inst.rafraichir = function () { if (!inst.tournant) dessiner(); else { majOnglets(); majCompteur(); } };
    inst.allerNotion = allerNotion;
    inst.cibleOnglet = function (chapitre) { var b = onglets.querySelectorAll(".cn-onglet")[chapitre - 1]; return b || cadre; };
    inst.aller = aller; inst.choisirOnglet = choisirOnglet; inst.tourner = tourner;

    /* ouverture */
    if (params.notion && S.notion(params.notion)) { var n0 = S.notion(params.notion); inst.onglet = n0.chapitre; inst.spread = Math.floor(notionsDe(n0.chapitre).indexOf(n0) / 2); }
    else if (params.onglet) { inst.onglet = params.onglet; }
    dessiner();
    if (!reduit()) { livre.classList.add("cn-ouvre"); }
    setTimeout(function () {
      if (actif !== inst) return;
      if (S.nbDebloquees() === 0 && !S.demo() && LM.robot && LM.robot.dire) LM.robot.dire("Le carnet est vide ! Répare les pannes : chaque fiche se collera ici toute seule.", { humeur: "content", duree: 5000, position: "droite" });
    }, 900);
    return inst;
  }

  LM.ecrans.enregistrer("carnet", {
    ouvrir: function (racine, params) { actif = construire(racine, params || {}); },
    fermer: function () {
      if (actif) { document.removeEventListener("keydown", actif.touche); }
      actif = null;
      if (LM.robot && LM.robot.taire) LM.robot.taire();
    }
  });

  /* ------------------------------------------------- raccourci clavier : C */
  document.addEventListener("keydown", function (e) {
    if (e.key !== "c" && e.key !== "C") return;
    if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
    var t = e.target; if (t && (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable)) return;
    if (LM.ui && LM.ui.fenetresOuvertes && LM.ui.fenetresOuvertes()) return;
    if (LM.ecrans.courant() === "carnet") { if (actif) actif.sortir(); }
    else if (LM.ecrans.courant()) { e.preventDefault(); son("page"); LM.ecrans.aller("carnet", { retour: LM.ecrans.courant() }); }
  });

  /* -------------------------------------- animation : la fiche se recolle */
  var file = [], enCours = false;
  S.ouvrirCarnet = function (params) { LM.ecrans.aller("carnet", params || {}); };

  function suivante() { enCours = false; if (file.length) jouer(file.shift()); }
  function jouer(n) {
    enCours = true;
    var vol = el("div", "cn-vol"); document.body.appendChild(vol);
    var voile = el("div", "cn-vol-voile"); vol.appendChild(voile);
    var carte = el("div", "cn-vol-carte"); var f = ficheDebloquee(n, null, null, true); carte.appendChild(f);
    var ruban = el("div", "cn-vol-ruban"); ruban.appendChild(svgIcone("etoile")); ruban.appendChild(el("span", null, "Nouvelle fiche !")); carte.appendChild(ruban);
    vol.appendChild(carte);
    var etincelles = el("div", "cn-etincelles"); vol.appendChild(etincelles);
    for (var i = 0; i < 22; i++) {
      var e = el("i"); var a = (i / 22) * Math.PI * 2, d = 120 + Math.random() * 190;
      e.style.setProperty("--dx", Math.cos(a) * d + "px"); e.style.setProperty("--dy", Math.sin(a) * d * 0.7 + "px");
      e.style.background = COULEURS[i % COULEURS.length]; e.style.animationDelay = (Math.random() * 0.25) + "s"; etincelles.appendChild(e);
    }
    son("dzing");
    var fini = false;
    function terminer() {
      if (fini) return; fini = true;
      vol.style.pointerEvents = "none";
      /* destination : l'onglet du chapitre si le carnet est ouvert, sinon le coin en haut à droite */
      var cible = actif ? actif.cibleOnglet(n.chapitre) : null;
      var r = carte.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, tx, ty, ech = 0.09;
      if (cible) { var rc = cible.getBoundingClientRect(); tx = rc.left + rc.width / 2; ty = rc.top + rc.height / 2; }
      else { tx = window.innerWidth - 56; ty = 46; }
      son("page");
      var vol2 = carte.animate([
        { transform: "translate(0,0) scale(1) rotate(0deg)", opacity: 1, offset: 0 },
        { transform: "translate(" + (tx - cx) * 0.4 + "px," + ((ty - cy) * 0.4 - 90) + "px) scale(.55) rotate(-14deg)", opacity: 1, offset: 0.5 },
        { transform: "translate(" + (tx - cx) + "px," + (ty - cy) + "px) scale(" + ech + ") rotate(200deg)", opacity: 0.85, offset: 1 }
      ], { duration: 900, easing: "cubic-bezier(.55,0,.3,1)", fill: "forwards" });
      voile.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 700, fill: "forwards" });
      var atterri = function () {
        if (vol.parentNode) vol.parentNode.removeChild(vol);
        son("ok");
        if (actif) {
          actif.rafraichir(); actif.allerNotion(n.id, true);
          setTimeout(function () {
            var p = actif && actif.racine.querySelector('[data-notion="' + n.id + '"]');
            if (p) { p.classList.add("cn-colle"); }
          }, 20);
        } else { badge(n); }
        suivante();
      };
      vol2.onfinish = atterri; setTimeout(function () { if (vol.parentNode) atterri(); }, 1500);
    }
    carte.animate([
      { transform: "scale(.2) rotate(-25deg) translateY(120px)", opacity: 0 },
      { transform: "scale(1.12) rotate(4deg) translateY(0)", opacity: 1, offset: 0.65 },
      { transform: "scale(1) rotate(0deg)", opacity: 1 }
    ], { duration: 650, easing: "cubic-bezier(.2,.9,.3,1)", fill: "both" });
    vol.addEventListener("click", terminer);
    setTimeout(terminer, 2300);
  }
  /* petit badge dans le coin : « +1 » vers le carnet */
  function badge(n) {
    var b = el("div", "cn-badge"); b.appendChild(svgIcone("livre")); b.appendChild(el("span", null, "+1 fiche")); b.appendChild(el("small", "lm-mono", "touche C"));
    document.body.appendChild(b);
    setTimeout(function () { if (b.parentNode) b.parentNode.removeChild(b); }, 2600);
    if (LM.ui && LM.ui.toast) { try { LM.ui.toast("Fiche collée dans le carnet : " + n.terme, "succes"); } catch (e) {} }
  }
  S.animerFiche = function (n) {
    if (reduit() || typeof Element.prototype.animate !== "function") return false;
    if (enCours) file.push(n); else jouer(n);
    return true;
  };
})();
