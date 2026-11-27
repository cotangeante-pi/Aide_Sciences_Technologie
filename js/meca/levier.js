/* Levier : 3 genres (inter-appui, inter-résistant, inter-moteur), avec appui / effort / charge étiquetés. */
window.LM = window.LM || {}; LM.meca = LM.meca || {};
(function () {
  var D = LM.meca.dessin, C = D.C;
  var G = {
    'inter-appui': { nom: 'Levier inter-appui', sous: 'Appui au milieu · ex. ciseaux, balançoire', s: { appui: 0.62, effort: 0.04, charge: 0.96 }, dirEffort: 1, signe: -1, fin: 'Augmente la force ou la distance' },
    'inter-resistant': { nom: 'Levier inter-résistant', sous: 'Charge au milieu · ex. brouette, casse-noix', s: { appui: 0.96, effort: 0.04, charge: 0.42 }, dirEffort: -1, signe: 1, fin: 'Multiplie la force' },
    'inter-moteur': { nom: 'Levier inter-moteur', sous: 'Effort au milieu · ex. pince à épiler, bâton de hockey', s: { appui: 0.96, effort: 0.62, charge: 0.04 }, dirEffort: -1, signe: 1, fin: 'Augmente la vitesse et l\'amplitude' }
  };
  LM.meca.definir('levier', {
    nom: function (o) { return G[o.genre].nom; }, nature: 'simple', reversible: true,
    entree: function (o) { return { mouvement: 'rotation', sens: o.genre === 'inter-appui' ? 'effort vers le bas' : 'effort vers le haut', texte: 'La force motrice fait pivoter le levier autour de l\'appui' }; },
    sortie: function (o) { return { mouvement: 'rotation', sens: 'charge soulevée', texte: 'La charge se soulève' }; },
    resume: function (o) { return G[o.genre].sous + ' — ' + G[o.genre].fin + '.'; },
    defauts: { genre: 'inter-appui' }, contrainte: 'flexion',
    mesure: function (b) { return [phi(b)]; },
    pointFaible: function (b) { var g = G[b.opts.genre]; return { x: 50 + 300 * g.s.appui, y: 160 }; },
    dessiner: function (ctx, b) {
      var g = G[b.opts.genre], f = phi(b), py = 160, px = 50 + 300 * g.s.appui, c = Math.cos(f), s = Math.sin(f);
      function X(sp) { var dx = 50 + 300 * sp - px; return [px + dx * c, py + dx * s]; }
      D.titre(ctx, g.nom, g.sous);
      // appui fixe (triangle + sol)
      D.chemin(ctx, [[px, py + 8], [px - 20, py + 52], [px + 20, py + 52]], true, C.cyan, 2, C.metal);
      D.sol(ctx, px - 34, py + 52, 68, 12);
      D.cercle(ctx, px, py, 5, C.cyan, 2, 'rgba(8,20,36,1)');
      // barre (repère tourné) + charge posée dessus
      ctx.save(); ctx.translate(px, py); ctx.rotate(f);
      var x0 = 50 - px, x1 = 350 - px;
      D.rect(ctx, x0, -6, x1 - x0, 12, C.orange, 2.4, 'rgba(255,138,61,0.16)');
      var dc = 50 + 300 * g.s.charge - px;
      D.charge(ctx, dc - 20, -6 - 30, 40, 30, null);
      ctx.restore();
      var pe = X(g.s.effort), pc = X(g.s.charge);
      // forces
      if (g.dirEffort > 0) D.flecheForce(ctx, pe[0], pe[1] - 62, 0, 50, null, C.jaune); else D.flecheForce(ctx, pe[0], pe[1] + 62, 0, -50, null, C.jaune);
      D.flecheForce(ctx, pc[0], pc[1] + 8, 0, 48, null, C.rouge);
      // étiquettes
      var ey = g.dirEffort > 0 ? pe[1] - 76 : (b.opts.genre === 'inter-moteur' ? 258 : pe[1] + 76);
      D.etiquette(ctx, 'Effort (force motrice)', b.opts.genre === 'inter-moteur' ? 330 : Math.max(14, Math.min(pe[0], 250)), ey, { couleur: C.jaune, ancre: b.opts.genre === 'inter-moteur' ? 'd' : 'g', taille: 12 });
      D.etiquette(ctx, 'Charge (force résistante)', Math.min(pc[0] + 6, 394), b.opts.genre === 'inter-appui' ? pc[1] - 56 : pc[1] + 70, { couleur: C.rouge, ancre: pc[0] > 250 ? 'd' : 'g' });
      D.etiquette(ctx, 'Point d\'appui', px, py + 82, { couleur: C.cyan, ancre: 'c' });
      D.etiquette(ctx, 'Au milieu : ' + (b.opts.genre === 'inter-appui' ? 'l\'appui' : (b.opts.genre === 'inter-resistant' ? 'la charge' : 'l\'effort')), 200, 282, { couleur: C.texte2, ancre: 'c' });
    }
  });
  function phi(b) { var g = G[b.opts.genre]; return g.signe * 0.2 * (0.5 - 0.5 * Math.cos(b.t * 1.5)); }
})();
