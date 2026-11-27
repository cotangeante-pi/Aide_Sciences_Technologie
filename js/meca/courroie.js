/* Poulies et courroie : roues lisses éloignées. Courroie droite = même sens ; croisée = sens inverse. */
window.LM = window.LM || {}; LM.meca = LM.meca || {};
(function () {
  var D = LM.meca.dessin, C = D.C;
  LM.meca.definir('courroie', {
    nom: function (o) { return o.croisee ? 'Poulies et courroie croisée' : 'Poulies et courroie'; },
    nature: 'transmet', reversible: true,
    entree: { mouvement: 'rotation', sens: 'horaire', texte: 'Rotation de la poulie A (menante)' },
    sortie: function (o) { return { mouvement: 'rotation', sens: o.croisee ? 'anti-horaire' : 'horaire', texte: o.croisee ? 'Rotation de B, en sens inverse (courroie croisée)' : 'Rotation de B, dans le même sens (courroie droite)' }; },
    resume: 'Deux roues lisses éloignées reliées par une courroie flexible. Droite : même sens. Croisée : sens inverse.',
    defauts: { r1: 56, r2: 36, croisee: false }, contrainte: 'traction',
    init: function (b) {
      var o = b.opts; b.etat.x1 = 100; b.etat.x2 = 300; b.etat.y = 160;
      b.etat.tr = D.trajetCourroie(b.etat.x1, b.etat.y, o.r1, b.etat.x2, b.etat.y, o.r2, o.croisee);
    },
    mesure: function (b) { return [b.t, b.t * b.opts.r1 / b.opts.r2]; },
    pointFaible: function (b) { return { x: 200, y: 160 - (b.opts.croisee ? 0 : 50) }; },
    dessiner: function (ctx, b) {
      var e = b.etat, o = b.opts, th = b.t * 0.9, tr = e.tr, s2 = o.croisee ? -1 : 1;
      D.titre(ctx, o.croisee ? 'Poulies et courroie croisée' : 'Poulies et courroie', 'Transmet la rotation · ' + (o.croisee ? 'sens inverse' : 'même sens'));
      D.roueLisse(ctx, e.x1, e.y, o.r1, th, { rainure: true, rayons: 6 });
      D.roueLisse(ctx, e.x2, e.y, o.r2, s2 * th * o.r1 / o.r2, { rainure: true, rayons: 4 });
      // courroie : bande épaisse + repères qui défilent
      ctx.save(); ctx.lineJoin = 'round'; ctx.strokeStyle = 'rgba(53,224,255,0.25)'; ctx.lineWidth = 9; tr.tracer(ctx); ctx.stroke();
      ctx.strokeStyle = C.cyan; ctx.lineWidth = 2.2; tr.tracer(ctx); ctx.stroke(); ctx.restore();
      var n = 14, pas = tr.longueur / n, v = th * o.r1;
      for (var i = 0; i < n; i++) {
        var p = tr.pointEn(i * pas + v);
        D.ligne(ctx, p.x - Math.sin(p.a) * 5, p.y + Math.cos(p.a) * 5, p.x + Math.sin(p.a) * 5, p.y - Math.cos(p.a) * 5, i === 0 ? C.orange : 'rgba(53,224,255,0.8)', i === 0 ? 3 : 1.6, true);
      }
      D.sensRotation(ctx, e.x1, e.y, o.r1 + 14, 1, C.orange, 'A');
      D.sensRotation(ctx, e.x2, e.y, o.r2 + 14, s2, C.orange, 'B');
      D.etiquette(ctx, 'Entrée', e.x1, e.y + o.r1 + 22, { ancre: 'c', couleur: C.orange });
      D.etiquette(ctx, 'Sortie', e.x2, e.y + o.r2 + 22, { ancre: 'c', couleur: C.cyan });
      D.etiquette(ctx, 'courroie' + (o.croisee ? ' croisée' : ''), 200, e.y - (o.croisee ? 66 : o.r1 + 16), { ancre: 'c', couleur: C.texte2, vise: [200, o.croisee ? e.y - 4 : e.y - (o.r1 + o.r2) / 2] });
    }
  });
})();
