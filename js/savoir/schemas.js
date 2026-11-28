/* C2 — Petits croquis SVG des fiches du carnet (style plan technique, annotations néon).
   LM.savoir.schema(id) -> chaîne SVG (viewBox 0 0 200 120) ; jamais d'erreur : un croquis par défaut existe. */
window.LM = window.LM || {};
(function () {
  "use strict";
  var S = (LM.savoir = LM.savoir || {});
  var C = "#35e0ff", O = "#ff8a3d", V = "#3dff9a", B = "#cfe6ff";

  function st(c, w, extra) { return 'fill="none" stroke="' + c + '" stroke-width="' + (w || 2) + '" stroke-linecap="round" stroke-linejoin="round" ' + (extra || ""); }
  function ligne(x1, y1, x2, y2, c, w, ex) { return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" ' + st(c || C, w, ex) + '/>'; }
  function rect(x, y, w, h, c, f, r) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (r || 2) + '" ' + (f ? 'fill="' + f + '" stroke="' + (c || C) + '" stroke-width="2"' : st(c || C, 2)) + '/>'; }
  function cercle(x, y, r, c, f) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" ' + (f ? 'fill="' + f + '" stroke="' + (c || C) + '" stroke-width="2"' : st(c || C, 2)) + '/>'; }
  function chemin(d, c, w, ex) { return '<path d="' + d + '" ' + st(c || C, w, ex) + '/>'; }
  function texte(x, y, t, c, taille, ancre) { return '<text x="' + x + '" y="' + y + '" fill="' + (c || O) + '" font-size="' + (taille || 11) + '" text-anchor="' + (ancre || "middle") + '" font-family="Segoe Print,Bradley Hand,Comic Sans MS,cursive">' + t + '</text>'; }
  function fleche(x1, y1, x2, y2, c) {
    var a = Math.atan2(y2 - y1, x2 - x1), l = 7;
    var p1 = [x2 - l * Math.cos(a - 0.45), y2 - l * Math.sin(a - 0.45)], p2 = [x2 - l * Math.cos(a + 0.45), y2 - l * Math.sin(a + 0.45)];
    return ligne(x1, y1, x2, y2, c || O, 2.5) + chemin("M" + p1[0] + " " + p1[1] + "L" + x2 + " " + y2 + "L" + p2[0] + " " + p2[1], c || O, 2.5);
  }
  function roue(cx, cy, r, dents, c, rot) {
    var d = "", n = dents * 2, i, a, rr;
    for (i = 0; i < n; i++) {
      a = (i / n) * Math.PI * 2 + (rot || 0); rr = i % 2 ? r : r + 6;
      var a2 = a + (Math.PI / n) * 0.9;
      d += (i ? "L" : "M") + (cx + rr * Math.cos(a)).toFixed(1) + " " + (cy + rr * Math.sin(a)).toFixed(1) +
        "L" + (cx + rr * Math.cos(a2)).toFixed(1) + " " + (cy + rr * Math.sin(a2)).toFixed(1);
    }
    return '<path d="' + d + 'Z" ' + st(c || C, 2, 'fill="rgba(53,224,255,.10)"') + '/>' + cercle(cx, cy, 4, c || C);
  }
  function sol(y) { return ligne(10, y, 190, y, B, 2) + chemin("M20 " + y + "l-6 8M40 " + y + "l-6 8M60 " + y + "l-6 8M80 " + y + "l-6 8M100 " + y + "l-6 8M120 " + y + "l-6 8M140 " + y + "l-6 8M160 " + y + "l-6 8M180 " + y + "l-6 8", B, 1); }
  function boite(x, y, w, h, t, c, f) { return rect(x, y, w, h, c || C, f || "rgba(53,224,255,.10)", 5) + texte(x + w / 2, y + h / 2 + 4, t, B, 10); }
  function etiq(t) { return texte(100, 112, t, O, 12); }

  var D = {};
  /* ----- mécanismes et machines simples ----- */
  D.engrenages = function () { return roue(70, 55, 24, 10, C, 0) + roue(122, 55, 20, 8, O, 0.2) + fleche(70, 18, 90, 12, C) + fleche(122, 98, 102, 104, O) + etiq("engrenages"); };
  D.friction = function () { return cercle(72, 56, 28, C, "rgba(53,224,255,.1)") + cercle(130, 56, 24, O, "rgba(255,138,61,.1)") + cercle(72, 56, 3, C) + cercle(130, 56, 3, O) + chemin("M70 24a32 32 0 0 1 28 6", C, 2.5) + chemin("M132 90a28 28 0 0 1-26-6", O, 2.5) + etiq("contact = frottement"); };
  D.chaine = function () { return roue(55, 55, 18, 8, C) + roue(145, 55, 12, 6, O) + chemin("M55 31H145M55 79H145", B, 2, 'stroke-dasharray="4 3"') + chemin("M55 31a24 24 0 0 0 0 48M145 43a12 12 0 0 1 0 24", B, 2, 'stroke-dasharray="4 3"') + etiq("roues dentées + chaîne"); };
  D.courroie = function () { return cercle(55, 55, 24, C, "rgba(53,224,255,.1)") + cercle(148, 55, 14, O, "rgba(255,138,61,.1)") + ligne(55, 31, 148, 41, B, 2.5) + ligne(55, 79, 148, 69, B, 2.5) + cercle(55, 55, 3, C) + cercle(148, 55, 3, O) + etiq("poulies + courroie"); };
  D.cardan = function () { return rect(14, 50, 52, 12, C, "rgba(53,224,255,.12)") + rect(134, 22, 52, 12, O, "rgba(255,138,61,.12)") + chemin("M66 56L100 56L100 28L134 28", B, 2.5) + cercle(100, 42, 9, V) + ligne(92, 42, 108, 42, V, 2) + ligne(100, 34, 100, 50, V, 2) + texte(100, 108, "arbre coudé : cardan", O, 12); };
  D.levier = function (genre) {
    /* cours : inter-appui = appui au milieu, 2 flèches vers le bas ; inter-résistant = charge au milieu (bas), motrice vers le haut, appui au bout ;
       inter-moteur = motrice au milieu (haut), appui à un bout, charge à l'autre (bas). La charge pèse toujours vers le bas. */
    var y0 = 60, px, fx, rx, motriceHaut;
    if (genre === "resistant") { px = 170; fx = 40; rx = 100; motriceHaut = true; }
    else if (genre === "moteur") { px = 30; fx = 100; rx = 170; motriceHaut = true; }
    else { px = 100; fx = 40; rx = 165; motriceHaut = false; }
    var base = ligne(20, 70, 180, 70, B, 1);
    var poutre = ligne(20, y0, 180, y0, C, 6) + '<polygon points="' + (px - 10) + ',82 ' + (px + 10) + ',82 ' + px + ',' + (y0 + 3) + '" fill="rgba(255,210,61,.35)" stroke="#ffd23d" stroke-width="2"/>';
    var f = motriceHaut ? fleche(fx, y0 + 32, fx, y0 + 6, O) + texte(fx, y0 + 46, "motrice", O, 9) : fleche(fx, y0 - 32, fx, y0 - 6, O) + texte(fx, y0 - 38, "motrice", O, 9);
    var r = fleche(rx, y0 - 32, rx, y0 - 6, V) + texte(rx, y0 - 38, "résistante", V, 9);
    return base + poutre + f + r + texte(px, 100, "appui", "#ffd23d", 10);
  };
  D.levierBase = function () { return D.levier("appui"); };
  D.plan = function () { return '<polygon points="20,92 180,92 180,32" fill="rgba(53,224,255,.12)" stroke="' + C + '" stroke-width="2.5" stroke-linejoin="round"/>' + '<g transform="rotate(-20 100 66)">' + rect(78, 52, 26, 22, O, "rgba(255,138,61,.25)") + '</g>' + fleche(112, 70, 150, 54, V) + etiq("pente = moins d'effort"); };
  D.coin = function () { return '<polygon points="100,98 70,36 130,36" fill="rgba(53,224,255,.15)" stroke="' + C + '" stroke-width="2.5" stroke-linejoin="round"/>' + rect(40, 20, 120, 10, B, "rgba(207,230,255,.15)") + fleche(100, 4, 100, 20, O) + fleche(60, 62, 40, 70, V) + fleche(140, 62, 160, 70, V) + etiq("fend, sépare"); };
  D.vis = function () { var h = ""; for (var i = 0; i < 6; i++) h += ligne(70, 24 + i * 13, 130, 34 + i * 13, C, 2.5); return rect(70, 18, 60, 80, B, "rgba(207,230,255,.06)", 8) + h + rect(60, 10, 80, 8, O, "rgba(255,138,61,.3)") + chemin("M150 30a14 14 0 1 1-6 22", O, 2.5) + etiq("plan incliné enroulé"); };
  D.roue1 = function () { return cercle(100, 55, 38, C, "rgba(53,224,255,.08)") + cercle(100, 55, 7, O, "rgba(255,138,61,.3)") + ligne(100, 55, 100, 17, C, 2) + ligne(100, 55, 133, 74, C, 2) + ligne(100, 55, 67, 74, C, 2) + chemin("M146 40a50 50 0 0 1 4 24", O, 2.5) + etiq("roue et essieu"); };
  D.poulie = function () { return ligne(100, 6, 100, 24, B, 3) + cercle(100, 38, 16, C, "rgba(53,224,255,.12)") + cercle(100, 38, 3, C) + ligne(84, 38, 84, 80, B, 2.5) + ligne(116, 38, 116, 62, B, 2.5) + rect(70, 80, 28, 22, V, "rgba(61,255,154,.2)") + fleche(116, 64, 116, 98, O) + texte(150, 62, "tirer", O, 11) + etiq("poulie"); };
  D.cabestan = function () { var h = ""; for (var i = 0; i < 5; i++) h += chemin("M78 " + (30 + i * 12) + "Q100 " + (38 + i * 12) + " 122 " + (30 + i * 12), O, 2.5); return rect(78, 22, 44, 64, C, "rgba(53,224,255,.12)", 6) + h + ligne(30, 38, 78, 34, O, 2.5) + chemin("M122 86L170 96", O, 2.5) + chemin("M150 12a16 16 0 0 1 8 22", V, 2.5) + etiq("cylindre + corde"); };
  D.pignon = function () { var d = ""; for (var i = 0; i < 12; i++) d += rect(30 + i * 12, 86, 6, 8, C, "rgba(53,224,255,.15)", 1); return roue(100, 52, 24, 10, C) + rect(26, 94, 148, 12, C, "rgba(53,224,255,.1)") + d + chemin("M130 28a30 30 0 0 1 14 14", O, 2.5) + fleche(150, 88, 176, 88, V) + etiq("rotation → translation"); };
  D.visEcrou = function () { var h = ""; for (var i = 0; i < 8; i++) h += ligne(30 + i * 13, 52, 38 + i * 13, 68, C, 2); return rect(24, 50, 120, 20, C, "rgba(53,224,255,.1)", 4) + h + rect(86, 36, 24, 48, O, "rgba(255,138,61,.3)", 4) + fleche(100, 100, 150, 100, V) + chemin("M168 52a12 12 0 1 1-4 14", O, 2.5) + texte(100, 22, "écrou", O, 11); };
  D.sansFin = function () { var h = ""; for (var i = 0; i < 6; i++) h += ligne(34 + i * 12, 30, 42 + i * 12, 46, C, 2.5); var d = ""; for (var j = 0; j < 14; j++) d += rect(20 + j * 12, 58, 6, 8, O, "rgba(255,138,61,.2)", 1); return rect(30, 28, 84, 20, C, "rgba(53,224,255,.1)", 8) + h + rect(16, 66, 170, 12, O, "rgba(255,138,61,.1)") + d + fleche(120, 98, 170, 98, V) + etiq("vis + crémaillère"); };
  D.bielle = function () { return cercle(52, 60, 24, C, "rgba(53,224,255,.1)") + cercle(66, 44, 4, O, O) + ligne(66, 44, 130, 64, O, 4) + rect(124, 54, 44, 22, V, "rgba(61,255,154,.2)") + ligne(100, 86, 190, 86, B, 1) + chemin("M30 28a30 30 0 0 1 28-6", O, 2.5) + fleche(150, 100, 112, 100, V) + etiq("manivelle + bielle"); };
  D.came = function () { return '<ellipse cx="80" cy="76" rx="32" ry="22" transform="rotate(-20 80 76)" ' + st(C, 2.5, 'fill="rgba(53,224,255,.12)"') + '/>' + cercle(88, 80, 4, C) + rect(76, 14, 14, 42, O, "rgba(255,138,61,.25)", 3) + rect(70, 52, 26, 6, O, "rgba(255,138,61,.4)", 3) + fleche(130, 30, 130, 8, V) + chemin("M118 104a40 30 0 0 0 36-22", O, 2.5) + etiq("came + tige-poussoir"); };
  D.transmet = function () { return D.engrenages(); };
  D.transforme = function () { return boite(14, 40, 62, 34, "rotation", C) + fleche(80, 57, 118, 57, O) + boite(122, 40, 66, 34, "translation", V, "rgba(61,255,154,.1)") + etiq("le mouvement change"); };
  /* ----- forces et déformations ----- */
  D.tension = function () { return rect(60, 48, 80, 18, C, "rgba(53,224,255,.15)") + fleche(60, 57, 14, 57, O) + fleche(140, 57, 186, 57, O) + etiq("on tire : étirement"); };
  D.compression = function () { return rect(78, 36, 44, 42, C, "rgba(53,224,255,.15)") + fleche(24, 57, 74, 57, O) + fleche(176, 57, 126, 57, O) + etiq("on presse : écrasement"); };
  D.frottement = function () { return sol(88) + rect(70, 56, 46, 30, C, "rgba(53,224,255,.15)") + fleche(120, 70, 172, 70, V) + fleche(66, 82, 24, 82, O) + texte(60, 50, "frottement", O, 10) + etiq("surfaces qui frottent"); };
  D.allongement = function () { return rect(30, 36, 60, 16, B, "rgba(207,230,255,.08)") + rect(30, 70, 120, 16, C, "rgba(53,224,255,.2)") + fleche(150, 78, 186, 78, O) + texte(60, 30, "avant", B, 10) + texte(100, 64, "après", C, 10) + etiq("plus long"); };
  D.ecrasement = function () { return rect(60, 20, 80, 40, B, "rgba(207,230,255,.08)") + rect(50, 74, 100, 20, C, "rgba(53,224,255,.2)") + fleche(100, 4, 100, 70, O) + etiq("plus court, plus large"); };
  D.flexion = function () { return ligne(20, 40, 20, 90, B, 4) + ligne(180, 40, 180, 90, B, 4) + chemin("M20 60Q100 98 180 60", C, 6) + fleche(100, 14, 100, 56, O) + etiq("la poutre plie"); };
  D.torsion = function () { return rect(30, 46, 140, 22, C, "rgba(53,224,255,.15)", 8) + chemin("M60 46Q80 68 100 46T140 46", O, 2, 'stroke-dasharray="3 3"') + chemin("M20 36a14 14 0 0 1 12-14M180 78a14 14 0 0 1-12 14", O, 3) + etiq("on tord"); };
  D.cisaillement = function () { return rect(40, 42, 56, 30, C, "rgba(53,224,255,.15)") + rect(96, 52, 56, 30, B, "rgba(207,230,255,.1)") + fleche(68, 22, 68, 40, O) + fleche(124, 106, 124, 84, O) + etiq("deux forces opposées"); };
  D.elastique = function () { return chemin("M30 62q10-24 20 0t20 0t20 0t20 0t20 0t20 0", C, 3) + fleche(130, 36, 176, 36, O) + chemin("M70 94h60", V, 3) + texte(100, 86, "il revient", V, 11) + etiq("déformation élastique"); };
  D.permanente = function () { return chemin("M30 76H170", B, 2, 'stroke-dasharray="4 4"') + chemin("M30 76Q90 76 120 54T170 30", C, 6) + fleche(100, 20, 100, 42, O) + etiq("la forme reste changée"); };
  D.rupture = function () { return rect(20, 50, 68, 20, C, "rgba(53,224,255,.15)") + '<polygon points="112,50 180,50 180,70 108,70 118,60" fill="rgba(53,224,255,.15)" stroke="' + C + '" stroke-width="2"/>' + chemin("M94 40l6 10-8 6 8 8-6 10", O, 3) + etiq("ça casse !"); };
  /* ----- mouvements et liaisons ----- */
  D.translation = function () { return rect(60, 44, 50, 30, C, "rgba(53,224,255,.15)") + fleche(114, 59, 176, 59, O) + chemin("M60 59h-30", B, 2, 'stroke-dasharray="3 3"') + etiq("en ligne droite"); };
  D.rotation = function () { return cercle(100, 55, 32, C, "rgba(53,224,255,.1)") + cercle(100, 55, 4, C) + ligne(100, 55, 100, 28, C, 2.5) + chemin("M140 36a46 46 0 0 1 4 40", O, 3) + fleche(144, 70, 136, 80, O) + etiq("autour d'un axe"); };
  D.helicoidal = function () { return rect(60, 14, 80, 8, B, "rgba(207,230,255,.1)") + chemin("M70 30q30 8 60 0M70 44q30 8 60 0M70 58q30 8 60 0M70 72q30 8 60 0", C, 3) + chemin("M160 30a12 12 0 1 1-4 16", O, 3) + fleche(100, 82, 100, 104, V) + etiq("tourne ET avance"); };
  D.fixe = function () { return rect(36, 40, 60, 40, C, "rgba(53,224,255,.15)") + rect(96, 40, 60, 40, B, "rgba(207,230,255,.1)") + cercle(96, 50, 3, O, O) + cercle(96, 70, 3, O, O) + etiq("aucun mouvement"); };
  D.mobile = function () { return rect(30, 56, 60, 20, C, "rgba(53,224,255,.15)") + rect(104, 20, 20, 60, B, "rgba(207,230,255,.1)") + cercle(94, 66, 6, O) + chemin("M120 36a30 30 0 0 1 30 20", O, 3) + etiq("une charnière : ça bouge"); };
  D.permanente2 = function () { return rect(34, 44, 60, 30, C, "rgba(53,224,255,.15)") + rect(94, 44, 60, 30, B, "rgba(207,230,255,.1)") + chemin("M94 44l6 4-6 4 6 4-6 4 6 4-6 4", O, 3) + etiq("soudé : on ne démonte pas"); };
  D.nonPermanente = function () { return rect(30, 50, 60, 26, C, "rgba(53,224,255,.15)") + rect(110, 50, 60, 26, B, "rgba(207,230,255,.1)") + ligne(90, 63, 110, 63, V, 3) + fleche(100, 30, 100, 46, V) + texte(100, 24, "on peut démonter", V, 10) + etiq("vis, boulon : démontable"); };
  D.guidage = function () { return rect(20, 70, 160, 10, B, "rgba(207,230,255,.1)") + rect(20, 56, 160, 6, B, "rgba(207,230,255,.1)") + rect(70, 52, 40, 24, C, "rgba(53,224,255,.2)") + fleche(114, 64, 164, 64, O) + etiq("une glissière guide"); };
  /* ----- système ----- */
  D.systeme = function (mot) {
    var m = mot || "";
    var col = function (k) { return m === k ? O : C; };
    return boite(8, 36, 40, 30, "Intrant", col("intrant")) + fleche(50, 51, 66, 51) + boite(68, 30, 64, 42, "Procédé", col("procede")) + fleche(134, 51, 150, 51) + boite(152, 36, 42, 30, "Extrant", col("extrant")) +
      boite(68, 88, 64, 22, "Commande", col("commande"), "rgba(255,138,61,.12)") + fleche(100, 88, 100, 74, V) + (m === "fonction" ? chemin("M4 24H196V76H4Z", O, 2, 'stroke-dasharray="5 4"') : "") + (m === "systeme" ? chemin("M4 24H196V76H4Z", O, 2, 'stroke-dasharray="5 4"') : "");
  };
  D.eclairage = function () { return cercle(100, 44, 22, "#ffd23d", "rgba(255,210,61,.25)") + chemin("M92 62v10h16V62", B, 2.5) + ligne(100, 6, 100, 14, "#ffd23d", 3) + ligne(66, 18, 72, 25, "#ffd23d", 3) + ligne(134, 18, 128, 25, "#ffd23d", 3) + ligne(60, 44, 68, 44, "#ffd23d", 3) + ligne(140, 44, 132, 44, "#ffd23d", 3) + rect(150, 84, 30, 16, V, "rgba(61,255,154,.15)", 4) + texte(100, 106, "interrupteur → lumière", O, 11); };
  D.composante = function () { return rect(20, 18, 160, 84, C, "rgba(53,224,255,.06)", 8) + rect(34, 34, 40, 26, O, "rgba(255,138,61,.15)") + rect(84, 34, 40, 26, O, "rgba(255,138,61,.15)") + rect(134, 34, 34, 26, O, "rgba(255,138,61,.15)") + rect(34, 68, 134, 22, V, "rgba(61,255,154,.12)") + texte(100, 14, "un système et ses pièces", B, 10); };
  D.sousSysteme = function () { return rect(14, 14, 172, 92, C, "rgba(53,224,255,.05)", 8) + rect(26, 28, 70, 66, O, "rgba(255,138,61,.1)", 6) + rect(106, 28, 70, 66, V, "rgba(61,255,154,.1)", 6) + roue(61, 61, 14, 6, O) + chemin("M120 50h40M120 62h40M120 74h40", V, 3) + texte(100, 22, "sous-systèmes", B, 10); };
  /* ----- fabrication, documents ----- */
  D.gamme = function () { return boite(8, 38, 54, 34, "1 Tracer", C) + fleche(64, 55, 74, 55) + boite(76, 38, 54, 34, "2 Couper", O, "rgba(255,138,61,.12)") + fleche(132, 55, 142, 55) + boite(144, 38, 50, 34, "3 Poncer", V, "rgba(61,255,154,.12)") + etiq("les étapes dans l'ordre"); };
  D.tablier = function () { return rect(20, 56, 160, 12, "#c8a060", "rgba(200,160,96,.35)", 2) + ligne(20, 68, 20, 100, B, 3) + ligne(180, 68, 180, 100, B, 3) + chemin("M30 106q70-28 140 0", "#4aa0d8", 2) + ligne(20, 44, 180, 44, O, 1.5) + texte(100, 40, "50 cm", O, 10) + etiq("le tablier du pont"); };
  D.cahier = function () { return rect(54, 10, 92, 96, B, "rgba(207,230,255,.08)", 4) + ligne(68, 30, 132, 30, C, 2) + chemin("M66 48l4 4 8-8M66 66l4 4 8-8M66 84l4 4 8-8", V, 3) + ligne(88, 48, 134, 48, B, 2) + ligne(88, 66, 134, 66, B, 2) + ligne(88, 84, 120, 84, B, 2); };
  D.schemaPrincipe = function () { return roue(70, 56, 20, 8, C) + fleche(70, 14, 100, 14, O) + chemin("M110 56H160", B, 2, 'stroke-dasharray="4 3"') + fleche(150, 56, 180, 56, V) + etiq("forces et mouvements"); };
  D.schemaConstruction = function () { return rect(50, 34, 100, 50, C, "rgba(53,224,255,.08)") + ligne(50, 94, 150, 94, O, 1.5) + ligne(50, 90, 50, 98, O, 1.5) + ligne(150, 90, 150, 98, O, 1.5) + texte(100, 108, "100 mm", O, 10) + ligne(160, 34, 160, 84, O, 1.5) + cercle(80, 58, 8, B) + cercle(120, 58, 8, B); };
  D.matierePremiere = function () { return '<polygon points="40,90 70,40 100,90" fill="rgba(207,230,255,.1)" stroke="' + B + '" stroke-width="2"/><polygon points="90,90 125,30 160,90" fill="rgba(53,224,255,.12)" stroke="' + C + '" stroke-width="2"/>' + sol(90) + etiq("tel que dans la nature"); };
  D.materiau = function () { return rect(30, 56, 120, 16, "#c8a060", "rgba(200,160,96,.35)") + rect(40, 76, 120, 12, C, "rgba(53,224,255,.2)") + rect(50, 38, 100, 12, B, "rgba(207,230,255,.15)") + etiq("transformé, prêt à servir"); };
  D.materiel = function () { return chemin("M60 90L110 40", B, 6) + cercle(120, 30, 16, C, "rgba(53,224,255,.1)") + ligne(112, 22, 130, 38, "#0b1220", 8) + rect(130, 70, 40, 24, O, "rgba(255,138,61,.2)", 3) + ligne(150, 70, 150, 60, O, 3) + etiq("outils et machines"); };
  D.technologie = function () { return roue(80, 56, 22, 9, C) + D.materielPetit() + etiq("outils, machines, procédés"); };
  D.materielPetit = function () { return chemin("M120 92L158 50", B, 5) + cercle(164, 42, 11, O); };
  D.techniques = function () { return rect(60, 30, 14, 56, "#c8a060", "rgba(200,160,96,.4)", 3) + rect(40, 22, 54, 20, B, "rgba(207,230,255,.25)", 3) + fleche(130, 20, 108, 36, O) + chemin("M120 96q20-16 40 0", O, 2.5) + etiq("méthodes pratiques"); };
  /* ----- énergie ----- */
  D.mecanique = function () { return cercle(60, 54, 14, V, "rgba(61,255,154,.2)") + fleche(80, 54, 120, 54, O) + chemin("M20 54h24", B, 2, 'stroke-dasharray="3 3"') + sol(76) + etiq("mouvement"); };
  D.thermique = function () { return chemin("M100 96c-24-8-30-34-10-58 2 14 14 16 12 4 22 20 24 40-2 54z", O, 3, 'fill="rgba(255,138,61,.3)"') + chemin("M100 96c-10-4-12-16-4-26 2 6 8 6 8 0 8 8 6 20-4 26z", "#ffd23d", 2, 'fill="rgba(255,210,61,.5)"') + etiq("chaleur"); };
  D.lumineuse = function () { return D.eclairage(); };
  D.electrique = function () { return '<polygon points="110,8 76,64 98,64 88,110 128,48 104,48" fill="rgba(255,210,61,.3)" stroke="#ffd23d" stroke-width="3" stroke-linejoin="round"/>' + etiq("électricité"); };
  D.transformations = function () { return boite(8, 38, 50, 36, "lumière", "#ffd23d", "rgba(255,210,61,.1)") + fleche(60, 55, 74, 55) + boite(76, 38, 50, 36, "panneau", C) + fleche(128, 55, 142, 55) + boite(144, 38, 50, 36, "électricité", V, "rgba(61,255,154,.1)") + etiq("une énergie en devient une autre"); };
  D.hydro = function () { return '<polygon points="20,22 70,22 70,96 20,96" fill="rgba(53,224,255,.2)" stroke="' + C + '" stroke-width="2"/>' + chemin("M70 40q16 0 20 20v36", C, 4) + roue(110, 80, 12, 8, O) + rect(140, 70, 40, 22, V, "rgba(61,255,154,.15)", 3) + texte(160, 84, "alt.", B, 9) + ligne(124, 80, 140, 80, B, 3) + etiq("l'eau fait tourner la turbine"); };
  D.nucleaire = function () { return chemin("M50 100q10-40 4-72h40q-6 32 4 72z", B, 2.5, 'fill="rgba(207,230,255,.1)"') + chemin("M66 24q-8-10 2-16M82 24q-8-10 2-16", C, 3) + rect(116, 56, 34, 44, O, "rgba(255,138,61,.15)", 3) + roue(168, 80, 8, 6, V) + ligne(150, 80, 160, 80, B, 3) + etiq("la chaleur fait de la vapeur"); };
  D.defaut = function () { return roue(78, 54, 24, 10, C) + roue(130, 62, 16, 7, O, 0.3) + etiq("à retenir"); };

  function choisir(id) {
    var k = id.replace(/^c\d+-/, ""), ch = parseInt(id.slice(1), 10);
    var carte = {
      "technologie": D.technologie, "techniques": D.techniques, "cahier-des-charges": D.cahier, "schema-principe": D.schemaPrincipe,
      "schema-construction": D.schemaConstruction, "matiere-premiere": D.matierePremiere, "materiau": D.materiau, "materiel": D.materiel,
      "tension": D.tension, "compression": D.compression, "frottement": D.frottement, "allongement": D.allongement, "ecrasement": D.ecrasement,
      "flexion": D.flexion, "torsion": D.torsion, "cisaillement": D.cisaillement, "deformation-elastique": D.elastique,
      "deformation-permanente": D.permanente, "rupture": D.rupture, "translation": D.translation, "rotation": D.rotation, "helicoidal": D.helicoidal,
      "fixe": D.fixe, "mobile": D.mobile, "permanente": D.permanente2, "non-permanente": D.nonPermanente, "guidage": D.guidage,
      "systeme": function () { return D.systeme("systeme"); }, "fonction-globale": function () { return D.systeme("fonction"); },
      "intrant": function () { return D.systeme("intrant"); }, "procede": function () { return D.systeme("procede"); },
      "extrant": function () { return D.systeme("extrant"); }, "commande": function () { return D.systeme("commande"); },
      "systeme-eclairage": D.eclairage, "composante": D.composante, "sous-systeme": D.sousSysteme,
      "gamme-fabrication": D.gamme, "mesurage-tracage": D.gamme, "usinage-formage": D.gamme, "finition": D.gamme, "gamme-tablier": D.tablier,
      "mecanique": D.mecanique, "thermique": D.thermique, "lumineuse": D.lumineuse, "electrique": D.electrique, "transformations": D.transformations,
      "centrale-hydro": D.hydro, "centrale-nucleaire": D.nucleaire,
      "machine-simple": D.levierBase, "plan-incline": D.plan, "coin": D.coin, "vis": D.vis, "levier": D.levierBase, "levier-elements": D.levierBase,
      "levier-inter-appui": function () { return D.levier("appui"); }, "levier-inter-resistant": function () { return D.levier("resistant"); },
      "levier-inter-moteur": function () { return D.levier("moteur"); }, "roue": D.roue1, "poulie": D.poulie, "cabestan": D.cabestan,
      "transmission": D.transmet, "roues-friction": D.friction, "engrenages": D.engrenages, "roues-chaine": D.chaine, "poulies-courroie": D.courroie,
      "cardan": D.cardan, "transformation": D.transforme, "pignon-cremaillere": D.pignon, "vis-ecrou": D.visEcrou, "bielle-manivelle": D.bielle,
      "came": D.came, "vis-sans-fin": D.sansFin, "poulie-corde": D.poulie
    };
    return carte[k] || D.defaut;
  }
  S.schema = function (id) {
    var f; try { f = choisir(String(id)); return f(); } catch (e) { return D.defaut(); }
  };
  /* enveloppe SVG complète */
  S.schemaSvg = function (id) {
    return '<svg viewBox="0 0 200 120" xmlns="http://www.w3.org/2000/svg" class="cn-svg" role="img" aria-label="Croquis">' + S.schema(id) + '</svg>';
  };
})();
