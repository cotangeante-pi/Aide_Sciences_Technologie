/* Came et tige-poussoir : rotation -> va-et-vient intermittent. Non réversible. */
window.LM = window.LM || {}; LM.meca = LM.meca || {};
(function () {
  var D = LM.meca.dessin, C = D.C, TAU = D.TAU;
  var CX = 150, CY = 222;
  function rayon(f) { return 30 + 13 * Math.cos(f - 0.4) + 6 * Math.cos(2 * f + 0.9); }
  function foot(t) { // hauteur (y) de la tige : point de la came le plus haut sous le patin
    var best = 1e9;
    for (var i = 0; i < 90; i++) {
      var f = i * TAU / 90, r = rayon(f), a = f + t, x = r * Math.cos(a), y = r * Math.sin(a);
      if (Math.abs(x) <= 20 && CY + y < best) best = CY + y;
    }
    return best;
  }
  LM.meca.definir('came', {
    nom: 'Came et tige-poussoir', nature: 'transforme', reversible: false,
    entree: { mouvement: 'rotation', sens: 'horaire', texte: 'La came tourne' },
    sortie: { mouvement: 'translation', sens: 'va-et-vient', texte: 'La tige monte et descend (va-et-vient linéaire)' },
    resume: 'Une pièce de forme irrégulière (la came) tourne et pousse de façon intermittente sur une tige droite. Non réversible.',
    defauts: {}, contrainte: 'cisaillement',
    init: function (b) { b.etat.hist = []; },
    maj: function (b) { b.etat.hist.push(foot(b.t * 1.1)); if (b.etat.hist.length > 110) b.etat.hist.shift(); },
    mesure: function (b) { return [b.t * 1.1, foot(b.t * 1.1)]; },
    pointFaible: function (b) { return { x: CX, y: foot(b.t * 1.1) }; },
    dessiner: function (ctx, b) {
      var t = b.t * 1.1, yf = foot(t);
      D.titre(ctx, 'Came et tige-poussoir', 'Transforme : rotation → va-et-vient');
      // came
      var pts = [];
      for (var i = 0; i < 72; i++) { var f = i * TAU / 72, r = rayon(f); pts.push([CX + r * Math.cos(f + t), CY + r * Math.sin(f + t)]); }
      D.chemin(ctx, pts, true, C.orange, 2.6, C.metal);
      D.cercle(ctx, CX, CY, 6, C.cyan, 2, 'rgba(8,20,36,1)');
      D.ligne(ctx, CX, CY, pts[0][0], pts[0][1], 'rgba(255,138,61,0.7)', 1.5, true);
      D.sensRotation(ctx, CX, CY, 74, 1, C.orange);
      // tige + patin + ressort de rappel
      D.rect(ctx, CX - 20, yf - 6, 40, 6, C.cyan, 2, C.metal);
      D.rect(ctx, CX - 5, yf - 110, 10, 104, C.cyan, 2, C.metal);
      D.rect(ctx, CX - 18, yf - 56, 36, 6, C.cyan, 2, C.metal);
      D.ressort(ctx, CX, yf - 56, CX, 94, 6, 22, 'rgba(53,224,255,0.8)');
      D.rect(ctx, CX - 30, 62, 18, 32, C.cyan, 2, C.metal); D.rect(ctx, CX + 12, 62, 18, 32, C.cyan, 2, C.metal);
      D.hachures(ctx, CX - 30, 62, 18, 32, 6); D.hachures(ctx, CX + 12, 62, 18, 32, 6);
      D.fleche(ctx, CX + 50, yf - 70, CX + 50, yf - 100, C.cyan, null, { ep: 2 }); D.fleche(ctx, CX + 50, yf - 100, CX + 50, yf - 70, C.cyan, null, { ep: 2 });
      D.etiquette(ctx, 'Tige-poussoir (translation)', CX + 62, 82, { couleur: C.cyan, ancre: 'g' });
      D.etiquette(ctx, 'Came (rotation)', CX - 74, CY + 70, { couleur: C.orange, ancre: 'c', vise: [CX - 20, CY + 24] });
      D.etiquette(ctx, 'ressort de rappel', CX - 36, 130, { couleur: C.texte2, ancre: 'd', vise: [CX - 8, 130] });
      // graphique de la course
      var gx = 262, gy = 175, gw = 110, gh = 80, h = b.etat.hist;
      D.rect(ctx, gx, gy, gw, gh, 'rgba(53,224,255,0.4)', 1, 'rgba(8,20,36,0.55)');
      D.etiquette(ctx, 'hauteur de la tige', gx + gw / 2, gy - 10, { couleur: C.texte2, ancre: 'c', taille: 11 });
      if (h.length > 1) {
        var lo = 160, hi = 195; ctx.save(); ctx.beginPath();
        for (var k = 0; k < h.length; k++) { var X = gx + 4 + k * (gw - 8) / 110, Y = gy + 8 + (h[k] - lo) / (hi - lo) * (gh - 16); if (k) ctx.lineTo(X, Y); else ctx.moveTo(X, Y); }
        ctx.strokeStyle = C.orange; ctx.lineWidth = 2; ctx.stroke(); ctx.restore();
      }
      D.etiquette(ctx, 'Mouvement intermittent', 316, 284, { couleur: C.texte2, ancre: 'c' });
    }
  });
})();
