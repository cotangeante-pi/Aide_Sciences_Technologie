/* Pignon et crémaillère : rotation <-> translation, réversible. */
window.LM = window.LM || {}; LM.meca = LM.meca || {};
(function () {
  var D = LM.meca.dessin, C = D.C, PI = Math.PI;
  var R = 40, Z = 16, M = 2 * R / Z, P = PI * M, LEN = 20 * P;
  LM.meca.definir('pignon-cremaillere', {
    nom: 'Pignon et crémaillère', nature: 'transforme', reversible: true,
    entree: { mouvement: 'rotation', sens: 'horaire', texte: 'Le pignon (roue dentée) tourne' },
    sortie: { mouvement: 'translation', sens: 'vers la gauche', texte: 'La crémaillère glisse en ligne droite' },
    resume: 'Une roue dentée (le pignon) s\'enclenche dans une barre dentée droite (la crémaillère). Réversible.',
    defauts: {}, contrainte: 'cisaillement',
    mesure: function (b) { var t = th(b); return [t, -R * t]; },
    pointFaible: function () { return { x: 200, y: 172 }; },
    dessiner: function (ctx, b) {
      var t = th(b), cx = 200, cy = 125, yp = cy + R;
      D.titre(ctx, 'Pignon et crémaillère', 'Transforme : rotation ⇄ translation');
      var marge = (LEN - Math.floor(LEN / P) * P) / 2;
      var base = cx - marge - P * Math.round((cx - marge - P - 20) / P);
      var xr = base - R * t;
      D.cremaillere(ctx, xr, yp, LEN, P, M, { surligne: true, corps: 24 });
      D.engrenage(ctx, cx, cy, R, Z, PI / 2 + t);
      D.sol(ctx, 10, yp + 1.1 * M + 30, 380, 10);
      D.flecheArc(ctx, cx, cy, R + 14, -2.4, -0.8, C.orange);
      D.etiquette(ctx, 'Pignon (rotation)', cx, cy - R - 22, { couleur: C.orange, ancre: 'c' });
      D.etiquette(ctx, 'Crémaillère (translation)', 200, yp + 84, { couleur: C.cyan, ancre: 'c' });
      D.cote(ctx, cx - P * 2.5 - 0, yp - 1.1 * M - 14 - 0, cx - P * 1.5, yp - 1.1 * M - 14, null, 0, C.texte2);
      D.etiquette(ctx, 'Réversible : la barre peut aussi faire tourner le pignon', 200, 284, { couleur: C.texte2, ancre: 'c' });
      // sens de translation selon le sens de rotation : affiche une flèche réelle
      var dir = Math.sin(b.t * 0.9) > 0 ? -1 : 1;
      D.fleche(ctx, 70 + (dir > 0 ? 0 : 60), yp + 56, 70 + (dir > 0 ? 60 : 0), yp + 56, C.cyan, null, { ep: 2.4 });
    }
  });
  function th(b) { return 2.4 * Math.sin(b.t * 0.9); }
})();
