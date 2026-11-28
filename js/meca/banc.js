/* banc.js (C3-2) : le banc d'essai. LM.meca.banc(canvas, config) -> contrôleur.
   Contient aussi le modèle des matériaux et le rendu partagé avec replay.js (LM.meca.banc.rendre, .etat, .preparer).
   Format de config et d'enregistrement : voir js/meca/API.md. Scène logique 960 x 540. */
window.LM = window.LM || {};
LM.meca = LM.meca || {};
(function () {
  var D = LM.meca.dessin, C = D.C, TAU = Math.PI * 2, POLICE = D.POLICE, MONO = D.MONO || 'ui-monospace, Menlo, Consolas, monospace';
  var W = 960, H = 540;

  // ------------------------------------------------------------------ modèle
  // re = limite élastique, rm = résistance à la rupture (en newtons, pièce de référence en traction)
  var MATERIAUX = {
    bois: { nom: 'Bois', re: 900, rm: 1060, souplesse: 0.5, seuil: 0.5, couleur: '#d9a066', coef: { cisaillement: 0.25, compression: 0.9 } },
    acier: { nom: 'Acier', re: 4000, rm: 6000, souplesse: 0.35, seuil: 0.6, couleur: '#9fb3cf' },
    aluminium: { nom: 'Aluminium', re: 1800, rm: 2400, souplesse: 0.55, seuil: 0.5, couleur: '#d6e6f5' },
    plastique: { nom: 'Plastique', re: 500, rm: 700, souplesse: 0.8, seuil: 0.3, couleur: '#6ee7c8', coef: { compression: 0.7 } },
    caoutchouc: { nom: 'Caoutchouc', re: 380, rm: 400, souplesse: 1.4, seuil: 0, couleur: '#ff7aa2', coef: { flexion: 0.4, torsion: 0.3, cisaillement: 0.5 } }
  };
  var COEF = { traction: 1, compression: 0.8, flexion: 0.12, torsion: 0.1, cisaillement: 0.5 };
  var TYPES_PIECE = {
    tige: { contrainte: 'traction', ep: 14 }, cable: { contrainte: 'traction', ep: 6, coef: { compression: 0.02, flexion: 0.02, torsion: 0.05 } },
    ressort: { contrainte: 'compression', ep: 0, souplesse: 1.6, seuil: 0.05 }, poutre: { contrainte: 'flexion', ep: 28 },
    boulon: { contrainte: 'cisaillement', ep: 16 }, glissiere: { contrainte: 'flexion', ep: 20 }
  };
  var NOMS_CONTRAINTE = { traction: 'Traction', compression: 'Compression', flexion: 'Flexion', torsion: 'Torsion', cisaillement: 'Cisaillement' };
  // définitions du cours, mot pour mot
  var DEF_CONTRAINTE = {
    traction: 'Force qui tire sur un corps pour l\'étirer.',
    compression: 'Force qui pousse sur un corps pour l\'écraser.',
    flexion: 'Courbure d\'un objet sous l\'effet d\'une force perpendiculaire.',
    torsion: 'Effet produit lorsque deux forces opposées effectuent un mouvement de rotation.',
    cisaillement: 'Effet produit par deux forces parallèles opposées qui coupent ou déchirent.'
  };
  var COULEUR_CONTRAINTE = { traction: C.orange, compression: C.cyan, flexion: C.jaune, torsion: '#c58bff', cisaillement: '#ff7fbf' };
  var RESULTATS = {
    tient: { mot: 'LA PIÈCE TIENT', couleur: C.vert, def: 'La pièce résiste : aucune déformation visible.', rang: 0 },
    elastique: { mot: 'DÉFORMATION ÉLASTIQUE', couleur: C.cyan, def: 'Le matériau change de forme temporairement et reprend sa forme initiale.', rang: 1 },
    permanente: { mot: 'DÉFORMATION PERMANENTE', couleur: C.orange, def: 'Le matériau reste déformé même après l\'arrêt de la force.', rang: 2 },
    rupture: { mot: 'RUPTURE', couleur: C.rouge, def: 'Le matériau se brise car la force exercée est trop grande.', rang: 3 }
  };
  var SOURCES = { poids: 'Poids', main: 'Main', moteur: 'Moteur', manivelle: 'Manivelle' };

  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function rgba(hex, a) {
    var n = parseInt(hex.slice(1), 16);
    return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')';
  }
  function fmtN(n) { return n >= 1000 ? (n / 1000).toFixed(n >= 10000 ? 0 : 1).replace('.', ',') + ' kN' : Math.round(n) + ' N'; }
  function alea(i, k) { var x = Math.sin(i * 127.1 + (k || 0) * 311.7) * 43758.5453; return x - Math.floor(x); }

  // capacités d'une pièce : { re, rm, souplesse, seuil } (en newtons)
  function capacites(p) {
    var mat = MATERIAUX[p.materiau] || MATERIAUX.acier, tp = TYPES_PIECE[p.type] || {};
    var k = (tp.coef && tp.coef[p.contrainte]) || (mat.coef && mat.coef[p.contrainte]) || COEF[p.contrainte] || 1;
    var taille = p.taille || 1;
    return {
      re: mat.re * k * taille, rm: mat.rm * k * taille,
      souplesse: mat.souplesse * (tp.souplesse || 1), seuil: tp.seuil !== undefined ? tp.seuil : mat.seuil
    };
  }
  function classer(cap, F) { // résultat d'une pièce soumise à une force maximale F
    if (F >= cap.rm) return 'rupture';
    if (F >= cap.re) return 'permanente';
    if (F >= cap.seuil * cap.re && F > 0) return 'elastique';
    return 'tient';
  }
  function force(N, t) { // N : chrono ; F(t)
    if (t <= N.tStop) return N.Fpic * t / N.tStop;
    var d = t - N.tStop;
    if (N.rupture) return Math.max(0, N.Fpic * (1 - d / 0.5));
    if (d <= N.maintien) return N.Fpic;
    return Math.max(0, N.Fpic * (1 - (d - N.maintien) / N.relache));
  }
  function ptPlast(cap, mF) { return mF > cap.re ? 0.6 * Math.sqrt(clamp((Math.min(mF, cap.rm) - cap.re) / Math.max(1, cap.rm - cap.re), 0, 1)) : 0; }

  // état à l'instant t (secondes depuis le début de la montée en charge) : { t, F, mF, u:[...] }
  function etat(rec, t) {
    var N = rec.chrono, F = force(N, t), mF = force(N, Math.min(t, N.tStop)), u = [], i;
    for (i = 0; i < rec.pieces.length; i++) {
      var p = rec.pieces[i], cap = p.cap, tt = t;
      if (p.tRupture !== null && t >= p.tRupture) tt = p.tRupture;
      var Fc = force(N, tt), m = force(N, Math.min(tt, N.tStop));
      var el = cap.souplesse * (m > cap.re ? Fc / m : Fc / cap.re);
      u.push(el + ptPlast(cap, m));
    }
    return { t: t, F: F, mF: mF, u: u };
  }

  // prépare l'enregistrement complet (voir API.md) à partir de la config
  function preparer(cfg) {
    var rec = { version: 1, titre: cfg.titre || 'Banc d\'essai', mode: cfg.mecanisme ? 'mecanisme' : 'pieces', source: cfg.source || 'poids',
      pieces: [], images: [], evenements: [], fps: 30 };
    if (cfg.mecanisme) { return preparerMeca(cfg, rec); }
    var F = cfg.charge && cfg.charge.n !== undefined ? cfg.charge.n : ((cfg.charge && cfg.charge.kg) ? cfg.charge.kg * 9.8 : 100);
    var label = (cfg.charge && cfg.charge.label) || (cfg.charge && cfg.charge.kg ? cfg.charge.kg + ' kg' : fmtN(F));
    rec.charge = { n: F, label: label };
    var dc = cfg.duree || 4, rangMax = -1, pire = 0, tMin = null, i;
    (cfg.pieces || []).forEach(function (src) {
      var tp = TYPES_PIECE[src.type] || {};
      var p = { type: src.type || 'tige', materiau: src.materiau || 'acier', contrainte: src.contrainte || tp.contrainte || 'traction', taille: src.taille || 1, nom: src.nom || '' };
      p.cap = capacites(p);
      p.tRupture = p.cap.rm <= F ? dc * p.cap.rm / F : null;
      if (p.tRupture !== null && (tMin === null || p.tRupture < tMin)) tMin = p.tRupture;
      rec.pieces.push(p);
    });
    var rup = tMin !== null;
    var N = { Dc: dc, Fmax: F, rupture: rup, tStop: rup ? tMin : dc, maintien: 0.6, relache: 1.2 };
    N.Fpic = F * N.tStop / dc;
    N.tFin = N.tStop + (rup ? 0.5 + 1.8 : N.maintien + N.relache + 0.4);
    rec.chrono = N; rec.duree = dc; rec.tFin = N.tFin;
    rec.pieces.forEach(function (p, k) {
      p.resultat = classer(p.cap, N.Fpic);
      if (p.resultat === 'rupture' && p.tRupture === null) p.tRupture = N.tStop;
      if (p.resultat !== 'rupture') p.tRupture = null;
      if (p.cap.re <= N.Fpic && p.cap.re < p.cap.rm) rec.evenements.push({ t: dc * p.cap.re / F, nom: 'limite-elastique', piece: k });
      if (p.tRupture !== null) rec.evenements.push({ t: p.tRupture, nom: 'rupture', piece: k });
      if (RESULTATS[p.resultat].rang > rangMax) { rangMax = RESULTATS[p.resultat].rang; pire = k; }
    });
    rec.evenements.sort(function (a, b) { return a.t - b.t; });
    rec.resultat = rec.pieces.length ? rec.pieces[pire].resultat : 'tient';
    rec.contrainte = rec.pieces.length ? rec.pieces[pire].contrainte : null;
    rec.pieceCle = pire;
    var att = cfg.attendu;
    rec.reussi = att ? [].concat(att).indexOf(rec.resultat) >= 0 : (rec.resultat === 'tient' || rec.resultat === 'elastique');
    for (i = 0; i * 1 / rec.fps <= N.tFin + 1e-9; i++) {
      var e = etat(rec, i / rec.fps);
      rec.images.push({ t: +e.t.toFixed(4), F: +e.F.toFixed(2), u: e.u.map(function (v) { return +v.toFixed(4); }) });
    }
    return rec;
  }
  // mécanisme : on compare le mouvement obtenu au mouvement attendu
  function preparerMeca(cfg, rec) {
    var m = cfg.mecanisme, mc = LM.meca.creer(m.type, m.options || {}), inf = mc.info();
    var att = m.attendu || {}, ok = true, details = [];
    function cmp(nom, attendu, obtenu) { if (attendu === undefined) return; var b = attendu === obtenu; if (!b) ok = false; details.push({ quoi: nom, attendu: attendu, obtenu: obtenu, ok: b }); }
    cmp('entree', att.entree, inf.entree.mouvement); cmp('sortie', att.sortie, inf.sortie.mouvement);
    cmp('nature', att.nature, inf.nature === 'transforme' || inf.nature === 'transmet' ? inf.nature : inf.nature);
    rec.mecanisme = { type: m.type, options: m.options || {}, nom: inf.nom, consigne: m.consigne || '', attendu: att,
      obtenu: { entree: inf.entree.mouvement, sortie: inf.sortie.mouvement, nature: inf.nature, entreeTexte: inf.entree.texte, sortieTexte: inf.sortie.texte },
      details: details, ok: ok };
    rec.duree = cfg.duree || 6; rec.tFin = rec.duree;
    rec.resultat = ok ? 'mouvement-conforme' : 'mouvement-incorrect';
    rec.contrainte = null; rec.reussi = ok;
    return rec;
  }

  // ------------------------------------------------------------------ rendu
  var fondCache = null;
  function dessinerFond(ctx) {
    if (!fondCache) {
      fondCache = document.createElement('canvas'); fondCache.width = W; fondCache.height = H;
      var g = fondCache.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, H);
      gr.addColorStop(0, '#0e2a47'); gr.addColorStop(1, '#091628'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
      for (var x = 0; x <= W; x += 20) { g.strokeStyle = x % 100 === 0 ? 'rgba(53,224,255,0.17)' : 'rgba(53,224,255,0.06)'; g.beginPath(); g.moveTo(x + .5, 0); g.lineTo(x + .5, H); g.stroke(); }
      for (var y = 0; y <= H; y += 20) { g.strokeStyle = y % 100 === 0 ? 'rgba(53,224,255,0.17)' : 'rgba(53,224,255,0.06)'; g.beginPath(); g.moveTo(0, y + .5); g.lineTo(W, y + .5); g.stroke(); }
      var v = g.createRadialGradient(W / 2, H / 2, 200, W / 2, H / 2, 620); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.5)');
      g.fillStyle = v; g.fillRect(0, 0, W, H);
    }
    ctx.drawImage(fondCache, 0, 0);
  }
  function texte(ctx, s, x, y, o) {
    o = o || {}; ctx.save(); ctx.font = (o.gras ? 'bold ' : '') + (o.taille || 16) + 'px ' + (o.mono ? MONO : POLICE);
    ctx.fillStyle = o.couleur || C.texte; ctx.textAlign = o.ancre || 'left'; ctx.textBaseline = o.base || 'middle';
    if (o.espace && ctx.letterSpacing !== undefined) ctx.letterSpacing = o.espace + 'px';
    ctx.fillText(s, x, y); ctx.restore();
  }
  function bandeauTitre(ctx, rec, sous) {
    ctx.fillStyle = 'rgba(6,14,28,0.78)'; ctx.fillRect(0, 0, W, 62);
    ctx.fillStyle = C.cyan; ctx.globalAlpha = 0.6; ctx.fillRect(0, 61, W, 2); ctx.globalAlpha = 1;
    texte(ctx, (sous || 'BANC D\'ESSAI'), 24, 21, { taille: 13, couleur: C.orange, gras: true, espace: 3 });
    texte(ctx, rec.titre, 24, 43, { taille: 22, gras: true });
  }
  function iconeSource(ctx, src, x, y, t, charge) {
    ctx.save(); ctx.translate(x, y);
    var col = C.orange;
    if (src === 'poids') { D.chemin(ctx, [[-16, 12], [-11, -10], [11, -10], [16, 12]], true, col, 2, rgba(col, .18)); D.cercle(ctx, 0, -14, 5, col, 2); texte(ctx, 'kg', 0, 2, { ancre: 'center', taille: 12, gras: true, couleur: col }); }
    else if (src === 'moteur') { D.rect(ctx, -18, -12, 26, 24, col, 2, rgba(col, .18)); D.ligne(ctx, 8, 0, 20, 0, col, 3); ctx.save(); ctx.translate(14, 0); ctx.rotate(t * 6); D.ligne(ctx, -8, 0, 8, 0, C.cyan, 2, true); D.ligne(ctx, 0, -8, 0, 8, C.cyan, 2, true); ctx.restore(); }
    else if (src === 'manivelle') { D.cercle(ctx, 0, 0, 5, col, 2); ctx.save(); ctx.rotate(t * 3); D.ligne(ctx, 0, 0, 18, 0, col, 3); D.cercle(ctx, 18, 0, 4, C.jaune, 2); ctx.restore(); }
    else { D.chemin(ctx, [[-12, 10], [-12, -2], [-8, -12], [-4, -2], [-2, -14], [2, -2], [5, -13], [8, -1], [12, -8], [14, 4], [8, 12]], true, col, 2, rgba(col, .18)); }
    ctx.restore();
  }

  function etiquetteCell(ctx, p, x, y, o) {
    var mat = MATERIAUX[p.materiau] || MATERIAUX.acier;
    texte(ctx, (mat.nom + ' · ' + (p.nom || p.type)).toUpperCase(), x, y, { ancre: 'center', taille: 13, gras: true, couleur: mat.couleur, espace: 1 });
  }

  // --- dessin d'une pièce dans son repère local (centre 0,0 ; ±150) ---
  function corps(ctx, pts, ferme, col, ep, mat) { D.chemin(ctx, pts, ferme, col, ep || 2.2, rgba(col, 0.22)); }
  function eclats(ctx, x, y, age, col, n, graine) {
    if (age < 0) return;
    ctx.save();
    for (var i = 0; i < n; i++) {
      var a = alea(i, graine) * TAU, v = 60 + alea(i, graine + 3) * 190, s = 3 + alea(i, graine + 5) * 5;
      var px = x + Math.cos(a) * v * age, py = y + Math.sin(a) * v * age + 380 * age * age;
      ctx.globalAlpha = clamp(1.3 - age * 0.55, 0, 1); ctx.fillStyle = (i % 3 === 0) ? C.jaune : col; ctx.save(); ctx.translate(px, py); ctx.rotate(age * (alea(i, 9) * 14 - 7));
      ctx.beginPath(); ctx.moveTo(-s, -s * 0.5); ctx.lineTo(s, -s * 0.2); ctx.lineTo(s * 0.4, s * 0.7); ctx.closePath(); ctx.fill(); ctx.restore();
    }
    if (age < 0.25) { ctx.globalAlpha = (0.25 - age) * 4; D.halo(ctx, x, y, 50 + age * 200, 'rgba(255,230,160,0.9)'); }
    ctx.restore();
  }
  function chute(age, g) { return 0.5 * (g || 760) * age * age; }
  function bloc(ctx, x, y, w, h, label) { D.charge(ctx, x - w / 2, y, w, h, label); }
  function fissure(ctx, x, y) { D.chemin(ctx, [[x - 10, y - 8], [x - 3, y - 2], [x - 8, y + 3], [x + 2, y + 8]], false, C.rouge, 2, null); }
  function zigzag(x1, x2, y, n, amp) { var pts = []; for (var i = 0; i <= n; i++) pts.push([x1 + (x2 - x1) * i / n, y + (i % 2 ? amp : -amp)]); return pts; }

  function pieceTraction(ctx, p, u, age, t, mat, ep, charge) {
    var col = mat.couleur, ypiv = -130;
    ctx.fillStyle = 'rgba(6,14,28,.8)'; ctx.fillRect(-70, -152, 140, 22); D.rect(ctx, -70, -152, 140, 22, C.cyan, 2); D.hachures(ctx, -70, -152, 140, 22, 8);
    var long = 150 + u * (p.type === 'ressort' ? 70 : 34), yb = ypiv + long, ym = -20;
    function barre(y1, y2, haut) {
      if (p.type === 'ressort') { D.ressort(ctx, 0, y1, 0, y2, 9, 34, col); return; }
      var e = ep / 2 * (p.type === 'cable' ? 1 : (1 - 0.1 * clamp(u - 0.9, 0, 1)));
      corps(ctx, [[-e, y1], [e, y1], [e, y2], [-e, y2]], true, col, 2.2);
      if (p.type === 'cable') { for (var y = y1; y < y2; y += 8) D.ligne(ctx, -e, y, e, y + 5, rgba(col, 0.7), 1, true); }
      else if (p.type === 'boulon') D.rect(ctx, -e - 6, y1, 2 * e + 12, 8, col, 2, rgba(col, .3));
    }
    if (age < 0) {
      barre(ypiv, yb);
      D.ligne(ctx, -30, ypiv, 30, ypiv, C.cyan, 2, true);
      bloc(ctx, 0, yb, 70, 52, charge); D.chemin(ctx, [[0, yb - 2], [-12, yb + 8], [12, yb + 8]], true, col, 1.6, null);
    } else {
      var ycut = p.type === 'ressort' ? -20 : -20;
      barre(ypiv, ycut);
      D.chemin(ctx, zigzag(-ep / 2 - 2, ep / 2 + 2, ycut, 4, 4), false, C.rouge, 2, null);
      var lim = 148 - (yb + 52 - 0), dy = Math.min(chute(age), Math.max(0, 148 - (yb + 52))), rot = Math.min(0.25, age * 0.4);
      ctx.save(); ctx.translate(0, dy); ctx.translate(0, ycut + 40); ctx.rotate(rot * (alea(3, 1) > .5 ? 1 : -1)); ctx.translate(0, -(ycut + 40));
      barre(ycut + 8, yb); bloc(ctx, 0, yb, 70, 52, charge); ctx.restore();
      eclats(ctx, 0, ycut, age, col, 14, 1);
    }
    D.ligne(ctx, -140, 150, 140, 150, 'rgba(159,179,207,.5)', 1, true);
  }
  function pieceCompression(ctx, p, u, age, t, mat, ep, charge) {
    var col = mat.couleur, sol = 140, hau = 190, raccourci = u * (p.type === 'ressort' ? 80 : 36), top = sol - hau + raccourci;
    D.sol(ctx, -90, sol, 180, 12);
    var e = Math.max(ep, 10) / 2;
    function plateau(y) {
      corps(ctx, [[-62, y - 14], [62, y - 14], [62, y], [-62, y]], true, C.cyan, 2);
      D.rect(ctx, -9, y - 88, 18, 74, C.cyan, 2, 'rgba(53,224,255,.12)'); bloc(ctx, 0, y - 110, 60, 24, charge);
    }
    if (age < 0) {
      if (p.type === 'ressort') D.ressort(ctx, 0, sol, 0, top, 9, 36, col);
      else {
        var b = u * 12, pts = [], k;
        for (k = 0; k <= 10; k++) pts.push([-e - b * Math.sin(Math.PI * k / 10), sol - hau * 0 - (sol - top) * k / 10]);
        for (k = 10; k >= 0; k--) pts.push([e + b * Math.sin(Math.PI * k / 10), sol - (sol - top) * k / 10]);
        corps(ctx, pts, true, col, 2.2);
      }
      plateau(top);
    } else {
      var yb = Math.min(sol - 8, top + chute(age, 520));
      for (var s = 0; s < 4; s++) { // la pièce s'écrase en morceaux
        var dx = (s - 1.5) * 26 * Math.min(1, age * 3), dyy = Math.min(0, -s * 5);
        ctx.save(); ctx.translate(dx, 0); corps(ctx, [[-e, sol - 22 * s - 20 + dyy], [e, sol - 22 * s - 20 + dyy + 4], [e, sol - 22 * s], [-e, sol - 22 * s]], true, col, 2); ctx.restore();
      }
      plateau(yb); eclats(ctx, 0, sol - 60, age, col, 16, 2);
    }
  }
  function pieceFlexion(ctx, p, u, age, t, mat, ep, charge) {
    var col = mat.couleur, ys = 40, ex = 125, th = Math.max(ep, 8), d = u * 55, k;
    function support(x) { D.chemin(ctx, [[x, ys + th / 2], [x - 16, ys + 40], [x + 16, ys + 40]], true, C.cyan, 2, 'rgba(53,224,255,.15)'); D.sol(ctx, x - 24, ys + 40, 48, 8); }
    support(-ex); support(ex);
    function poutre(x1, x2, off) { // courbe y = ys + d (1 - (x/L)^2)
      var top = [], bot = [], n = 18;
      for (k = 0; k <= n; k++) { var x = x1 + (x2 - x1) * k / n, y = ys - d * 0 + d * (1 - Math.pow(x / ex, 2)); top.push([x, y - th / 2]); bot.unshift([x, y + th / 2]); }
      corps(ctx, top.concat(bot), true, col, 2.2);
    }
    if (age < 0) {
      poutre(-ex - 12, ex + 12);
      var yc = ys + d - th / 2; bloc(ctx, 0, yc - 44, 72, 44, charge);
    } else {
      var ang = Math.min(1.0, 2.4 * age * age + age * 0.6), L = ex + 12;
      // moitiés : segments rectilignes qui plongent vers le centre
      [-1, 1].forEach(function (s) {
        ctx.save(); ctx.translate(s * ex, ys); ctx.rotate(-s * ang);
        var lon = ex + 12, pts = s < 0
          ? [[-12, -th / 2], [lon, -th / 2], [lon - 4, 0], [lon + 3, th / 2], [-12, th / 2]]
          : [[12, -th / 2], [-lon, -th / 2], [-lon + 4, 0], [-lon - 3, th / 2], [12, th / 2]];
        corps(ctx, pts, true, col, 2.2); ctx.restore();
      });
      var dy = Math.min(chute(age, 640), 140 - (ys - 44) - 44 + 10);
      bloc(ctx, 0, ys - 44 + dy * 0.7, 72, 44, charge);
      eclats(ctx, 0, ys, age, col, 16, 3);
    }
    D.ligne(ctx, -140, 148, 140, 148, 'rgba(159,179,207,.5)', 1, true);
  }
  function pieceTorsion(ctx, p, u, age, t, mat, ep, charge) {
    var col = mat.couleur, r = Math.max(ep, 12) / 2 + 2, x0 = -135, x1 = 95, phi = u * 1.1, k;
    ctx.fillStyle = 'rgba(6,14,28,.8)'; ctx.fillRect(x0 - 20, -50, 20, 100); D.rect(ctx, x0 - 20, -50, 20, 100, C.cyan, 2); D.hachures(ctx, x0 - 20, -50, 20, 100, 8);
    var xc = age < 0 ? x1 : -25;
    function arbre(xa, xb, cisaille0, cisaille1) {
      corps(ctx, [[xa, -r], [xb, -r], [xb, r], [xa, r]], true, col, 2.2);
      for (var s = 0; s <= 10; s++) {
        var xx = xa + (xb - xa) * s / 10, f = (xx - x0) / (x1 - x0), sh = u * 20 * f;
        D.ligne(ctx, xx + sh, -r, xx - sh, r, rgba(C.texte, 0.6), 1.5, true);
      }
    }
    if (age < 0) {
      arbre(x0, x1);
      D.rect(ctx, x1, -r - 4, 10, 2 * r + 8, C.cyan, 2, C.metal);
      var tip = -48 * Math.cos(phi);
      D.ligne(ctx, x1 + 5, 0, x1 + 5, tip, C.orange, 4); D.cercle(ctx, x1 + 5, tip, 6, C.orange, 2, 'rgba(255,138,61,.3)');
    } else {
      arbre(x0, xc);
      D.chemin(ctx, zigzag(xc - 4, xc + 4, 0, 1, 0).concat([[xc + 6, r], [xc - 6, -r]]), false, C.rouge, 2, null);
      var dx = Math.min(70, age * 110), rot = Math.min(0.5, age * 0.9);
      ctx.save(); ctx.translate(dx, Math.min(40, chute(age, 300) * 0.4)); ctx.rotate(rot);
      corps(ctx, [[xc + 14, -r], [x1, -r], [x1, r], [xc + 14, r], [xc + 8, 0]], true, col, 2.2);
      D.rect(ctx, x1, -r - 4, 10, 2 * r + 8, C.cyan, 2, C.metal); D.ligne(ctx, x1 + 5, 0, x1 + 5, -40, C.orange, 4);
      ctx.restore(); eclats(ctx, xc, 0, age, col, 14, 4);
    }
    // vue de bout : montre l'angle de torsion
    var cx = 70, cy = -100, rr = 26;
    D.cercle(ctx, cx, cy, rr, C.texte2, 1.5, 'rgba(8,20,38,.6)'); D.ligne(ctx, cx, cy - rr, cx, cy + rr, 'rgba(159,179,207,.35)', 1, true);
    var ang0 = age < 0 ? phi : phi + age * 3;
    D.ligne(ctx, cx, cy, cx + Math.sin(ang0) * rr, cy - Math.cos(ang0) * rr, C.orange, 3);
    texte(ctx, 'vue de bout', cx, cy + rr + 12, { ancre: 'center', taille: 11, couleur: C.texte2 });
  }
  function pieceCisaillement(ctx, p, u, age, t, mat, ep, charge) {
    var col = mat.couleur, s = u * 11, e = Math.max(ep, 12) / 2, k;
    var xa = -100, xb = 30, xa2 = -30, xb2 = 100, ya = -24, yb = 0, ya2 = 0, yb2 = 24;
    var sa = -s, sb = s, flyA = 0, flyB = 0;
    if (age >= 0) { sa = -10; sb = 10; flyB = Math.min(70, age * 120); flyA = -flyB; }
    ctx.save(); ctx.translate(flyA, 0); corps(ctx, [[xa + sa, ya], [xb + sa, ya], [xb + sa, yb], [xa + sa, yb]], true, C.cyan, 2); ctx.restore();
    ctx.save(); ctx.translate(flyB, 0); corps(ctx, [[xa2 + sb, ya2], [xb2 + sb, ya2], [xb2 + sb, yb2], [xa2 + sb, yb2]], true, C.cyan, 2); ctx.restore();
    var bt = -36, bb = 36;
    // boulon (rivet) : moitié haute suit la plaque haute, moitié basse suit la plaque basse
    ctx.save(); ctx.translate(flyA, 0);
    corps(ctx, [[-e + sa, bt], [e + sa, bt], [e + sa * 0.3, 0], [-e + sa * 0.3, 0]], true, col, 2.2); D.rect(ctx, -e - 7 + sa, bt - 8, 2 * e + 14, 8, col, 2, rgba(col, .35)); ctx.restore();
    ctx.save(); ctx.translate(flyB, 0);
    corps(ctx, [[-e + sb * 0.3, 0], [e + sb * 0.3, 0], [e + sb, bb], [-e + sb, bb]], true, col, 2.2); D.rect(ctx, -e - 7 + sb, bb, 2 * e + 14, 8, col, 2, rgba(col, .35)); ctx.restore();
    if (age >= 0) eclats(ctx, 0, 0, age, col, 12, 5);
    else if (u > 0.8) D.etincelles(ctx, 0, 0, t, C.jaune, 4);
    D.ligne(ctx, -140, 120, 140, 120, 'rgba(159,179,207,.0)', 1, true);
  }
  var DESSIN_PIECE = { traction: pieceTraction, compression: pieceCompression, flexion: pieceFlexion, torsion: pieceTorsion, cisaillement: pieceCisaillement };

  // flèches de forces (repère local). g = intensité 0..1. riche : étiquettes + animation.
  function fleches(ctx, contrainte, g, t, riche, nomF) {
    var col = COULEUR_CONTRAINTE[contrainte] || C.jaune, L = 18 + 46 * g, pul = riche ? Math.sin(t * 7) * 4 * g : 0;
    function F(x, y, dx, dy) { D.flecheForce(ctx, x, y, dx, dy, null, col); }
    function lab(s, x, y, ancre) { if (riche) D.etiquette(ctx, s, x, y, { couleur: col, ancre: ancre || 'g', taille: 12, gras: true }); }
    if (contrainte === 'traction') { F(58, -10, 0, -L - pul); F(58, -10, 0, L + pul); lab('FORCE ↑', 70, -48 - pul); lab('FORCE ↓', 70, 40 + L); }
    else if (contrainte === 'compression') { F(60, -75 - L - pul, 0, L + pul); F(60, 55 + L + pul, 0, -L - pul); lab('FORCE ↓', 76, -75 - L / 2); lab('FORCE ↑', 76, 55 + L / 2); }
    else if (contrainte === 'flexion') { F(0, -52 - L - pul, 0, L + pul); F(-125, 92 + L + pul, 0, -L - pul); F(125, 92 + L + pul, 0, -L - pul); lab('FORCE', 14, -52 - L / 2 - 6); lab('APPUI', -125, 100 + L + 10, 'c'); lab('APPUI', 125, 100 + L + 10, 'c'); }
    else if (contrainte === 'torsion') {
      var a = t * 3.2;
      [[-70, 1], [65, -1]].forEach(function (c) {
        ctx.save(); ctx.translate(c[0], 0); ctx.scale(0.42, 1);
        D.flecheArc(ctx, 0, 0, 38, a * c[1] + 0.3, a * c[1] + 0.3 + c[1] * (1.6 + 2 * g), col, null, { ep: 4, tete: 14 });
        ctx.restore();
      });
      lab('ROTATION ↻', -70, -58, 'c'); lab('ROTATION ↺', 65, 58, 'c');
    } else if (contrainte === 'cisaillement') { F(-105, -12, -L - pul, 0); F(105, 12, L + pul, 0); lab('FORCE ←', -105, -36, 'c'); lab('FORCE →', 105, 36, 'c'); }
  }

  function agePiece(rec, i, t) { var p = rec.pieces[i]; return (p.tRupture !== null && t >= p.tRupture) ? t - p.tRupture : -1; }

  // libellé de conséquence d'une pièce à l'instant t (pour le replay et le banc)
  function consequence(rec, i, e) {
    var p = rec.pieces[i], cap = p.cap, age = agePiece(rec, i, e.t);
    if (age >= 0) return { mot: 'RUPTURE', couleur: C.rouge };
    var charge = e.F > e.mF * 0.985 && e.t <= rec.chrono.tStop + 1e-6, mF = Math.min(e.mF, cap.rm);
    if (e.F < 0.5 && mF < 0.5) return { mot: 'AU REPOS', couleur: C.texte2 };
    if (mF >= cap.re) return charge ? { mot: 'LIMITE ÉLASTIQUE DÉPASSÉE', couleur: C.orange } : { mot: 'DÉFORMATION PERMANENTE', couleur: C.orange };
    if (mF < cap.seuil * cap.re) return { mot: 'LA PIÈCE RÉSISTE', couleur: C.vert };
    return charge ? { mot: 'DÉFORMATION ÉLASTIQUE', couleur: C.cyan } : { mot: 'ÉLASTIQUE : RETOUR À LA FORME', couleur: C.cyan };
  }

  function jauge(ctx, rec, e, y, o) {
    var x = 200, w = 560, h = 16, N = rec.chrono, max = N.Fmax * 1.04;
    texte(ctx, 'FORCE', x - 12, y + h / 2, { ancre: 'right', taille: 13, gras: true, couleur: C.texte2, espace: 2 });
    ctx.fillStyle = 'rgba(6,14,28,.85)'; ctx.fillRect(x, y, w, h); D.rect(ctx, x, y, w, h, C.ligne, 1.5);
    var f = clamp(e.F / max, 0, 1);
    var gr = ctx.createLinearGradient(x, 0, x + w, 0); gr.addColorStop(0, C.cyan); gr.addColorStop(1, C.orange);
    ctx.fillStyle = gr; ctx.fillRect(x + 1, y + 1, (w - 2) * f, h - 2);
    if (o.zones) { // repères de la pièce clé : limite élastique et rupture
      var p = rec.pieces[o.pieceZone || 0];
      [['élastique', p.cap.re, C.orange], ['rupture', p.cap.rm, C.rouge]].forEach(function (z) {
        if (z[1] > max) return; var zx = x + w * z[1] / max;
        D.ligne(ctx, zx, y - 4, zx, y + h + 4, z[2], 2, true); texte(ctx, z[0], zx, y + h + 12, { ancre: 'center', taille: 11, couleur: z[2], gras: true });
      });
    }
    texte(ctx, fmtN(e.F), x + w + 14, y + h / 2, { taille: 18, gras: true, mono: true, couleur: C.jaune });
  }

  // image complète du banc à l'état e (calculé par etat). o : { etiquettes, zones, jaugeY, sousTitre, pieceZone, temps }
  function rendre(ctx, rec, e, o) {
    o = o || {}; var tt = o.temps !== undefined ? o.temps : e.t, n = rec.pieces.length, i;
    dessinerFond(ctx); bandeauTitre(ctx, rec, o.sousTitre);
    // secousse d'écran à la rupture
    var shake = 0;
    for (i = 0; i < n; i++) { var ag = agePiece(rec, i, e.t); if (ag >= 0 && ag < 0.5) shake = Math.max(shake, (0.5 - ag) * 22); }
    ctx.save();
    if (shake > 0 && !o.sansSecousse && !(LM.animReduites && LM.animReduites())) ctx.translate(Math.sin(e.t * 95) * shake, Math.cos(e.t * 83) * shake);
    var sc = (n === 1 ? 1.1 : (n === 2 ? 0.95 : 0.85)) * (o.echelle || 1), cw = n === 1 ? 0 : Math.min(330, 880 / n);
    var chargeTxt = rec.charge.label, g = clamp(e.F / rec.chrono.Fmax, 0, 1);
    for (i = 0; i < n; i++) {
      var p = rec.pieces[i], mat = MATERIAUX[p.materiau] || MATERIAUX.acier, cx = W / 2 + (i - (n - 1) / 2) * cw, cy = o.cyBase || 268, age = agePiece(rec, i, e.t);
      ctx.save(); ctx.translate(cx, cy); ctx.scale(sc, sc);
      ctx.save(); ctx.beginPath(); ctx.rect(-170, -165, 340, 330); ctx.clip();
      (DESSIN_PIECE[p.contrainte] || pieceTraction)(ctx, p, e.u[i], age, tt, mat, (TYPES_PIECE[p.type] || { ep: 14 }).ep, chargeTxt);
      if (g > 0.01 && (age < 0.6)) fleches(ctx, p.contrainte, g, tt, !!o.etiquettes);
      ctx.restore(); ctx.restore();
      var yEt = cy + 168 * sc + 6;
      etiquetteCell(ctx, p, cx, Math.min(yEt, o.maxLabelY || 442), o);
      var col = COULEUR_CONTRAINTE[p.contrainte];
      texte(ctx, NOMS_CONTRAINTE[p.contrainte].toUpperCase(), cx, 82, { ancre: 'center', taille: 15, gras: true, couleur: col, espace: 3 });
      if (o.etiquettes) { var cq = consequence(rec, i, e); texte(ctx, cq.mot, cx, 104, { ancre: 'center', taille: 15, gras: true, couleur: cq.couleur }); }
    }
    ctx.restore();
    iconeSource(ctx, rec.source, 900, 31, tt, rec.charge.label);
    texte(ctx, (SOURCES[rec.source] || 'Source').toUpperCase() + ' · ' + rec.charge.label, 868, 31, { ancre: 'right', taille: 13, gras: true, couleur: C.orange, espace: 1 });
    if (!o.sansJauge) jauge(ctx, rec, e, o.jaugeY || 482, o);
  }

  // ------------------------------------------------------------------ rendu d'un mécanisme au banc
  function rendreMeca(ctx, rec, m, tt, o) {
    o = o || {};
    dessinerFond(ctx); bandeauTitre(ctx, rec, o.sousTitre);
    var s = o.verdict ? 0.9 : 1.2, ox = (W - 400 * s) / 2, oy = o.verdict ? 66 : 74;
    ctx.save(); ctx.translate(ox, oy); ctx.scale(s, s); m.dessiner(ctx); ctx.restore();
    D.rect(ctx, ox, oy, 400 * s, 300 * s, C.ligne, 2);
    var M = rec.mecanisme, att = M.attendu, y = 470;
    // panneau gauche : ce qu'il fallait ; panneau droit : ce qui est obtenu
    function mot(x) { return x === 'translation' ? 'TRANSLATION' : (x === 'rotation' ? 'ROTATION' : (x === 'hélicoïdal' ? 'HÉLICOÏDAL' : String(x || '').toUpperCase())); }
    ctx.fillStyle = 'rgba(6,14,28,.82)'; ctx.fillRect(18, 90, 190, 150); D.rect(ctx, 18, 90, 190, 150, C.orange, 1.5);
    texte(ctx, 'IL FALLAIT', 30, 108, { taille: 13, gras: true, couleur: C.orange, espace: 2 });
    texte(ctx, att.entree ? 'Entrée : ' + mot(att.entree) : 'Entrée : libre', 30, 140, { taille: 15 });
    texte(ctx, att.sortie ? 'Sortie : ' + mot(att.sortie) : 'Sortie : libre', 30, 168, { taille: 15 });
    if (att.nature) texte(ctx, att.nature === 'transforme' ? 'Il faut TRANSFORMER' : 'Il faut TRANSMETTRE', 30, 200, { taille: 13, couleur: C.texte2 });
    ctx.fillStyle = 'rgba(6,14,28,.82)'; ctx.fillRect(752, 90, 190, 150); D.rect(ctx, 752, 90, 190, 150, C.cyan, 1.5);
    texte(ctx, 'LA PIÈCE FAIT', 764, 108, { taille: 13, gras: true, couleur: C.cyan, espace: 2 });
    texte(ctx, 'Entrée : ' + mot(M.obtenu.entree), 764, 140, { taille: 15 });
    texte(ctx, 'Sortie : ' + mot(M.obtenu.sortie), 764, 168, { taille: 15 });
    texte(ctx, M.obtenu.nature === 'transforme' ? 'Elle TRANSFORME' : (M.obtenu.nature === 'transmet' ? 'Elle TRANSMET' : 'Machine simple'), 764, 200, { taille: 13, couleur: C.texte2 });
    if (o.verdict) { // coches OK / ÉCHEC
      M.details.forEach(function (d, k) {
        var yy = k === 0 ? 140 : 168; if (d.quoi === 'nature') yy = 200;
        texte(ctx, d.ok ? '✔' : '✘', 726, yy, { ancre: 'center', taille: 22, gras: true, couleur: d.ok ? C.vert : C.rouge });
      });
    }
    // jauge de puissance : s'allume tant que le mécanisme tourne
    if (o.verdict && !o.avecJauge) return;
    var pw = clamp(tt / 1.2, 0, 1), x = 200, w = 560;
    texte(ctx, 'PUISSANCE', x - 12, y + 8, { ancre: 'right', taille: 13, gras: true, couleur: C.texte2, espace: 2 });
    ctx.fillStyle = 'rgba(6,14,28,.85)'; ctx.fillRect(x, y, w, 16); D.rect(ctx, x, y, w, 16, C.ligne, 1.5);
    var gr = ctx.createLinearGradient(x, 0, x + w, 0); gr.addColorStop(0, C.cyan); gr.addColorStop(1, C.orange); ctx.fillStyle = gr; ctx.fillRect(x + 1, y + 1, (w - 2) * pw, 14);
    texte(ctx, Math.round(pw * 100) + ' %', x + w + 14, y + 8, { taille: 18, gras: true, mono: true, couleur: C.jaune });
    if (M.consigne && !o.verdict) texte(ctx, M.consigne, W / 2, 452, { ancre: 'center', taille: 15, couleur: C.texte2 });
  }

  // ------------------------------------------------------------------ banque de coordonnées souris
  function pointeur(canvas, ev) {
    var r = canvas.getBoundingClientRect(), s = Math.min(canvas.width / W, canvas.height / H);
    var px = (ev.clientX - r.left) * canvas.width / r.width, py = (ev.clientY - r.top) * canvas.height / r.height;
    return { x: (px - (canvas.width - W * s) / 2) / s, y: (py - (canvas.height - H * s) / 2) / s };
  }
  function placer(canvas, ctx) {
    var s = Math.min(canvas.width / W, canvas.height / H);
    ctx.setTransform(s, 0, 0, s, (canvas.width - W * s) / 2, (canvas.height - H * s) / 2);
    ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip();
  }
  function bouton(ctx, b, survol, t) {
    ctx.save(); ctx.fillStyle = survol ? rgba(b.couleur, 0.38) : 'rgba(6,14,28,.88)'; ctx.fillRect(b.x, b.y, b.w, b.h);
    D.rect(ctx, b.x, b.y, b.w, b.h, b.couleur, survol ? 3 : 2);
    texte(ctx, b.texte, b.x + b.w / 2, b.y + b.h / 2, { ancre: 'center', taille: b.taille || 16, gras: true, couleur: C.texte, espace: 1 }); ctx.restore();
  }
  function dedans(b, p) { return p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h; }

  function bandeauResultat(ctx, rec, anim, boutons) {
    var R, mot, def, couleur, sous;
    if (rec.mode === 'mecanisme') {
      var ok = rec.mecanisme.ok; couleur = ok ? C.vert : C.rouge; mot = ok ? 'TEST RÉUSSI : MOUVEMENT CONFORME' : 'ÉCHEC : MOUVEMENT INCORRECT';
      var d = rec.mecanisme.details.filter(function (x) { return !x.ok; })[0];
      def = ok ? 'Le mécanisme fait bien ce qui était demandé.' : (d ? 'Il fallait ' + (d.quoi === 'sortie' ? 'une sortie en ' : (d.quoi === 'entree' ? 'une entrée en ' : '')) + d.attendu + ' : le mécanisme donne ' + d.obtenu + '.' : 'Le mouvement obtenu ne correspond pas à celui qui était demandé.');
      sous = '';
    } else {
      R = RESULTATS[rec.resultat]; couleur = R.couleur; mot = R.mot; def = R.def;
      sous = rec.contrainte ? 'CONTRAINTE : ' + NOMS_CONTRAINTE[rec.contrainte].toUpperCase() + '  ·  ' + DEF_CONTRAINTE[rec.contrainte] : '';
    }
    var k = clamp(anim, 0, 1), ease = 1 - Math.pow(1 - k, 3), h = 98, y = 346;
    ctx.save();
    ctx.globalAlpha = 0.9 * ease; ctx.fillStyle = 'rgba(4,10,20,.9)'; ctx.fillRect(0, y + (1 - ease) * 40, W, h);
    ctx.globalAlpha = ease; ctx.fillStyle = couleur; ctx.fillRect(0, y + (1 - ease) * 40, W, 4); ctx.fillRect(0, y + (1 - ease) * 40 + h - 4, W, 4);
    ctx.translate((1 - ease) * -140, (1 - ease) * 40);
    D.halo(ctx, W / 2, y + 40, 300, rgba(couleur, 0.32));
    texte(ctx, mot, W / 2, y + 32, { ancre: 'center', taille: 36, gras: true, couleur: couleur, espace: 3 });
    texte(ctx, def, W / 2, y + 62, { ancre: 'center', taille: 16 });
    if (sous) texte(ctx, sous, W / 2, y + 83, { ancre: 'center', taille: 12, couleur: C.texte2 });
    ctx.restore();
  }

  // ------------------------------------------------------------------ le banc
  function banc(canvas, config) {
    var cfg = config || {}; if (cfg.pieces && !cfg.mecanisme && !Array.isArray(cfg.pieces) && typeof cfg.pieces === 'object') { var cc = {}; for (var kk in cfg) cc[kk] = cfg[kk]; var pm = cfg.pieces; delete cc.pieces; for (var k2 in pm) cc[k2] = pm[k2]; cfg = cc; }   // config complète passée par deroule.js : banc:{pieces:{titre,charge,pieces:[…]}} ou mécanisme   // test d'étage : banc:{mecanisme:{…}} passé comme pieces par deroule.js
    var ctx = canvas.getContext('2d'), rec = preparer(cfg), vit = cfg.vitesse || 1;
    var phase = 'attente', t0 = 0, tTest = 0, tVerdict = 0, finAppelee = false, vivant = true, raf = 0, dernier = 0, bts = [], survol = null, mec = null, tCompte = 0;
    var COMPTE = [['3', 0.8], ['2', 0.8], ['1', 0.8], ['TEST !', 0.7]], dureeCompte = 3.1, dec = 0, rejouant = false;
    var sonCompte = -1, sonRupture = false, sonFin = false, rep = null;
    if (rec.mode === 'mecanisme') mec = LM.meca.creer(cfg.mecanisme.type, (function (o) { var c = {}; for (var k in o) c[k] = o[k]; c.fond = false; return c; })(cfg.mecanisme.options || {}));

    function son(n) { try { if (LM.audio && LM.audio.jouer) LM.audio.jouer(n); } catch (e) { } }
    function etatCourant() { return etat(rec, clamp(tTest, 0, rec.tFin)); }
    function boutonsVerdict() {
      if (cfg.boutons === false) return [];
      return [{ id: 'revoir', texte: rec.mode === 'mecanisme' ? 'REVOIR' : 'REVOIR AU RALENTI', x: W / 2 - 250, y: 452, w: 240, h: 44, couleur: C.cyan },
              { id: 'refaire', texte: 'REFAIRE LE TEST', x: W / 2 + 10, y: 452, w: 240, h: 44, couleur: C.orange }];
    }
    function demarrer() {
      if (phase !== 'attente' && phase !== 'verdict') return;
      finAppelee = false; sonRupture = false; sonFin = false; sonCompte = -1; tTest = 0; tCompte = 0; tVerdict = 0; bts = [];
      if (rec.mode === 'mecanisme') mec = LM.meca.creer(cfg.mecanisme.type, (function (o) { var c = {}; for (var k in o) c[k] = o[k]; c.fond = false; return c; })(cfg.mecanisme.options || {}));
      phase = 'compte';
    }
    function image(dt) {
      if (phase === 'attente') { /* image fixe au repos */ }
      else if (phase === 'compte') {
        tCompte += dt; var cum = 0, k;
        for (k = 0; k < COMPTE.length; k++) { cum += COMPTE[k][1]; if (tCompte < cum) break; }
        if (k !== sonCompte && k < COMPTE.length) { sonCompte = k; son(k === 3 ? 'dzing' : 'tic'); }
        if (tCompte >= dureeCompte + 0.05) { phase = 'test'; tTest = 0; }
      } else if (phase === 'test') {
        tTest += dt;
        if (rec.mode === 'mecanisme') { mec.maj(dt * clamp(tTest / 1.2, 0.05, 1)); }
        else {
          var N = rec.chrono;
          if (N.rupture && !sonRupture && tTest >= N.tStop) { sonRupture = true; son('casse'); }
        }
        if (tTest >= rec.tFin) { phase = 'verdict'; tVerdict = 0; bts = boutonsVerdict(); }
      } else if (phase === 'verdict') {
        tVerdict += dt;
        if (rec.mode === 'mecanisme') mec.maj(dt);
        if (!sonFin && tVerdict > 0.25) { sonFin = true; son(rec.reussi ? 'ok' : 'erreur'); }
        if (!finAppelee && tVerdict > 0.6) {
          finAppelee = true;
          if (cfg.surFin) { try { cfg.surFin({ ok: rec.reussi, reussi: rec.reussi, resultat: rec.resultat, contrainte: rec.contrainte, enregistrement: rec }); } catch (err) { if (window.console) console.error(err); } }
        }
      }
    }
    function dessiner() {
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, canvas.width, canvas.height); ctx.fillStyle = '#060e1c'; ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.save(); placer(canvas, ctx);
      if (rec.mode === 'mecanisme') {
        rendreMeca(ctx, rec, mec, phase === 'verdict' ? 9 : tTest, { verdict: phase === 'verdict' });
      } else {
        var e = phase === 'verdict' ? etat(rec, rec.tFin) : (phase === 'test' ? etatCourant() : etat(rec, 0));
        var v = phase === 'verdict'; rendre(ctx, rec, e, { temps: phase === 'test' || v ? tTest : tCompte, etiquettes: false, echelle: v ? 0.76 : 1, cyBase: v ? 208 : 268, sansJauge: v, maxLabelY: 336 });
      }
      if (phase === 'attente') {
        ctx.fillStyle = 'rgba(4,10,20,.55)'; ctx.fillRect(0, 0, W, H);
        texte(ctx, 'PRÊT POUR LE TEST', W / 2, 250, { ancre: 'center', taille: 34, gras: true, couleur: C.cyan, espace: 3 });
        texte(ctx, 'Clique pour lancer', W / 2, 292, { ancre: 'center', taille: 17, couleur: C.texte2 });
      } else if (phase === 'compte') {
        var cum = 0, k, loc = 0;
        for (k = 0; k < COMPTE.length; k++) { if (tCompte < cum + COMPTE[k][1]) { loc = (tCompte - cum) / COMPTE[k][1]; break; } cum += COMPTE[k][1]; }
        k = Math.min(k, 3); var last = k === 3, sc = 1 + (1 - loc) * 0.9;
        ctx.fillStyle = 'rgba(4,10,20,' + (last ? 0.2 : 0.45) + ')'; ctx.fillRect(0, 0, W, H);
        ctx.save(); ctx.translate(W / 2, 262); ctx.scale(sc, sc); ctx.globalAlpha = clamp(1.25 - loc * 0.5, 0, 1);
        texte(ctx, COMPTE[k][0], 0, 0, { ancre: 'center', taille: last ? 96 : 150, gras: true, couleur: last ? C.orange : C.cyan, espace: 4 });
        ctx.restore();
      } else if (phase === 'test') {
        if (tTest < 0.5) { ctx.globalAlpha = 1 - tTest * 2; texte(ctx, 'TEST !', W / 2, 262, { ancre: 'center', taille: 96, gras: true, couleur: C.orange }); ctx.globalAlpha = 1; }
      } else if (phase === 'verdict') {
        bandeauResultat(ctx, rec, tVerdict * 2.2);
        if (tVerdict > 0.5) bts.forEach(function (b) { bouton(ctx, b, survol === b.id, tVerdict); });
      }
      ctx.restore();
    }
    function boucle(now) {
      if (!vivant) return;
      if (!canvas.isConnected) { vivant = false; return; }
      var dt = dernier ? Math.min(0.1, (now - dernier) / 1000) : 0; dernier = now;
      if (!document.hidden && !rejouant) { image(dt * vit); dessiner(); }
      raf = requestAnimationFrame(boucle);
    }
    function surClic(ev) {
      if (rejouant) return;
      var p = pointeur(canvas, ev);
      if (phase === 'attente') { demarrer(); return; }
      if (phase === 'verdict' && tVerdict > 0.5) for (var i = 0; i < bts.length; i++) if (dedans(bts[i], p)) { son('clic'); action(bts[i].id); return; }
    }
    function surMouvement(ev) {
      var p = pointeur(canvas, ev), s = null;
      if (phase === 'verdict') bts.forEach(function (b) { if (dedans(b, p)) s = b.id; });
      if (phase === 'attente') s = 'x';
      if (s !== survol) { survol = s; canvas.style.cursor = s ? 'pointer' : ''; }
    }
    function action(id) {
      if (id === 'refaire') { phase = 'attente'; demarrer(); }
      else if (id === 'revoir') revoir();
    }
    function revoir() {
      if (!LM.meca.replay) return;
      rejouant = true;
      rep = LM.meca.replay(canvas, rec, { surFermer: function () { rejouant = false; dernier = 0; } });
    }
    canvas.addEventListener('click', surClic); canvas.addEventListener('mousemove', surMouvement);
    var ctrl = {
      demarrer: demarrer, revoir: revoir, replay: function () { return rep; },
      arreter: function () { vivant = false; cancelAnimationFrame(raf); canvas.removeEventListener('click', surClic); canvas.removeEventListener('mousemove', surMouvement); },
      enregistrement: function () { return rec; },
      phase: function () { return phase; },
      info: function () { return { phase: phase, t: tTest, tFin: rec.tFin, resultat: rec.resultat, reussi: rec.reussi, rejoue: rejouant }; },
      resultat: function () { return { reussi: rec.reussi, resultat: rec.resultat, contrainte: rec.contrainte, enregistrement: rec }; }
    };
    if (cfg.auto !== false) { setTimeout(function () { if (vivant) demarrer(); }, 500 / vit); }
    dessiner(); raf = requestAnimationFrame(boucle);
    return ctrl;
  }

  banc.materiaux = MATERIAUX; banc.resultats = RESULTATS; banc.contraintes = NOMS_CONTRAINTE; banc.definitions = DEF_CONTRAINTE; banc.couleurs = COULEUR_CONTRAINTE;
  banc.preparer = preparer; banc.etat = etat; banc.rendre = rendre; banc.rendreMeca = rendreMeca; banc.capacites = capacites; banc.classer = classer;
  banc.agePiece = agePiece; banc.consequence = consequence; banc.pointeur = pointeur; banc.placer = placer; banc.bouton = bouton; banc.dedans = dedans; banc.texte = texte;
  banc.bandeauResultat = bandeauResultat; banc.dessinerFond = dessinerFond; banc.W = W; banc.H = H; banc.rgba = rgba; banc.clamp = clamp; banc.fmtN = fmtN;
  LM.meca.banc = banc;
})();
