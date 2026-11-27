/* Roue (machine simple) : grande roue + essieu (axe) ; la différence de taille multiplie la force ou la distance. */
window.LM = window.LM || {}; LM.meca = LM.meca || {};
(function () {
  var D = LM.meca.dessin, C = D.C;
  LM.meca.definir('roue', {
    nom: 'Roue', nature: 'simple', reversible: true,
    entree: { mouvement: 'rotation', sens: 'anti-horaire', texte: 'On tire la corde de la grande roue (effort sur le contour)' },
    sortie: { mouvement: 'rotation', sens: 'anti-horaire', texte: 'L\'essieu tourne et lève la charge' },
    resume: 'Utilise la différence de taille entre l\'axe et le tambour pour multiplier la force ou la distance.',
    defauts: { R: 66, r: 26 }, contrainte: 'torsion',
    mesure: function (b) { return [th(b)]; },
    pointFaible: function () { return { x: 200, y: 130 }; },
    dessiner: function (ctx, b) {
      var R = b.opts.R, r = b.opts.r, t = th(b), cx = 190, cy = 100;
      D.titre(ctx, 'Roue et essieu', 'Machine simple · multiplie la force');
      // cordes (derrière)
      var ye = cy + R * t * 0 + R * t, yc = cy + r * 0 - r * t; // effort descend de R*t ; charge monte de r*t
      D.ligne(ctx, cx - R, cy, cx - R, cy + 50 + R * t, C.orange, 3);
      D.ligne(ctx, cx + r, cy, cx + r, cy + 120 - r * t, C.orange, 3);
      D.roueLisse(ctx, cx, cy, R, -t, { rayons: 6, remplir: 'rgba(14,42,71,0.6)' });
      D.cercle(ctx, cx, cy, r, C.cyan, 2.4, 'rgba(14,42,71,0.95)');
      D.cercle(ctx, cx, cy, 5, C.cyan, 2, 'rgba(8,20,36,1)');
      // effort et charge
      var ey = cy + 50 + R * t;
      D.cercle(ctx, cx - R, ey + 5, 6, C.texte, 2, 'rgba(8,20,36,1)');
      D.flecheForce(ctx, cx - R - 26, ey - 14, 0, 40, null, C.jaune);
      D.etiquette(ctx, 'Effort sur le contour', 14, 272, { couleur: C.jaune, ancre: 'g', taille: 12 });
      D.charge(ctx, cx + r - 22, cy + 120 - r * t, 44, 34, 'charge');
      D.etiquette(ctx, 'Charge sur l\'essieu', 386, 272, { couleur: C.rouge, ancre: 'd', taille: 12 });
      D.fleche(ctx, cx + r + 40, cy + 100 - r * t, cx + r + 40, cy + 66 - r * t, C.cyan, null, { ep: 2.2 });
      // cotes R et r
      D.ligne(ctx, cx, cy, cx + R * Math.cos(-0.9), cy + R * Math.sin(-0.9), C.texte2, 1, true);
      D.etiquette(ctx, 'R', cx + R * 0.55 * Math.cos(-0.9) + 12, cy + R * 0.55 * Math.sin(-0.9) - 6, { couleur: C.texte2, taille: 13, sansFond: true });
      D.ligne(ctx, cx, cy, cx + r * Math.cos(-2.2), cy + r * Math.sin(-2.2), C.texte2, 1, true);
      D.etiquette(ctx, 'r', cx + r * 0.5 * Math.cos(-2.2) - 9, cy + r * 0.5 * Math.sin(-2.2) - 5, { couleur: C.texte2, taille: 13, sansFond: true });
    }
  });
  function th(b) { return 1.6 * (0.5 - 0.5 * Math.cos(b.t * 0.9)); }
})();
