/* Roues de friction : deux roues lisses en contact, sens inverse, par adhérence. */
window.LM = window.LM || {}; LM.meca = LM.meca || {};
(function () {
  var D = LM.meca.dessin, C = D.C;
  LM.meca.definir('roues-friction', {
    nom: 'Roues de friction', nature: 'transmet', reversible: true,
    entree: { mouvement: 'rotation', sens: 'horaire', texte: 'Rotation de la grande roue' },
    sortie: { mouvement: 'rotation', sens: 'anti-horaire', texte: 'Rotation de la petite roue, en sens inverse' },
    resume: 'Deux roues lisses en contact direct qui tournent en sens inverse par adhérence. La petite roue tourne plus vite.',
    defauts: { r1: 78, r2: 46 }, contrainte: 'compression',
    mesure: function (b) { var th = b.t * 0.8; return [th, -th * b.opts.r1 / b.opts.r2]; },
    pointFaible: function (b) { return { x: 200 - b.opts.r2 + b.opts.r1 * 0 + 0, y: 160 }; },
    dessiner: function (ctx, b) {
      var r1 = b.opts.r1, r2 = b.opts.r2, x1 = 200 - r2 - (r1 - r2) / 2 - 10, x2 = x1 + r1 + r2, y = 165, th = b.t * 0.8;
      D.titre(ctx, 'Roues de friction', 'Transmet la rotation · sens inverse');
      D.roueLisse(ctx, x1, y, r1, th, { pneu: true, rayons: 6 });
      D.roueLisse(ctx, x2, y, r2, -th * r1 / r2, { pneu: true, rayons: 4 });
      var cx = x1 + r1;
      D.halo(ctx, cx, y, 26, 'rgba(255,138,61,0.45)');
      D.flecheForce(ctx, cx - 36, y, 24, 0, null, C.jaune);
      D.flecheForce(ctx, cx + 36, y, -24, 0, null, C.jaune);
      D.etiquette(ctx, 'Contact : adhérence (pas de dents)', cx, y + r1 + 18, { ancre: 'c', couleur: C.jaune, vise: [cx, y + 6] });
      D.sensRotation(ctx, x1, y, r1 + 12, 1, C.orange);
      D.sensRotation(ctx, x2, y, r2 + 12, -1, C.orange);
      D.etiquette(ctx, 'Entrée', x1, y - r1 - 24, { ancre: 'c', couleur: C.orange });
      D.etiquette(ctx, 'Sortie', x2 + 6, y - r2 - 24, { ancre: 'c', couleur: C.cyan });
    }
  });
})();
