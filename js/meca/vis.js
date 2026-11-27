/* Vis (machine simple) : mouvement hélicoïdal, elle s'enfonce en tournant. */
window.LM = window.LM || {}; LM.meca = LM.meca || {};
(function () {
  var D = LM.meca.dessin, C = D.C, TAU = D.TAU;
  LM.meca.definir('vis', {
    nom: 'Vis', nature: 'simple', reversible: false,
    entree: { mouvement: 'rotation', sens: 'horaire', texte: 'On visse : rotation du tournevis' },
    sortie: { mouvement: 'hélicoïdal', sens: 'vers le bas', texte: 'La vis s\'enfonce en tournant (hélicoïdal)' },
    resume: 'Plan incliné enroulé autour d\'un cylindre : un tire-bouchon s\'enfonce sans effort.',
    defauts: {}, contrainte: 'torsion',
    mesure: function (b) { var p = pas(b); return [p.z, p.phi]; },
    pointFaible: function (b) { return { x: 200, y: 160 }; },
    dessiner: function (ctx, b) {
      var p = pas(b), x = 200, pitch = 14, yh = 96 + p.z, ys = yh + 16, L = 76;
      D.titre(ctx, 'Vis', 'Machine simple · mouvement hélicoïdal');
      // bois
      D.rect(ctx, 90, 175, 220, 100, C.cyan, 2, 'rgba(30,80,120,0.3)'); D.hachures(ctx, 90, 175, 220, 100, 10, 'rgba(53,224,255,0.18)');
      // corps de la vis (tige filetée)
      ctx.save(); ctx.beginPath(); ctx.moveTo(x - 10, ys); ctx.lineTo(x + 10, ys); ctx.lineTo(x + 10, ys + L); ctx.lineTo(x, ys + L + 18); ctx.lineTo(x - 10, ys + L); ctx.closePath();
      ctx.fillStyle = C.metal; ctx.fill(); ctx.clip();
      var off = (p.phi / TAU * pitch) % pitch;
      for (var k = -1; k < L / pitch + 3; k++) {
        var y = ys + k * pitch - off + pitch;
        D.ligne(ctx, x - 12, y + 5, x + 12, y - 5, C.orange, 2, true);
      }
      ctx.restore();
      ctx.beginPath(); ctx.moveTo(x - 10, ys); ctx.lineTo(x + 10, ys); ctx.lineTo(x + 10, ys + L); ctx.lineTo(x, ys + L + 18); ctx.lineTo(x - 10, ys + L); ctx.closePath();
      D.lueur(ctx, function () { ctx.beginPath(); ctx.moveTo(x - 10, ys); ctx.lineTo(x - 10, ys + L); ctx.lineTo(x, ys + L + 18); ctx.lineTo(x + 10, ys + L); ctx.lineTo(x + 10, ys); }, C.cyan, 2);
      // tête
      D.chemin(ctx, [[x - 28, yh], [x + 28, yh], [x + 24, yh + 16], [x - 24, yh + 16]], true, C.cyan, 2, C.metal);
      D.ligne(ctx, x - 16 * Math.cos(p.phi), yh + 3, x + 16 * Math.cos(p.phi), yh + 3, C.orange, 3, true);
      // flèches : rotation (entrée) et translation (sortie)
      D.flecheArc(ctx, x, yh - 18, 40, -2.9, -0.25, C.orange);
      D.etiquette(ctx, 'Rotation (entrée)', x - 52, yh - 44, { couleur: C.orange, ancre: 'd' });
      D.fleche(ctx, 350, 120, 350, 190, C.cyan, null, { ep: 2.4 });
      D.etiquette(ctx, 'Translation', 350, 208, { couleur: C.cyan, ancre: 'c' });
      D.etiquette(ctx, 'Mouvement hélicoïdal : rotation + translation', 200, 284, { couleur: C.texte2, ancre: 'c' });
    }
  });
  function pas(b) { var f = 0.5 - 0.5 * Math.cos(b.t * 0.8), phi = f * TAU * 4; return { z: f * 56, phi: phi }; }
})();
