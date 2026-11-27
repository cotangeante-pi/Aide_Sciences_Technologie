/* Bielle et manivelle : rotation continue <-> va-et-vient d'un piston. Réversible. */
window.LM = window.LM || {}; LM.meca = LM.meca || {};
(function () {
  var D = LM.meca.dessin, C = D.C;
  var OX = 100, OY = 170, RR = 40, LL = 130;
  LM.meca.definir('bielle-manivelle', {
    nom: 'Bielle et manivelle', nature: 'transforme', reversible: true,
    entree: { mouvement: 'rotation', sens: 'horaire', texte: 'La manivelle tourne sans arrêt' },
    sortie: { mouvement: 'translation', sens: 'va-et-vient', texte: 'Le piston va et vient en ligne droite' },
    resume: 'La manivelle (rotative) est reliée par une bielle (tige rigide) à un piston : rotation continue en va-et-vient. Réversible.',
    defauts: {}, contrainte: 'flexion',
    mesure: function (b) { var t = b.t * 1.4; return [t, px(t)]; },
    pointFaible: function (b) { return { x: px(b.t * 1.4) - 40, y: OY }; },
    dessiner: function (ctx, b) {
      var t = b.t * 1.4, x = px(t), mx = OX + RR * Math.cos(t), my = OY + RR * Math.sin(t);
      D.titre(ctx, 'Bielle et manivelle', 'Transforme : rotation ⇄ va-et-vient');
      // cylindre (guide)
      D.ligne(ctx, 200, OY - 24, 360, OY - 24, C.cyan, 2.4); D.ligne(ctx, 200, OY + 24, 360, OY + 24, C.cyan, 2.4); D.ligne(ctx, 360, OY - 24, 360, OY + 24, C.cyan, 2.4);
      D.hachures(ctx, 200, OY - 32, 160, 8, 7); D.hachures(ctx, 200, OY + 24, 160, 8, 7);
      // volant derrière la manivelle
      ctx.save(); ctx.setLineDash([4, 4]); D.cercle(ctx, OX, OY, RR, 'rgba(53,224,255,0.5)', 1); ctx.restore();
      D.roueLisse(ctx, OX, OY, RR + 20, t, { rayons: 6, remplir: 'rgba(14,42,71,0.5)' });
      // bielle
      D.ligne(ctx, mx, my, x, OY, C.cyan, 6);
      D.ligne(ctx, mx, my, x, OY, C.metal, 3, true);
      // manivelle
      D.ligne(ctx, OX, OY, mx, my, C.orange, 5);
      D.cercle(ctx, mx, my, 6, C.orange, 2, 'rgba(8,20,36,1)');
      D.cercle(ctx, OX, OY, 5, C.cyan, 2, 'rgba(8,20,36,1)');
      // piston
      D.rect(ctx, x - 6, OY - 22, 34, 44, C.orange, 2.6, 'rgba(255,138,61,0.18)');
      D.cercle(ctx, x, OY, 4, C.cyan, 2, 'rgba(8,20,36,1)');
      D.sensRotation(ctx, OX, OY, RR + 32, 1, C.orange);
      D.fleche(ctx, 232, OY - 44, 330, OY - 44, C.cyan, null, { ep: 2 }); D.fleche(ctx, 330, OY - 44, 232, OY - 44, C.cyan, null, { ep: 2 });
      D.etiquette(ctx, 'Piston (translation)', 290, OY - 60, { couleur: C.cyan, ancre: 'c' });
      D.etiquette(ctx, 'Manivelle', OX - 20, OY + 100, { couleur: C.orange, ancre: 'c', vise: [OX + RR * 0.6, OY + RR * 0.7] });
      D.etiquette(ctx, 'Bielle', (mx + x) / 2 + 8, OY + 62, { couleur: C.texte, ancre: 'c', vise: [(mx + x) / 2, (my + OY) / 2] });
      D.cote(ctx, 160, OY + 48, 160, OY + 48, null, 0);
      D.etiquette(ctx, 'Course = 2 × longueur de la manivelle', 200, 284, { couleur: C.texte2, ancre: 'c' });
    }
  });
  function px(t) { return OX + RR * Math.cos(t) + Math.sqrt(LL * LL - RR * RR * Math.sin(t) * Math.sin(t)); }
})();
