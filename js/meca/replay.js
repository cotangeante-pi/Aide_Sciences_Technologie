/* replay.js (C3-2) : LM.meca.replay(canvas, enregistrement, options) rejoue un test au ralenti
   avec flèches de forces, étiquettes de la contrainte et de la conséquence, barre de lecture.
   options : { vitesse:0.25, surFermer:fn (affiche un bouton FERMER), auto:true }. Voir API.md. */
window.LM = window.LM || {};
LM.meca = LM.meca || {};
(function () {
  var D = LM.meca.dessin, C = D.C;

  function replay(canvas, rec, options) {
    var B = LM.meca.banc, W = B.W, H = B.H, o = options || {}, ctx = canvas.getContext('2d');
    var t = 0, vit = o.vitesse || 0.25, lecture = o.auto !== false, vivant = true, raf = 0, dernier = 0, glisse = false, survol = null;
    var mec = null, mecT = 0, mode = rec.mode, tFin = rec.tFin;
    var Y = 504, HB = 32;

    function nouvelleMeca() {
      var m = rec.mecanisme, op = {}, k;
      for (k in (m.options || {})) op[k] = m.options[k];
      op.fond = false; mec = LM.meca.creer(m.type, op); mecT = 0;
    }
    function avancerMeca(cible) {
      if (!mec || cible < mecT) nouvelleMeca();
      while (mecT < cible - 1e-9) { var d = Math.min(1 / 60, cible - mecT); mec.maj(d * B.clamp((mecT + d) / 1.2, 0.05, 1)); mecT += d; }
    }

    // boutons de la barre de lecture
    var bts = [
      { id: 'debut', x: 18, y: Y, w: 42, h: HB, ic: 'debut' },
      { id: 'prec', x: 66, y: Y, w: 42, h: HB, ic: 'prec' },
      { id: 'lire', x: 114, y: Y, w: 56, h: HB, ic: 'lire' },
      { id: 'suiv', x: 176, y: Y, w: 42, h: HB, ic: 'suiv' },
      { id: 'v0.25', x: 646, y: Y, w: 52, h: HB, t: '×0,25', v: 0.25 },
      { id: 'v0.5', x: 702, y: Y, w: 52, h: HB, t: '×0,5', v: 0.5 },
      { id: 'v1', x: 758, y: Y, w: 44, h: HB, t: '×1', v: 1 },
      { id: 'revoir', x: 812, y: Y, w: 78, h: HB, t: 'REVOIR' }
    ];
    if (o.surFermer) bts.push({ id: 'fermer', x: 896, y: Y, w: 52, h: HB, t: 'FERMER', petit: true });
    else bts[7].w = 130;
    var barre = { x: 232, y: Y + 9, w: 396, h: 14 };

    function icone(b, col) {
      var cx = b.x + b.w / 2, cy = b.y + b.h / 2;
      ctx.save(); ctx.fillStyle = col; ctx.beginPath();
      if (b.ic === 'debut') { ctx.rect(cx - 9, cy - 8, 3, 16); ctx.moveTo(cx + 8, cy - 8); ctx.lineTo(cx - 5, cy); ctx.lineTo(cx + 8, cy + 8); }
      else if (b.ic === 'prec') { ctx.rect(cx - 9, cy - 8, 3, 16); ctx.moveTo(cx + 8, cy - 8); ctx.lineTo(cx - 4, cy); ctx.lineTo(cx + 8, cy + 8); }
      else if (b.ic === 'suiv') { ctx.rect(cx + 6, cy - 8, 3, 16); ctx.moveTo(cx - 8, cy - 8); ctx.lineTo(cx + 4, cy); ctx.lineTo(cx - 8, cy + 8); }
      else if (b.ic === 'lire') {
        if (lecture) { ctx.rect(cx - 8, cy - 9, 5, 18); ctx.rect(cx + 3, cy - 9, 5, 18); }
        else { ctx.moveTo(cx - 6, cy - 10); ctx.lineTo(cx + 9, cy); ctx.lineTo(cx - 6, cy + 10); }
      }
      ctx.closePath(); ctx.fill(); ctx.restore();
    }
    function dessinerBarre(e) {
      ctx.fillStyle = 'rgba(4,10,20,.92)'; ctx.fillRect(0, Y - 8, W, HB + 16); ctx.fillStyle = C.cyan; ctx.globalAlpha = .5; ctx.fillRect(0, Y - 8, W, 1.5); ctx.globalAlpha = 1;
      bts.forEach(function (b) {
        var actif = survol === b.id || (b.v && Math.abs(b.v - vit) < 1e-6), col = b.id === 'revoir' ? C.orange : (b.id === 'fermer' ? C.rouge : C.cyan);
        ctx.fillStyle = actif ? B.rgba(col === C.cyan ? '#35e0ff' : col, 0.3) : 'rgba(14,42,71,.8)'; ctx.fillRect(b.x, b.y, b.w, b.h);
        D.rect(ctx, b.x, b.y, b.w, b.h, col, actif ? 2.6 : 1.6);
        if (b.ic) icone(b, C.texte); else B.texte(ctx, b.t, b.x + b.w / 2, b.y + b.h / 2, { ancre: 'center', taille: b.petit ? 12 : 15, gras: true, couleur: C.texte });
      });
      // piste de lecture
      ctx.fillStyle = 'rgba(14,42,71,.9)'; ctx.fillRect(barre.x, barre.y, barre.w, barre.h); D.rect(ctx, barre.x, barre.y, barre.w, barre.h, C.ligne, 1.5);
      var f = B.clamp(t / tFin, 0, 1); ctx.fillStyle = C.cyan; ctx.globalAlpha = .75; ctx.fillRect(barre.x + 1, barre.y + 1, (barre.w - 2) * f, barre.h - 2); ctx.globalAlpha = 1;
      var etiqs = [];
      (rec.evenements || []).forEach(function (ev) {
        var x = barre.x + barre.w * ev.t / tFin, col = ev.nom === 'rupture' ? C.rouge : C.orange;
        D.ligne(ctx, x, barre.y - 5, x, barre.y + barre.h + 5, col, 2.4, true);
        var txt = ev.nom === 'rupture' ? 'rupture' : 'limite élastique';
        etiqs.push({ x: x, col: col, txt: txt, w: txt.length * 6.4 + 8 });
      });
      etiqs.sort(function (a, b) { return a.x - b.x; });
      // étiquettes sur la même rangée : si deux événements sont proches, la première s'écrit vers la gauche de son trait,
      // la suivante vers la droite du sien (pas de chevauchement, et rien ne gêne les repères de la jauge au-dessus)
      var fin = -999;
      etiqs.forEach(function (e, i) {
        var suivant = etiqs[i + 1], precedent = etiqs[i - 1];
        var colleSuivant = suivant && suivant.x - e.x < (e.w + suivant.w) / 2 + 4, collePrecedent = precedent && e.x - precedent.x < (e.w + precedent.w) / 2 + 4;
        var ancre = 'center', x = e.x;
        if (colleSuivant) { ancre = 'right'; x = e.x + 3; }
        else if (collePrecedent) { ancre = 'left'; x = e.x - 3; }
        B.texte(ctx, e.txt, x, barre.y - 11, { ancre: ancre, taille: 11, couleur: e.col, gras: true });
      });
      var hx = barre.x + barre.w * f; ctx.fillStyle = C.texte; ctx.beginPath(); ctx.arc(hx, barre.y + barre.h / 2, 8, 0, 6.3); ctx.fill();
      B.texte(ctx, t.toFixed(2).replace('.', ',') + ' s', barre.x + barre.w / 2, barre.y + barre.h / 2 + 1, { ancre: 'center', taille: 11, mono: true, couleur: C.texte });
    }
    function dessiner() {
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, canvas.width, canvas.height); ctx.fillStyle = '#060e1c'; ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.save(); B.placer(canvas, ctx);
      var titre = 'REPLAY AU RALENTI · ×' + String(vit).replace('.', ',');
      if (mode === 'mecanisme') {
        avancerMeca(t); B.rendreMeca(ctx, rec, mec, t, { verdict: t >= tFin - 0.01, sousTitre: titre });
      } else {
        var e = B.etat(rec, t);
        B.rendre(ctx, rec, e, { etiquettes: true, zones: true, jaugeY: 462, cyBase: 278, echelle: 0.9, sousTitre: titre, pieceZone: rec.pieceCle });
        // résumé de la contrainte (définition du cours) sous la jauge
        var cle = rec.pieces[rec.pieceCle || 0];
        if (cle) D.etiquette(ctx, B.contraintes[cle.contrainte].toUpperCase() + ' : ' + B.definitions[cle.contrainte], W / 2, 123, { ancre: 'c', taille: 13, couleur: C.texte2 });
      }
      dessinerBarre();
      ctx.restore();
    }
    function aller(x) { t = B.clamp(x, 0, tFin); }
    function action(id) {
      if (id === 'lire') { if (t >= tFin - 1e-6) t = 0; lecture = !lecture; }
      else if (id === 'debut') { t = 0; lecture = false; }
      else if (id === 'prec') { lecture = false; aller(t - 1 / 30); }
      else if (id === 'suiv') { lecture = false; aller(t + 1 / 30); }
      else if (id === 'revoir') { t = 0; lecture = true; }
      else if (id === 'fermer') fermer();
      else { var b = bts.filter(function (x) { return x.id === id; })[0]; if (b && b.v) vit = b.v; }
    }
    function surBas(ev) {
      var p = B.pointeur(canvas, ev);
      for (var i = 0; i < bts.length; i++) if (B.dedans(bts[i], p)) { action(bts[i].id); return; }
      if (p.x >= barre.x - 8 && p.x <= barre.x + barre.w + 8 && p.y >= barre.y - 14 && p.y <= barre.y + barre.h + 14) { glisse = true; lecture = false; aller((p.x - barre.x) / barre.w * tFin); }
    }
    function surBouge(ev) {
      var p = B.pointeur(canvas, ev), s = null;
      if (glisse) { aller((p.x - barre.x) / barre.w * tFin); return; }
      bts.forEach(function (b) { if (B.dedans(b, p)) s = b.id; });
      if (s !== survol) { survol = s; canvas.style.cursor = s ? 'pointer' : ''; }
    }
    function surHaut() { glisse = false; }
    function surClavier(ev) {
      if (!vivant) return;
      if (ev.key === ' ') { action('lire'); ev.preventDefault(); }
      else if (ev.key === 'ArrowRight') action('suiv'); else if (ev.key === 'ArrowLeft') action('prec');
    }
    function fermer() {
      if (!vivant) return; vivant = false; cancelAnimationFrame(raf);
      canvas.removeEventListener('mousedown', surBas); canvas.removeEventListener('mousemove', surBouge); window.removeEventListener('mouseup', surHaut); window.removeEventListener('keydown', surClavier);
      canvas.style.cursor = ''; if (o.surFermer) o.surFermer();
    }
    function boucle(now) {
      if (!vivant) return;
      if (!canvas.isConnected) { vivant = false; return; }
      var dt = dernier ? Math.min(0.1, (now - dernier) / 1000) : 0; dernier = now;
      if (lecture && !document.hidden) { t += dt * vit; if (t >= tFin) { t = tFin; lecture = false; } }
      dessiner(); raf = requestAnimationFrame(boucle);
    }
    canvas.addEventListener('mousedown', surBas); canvas.addEventListener('mousemove', surBouge); window.addEventListener('mouseup', surHaut); window.addEventListener('keydown', surClavier);
    dessiner(); raf = requestAnimationFrame(boucle);
    return {
      lire: function () { if (t >= tFin - 1e-6) t = 0; lecture = true; }, pause: function () { lecture = false; }, aller: aller, fermer: fermer,
      vitesse: function (v) { if (v) vit = v; return vit; }, image: function (n) { lecture = false; aller(t + (n || 1) / 30); },
      temps: function () { return t; }, info: function () { return { t: t, tFin: tFin, lecture: lecture, vitesse: vit, actif: vivant }; }
    };
  }
  LM.meca.replay = replay;
})();
