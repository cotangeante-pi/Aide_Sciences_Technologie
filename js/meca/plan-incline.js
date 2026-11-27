/* Plan incliné : une pente réduit l'effort pour monter une charge. */
window.LM = window.LM || {}; LM.meca = LM.meca || {};
(function () {
  var D = LM.meca.dessin, C = D.C;
  LM.meca.definir('plan-incline', {
    nom: 'Plan incliné', nature: 'simple', reversible: true,
    entree: { mouvement: 'translation', sens: 'le long de la pente', texte: 'On pousse (force F) le long de la pente' },
    sortie: { mouvement: 'translation', sens: 'vers le haut', texte: 'La charge monte' },
    resume: 'Surface en pente qui réduit l\'effort requis pour monter une charge.',
    defauts: {}, contrainte: 'compression',
    mesure: function (b) { return [u(b)]; },
    pointFaible: function () { return { x: 190, y: 180 }; },
    dessiner: function (ctx, b) {
      var A = [50, 250], B = [350, 250], T = [350, 100], al = Math.atan2(150, 300), ca = Math.cos(al), sa = Math.sin(al);
      D.titre(ctx, 'Plan incliné', 'Machine simple · réduit l\'effort');
      D.chemin(ctx, [A, B, T], true, C.cyan, 2, 'rgba(30,80,120,0.35)');
      D.sol(ctx, 30, 250, 340, 12);
      var uu = u(b), L = Math.hypot(300, 150), pos = 40 + (L - 130) * uu;
      var dx = ca, dy = -sa, nx = -sa, ny = -ca;
      var cx = A[0] + dx * pos + nx * 17, cy = A[1] + dy * pos + ny * 17;
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(-al);
      D.charge(ctx, -26, -17, 52, 34, 'm');
      ctx.restore();
      // forces : poids mg, normale N, poussée F ; composantes en pointillé
      D.flecheForce(ctx, cx, cy, 0, 48, 'mg', C.rouge, { tx: cx + 16, ty: cy + 52, ancre: 'g' });
      D.flecheForce(ctx, cx, cy, nx * 46, ny * 46, 'N', C.cyan, { tx: cx + nx * 46 - 12, ty: cy + ny * 46 - 6, ancre: 'd' });
      D.flecheForce(ctx, cx, cy, dx * 52, dy * 52, 'F', C.vert, { tx: cx + dx * 52 + 12, ty: cy + dy * 52 - 6, ancre: 'g' });
      ctx.save(); ctx.setLineDash([4, 4]);
      D.fleche(ctx, cx, cy, cx - dx * 36, cy + dy * -36, C.rouge, null, { pointille: true, ep: 1.4, tete: 7 });
      ctx.restore();
      D.etiquette(ctx, 'mg·sin α', cx - dx * 36 - 8, cy - dy * 36 + 14, { couleur: C.rouge, ancre: 'd', taille: 11 });
      // angle et cotes
      ctx.save(); ctx.strokeStyle = C.jaune; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(A[0], A[1], 52, -al, 0); ctx.stroke(); ctx.restore();
      D.etiquette(ctx, 'α', A[0] + 66, A[1] - 10, { couleur: C.jaune, taille: 14 });
      D.cote(ctx, 372, 100, 372, 250, 'h', 0, C.texte2);
      D.cote(ctx, 50, 276, 350, 276, 'plus la pente est longue, moins l\'effort est grand', 0, C.texte2);
    }
  });
  function u(b) { return 0.5 - 0.5 * Math.cos(b.t * 0.9); }
})();
