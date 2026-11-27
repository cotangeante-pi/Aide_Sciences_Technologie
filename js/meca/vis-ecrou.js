/* Vis et écrou : la rotation de la vis déplace l'écrou en ligne droite. Non réversible. */
window.LM = window.LM || {}; LM.meca = LM.meca || {};
(function () {
  var D = LM.meca.dessin, C = D.C, TAU = D.TAU, PAS = 12;
  LM.meca.definir('vis-ecrou', {
    nom: 'Vis et écrou', nature: 'transforme', reversible: false,
    entree: { mouvement: 'rotation', sens: 'horaire', texte: 'La vis tourne' },
    sortie: { mouvement: 'translation', sens: 'vers la droite', texte: 'L\'écrou avance en ligne droite' },
    resume: 'La vis tourne à l\'intérieur d\'un écrou fixe : la rotation de la vis entraîne la translation de l\'écrou. Non réversible.',
    defauts: {}, contrainte: 'torsion',
    mesure: function (b) { var f = phi(b); return [f, 110 + f / TAU * PAS]; },
    pointFaible: function (b) { return { x: 110 + phi(b) / TAU * PAS + 18, y: 150 }; },
    dessiner: function (ctx, b) {
      var f = phi(b), nx = 100 + f / TAU * PAS, y = 160, off = (f / TAU * PAS) % PAS;
      D.titre(ctx, 'Vis et écrou', 'Transforme : rotation → translation');
      D.rect(ctx, 20, y - 40, 14, 80, C.cyan, 2, C.metal); D.hachures(ctx, 6, y - 40, 14, 80, 7);
      // vis
      ctx.save(); ctx.beginPath(); ctx.rect(34, y - 14, 322, 28); ctx.fillStyle = C.metal; ctx.fill(); ctx.clip();
      for (var x = 20 - PAS; x < 380; x += PAS) D.ligne(ctx, x + off, y - 15, x + off + 10, y + 15, C.orange, 2, true);
      ctx.restore();
      D.rect(ctx, 34, y - 14, 322, 28, C.cyan, 2);
      // guide qui empêche l'écrou de tourner
      D.rect(ctx, 70, y - 80, 280, 10, C.cyan, 2, C.metal); D.hachures(ctx, 70, y - 80, 280, 10, 6);
      D.ligne(ctx, nx + 16, y - 70, nx + 16, y - 32, C.cyan, 3);
      // écrou
      D.rect(ctx, nx, y - 32, 34, 64, C.orange, 2.6, 'rgba(14,42,71,0.88)');
      D.ligne(ctx, nx, y - 14, nx + 34, y - 14, 'rgba(255,138,61,0.6)', 1, true); D.ligne(ctx, nx, y + 14, nx + 34, y + 14, 'rgba(255,138,61,0.6)', 1, true);
      D.halo(ctx, nx + 17, y, 36, 'rgba(255,138,61,0.25)');
      D.flecheArc(ctx, 70, y, 34, -2.5, -0.4, C.orange);
      D.etiquette(ctx, 'Rotation (entrée)', 70, y + 46, { couleur: C.orange, ancre: 'c' });
      D.fleche(ctx, nx + 17, y + 66, nx + 17 + 46, y + 66, C.cyan, null, { ep: 2.4 });
      D.etiquette(ctx, 'Translation de l\'écrou (sortie)', Math.min(nx + 17, 230), y + 88, { couleur: C.cyan, ancre: 'c' });
      D.etiquette(ctx, 'Vis', 250, y - 26 - 6, { couleur: C.texte2, ancre: 'c', taille: 12 });
      D.etiquette(ctx, 'Écrou', nx + 17, y + 46, { couleur: C.orange, ancre: 'c' });
      D.etiquette(ctx, 'guide : l\'écrou ne tourne pas', 215, y - 96, { couleur: C.texte2, ancre: 'c', sansFond: true, taille: 11 });
    }
  });
  function phi(b) { return TAU * 5 * (0.5 - 0.5 * Math.cos(b.t * 0.7)); }
})();
