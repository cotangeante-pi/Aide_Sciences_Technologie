/* Cabestan : une force sur le contour (barres) donne une grande force sur le tambour (corde). Vue de dessus. */
window.LM = window.LM || {}; LM.meca = LM.meca || {};
(function () {
  var D = LM.meca.dessin, C = D.C;
  LM.meca.definir('cabestan', {
    nom: 'Cabestan', nature: 'simple', reversible: false,
    entree: { mouvement: 'rotation', sens: 'horaire', texte: 'On pousse sur les barres, à la périphérie' },
    sortie: { mouvement: 'translation', sens: 'vers le tambour', texte: 'La corde s\'enroule et tire la charge' },
    resume: 'En appliquant une force sur le contour de la roue, on peut exercer indirectement une grande force sur l\'essieu.',
    defauts: {}, contrainte: 'torsion',
    mesure: function (b) { return [th(b)]; },
    pointFaible: function () { return { x: 130, y: 150 }; },
    dessiner: function (ctx, b) {
      var t = th(b), cx = 130, cy = 160, r = 26, B = 84;
      D.titre(ctx, 'Cabestan (vue de dessus)', 'Machine simple · tour avec barres et corde');
      // corde et charge (bateau)
      var xb = 365 - r * t * 1.0, yc = cy + r;
      D.ligne(ctx, cx, yc, xb - 22, yc, C.orange, 3);
      D.chemin(ctx, [[xb - 22, yc - 14], [xb + 16, yc - 14], [xb + 34, yc], [xb + 16, yc + 14], [xb - 22, yc + 14]], true, C.orange, 2, 'rgba(255,138,61,0.15)');
      D.etiquette(ctx, 'Charge', xb + 6, yc + 30, { couleur: C.rouge, ancre: 'c' });
      D.flecheForce(ctx, xb - 30, yc - 26, -46, 0, null, C.rouge);
      // barres
      for (var i = 0; i < 4; i++) {
        var a = t + i * Math.PI / 2, ex = cx + B * Math.cos(a), ey = cy + B * Math.sin(a);
        D.ligne(ctx, cx, cy, ex, ey, C.cyan, 4);
        D.cercle(ctx, ex, ey, 6, C.cyan, 2, 'rgba(8,20,36,1)');
        if (i === 0 || i === 2) { // force tangente
          var tx = -Math.sin(a), ty = Math.cos(a);
          D.flecheForce(ctx, ex - tx * 6, ey - ty * 6, tx * 44, ty * 44, null, C.jaune);
        }
      }
      // tambour avec la corde enroulée
      D.cercle(ctx, cx, cy, r, C.orange, 2.6, 'rgba(14,42,71,0.97)');
      D.cercle(ctx, cx, cy, r - 5, 'rgba(255,138,61,0.55)', 1.3); D.cercle(ctx, cx, cy, r - 10, 'rgba(255,138,61,0.4)', 1.2);
      D.sensRotation(ctx, cx, cy, B + 12, 1, C.orange);
      D.etiquette(ctx, 'Force sur le contour', 14, 262, { couleur: C.jaune, ancre: 'g' });
      D.etiquette(ctx, 'Grande force sur la corde', 386, 262, { couleur: C.rouge, ancre: 'd' });
      D.etiquette(ctx, 'tambour', cx - 70, cy - 50, { couleur: C.orange, ancre: 'c', vise: [cx - r * 0.6, cy - r * 0.7] });
    }
  });
  function th(b) { return 3.2 * (0.5 - 0.5 * Math.cos(b.t * 0.8)); }
})();
