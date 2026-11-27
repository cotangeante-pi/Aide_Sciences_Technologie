/* Poulie (levage) : roue rainurée + corde, change la direction de la force. */
window.LM = window.LM || {}; LM.meca = LM.meca || {};
(function () {
  var D = LM.meca.dessin, C = D.C;
  LM.meca.definir('poulie', {
    nom: 'Poulie', nature: 'simple', reversible: true,
    entree: { mouvement: 'translation', sens: 'vers le bas', texte: 'On tire la corde vers le bas' },
    sortie: { mouvement: 'translation', sens: 'vers le haut', texte: 'La charge monte (la poulie tourne)' },
    resume: 'Roue rainurée recevant une corde, facilitant le levage d\'une charge en changeant la direction de la force.',
    defauts: {}, contrainte: 'traction',
    mesure: function (b) { return [u(b)]; },
    pointFaible: function () { return { x: 200, y: 90 }; },
    dessiner: function (ctx, b) {
      var uu = u(b), cx = 200, cy = 100, r = 36, yl = 150 + uu, yr = 220 - uu;
      D.titre(ctx, 'Poulie', 'Machine simple · change la direction de la force');
      D.sol(ctx, 120, 56, 160, 12); // plafond (bâti)
      D.ligne(ctx, cx, 56, cx, cy, C.cyan, 3);
      // corde
      D.ligne(ctx, cx - r, cy, cx - r, yl, C.orange, 3);
      D.ligne(ctx, cx + r, cy, cx + r, yr, C.orange, 3);
      ctx.save(); ctx.strokeStyle = C.orange; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cx, cy, r, Math.PI, 2 * Math.PI); ctx.stroke(); ctx.restore();
      D.roueLisse(ctx, cx, cy, r - 1, -uu / r, { rainure: true, rayons: 5, remplir: 'rgba(14,42,71,0.9)' });
      ctx.save(); ctx.strokeStyle = C.orange; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cx, cy, r + 0.5, Math.PI, 2 * Math.PI); ctx.stroke(); ctx.restore();
      // main qui tire + force
      D.cercle(ctx, cx - r, yl + 6, 7, C.texte, 2, 'rgba(8,20,36,1)');
      D.flecheForce(ctx, cx - r - 26, yl - 20, 0, 52, null, C.jaune);
      D.etiquette(ctx, 'Force motrice (tirer)', cx - r - 38, yl + 40, { couleur: C.jaune, ancre: 'd' });
      // charge
      D.charge(ctx, cx + r - 24, yr, 48, 38, 'charge');
      D.flecheForce(ctx, cx + r + 40, yr + 14, 0, 38, null, C.rouge);
      D.etiquette(ctx, 'Force résistante', cx + r + 46, yr + 62, { couleur: C.rouge, ancre: 'c' });
      D.fleche(ctx, cx + r + 70, yr + 6, cx + r + 70, yr - 34, C.cyan, null, { ep: 2.2 });
      D.etiquette(ctx, 'La charge monte quand on tire vers le bas', 200, 284, { couleur: C.texte2, ancre: 'c' });
    }
  });
  function u(b) { return 70 * (0.5 - 0.5 * Math.cos(b.t * 1.0)); }
})();
