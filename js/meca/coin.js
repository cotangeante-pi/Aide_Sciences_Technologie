/* Coin : un coin enfoncé écarte le bois (hache qui fend une bûche). */
window.LM = window.LM || {}; LM.meca = LM.meca || {};
(function () {
  var D = LM.meca.dessin, C = D.C;
  LM.meca.definir('coin', {
    nom: 'Coin', nature: 'simple', reversible: false,
    entree: { mouvement: 'translation', sens: 'vers le bas', texte: 'On frappe le coin vers le bas' },
    sortie: { mouvement: 'translation', sens: 'vers les côtés', texte: 'Le bois s\'écarte de chaque côté' },
    resume: 'Pièce en pointe (hache métallique) qui fend les blocs de bois : une force vers le bas devient deux forces vers les côtés.',
    defauts: {}, contrainte: 'cisaillement',
    mesure: function (b) { return [d(b)]; },
    pointFaible: function (b) { return { x: 200, y: 150 + d(b) }; },
    dessiner: function (ctx, b) {
      var dd = d(b), cx = 200, top = 150, bas = 255, a = 0.2, gap = 2 * dd * Math.tan(a), del = Math.atan((gap / 2) / 100);
      D.titre(ctx, 'Coin', 'Machine simple · fend, sépare');
      D.sol(ctx, 90, 255, 220, 12);
      [-1, 1].forEach(function (sg) {
        ctx.save(); ctx.translate(cx, bas); ctx.rotate(sg * del);
        var x0 = sg < 0 ? -62 : 0, pts = [[x0, 0], [x0 + 62, 0], [x0 + 62, -(bas - top)], [x0, -(bas - top)]];
        D.chemin(ctx, pts, true, C.orange, 2, 'rgba(255,138,61,0.14)');
        ctx.strokeStyle = 'rgba(255,138,61,0.35)'; ctx.lineWidth = 1;
        for (var i = 1; i < 6; i++) { var gx = x0 + i * 10.3; ctx.beginPath(); ctx.moveTo(gx, -4); ctx.lineTo(gx, -(bas - top) + 4); ctx.stroke(); }
        ctx.restore();
      });
      // le coin : pointe en bas
      var tip = top + dd, h = 100, w = h * Math.tan(a);
      D.chemin(ctx, [[cx, tip], [cx - w, tip - h], [cx + w, tip - h]], true, C.cyan, 2.4, C.metal);
      D.halo(ctx, cx, tip, 26, 'rgba(255,138,61,0.35)');
      D.flecheForce(ctx, cx, tip - h - 52, 0, 46, null, C.jaune);
      D.etiquette(ctx, 'Force motrice', cx + 14, tip - h - 52, { couleur: C.jaune });
      var m = 62 + gap / 2 + 8;
      D.flecheForce(ctx, cx - 30, 215, -34, 0, null, C.vert);
      D.flecheForce(ctx, cx + 30, 215, 34, 0, null, C.vert);
      D.etiquette(ctx, 'Le bois s\'écarte', cx, 285, { couleur: C.vert, ancre: 'c' });
      D.etiquette(ctx, 'coin', cx - w - 14, tip - h + 20, { couleur: C.cyan, ancre: 'd', vise: [cx - w * 0.8, tip - h * 0.8] });
    }
  });
  function d(b) { return 6 + 84 * (0.5 - 0.5 * Math.cos(b.t * 1.0)); }
})();
