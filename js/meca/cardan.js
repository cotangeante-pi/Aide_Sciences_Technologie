/* Cardan : transmet une rotation entre deux axes dont l'alignement change. */
window.LM = window.LM || {}; LM.meca = LM.meca || {};
(function () {
  var D = LM.meca.dessin, C = D.C;
  LM.meca.definir('cardan', {
    nom: 'Cardan', nature: 'transmet', reversible: true,
    entree: { mouvement: 'rotation', sens: 'horaire', texte: 'Rotation de l\'arbre moteur' },
    sortie: { mouvement: 'rotation', sens: 'horaire', texte: 'Rotation de l\'arbre incliné, même sens' },
    resume: 'Permet de transmettre une rotation entre deux axes dont l\'alignement change.',
    defauts: {}, contrainte: 'torsion',
    mesure: function (b) { return [b.t, b.t * 0.5]; },
    pointFaible: function () { return { x: 200, y: 150 }; },
    dessiner: function (ctx, b) {
      var th1 = b.t * 1.6, beta = 0.38 + 0.3 * Math.sin(b.t * 0.55);
      var th2 = Math.atan2(Math.sin(th1), Math.cos(th1) * Math.cos(beta));
      var jx = 205, jy = 140, ca = Math.cos(beta), sa = Math.sin(beta), L = 140;
      D.titre(ctx, 'Cardan', 'Transmet la rotation · axes qui changent d\'alignement');
      // axe d'entrée (horizontal) et axe de sortie (incliné)
      D.ligne(ctx, 30, jy, 380, jy, 'rgba(53,224,255,0.3)', 1, true);
      ctx.save(); ctx.setLineDash([5, 5]); D.ligne(ctx, jx, jy, jx + 150, jy, 'rgba(255,255,255,0.35)', 1, true); ctx.restore();
      D.arbre(ctx, 45, jy, jx - 22, jy, 28, C.cyan, th1);
      D.arbre(ctx, jx + 22 * ca, jy + 22 * sa, jx + L * ca, jy + L * sa, 28, C.cyan, th2);
      // chapes (fourches)
      D.chemin(ctx, [[jx - 40, jy - 22], [jx - 4, jy - 18], [jx - 4, jy + 18], [jx - 40, jy + 22]], false, C.cyan, 2, C.metal);
      var px = -sa, py = ca; // perpendiculaire à l'axe de sortie
      D.chemin(ctx, [[jx + 38 * ca + px * 22, jy + 38 * sa + py * 22], [jx + 4 * ca + px * 18, jy + 4 * sa + py * 18], [jx + 4 * ca - px * 18, jy + 4 * sa - py * 18], [jx + 38 * ca - px * 22, jy + 38 * sa - py * 22]], false, C.cyan, 2, C.metal);
      // croix : un bras suit l'entrée, l'autre suit la sortie
      var A = 20 * Math.cos(th1), B = 20 * Math.sin(th2);
      D.ligne(ctx, jx, jy - A, jx, jy + A, C.orange, 4);
      D.ligne(ctx, jx - px * B, jy - py * B, jx + px * B, jy + py * B, C.orange, 4);
      D.cercle(ctx, jx, jy, 5, C.orange, 2, 'rgba(8,20,36,0.95)');
      D.halo(ctx, jx, jy, 38, 'rgba(255,138,61,0.28)');
      // angle
      ctx.save(); ctx.strokeStyle = C.jaune; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(jx, jy, 70, 0, beta); ctx.stroke(); ctx.restore();
      D.etiquette(ctx, 'β = ' + Math.round(beta * 180 / Math.PI) + '°', jx + 80, jy + 16, { couleur: C.jaune });
      D.sensRotation(ctx, 78, jy, 34, 1, C.orange);
      D.sensRotation(ctx, jx + 110 * ca, jy + 110 * sa, 34, 1, C.orange);
      D.etiquette(ctx, 'Entrée', 80, jy + 52, { ancre: 'c', couleur: C.orange });
      D.etiquette(ctx, 'Sortie', jx + 120 * ca, jy + 120 * sa + 52, { ancre: 'c', couleur: C.cyan });
      D.etiquette(ctx, 'joint de cardan', jx, 40 + 56, { ancre: 'c', couleur: C.texte2, vise: [jx, jy - 22] });
    }
  });
})();
