/* Roues dentées et chaîne : même sens, roues éloignées. */
window.LM = window.LM || {}; LM.meca = LM.meca || {};
(function () {
  var D = LM.meca.dessin, C = D.C, PI = Math.PI;
  LM.meca.definir('chaine', {
    nom: 'Roues dentées et chaîne', nature: 'transmet', reversible: true,
    entree: { mouvement: 'rotation', sens: 'horaire', texte: 'Rotation du pédalier (grande roue)' },
    sortie: { mouvement: 'rotation', sens: 'horaire', texte: 'Rotation de la petite roue, dans le même sens' },
    resume: 'Deux roues dentées éloignées reliées par une chaîne : elles tournent dans le même sens.',
    defauts: { z1: 20, z2: 10, pas: 17 }, contrainte: 'traction',
    init: function (b) {
      var p = b.opts.pas;
      b.etat.r1 = p / (2 * Math.sin(PI / b.opts.z1)); b.etat.r2 = p / (2 * Math.sin(PI / b.opts.z2));
      b.etat.x1 = 95; b.etat.x2 = 295; b.etat.y1 = 150; b.etat.y2 = 150;
      b.etat.tr = D.trajetCourroie(b.etat.x1, b.etat.y1, b.etat.r1, b.etat.x2, b.etat.y2, b.etat.r2, false);
      b.etat.n = Math.round(b.etat.tr.longueur / p);
    },
    mesure: function (b) { return [b.t * 1.0, b.t * b.opts.z1 / b.opts.z2]; },
    pointFaible: function (b) { return { x: 195, y: b.etat.y1 - 50 }; },
    dessiner: function (ctx, b) {
      var e = b.etat, o = b.opts, th = b.t * 1.0, tr = e.tr, N = e.n, pas = tr.longueur / N;
      D.titre(ctx, 'Roues dentées et chaîne', 'Transmet la rotation · même sens');
      // brins de chaîne : trait de fond puis maillons
      ctx.save(); ctx.strokeStyle = 'rgba(53,224,255,0.28)'; ctx.lineWidth = 7; tr.tracer(ctx); ctx.stroke(); ctx.restore();
      var v = th * e.r1; // abscisse curviligne parcourue
      for (var i = 0; i < N; i++) {
        var p = tr.pointEn(i * pas + v);
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a);
        ctx.fillStyle = (i % 2) ? 'rgba(14,42,71,0.95)' : 'rgba(30,80,120,0.95)';
        ctx.strokeStyle = (i === 0) ? C.orange : C.cyan; ctx.lineWidth = (i === 0) ? 2.4 : 1.6;
        var w = pas * (i % 2 ? 0.62 : 0.95), h = 6;
        ctx.beginPath(); ctx.rect(-w / 2, -h / 2, w, h); ctx.fill(); ctx.stroke(); ctx.restore();
      }
      var a1 = th, a2 = th * o.z1 / o.z2;
      D.engrenage(ctx, e.x1, e.y1, e.r1, o.z1, a1, { remplir: 'rgba(14,42,71,0.55)' });
      D.engrenage(ctx, e.x2, e.y2, e.r2, o.z2, a2, { remplir: 'rgba(14,42,71,0.55)' });
      D.sensRotation(ctx, e.x1, e.y1, e.r1 + 14, 1, C.orange);
      D.sensRotation(ctx, e.x2, e.y2, e.r2 + 14, 1, C.orange);
      D.etiquette(ctx, 'Entrée · ' + o.z1 + ' dents', e.x1, e.y1 + e.r1 + 24, { ancre: 'c', couleur: C.orange });
      D.etiquette(ctx, 'Sortie · ' + o.z2 + ' dents', e.x2, e.y2 + e.r2 + 24, { ancre: 'c', couleur: C.cyan });
      D.etiquette(ctx, 'chaîne', 195, e.y1 - e.r2 - 22, { ancre: 'c', couleur: C.texte2, vise: [195, e.y1 - 24] });
      D.etiquette(ctx, 'la petite roue tourne ' + (o.z1 / o.z2).toFixed(0) + '× plus vite', 200, 280, { ancre: 'c', couleur: C.texte2 });
    }
  });
})();
