/* Vis sans fin et roue dentée (crémaillère). Non réversible. Variante 'cremaillere' (cours, par défaut) ou 'roue'. */
window.LM = window.LM || {}; LM.meca = LM.meca || {};
(function () {
  var D = LM.meca.dessin, C = D.C, TAU = D.TAU, P = 16;
  function phi(b) { return TAU * 5 * (0.5 - 0.5 * Math.cos(b.t * 0.7)); }
  function vis(ctx, x0, x1, y, r, f) {
    var off = (f / TAU * P) % P;
    ctx.save(); ctx.beginPath(); ctx.rect(x0, y - r, x1 - x0, 2 * r); ctx.fillStyle = C.metal; ctx.fill(); ctx.clip();
    for (var x = x0 - P; x < x1 + P; x += P) D.ligne(ctx, x + off, y - r - 1, x + off + 14, y + r + 1, C.orange, 2.2, true);
    ctx.restore();
    D.rect(ctx, x0, y - r, x1 - x0, 2 * r, C.cyan, 2);
  }
  LM.meca.definir('vis-sans-fin', {
    nom: 'Vis sans fin et roue dentée (crémaillère)', nature: function (o) { return o.variante === 'roue' ? 'transmet' : 'transforme'; }, reversible: false,
    entree: { mouvement: 'rotation', sens: 'horaire', texte: 'La vis sans fin tourne' },
    sortie: function (o) { return o.variante === 'roue' ? { mouvement: 'rotation', sens: 'horaire', texte: 'La roue dentée tourne lentement (axe à 90°)' } : { mouvement: 'translation', sens: 'vers la droite', texte: 'La crémaillère avance en ligne droite' }; },
    resume: 'Une vis sans fin (filet en spirale) s\'engrène directement sur les dents d\'une roue dentée ou d\'une crémaillère rectiligne. Non réversible.',
    defauts: { variante: 'cremaillere' }, contrainte: 'cisaillement',
    mesure: function (b) { return [phi(b)]; },
    pointFaible: function () { return { x: 200, y: 130 }; },
    dessiner: function (ctx, b) {
      var f = phi(b), o = b.opts;
      D.titre(ctx, 'Vis sans fin et ' + (o.variante === 'roue' ? 'roue dentée' : 'crémaillère'), (o.variante === 'roue' ? 'Transmet' : 'Transforme') + ' : rotation → ' + (o.variante === 'roue' ? 'rotation lente' : 'translation'));
      if (o.variante === 'roue') {
        var cy = 206, r = 56, yv = cy - r - 14;
        D.engrenage(ctx, 200, cy, r, 24, f / 24 + Math.PI / 2 + Math.PI / 24 - 0.02);
        vis(ctx, 70, 330, yv, 17, f);
        D.rect(ctx, 40, yv - 12, 30, 24, C.cyan, 2, C.metal); D.rect(ctx, 330, yv - 12, 30, 24, C.cyan, 2, C.metal);
        D.flecheArc(ctx, 54, yv, 26, -2.6, -0.5, C.orange);
        D.etiquette(ctx, 'Vis sans fin (entrée)', 78, yv - 34, { couleur: C.orange, ancre: 'g' });
        D.sensRotation(ctx, 200, cy, r + 14, 1, C.orange);
        D.etiquette(ctx, 'Roue dentée (sortie)', 386, cy + 20, { couleur: C.cyan, ancre: 'd', vise: [200 + r * 0.8, cy + 10] });
        D.etiquette(ctx, 'Beaucoup plus lente : 5 tours de vis = ' + (5 / 24).toFixed(2).replace('.', ',') + ' tour', 200, 290, { couleur: C.texte2, ancre: 'c', taille: 11 });
      } else {
        var yv2 = 118, yp = yv2 + 17 + 1;
        var xr = -34 + P * f / TAU, len = 20 * P + 0;
        vis(ctx, 60, 340, yv2, 17, f);
        D.rect(ctx, 30, yv2 - 12, 30, 24, C.cyan, 2, C.metal); D.rect(ctx, 340, yv2 - 12, 30, 24, C.cyan, 2, C.metal);
        // crémaillère sous la vis : dents vers le haut dans le filet
        var m = P / Math.PI;
        D.cremaillere(ctx, 30 + P * f / TAU - 20, yp + 0.9 * m + 1, len, P, m, { surligne: true, corps: 26 });
        D.flecheArc(ctx, 46, yv2, 26, -2.6, -0.5, C.orange);
        D.etiquette(ctx, 'Vis sans fin (rotation)', 76, yv2 - 42, { couleur: C.orange, ancre: 'g' });
        D.fleche(ctx, 150, 214, 250, 214, C.cyan, null, { ep: 2.4 });
        D.etiquette(ctx, 'Crémaillère (translation)', 200, 238, { couleur: C.cyan, ancre: 'c' });
        D.etiquette(ctx, 'Non réversible : la crémaillère ne peut pas faire tourner la vis', 200, 284, { couleur: C.texte2, ancre: 'c', taille: 11 });
      }
    }
  });
})();
