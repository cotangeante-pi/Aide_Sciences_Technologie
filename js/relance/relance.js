/* relance.js : LA RELANCE FINALE (C2). Écran `relance`.
   La fête de la ville, la bille qui traverse les 6 étages, les pannes surprises (questions de LM.savoir),
   le feu d'artifice, le score, la fin de l'histoire et les crédits.
   Règle §9 : aucune question n'est affichée avec sa réponse ; la définition du cours vient APRÈS l'erreur. */
window.LM = window.LM || {};
(function () {
  'use strict';
  var FW = 1400, FH = 220, TOP = 130, NB = 6, SOLY = TOP + NB * FH;
  var COUL = ['#35e0ff', '#ff8a3d', '#3dff9a', '#ffd23d', '#ff5fc8', '#b48cff'];
  var NOMS = ['Le quai de chargement', 'La presse', 'Le bras articulé', 'La chaîne de montage', 'La centrale', 'La salle des engrenages'];
  var CHAPS = [[1, 2], [3], [4, 9], [5, 6, 7], [8], [10, 11]];
  var MECA = ['plan-incline', 'levier', 'poulie', 'chaine', 'courroie', 'engrenages'];
  var MOTS_ETAGE = [
    'Départ de la bille ! Le quai est en marche.', 'La presse : tout le monde retient son souffle.', 'Le bras articulé ! Regarde-le bouger.',
    'La chaîne de montage tourne comme prévu.', 'La centrale : ça sent l\'énergie.', 'Dernier étage : les engrenages !'
  ];
  var TEMPS_QUESTION = 20, VITESSE = 340, TAU = Math.PI * 2;
  var D = null;

  function el(t, c, x) { return LM.el(t, c, x); }
  function son(n) { try { LM.audio.jouer(n); } catch (e) {} }
  function infoEtage(i) {
    var d = null; try { d = LM.profil && LM.profil.etage && LM.profil.etage(i + 1); } catch (e) { d = null; }
    return { nom: (d && d.nom) || NOMS[i], couleur: (d && d.couleur) || COUL[i], chapitres: (d && d.chapitres) || CHAPS[i] };
  }
  function melanger(t) { t = t.slice(); for (var i = t.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), x = t[i]; t[i] = t[j]; t[j] = x; } return t; }
  function mmss(s) { s = Math.max(0, Math.round(s)); var m = Math.floor(s / 60), r = s % 60; return m + ':' + (r < 10 ? '0' : '') + r; }
  function rgba(h, a) { var v = h.replace('#', ''); return 'rgba(' + parseInt(v.substr(0, 2), 16) + ',' + parseInt(v.substr(2, 2), 16) + ',' + parseInt(v.substr(4, 2), 16) + ',' + a + ')'; }
  function melHex(a, b, t) { function h(x) { x = x.replace('#', ''); return [parseInt(x.substr(0, 2), 16), parseInt(x.substr(2, 2), 16), parseInt(x.substr(4, 2), 16)]; } var A = h(a), B = h(b), r = '#'; for (var i = 0; i < 3; i++) { var v = Math.round(A[i] + (B[i] - A[i]) * t); r += (v < 16 ? '0' : '') + v.toString(16); } return r; }
  var LUEURS = {};
  function lueur(col) {
    if (LUEURS[col]) return LUEURS[col];
    var cv = document.createElement('canvas'); cv.width = cv.height = 48; var x = cv.getContext('2d');
    var g = x.createRadialGradient(24, 24, 1, 24, 24, 24); g.addColorStop(0, rgba(col, 1)); g.addColorStop(.25, rgba(col, .55)); g.addColorStop(1, rgba(col, 0));
    x.fillStyle = g; x.fillRect(0, 0, 48, 48); LUEURS[col] = cv; return cv;
  }
  function lire(c, d) { try { return LM.etat.lire(c, d); } catch (e) { return d; } }

  /* ---------------- le trajet de la bille (serpentin sur 6 étages) ---------------- */
  var CHEMIN = (function () {
    var pts = [], starts = [], ends = [], cum = [0], i, dir, xe, y, y1;
    pts.push([60, TOP + 189]);
    for (i = 0; i < NB; i++) {
      dir = i % 2 === 0 ? 1 : -1; xe = dir > 0 ? 1380 : 20; y = TOP + i * FH + 189;
      pts.push([xe, y]);
      if (i < NB - 1) { y1 = TOP + (i + 1) * FH + 189; pts.push([xe, y1]); }
    }
    var tot = 0; for (i = 1; i < pts.length; i++) { tot += Math.abs(pts[i][0] - pts[i - 1][0]) + Math.abs(pts[i][1] - pts[i - 1][1]); cum.push(tot); }
    for (i = 0; i < NB; i++) { var k = i === 0 ? 0 : 2 * i; starts.push(cum[k]); ends.push(cum[k + 1]); }
    return { pts: pts, cum: cum, total: tot, starts: starts, ends: ends };
  })();
  function pointSur(d) {
    var p = CHEMIN.pts, c = CHEMIN.cum, i = 1;
    d = Math.max(0, Math.min(CHEMIN.total, d));
    while (i < p.length - 1 && c[i] < d) i++;
    var f = (d - c[i - 1]) / ((c[i] - c[i - 1]) || 1);
    return { x: p[i - 1][0] + (p[i][0] - p[i - 1][0]) * f, y: p[i - 1][1] + (p[i][1] - p[i - 1][1]) * f, tronc: i };
  }
  function etageDe(d) { var i = NB - 1; while (i > 0 && d < CHEMIN.starts[i]) i--; return i; }

  /* ---------------- décor de la fête (panorama) ---------------- */
  var COUL_FETE = ['#35e0ff', '#ff8a3d', '#3dff9a', '#ffd23d', '#ff5fc8', '#b48cff'];
  function graine(n) { var s = n * 9301 + 49297; return function () { s = (s * 9301 + 49297) % 233280; return s / 233280; }; }
  var ETOILES = (function () { var r = graine(7), t = []; for (var i = 0; i < 90; i++) t.push([r(), r() * .55, r() * 1.6 + .4, r() * 6]); return t; })();
  var VILLE = (function () { var r = graine(11), t = [], x = 0; while (x < 1) { var w = .025 + r() * .04; t.push([x, w, .06 + r() * .17, r()]); x += w + .002; } return t; })();
  function foule() {
    var rangs = [], r = graine(Date.now() % 1000 + 3);
    [[0.935, 1.3, 36], [0.885, 1.0, 44]].forEach(function (cfg) {
      var l = [], n = cfg[2];
      for (var i = 0; i < n; i++) l.push({ x: (i + .5 + (r() - .5) * .8) / n, s: cfg[1] * (.85 + r() * .3), col: COUL_FETE[Math.floor(r() * 6)], ph: r() * 6, objet: r() < .3 ? (r() < .5 ? 'drapeau' : 'baton') : '', chap: r() < .3, bras: r() < .55 });
      rangs.push({ y: cfg[0], l: l });
    });
    return rangs;
  }

  function dessinerPersonnage(c, x, y, s, p, t, joie, reduit) {
    var rebond = reduit ? 0 : Math.abs(Math.sin(t * (joie ? 5 : 2.2) + p.ph)) * (joie ? 9 : 3) * s;
    var yy = y - rebond;
    c.lineWidth = 1.6; c.strokeStyle = rgba(p.col, .75); c.fillStyle = '#070d1a';
    c.beginPath(); c.moveTo(x - 11 * s, y); c.lineTo(x - 10 * s, yy - 30 * s); c.quadraticCurveTo(x, yy - 38 * s, x + 10 * s, yy - 30 * s); c.lineTo(x + 11 * s, y); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.arc(x, yy - 44 * s, 8.5 * s, 0, TAU); c.fill(); c.stroke();
    if (p.chap) { c.beginPath(); c.moveTo(x - 10 * s, yy - 47 * s); c.lineTo(x, yy - 62 * s); c.lineTo(x + 10 * s, yy - 47 * s); c.closePath(); c.fillStyle = rgba(p.col, .8); c.fill(); c.fillStyle = '#070d1a'; }
    if (joie || p.bras) {
      var a = reduit ? 0 : Math.sin(t * (joie ? 7 : 3) + p.ph) * .5;
      c.beginPath(); c.moveTo(x - 9 * s, yy - 30 * s); c.lineTo(x - 17 * s, yy - 54 * s + a * 6 * s); c.moveTo(x + 9 * s, yy - 30 * s); c.lineTo(x + 17 * s, yy - 54 * s - a * 6 * s); c.stroke();
      if (p.objet === 'baton') { c.save(); c.strokeStyle = rgba(p.col, .3); c.lineWidth = 8; c.beginPath(); c.moveTo(x + 17 * s, yy - 54 * s - a * 6 * s); c.lineTo(x + 20 * s, yy - 70 * s - a * 6 * s); c.stroke(); c.strokeStyle = p.col; c.lineWidth = 3; c.stroke(); c.restore(); }
      if (p.objet === 'drapeau') { var bx = x - 17 * s, by = yy - 54 * s + a * 6 * s; c.beginPath(); c.moveTo(bx, by); c.lineTo(bx, by - 24 * s); c.stroke(); c.beginPath(); c.moveTo(bx, by - 24 * s); c.lineTo(bx - 16 * s, by - 20 * s + (reduit ? 0 : Math.sin(t * 6 + p.ph) * 2)); c.lineTo(bx, by - 14 * s); c.closePath(); c.fillStyle = rgba(p.col, .9); c.fill(); c.fillStyle = '#070d1a'; }
    }
  }

  /* ciel, ville et sol : dessinés une seule fois (mis en cache) */
  function fondFixe(c, W, H, groundY, cx) {
    var g = c.createLinearGradient(0, 0, 0, groundY); g.addColorStop(0, '#04081a'); g.addColorStop(.6, '#0b1b3a'); g.addColorStop(1, '#16335c');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    var i, j;
    for (i = 0; i < VILLE.length; i++) {
      var b = VILLE[i], bh = b[2] * H, bx = b[0] * W, bw = b[1] * W;
      c.fillStyle = '#0a1630'; c.fillRect(bx, groundY - bh, bw, bh);
      c.fillStyle = 'rgba(255,210,61,.5)';
      for (j = 0; j < 7; j++) { var wx = bx + 5 + (j % 3) * (bw / 3.3), wy = groundY - bh + 8 + Math.floor(j / 3) * 16; if (wy < groundY - 6 && ((i * 7 + j * 3) % 4 !== 0)) c.fillRect(wx, wy, 4, 6); }
    }
    var gs = c.createLinearGradient(0, groundY, 0, H); gs.addColorStop(0, '#12233d'); gs.addColorStop(1, '#070d1a'); c.fillStyle = gs; c.fillRect(0, groundY, W, H - groundY);
    c.strokeStyle = 'rgba(43,110,166,.5)'; c.lineWidth = 1; c.beginPath(); c.moveTo(0, groundY); c.lineTo(W, groundY);
    for (i = -10; i <= 10; i++) { c.moveTo(cx + i * W * .02, groundY); c.lineTo(cx + i * W * .16, H); }
    c.stroke();
  }
  function panorama(c, W, H, t, o) {
    var reduit = o.reduit, groundY = H * .71, cx = W / 2, i, j;
    if (!o.cache || o.cache.width !== W || o.cache.height !== H) {
      var cc = document.createElement('canvas'); cc.width = W; cc.height = H; fondFixe(cc.getContext('2d'), W, H, groundY, cx); o.cache = cc;
    }
    c.drawImage(o.cache, 0, 0);
    for (i = 0; i < ETOILES.length; i++) { var e = ETOILES[i], a = reduit ? .7 : .45 + .45 * Math.sin(t * 1.7 + e[3]); c.fillStyle = 'rgba(220,235,255,' + a + ')'; c.fillRect(e[0] * W, e[1] * H, e[2], e[2]); }
    // la tour : La Machine
    var tw = Math.min(W * .21, 300), th = H * .46, tx = cx - tw / 2, ty = groundY - th, fh = th / NB;
    for (i = 0; i < NB; i++) {
      var fy = ty + i * fh, col = infoEtage(i).couleur;
      c.fillStyle = '#0d2038'; c.fillRect(tx, fy, tw, fh);
      c.strokeStyle = rgba(col, .3); c.lineWidth = 6; c.strokeRect(tx, fy, tw, fh); c.strokeStyle = col; c.lineWidth = 2; c.strokeRect(tx, fy, tw, fh);
      for (j = 0; j < 6; j++) { var on = reduit || Math.sin(t * 2 + i * 1.3 + j) > -.6; c.fillStyle = on ? rgba(col, .85) : rgba(col, .2); c.fillRect(tx + 12 + j * (tw - 24) / 6, fy + fh * .3, (tw - 24) / 6 - 6, fh * .4); }
    }
    c.beginPath(); c.moveTo(tx - 14, ty); c.lineTo(tx + tw + 14, ty); c.lineTo(tx + tw * .8, ty - th * .14); c.lineTo(tx + tw * .2, ty - th * .14); c.closePath(); c.fillStyle = '#0d1a2f'; c.fill(); c.strokeStyle = '#3b5578'; c.lineWidth = 2; c.stroke();
    c.save(); c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '800 ' + Math.max(14, tw * .085) + 'px "Segoe UI", system-ui, sans-serif'; c.fillStyle = '#35e0ff'; c.shadowColor = '#35e0ff'; c.shadowBlur = 16; c.fillText('LA MACHINE', cx, ty - th * .07); c.restore();
    c.strokeStyle = '#9fb3cf'; c.lineWidth = 2; c.beginPath(); c.moveTo(cx, ty - th * .14); c.lineTo(cx, ty - th * .26); c.stroke();
    c.beginPath(); c.arc(cx, ty - th * .26, 5, 0, TAU); c.fillStyle = (reduit || Math.sin(t * 4) > 0) ? '#ff8a3d' : '#6a3d1f'; c.fill();
    var top = { x: cx, y: ty - th * .26 };
    o.sommet = top;
    // guirlandes
    function guirlande(x1, y1, x2, y2, creux, n, dec) {
      c.strokeStyle = 'rgba(159,179,207,.7)'; c.lineWidth = 1.6; c.beginPath();
      var k, px, py; for (k = 0; k <= 40; k++) { var f = k / 40; px = x1 + (x2 - x1) * f; py = y1 + (y2 - y1) * f + Math.sin(f * Math.PI) * creux; if (k) c.lineTo(px, py); else c.moveTo(px, py); } c.stroke();
      for (k = 1; k < n; k++) {
        var f2 = k / n; px = x1 + (x2 - x1) * f2; py = y1 + (y2 - y1) * f2 + Math.sin(f2 * Math.PI) * creux;
        var cl = COUL_FETE[(k + dec) % 6], al = reduit ? .95 : .5 + .5 * Math.sin(t * 3 + k * 1.1 + dec);
        c.globalAlpha = .35 + al * .65; c.drawImage(lueur(cl), px - 14, py - 9, 28, 28); c.globalAlpha = 1; c.fillStyle = rgba(cl, .5 + al * .5); c.beginPath(); c.arc(px, py + 5, 3.6, 0, TAU); c.fill();
      }
    }
    guirlande(0, H * .10, top.x, top.y, H * .09, 22, 0); guirlande(top.x, top.y, W, H * .12, H * .09, 22, 2);
    guirlande(0, H * .24, top.x - tw * .6, ty + th * .2, H * .06, 14, 1); guirlande(top.x + tw * .6, ty + th * .2, W, H * .27, H * .06, 14, 3);
    for (i = 1; i < 9; i++) {
      var f3 = i / 9, fx = f3 * top.x, fyy = H * .10 + (top.y - H * .10) * f3 + Math.sin(f3 * Math.PI) * H * .09;
      var sw = reduit ? 0 : Math.sin(t * 2.4 + i) * 3; c.beginPath(); c.moveTo(fx - 8, fyy + 4); c.lineTo(fx + 8, fyy + 4); c.lineTo(fx + sw, fyy + 24); c.closePath(); c.fillStyle = rgba(COUL_FETE[i % 6], .85); c.fill();
    }
    // bannière
    c.save(); c.textAlign = 'center'; c.textBaseline = 'middle'; var tb = Math.max(18, Math.min(W * .03, 40)); c.font = '800 ' + tb + 'px "Segoe UI", system-ui, sans-serif';
    var bt = o.banniere || 'FÊTE DE LA VILLE', bw2 = c.measureText(bt).width + 60, bx2 = Math.max(10, W * .02);
    var by2 = H * .34; if (W < 600) { by2 = H * .72; bx2 = (W - bw2) / 2; } /* téléphone : la bannière passe devant le sol, pas derrière la tour */
    c.fillStyle = 'rgba(5,10,22,.82)'; c.strokeStyle = '#ffd23d'; c.lineWidth = 2; c.beginPath(); c.rect(bx2, by2, bw2, tb * 1.9); c.fill(); c.stroke();
    c.fillStyle = '#ffd23d'; c.shadowColor = '#ffd23d'; c.shadowBlur = 12; c.fillText(bt, bx2 + bw2 / 2, by2 + tb * .95); c.restore();
    // la foule
    var ech = Math.min(1.25, W / 1100);
    o.foule.forEach(function (rang) { rang.l.forEach(function (p) { dessinerPersonnage(c, p.x * W, rang.y * H, p.s * ech, p, t, o.joie, reduit); }); });
    var vg = c.createLinearGradient(0, H * .8, 0, H); vg.addColorStop(0, 'rgba(5,10,22,0)'); vg.addColorStop(1, 'rgba(5,10,22,.6)'); c.fillStyle = vg; c.fillRect(0, H * .8, W, H * .2);
  }

  /* ---------------- l'écran ---------------- */
  var CLE = 'relance';
  LM.relance = LM.relance || {};
  var fermerFn = null;

  LM.ecrans.enregistrer('relance', {
    ouvrir: function (racine, params) { ouvrir(racine, params || {}); },
    fermer: function () { if (fermerFn) fermerFn(); }
  });

  function ouvrir(racine, params) {
    D = LM.hubDessin;
    racine.classList.add('rl-ecran');
    try { LM.ui.fond(racine); } catch (e) {}
    var reduit = LM.animReduites();
    var cv = el('canvas', 'rl-cv'); racine.appendChild(cv);
    var ctx = cv.getContext('2d');
    var W = 1366, H = 768, dpr = 1;
    var minuteurs = [], raf = 0, ferme = false, dernier = 0, dtGlobal = .016;

    // ----- état de la partie -----
    var phase = 'intro', t = 0, tphase = 0;
    var dist = 0, vit = 1, cam = { y: 0 }, bille = [], etincelles = [], feux = [], confettis = [], lum = [], ph = [];
    var chrono = 0, premiers = 0, rattrapees = 0, ratees = [], pannes = [], nbPannes = 0, panneFaite = 0, enAlerte = -1, eclatVert = [0, 0, 0, 0, 0, 0];
    var resultats = [];
    var courante = null;
    var decor = { foule: foule(), reduit: reduit, joie: false, banniere: 'FÊTE DE LA VILLE' };
    var hud = {}, couche = null, voile = null;
    var etapeHist = 0, histEnCours = null, scoreInfo = null;
    var tirFeu = 0, dernierCompte = -1, dernierEtage = -1;
    var i;

    for (i = 0; i < NB; i++) { lum.push(.3); ph.push(Math.random() * 20); }

    function apres(ms, fn) { var h = setTimeout(function () { if (!ferme) fn(); }, ms); minuteurs.push(h); return h; }

    function taille() {
      W = Math.max(320, racine.clientWidth || window.innerWidth); H = Math.max(240, racine.clientHeight || window.innerHeight);
      dpr = Math.min(1.5, window.devicePixelRatio || 1);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    }
    taille(); window.addEventListener('resize', taille);

    // ----- HUD -----
    var barre = el('div', 'rl-hud');
    barre.appendChild(el('div', 'rl-hud-titre', 'La relance · J-0'));
    var etapes = el('div', 'rl-etapes'); hud.pts = [];
    for (i = 0; i < NB; i++) { var pt = el('span', 'rl-pt', String(i + 1)); pt.title = infoEtage(i).nom; etapes.appendChild(pt); hud.pts.push(pt); }
    barre.appendChild(etapes);
    var stats = el('div', 'rl-stats');
    hud.chrono = el('span', 'rl-stat lm-mono', '0:00'); hud.score = el('span', 'rl-stat'); hud.or = el('span', 'rl-stat'); hud.or.setAttribute('data-lm-or', '1');
    stats.appendChild(hud.chrono); stats.appendChild(hud.score); stats.appendChild(hud.or);
    barre.appendChild(stats);
    hud.passer = LM.ui.bouton('Passer', function () { passer(); }, { style: 'discret', titre: 'Passer l\'animation (Espace)' });
    hud.passer.classList.add('rl-passer');
    barre.appendChild(hud.passer);
    barre.appendChild(LM.ui.bouton('Hub', function () { LM.ecrans.aller('hub'); }, { style: 'discret', titre: 'Retour au hub' }));
    racine.appendChild(barre);

    function majHud() {
      hud.chrono.textContent = mmss(chrono);
      var o = 0; try { o = LM.profil.or(); } catch (e) {}
      hud.score.textContent = 'Réponses ' + premiers + '/' + resultats.length;
      hud.or.textContent = 'Or ' + o;
      var f = phase === 'intro' ? -1 : etageDe(dist), fini = phase === 'final' || phase === 'score' || phase === 'histoire' || phase === 'credits' || phase === 'fin';
      hud.pts.forEach(function (p, k) {
        p.className = 'rl-pt' + (!fini && k === f && enAlerte !== k ? ' rl-act' : '') + (fini || k < f ? ' rl-ok' : '') + (enAlerte === k ? ' rl-ko' : '');
      });
    }
    function libellePasser() {
      var tx = '';
      if (phase === 'run' || phase === 'sortie-panne') tx = vit > 1 ? 'Vitesse normale' : 'Accélérer ×4';
      else if (phase === 'histoire') tx = 'Passer l\'histoire';
      else if (phase === 'credits') tx = 'Passer les crédits';
      else if (phase === 'final') tx = 'Passer le feu d\'artifice';
      else if (phase === 'intro') tx = 'Passer l\'intro';
      hud.passer.style.display = tx ? '' : 'none';
      if (tx) hud.passer.textContent = tx;
    }
    function robotDit(texte, humeur, ms) { try { LM.robot.dire(texte, { humeur: humeur || 'neutre', duree: ms || 2600, position: 'gauche' }); } catch (e) {} }
    function robotTait() { try { LM.robot.taire(); } catch (e) {} }
    function changerPhase(p) { phase = p; tphase = 0; racine.classList.toggle('rl-calme', p === 'histoire' || p === 'credits' || p === 'fin'); libellePasser(); majHud(); }

    // ----- intro : compte à rebours -----
    function majIntro() {
      var dureeCompte = reduit ? 2.4 : 5.2, seg = (dureeCompte - 1.2) / 3, reste = dureeCompte - tphase;
      var n = reste > dureeCompte - 1.2 ? 4 : Math.ceil(reste / seg);
      if (n < 0) n = 0;
      if (n !== dernierCompte) { dernierCompte = n; if (n >= 1 && n <= 3) son('tic'); if (n === 0) son('allume'); }
      if (tphase > .4 && !decor._dit) { decor._dit = true; robotDit('Toute la ville est là. Pas de pression… (si, un peu.)', 'malin', 3600); }
      if (reste <= -.7) demarrerRun();
    }
    function demarrerRun() {
      robotTait(); changerPhase('run'); dist = 0; cam.y = 0; son('vrrr');
      for (var k = 0; k < NB; k++) lum[k] = .3;
      robotDit(MOTS_ETAGE[0], 'content', 2000);
    }

    // ----- choix des pannes surprises (notions les moins sues) -----
    function preparerPannes() {
      var etages = melanger([0, 1, 2, 3, 4, 5]).slice(0, 5).sort(function (a, b) { return a - b; });
      var utilisees = {}, S = LM.savoir;
      pannes = etages.map(function (e) {
        var id = null, cands = [], k, tous, m;
        try {
          infoEtage(e).chapitres.forEach(function (ch) { cands = cands.concat(S.aReviser(4, ch)); });
          cands = melanger(cands);
        } catch (er) { cands = []; }
        for (k = 0; k < cands.length; k++) if (!utilisees[cands[k]]) { id = cands[k]; break; }
        if (!id) { try { tous = S.aReviser(60); for (m = 0; m < tous.length; m++) if (!utilisees[tous[m]]) { id = tous[m]; break; } } catch (er2) {} }
        if (id) utilisees[id] = 1;
        var f = .3 + Math.random() * .4;
        return { etage: e, notion: id, d: CHEMIN.starts[e] + (CHEMIN.ends[e] - CHEMIN.starts[e]) * f, fait: false };
      }).filter(function (p) { return p.notion; });
      nbPannes = pannes.length;
    }

    // ----- la bille avance -----
    function majRun(dt) {
      var v = VITESSE * vit * (reduit ? 1.5 : 1);
      dist += v * dt; chrono += dt;
      for (var k = 0; k < pannes.length; k++) {
        var p = pannes[k];
        if (!p.fait && dist >= p.d) { dist = p.d; declencherPanne(p); return; }
      }
      var f = etageDe(dist);
      if (f !== dernierEtage) {
        dernierEtage = f;
        if (f > 0) {
          son('allume'); var pp = pointSur(CHEMIN.starts[f]); jaillir(pp.x, pp.y, COUL[f], 14);
          if (!pannes.some(function (q) { return q.etage === f && !q.fait; })) robotDit(MOTS_ETAGE[f], 'content', 1800);
        }
      }
      if (dist >= CHEMIN.total) { dist = CHEMIN.total; arrivee(); }
    }
    function jaillir(x, y, col, n) { for (var k = 0; k < n; k++) { var a = Math.random() * TAU, v = 60 + Math.random() * 160; etincelles.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, vie: .6 + Math.random() * .5, max: 1, col: col }); } }

    // ----- panne surprise -----
    function declencherPanne(p) {
      enAlerte = p.etage; courante = { panne: p, essai: 1, q: null, repondu: false, reste: TEMPS_QUESTION, actif: false, lecture: false, ui: null, h: null };
      changerPhase('panne'); son('erreur'); robotTait();
      var pp = pointSur(dist); jaillir(pp.x, pp.y, '#ff8a3d', 26);
      apres(reduit ? 200 : 900, function () { ouvrirPanne(p); });
    }
    function ouvrirPanne(p) {
      var inf = infoEtage(p.etage);
      voile = el('div', 'rl-voile'); var pn = el('div', 'rl-panne'); voile.appendChild(pn);
      var tete = el('div', 'rl-pn-tete');
      tete.appendChild(el('div', 'rl-pn-titre', 'Panne surprise !'));
      tete.appendChild(el('div', 'rl-pn-sous', 'Étage ' + (p.etage + 1) + ' · ' + inf.nom + ' · panne ' + (panneFaite + 1) + '/' + nbPannes));
      pn.appendChild(tete);
      var jb = el('div', 'rl-jauge-bloc'), jauge = el('div', 'lm-barre rl-jauge'), sp = el('span'); jauge.appendChild(sp);
      var sec = el('div', 'rl-sec lm-mono', TEMPS_QUESTION + ' s'); jb.appendChild(jauge); jb.appendChild(sec); pn.appendChild(jb);
      var corps = el('div', 'rl-pn-corps'); pn.appendChild(corps);
      var gm = el('div', 'rl-pn-meca'), cm = el('canvas'); cm.width = 420; cm.height = 316; gm.appendChild(cm);
      var etat = el('div', 'rl-pn-etat', 'ÉTAGE ' + (p.etage + 1) + ' À L\'ARRÊT'); gm.appendChild(etat); corps.appendChild(gm);
      var zq = el('div', 'rl-pn-q'); corps.appendChild(zq);
      var pied = el('div', 'rl-pn-pied'); pn.appendChild(pied);
      racine.appendChild(voile);
      var mec = true;
      courante.ui = { pn: pn, sp: sp, sec: sec, jauge: jauge, zq: zq, pied: pied, etat: etat, mec: mec, cm: cm, ctx: cm.getContext('2d') };
      poser(1);
    }
    function questionPour(id, exclure) {
      var l = [];
      try { l = LM.savoir.questions(id); } catch (e) { l = []; }
      var autres = l.filter(function (q) { return !exclure || q.id !== exclure; });
      return (autres.length ? autres : l)[0] || null;
    }
    function poser(essai) {
      var c = courante, u = c.ui; c.essai = essai; c.repondu = false; c.lecture = false;
      var q = questionPour(c.panne.notion, essai === 2 && c.q ? c.q.id : null);
      if (!q) { repartir(); return; }
      c.q = q; u.zq.innerHTML = ''; u.pied.innerHTML = '';
      c.reste = TEMPS_QUESTION; c.actif = true; u.jauge.classList.remove('rl-urgent');
      if (essai === 2) u.zq.appendChild(el('p', 'lm-texte2', 'Deuxième chance sur la même notion : une autre question.'));
      c.h = LM.savoir.poserQuestion(u.zq, q, function (r) { reponse(r.juste, false); }, { cacherTitre: true });
      LM.relance._question = q;
    }
    function reponse(juste, tempsEcoule) {
      var c = courante, u = c && c.ui; if (!c || c.repondu) return;
      c.repondu = true; c.actif = false; LM.relance._question = null;
      if (c.essai === 1) { resultats.push(!!juste); if (juste) premiers++; else ratees.push(c.panne.notion); }
      else if (juste) rattrapees++;
      if (juste) {
        u.etat.textContent = 'RÉPARÉ !';
        apres(c.essai === 1 ? 900 : 1300, repartir);
      } else {
        c.lecture = true;
        if (tempsEcoule) { try { LM.savoir.rate(c.q.notion); } catch (e) {} son('erreur'); u.zq.appendChild(LM.savoir.blocExplication(c.q)); }
        var b = LM.ui.bouton(c.essai === 1 ? 'Deuxième chance ›' : 'Relancer la machine ›', function () {
          if (c.essai === 1) poser(2); else repartir();
        }, { style: 'principal', grand: true });
        u.pied.appendChild(b);
        try { b.focus(); } catch (e2) {}
      }
      majHud();
    }
    function repartir() {
      var c = courante; if (!c || c.fini) return; c.fini = true;
      var u = c.ui; c.panne.fait = true; panneFaite++; c.actif = false;
      u.pn.classList.add('rl-repart'); u.etat.textContent = 'EN MARCHE'; u.marche = true;
      u.pn.querySelector('.rl-pn-titre').textContent = 'La machine repart !';
      son('victoire'); eclatVert[c.panne.etage] = 1;
      var pp = pointSur(dist); jaillir(pp.x, pp.y, '#3dff9a', 30);
      var v = voile; voile = null; enAlerte = -1;
      phase = 'sortie-panne'; tphase = 0; libellePasser();
      apres(reduit ? 150 : 700, function () { if (v.parentNode) v.parentNode.removeChild(v); courante = null; changerPhase('run'); });
    }

    // ----- arrivée : feu d'artifice -----
    function arrivee() {
      changerPhase('final'); decor.joie = true; decor.banniere = 'LA MACHINE EST RELANCÉE !';
      robotTait(); son('victoire'); feux = []; confettis = []; tirFeu = 0;
      if (reduit) { for (var k = 0; k < 7; k++) eclater(W * (.12 + k * .12), H * (.2 + (k % 3) * .1), COUL_FETE[k % 6], true); }
      robotDit('ELLE TOURNE ! Quelqu\'un a vu la bille ? Ah oui, là-haut !', 'content', 2600);
    }
    function lancerFusee() {
      feux.push({ fusee: true, x: W * (.12 + Math.random() * .76), y: H * .72, vy: -(H * .75 + Math.random() * H * .25), cibleY: H * (.12 + Math.random() * .3), col: COUL_FETE[Math.floor(Math.random() * 6)] });
    }
    function eclater(x, y, col, fixe) {
      var n = fixe ? 26 : 46, k, a, v;
      for (k = 0; k < n; k++) { a = k / n * TAU; v = fixe ? 90 : 60 + Math.random() * 190; feux.push({ x: x + (fixe ? Math.cos(a) * v * .5 : 0), y: y + (fixe ? Math.sin(a) * v * .5 : 0), vx: Math.cos(a) * v, vy: Math.sin(a) * v, vie: fixe ? 99 : .9 + Math.random() * .9, max: 1.6, col: k % 5 === 0 ? '#ffffff' : col, fixeP: !!fixe }); }
      if (!fixe) son('dzing');
    }
    function majFinal(dt) {
      var duree = reduit ? 2.6 : 8.5, k;
      if (!reduit) {
        tirFeu -= dt; if (tirFeu <= 0 && tphase < duree - 1.2) { lancerFusee(); tirFeu = .25 + Math.random() * .4; }
        if (confettis.length < 120 && tphase < duree - 1) for (k = 0; k < 2; k++) confettis.push({ x: Math.random() * W, y: -10, vx: (Math.random() - .5) * 40, vy: 70 + Math.random() * 110, col: COUL_FETE[Math.floor(Math.random() * 6)], r: Math.random() * 6, w: 5 + Math.random() * 5 });
      }
      for (var i2 = feux.length - 1; i2 >= 0; i2--) {
        var f = feux[i2];
        if (f.fusee) { f.y += f.vy * dt; if (f.y <= f.cibleY) { feux.splice(i2, 1); eclater(f.x, f.y, f.col); } continue; }
        if (f.fixeP) continue;
        f.vy += 120 * dt; f.vx *= (1 - .6 * dt); f.x += f.vx * dt; f.y += f.vy * dt; f.vie -= dt; if (f.vie <= 0) feux.splice(i2, 1);
      }
      confettis.forEach(function (c2) { c2.x += c2.vx * dt; c2.y += c2.vy * dt; c2.r += dt * 6; });
      confettis = confettis.filter(function (c2) { return c2.y < H + 20; });
      if (tphase >= duree) montrerScore();
    }

    // ----- score -----
    function montrerScore() {
      if (phase === 'score') return;
      var total = resultats.length || 1;
      var etoiles = premiers >= total ? 3 : (premiers / total >= .6 ? 2 : 1);
      var avant = lire(CLE + '.meilleur', null), deja = !!lire(CLE + '.fini', false);
      var record = !avant || etoiles > avant.etoiles || (etoiles === avant.etoiles && chrono < avant.temps);
      var or = Math.round((50 + 25 * premiers + 40 * etoiles + 10 * rattrapees) * (deja ? .3 : 1)), credite = or;
      try { credite = LM.profil.ajouterOr(or, CLE) || or; } catch (e) {}
      try {
        LM.etat.ecrire(CLE + '.fini', true);
        if (record) LM.etat.ecrire(CLE + '.meilleur', { etoiles: etoiles, bonnes: premiers, total: total, temps: Math.round(chrono) });
        LM.etat.ecrire(CLE + '.parties', (lire(CLE + '.parties', 0) || 0) + 1);
      } catch (e2) {}
      try { if (LM.succes && LM.succes.signaler) LM.succes.signaler('relance', { etoiles: etoiles, bonnes: premiers, total: total, temps: chrono, parfait: etoiles === 3 }); } catch (e3) {}
      scoreInfo = { etoiles: etoiles, bonnes: premiers, total: total, temps: chrono, or: credite, record: record };
      LM.relance._score = scoreInfo;
      feux = []; confettis = [];
      changerPhase('score');
      couche = el('div', 'rl-couche'); var sc = el('div', 'rl-score'); couche.appendChild(sc);
      sc.appendChild(el('h2', null, 'La Machine est relancée !'));
      sc.appendChild(el('p', 'rl-sc-sous', record && !deja ? 'Toute la ville applaudit. Premier tour de piste réussi.' : (record ? 'Nouveau record personnel !' : 'Belle relance, la ville est ravie.')));
      var et = el('div', 'rl-etoiles'), tabE = [], k;
      for (k = 0; k < 3; k++) { var e1 = el('div', 'rl-etoile'); e1.appendChild(LM.ui.icone('etoile')); et.appendChild(e1); tabE.push(e1); }
      sc.appendChild(et);
      function ligne(titre, val, cl) { var l = el('div', 'rl-ligne ' + (cl || '')); l.appendChild(el('small', null, titre)); l.appendChild(el('b', null, val)); return l; }
      var lg = el('div', 'rl-lignes');
      lg.appendChild(ligne('Temps', mmss(chrono))); lg.appendChild(ligne('Bonnes réponses du 1er coup', premiers + ' / ' + total));
      lg.appendChild(ligne('Rattrapées à la 2e chance', String(rattrapees))); lg.appendChild(ligne('Pièces d\'or gagnées', '+' + credite, 'rl-or'));
      sc.appendChild(lg);
      if (ratees.length) {
        var noms = []; ratees.forEach(function (id) { try { var n = LM.savoir.notion(id); if (n && noms.indexOf(n.terme) < 0) noms.push(n.terme); } catch (e4) {} });
        var rv = el('p', 'rl-revoir'); rv.appendChild(document.createTextNode('À revoir au carnet : ')); rv.appendChild(el('b', null, noms.join(' · '))); sc.appendChild(rv);
      } else sc.appendChild(el('p', 'rl-revoir', 'Aucune panne n\'a résisté du premier coup. Bravo !'));
      var bt = el('div', 'rl-boutons');
      bt.appendChild(LM.ui.bouton('La fin de l\'histoire ›', function () { lancerHistoire(); }, { style: 'principal', grand: true }));
      bt.appendChild(LM.ui.bouton('Retour au hub', function () { LM.ecrans.aller('hub'); }, { style: 'discret' }));
      sc.appendChild(bt); racine.appendChild(couche);
      for (k = 0; k < etoiles; k++) (function (kk) { apres(reduit ? 0 : 500 + kk * 450, function () { tabE[kk].classList.add('rl-plein'); son('dzing'); }); })(k);
    }

    // ----- la fin de l'histoire -----
    var ING = '<svg viewBox="0 0 130 170" xmlns="http://www.w3.org/2000/svg"><path d="M16 170C16 122 30 104 62 104S108 122 108 170Z" fill="#1fa8b8" stroke="#35e0ff" stroke-width="2"/><path d="M62 104V170" stroke="#0b6b78" stroke-width="2"/><rect x="26" y="130" width="16" height="18" rx="2" fill="#ffd23d"/><circle cx="62" cy="68" r="28" fill="#c98f66"/><circle cx="35" cy="80" r="10" fill="#2a1a14"/><circle cx="89" cy="80" r="10" fill="#2a1a14"/><circle cx="33" cy="62" r="9" fill="#2a1a14"/><circle cx="91" cy="62" r="9" fill="#2a1a14"/><path d="M32 60A30 30 0 0 1 92 60Z" fill="#ffd23d" stroke="#b38a00" stroke-width="2"/><rect x="28" y="58" width="68" height="7" rx="3" fill="#ffc400" stroke="#b38a00" stroke-width="1.5"/><rect x="56" y="30" width="12" height="14" rx="3" fill="#ffe27a"/><circle cx="51" cy="73" r="8" fill="rgba(180,240,255,.35)" stroke="#1a2233" stroke-width="2.5"/><circle cx="73" cy="73" r="8" fill="rgba(180,240,255,.35)" stroke="#1a2233" stroke-width="2.5"/><path d="M59 73h6" stroke="#1a2233" stroke-width="2.5"/><circle cx="51" cy="74" r="2.4" fill="#1a2233"/><circle cx="73" cy="74" r="2.4" fill="#1a2233"/><path d="M52 85Q62 95 72 85" stroke="#5a2d1a" stroke-width="3" fill="none" stroke-linecap="round"/><g class="rl-bras"><path d="M94 112L116 72" stroke="#1fa8b8" stroke-width="15" stroke-linecap="round"/><circle cx="117" cy="65" r="8.5" fill="#c98f66"/></g></svg>';
    var REPLIQUES = [
      { qui: 'ing', humeur: 'content', texte: 'Bravo ! Je regardais depuis la passerelle du dernier étage : la bille est allée jusqu\'au bout, et toute la ville a retenu son souffle avec elle.' },
      { qui: 'ing', humeur: 'content', texte: 'Tu te demandes où j\'étais passée ? Je n\'ai jamais disparu. J\'avais laissé mon carnet à moitié effacé pour que quelqu\'un le retrouve… quelqu\'un qui aime comprendre comment les choses marchent.' },
      { qui: 'ing', humeur: 'content', texte: 'Tu as mesuré des forces, guidé des mouvements, suivi l\'énergie d\'un étage à l\'autre. Rien de magique là-dedans : tout s\'explique. Voilà ce qu\'est un ingénieur.' },
      { qui: 'ing', humeur: 'content', certif: true, texte: 'Alors, devant toute la ville, je te remets ce titre : INGÉNIEUR EN CHEF de La Machine. Tu l\'as largement mérité !' },
      { qui: 'boulon', humeur: 'malin', texte: 'Et moi, je reçois quoi ? Un titre aussi ? « Boulon, assistant du chef » ? « Boulon, grand responsable des blagues » ?' },
      { qui: 'boulon', humeur: 'content', texte: 'Non ? Bon. Entre nous, c\'est une liaison complète et démontable : on ne se lâche plus. (Je suis un boulon : tenir bon, c\'est mon boulot.)' },
      { qui: 'ing', humeur: 'content', texte: 'Profite de la fête ! Et reviens quand tu veux : La Machine aura toujours une nouvelle panne à te proposer… ou juste un joli tour de bille pour le plaisir.' }
    ];
    function lancerHistoire() {
      if (couche && couche.parentNode) couche.parentNode.removeChild(couche);
      changerPhase('histoire'); etapeHist = 0;
      var hist = el('div', 'rl-histoire'); hist.appendChild(el('div', 'rl-hist-fond'));
      var dia = el('div', 'rl-dialogue'), portrait = el('div', 'rl-portrait'), boite = el('div', 'rl-boite');
      var nom = el('div', 'rl-nom', ''), texte = el('div', 'rl-texte'), suite = el('div', 'rl-suite');
      boite.appendChild(nom); boite.appendChild(texte); boite.appendChild(suite); dia.appendChild(portrait); dia.appendChild(boite); hist.appendChild(dia);
      racine.appendChild(hist); couche = hist;
      var diplome = null;
      function montrer() {
        var r = REPLIQUES[etapeHist];
        portrait.innerHTML = '';
        if (r.qui === 'ing') portrait.innerHTML = ING; else { try { portrait.appendChild(LM.robot.svg(r.humeur, 130)); } catch (e) {} }
        nom.textContent = r.qui === 'ing' ? 'L\'ingénieure' : 'BOULON'; nom.className = 'rl-nom' + (r.qui === 'boulon' ? ' rl-boulon' : '');
        suite.innerHTML = '';
        if (r.certif && !diplome) {
          diplome = el('div', 'rl-diplome');
          diplome.appendChild(el('small', null, 'Le Réveil de la Machine'));
          diplome.appendChild(el('h3', null, 'Ingénieur en chef'));
          diplome.appendChild(el('p', null, 'est décerné à'));
          var pseudo = 'l\'apprenti de l\'atelier'; try { pseudo = LM.profil.pseudo() || pseudo; } catch (e) {}
          diplome.appendChild(el('div', 'rl-qui', pseudo));
          diplome.appendChild(el('p', null, 'pour avoir enquêté, réparé six étages et relancé La Machine devant toute la ville.'));
          var ne = scoreInfo ? scoreInfo.etoiles : 1;
          diplome.appendChild(el('p', 'lm-mono', '★★★'.slice(0, ne) + '☆☆☆'.slice(0, 3 - ne)));
          diplome.appendChild(el('div', 'rl-sceau', 'LA MACHINE'));
          hist.appendChild(diplome); son('victoire');
          try { LM.etat.ecrire(CLE + '.titre', true); } catch (e) {}
        } else if (diplome && etapeHist >= REPLIQUES.length - 1) { if (diplome.parentNode) diplome.parentNode.removeChild(diplome); }
        var ec = LM.ui.ecrire(texte, r.texte, { vitesse: 22, surFin: function () { ajouterBouton(); } });
        histEnCours = ec;
        function ajouterBouton() {
          suite.innerHTML = '';
          var dern = etapeHist >= REPLIQUES.length - 1;
          suite.appendChild(LM.ui.bouton(dern ? 'Voir les crédits ›' : 'Suite ›', function () { suivant(); }, { style: 'principal' }));
        }
        if (reduit) { try { ec.terminer(); } catch (e) {} }
      }
      function suivant() {
        etapeHist++;
        if (etapeHist >= REPLIQUES.length) { quitterHistoire(); return; }
        montrer();
      }
      function quitterHistoire() {
        if (hist.parentNode) hist.parentNode.removeChild(hist);
        if (diplome && diplome.parentNode) diplome.parentNode.removeChild(diplome);
        lancerCredits();
      }
      LM.relance._suivantHistoire = function () {
        if (histEnCours && texte.textContent.length < REPLIQUES[etapeHist].texte.length) { try { histEnCours.terminer(); } catch (e) {} return; }
        suivant();
      };
      LM.relance._quitterHistoire = quitterHistoire;
      montrer();
    }

    // ----- crédits -----
    function lancerCredits() {
      changerPhase('credits'); decor.joie = true; decor.banniere = 'MERCI !';
      var cr = el('div', 'rl-credits' + (reduit ? ' rl-statique' : '')), d = el('div', 'rl-defile'); cr.appendChild(d); couche = cr;
      function h(x) { d.appendChild(el('h4', null, x)); }
      function p(x, cl) { d.appendChild(el('p', cl || '', x)); }
      d.appendChild(el('h1', null, 'Le Réveil de la Machine'));
      p('un jeu de révision du cours « L\'univers technologique »', 'rl-g'); p('Sciences et technologie, début du secondaire', 'rl-g');
      h('Distribution');
      var pseudo = 'L\'apprenti de l\'atelier'; try { pseudo = LM.profil.pseudo() || pseudo; } catch (e) {}
      p(pseudo + ' : l\'apprenti devenu Ingénieur en chef'); p('L\'ingénieure : la patronne de La Machine (et experte en disparitions de carnets)');
      p('BOULON : le robot de maintenance, responsable des blagues'); p('La bille : elle-même, dans le rôle de la bille');
      h('Les six étages');
      for (var k = 0; k < NB; k++) p((k + 1) + ' · ' + infoEtage(k).nom);
      h('Au programme');
      p('Matériaux et schémas, forces et contraintes, liaisons et guidage'); p('Machines simples, systèmes et gamme de fabrication'); p('Énergie, transmission et transformation du mouvement');
      h('Merci');
      p('Merci d\'avoir cherché, réparé et appris.'); p('Tout s\'explique, il suffit de bien chercher.', 'rl-g');
      p('Fin. Ou presque : La Machine tourne toujours.', 'rl-g');
      racine.appendChild(cr);
      var fin = el('div', 'rl-fin'); fin.style.display = 'none';
      fin.appendChild(LM.ui.bouton('Rejouer la relance', function () { LM.ecrans.aller('relance', {}, { sansTransition: true }); }, { style: 'principal', grand: true }));
      fin.appendChild(LM.ui.bouton('Retour au hub', function () { LM.ecrans.aller('hub'); }, { style: 'vert', grand: true }));
      racine.appendChild(fin);
      function montrerFin() { if (phase !== 'credits') return; changerPhase('fin'); fin.style.display = ''; son('ok'); }
      LM.relance._finCredits = montrerFin;
      if (reduit) montrerFin(); else d.addEventListener('animationend', montrerFin);
    }

    // ----- passer -----
    function passer() {
      if (phase === 'intro') demarrerRun();
      else if (phase === 'run' || phase === 'sortie-panne') { vit = vit > 1 ? 1 : 4; libellePasser(); }
      else if (phase === 'final') montrerScore();
      else if (phase === 'histoire') { if (LM.relance._quitterHistoire) LM.relance._quitterHistoire(); }
      else if (phase === 'credits') { if (LM.relance._finCredits) LM.relance._finCredits(); }
    }

    // ----- clavier -----
    function touche(e) {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      var c = courante;
      if (c && c.ui && c.actif && !c.repondu && /^[1-9]$/.test(e.key)) { var n = +e.key - 1; if (c.h && c.q && n < c.q.choix.length) { e.preventDefault(); c.h.repondre(n); } return; }
      if (e.key === ' ' || e.key === 'Enter') {
        if (e.target && e.target.tagName === 'BUTTON') return;
        if (c && c.ui && c.lecture) { var b = c.ui.pied.querySelector('button'); if (b) { e.preventDefault(); b.click(); } return; }
        if (phase === 'histoire' && LM.relance._suivantHistoire) { e.preventDefault(); LM.relance._suivantHistoire(); return; }
        if (phase === 'intro' || phase === 'final' || phase === 'credits') { e.preventDefault(); passer(); }
      }
    }
    document.addEventListener('keydown', touche);

    // ----- dessin de la machine -----
    function dessinerMachine(c) {
      var s = W / 1440, bas = SOLY + 120, visH = H / s, k;
      var cible = Math.max(-40, Math.min(bas - visH, pointSur(dist).y - visH * .52));
      if (reduit || phase === 'intro') cam.y = cible; else cam.y += (cible - cam.y) * Math.min(1, dtGlobal * 3);
      c.fillStyle = '#060c1a'; c.fillRect(0, 0, W, H);
      c.save(); c.scale(dpr, dpr); c.translate((W - FW * s) / 2, -cam.y * s); c.scale(s, s);
      var lw = 1.7 / s * .95, T = { lw: lw, tous: true };
      D.toit(c, T, FW, t); c.save(); c.translate(0, SOLY); D.sol(c, T); c.restore();
      for (k = 0; k < NB; k++) {
        var fy = TOP + k * FH; if (fy + FH < cam.y - 4 || fy > cam.y + visH + 4) continue;
        var inf = infoEtage(k), base = inf.couleur, alerte = enAlerte === k, cl = lum[k];
        if (alerte) base = (reduit || Math.sin(t * 9) > 0) ? '#ff4d5e' : '#ff8a3d';
        else if (eclatVert[k] > 0) base = melHex(base, '#3dff9a', eclatVert[k]);
        var S = { base: base, lw: lw, t: t, ph: ph[k], lum: alerte ? .8 : cl, on: cl > .5, k: D.mix('#6f87aa', base, alerte ? 1 : cl), f: D.mix('#101f36', '#12304f', cl * .8) };
        c.save(); c.translate(0, fy); c.beginPath(); c.rect(0, 0, FW, FH); c.clip();
        D.cadre(c, S, k + 1, inf.nom); c.strokeStyle = S.k; c.fillStyle = S.f; D.etages[k](c, S); D.plaque(c, S, k + 1, inf.nom);
        if (alerte) {
          c.fillStyle = 'rgba(255,77,94,' + (reduit ? .12 : .08 + .08 * Math.sin(t * 9)) + ')'; c.fillRect(0, 0, FW, FH);
          c.strokeStyle = '#ff4d5e'; c.lineWidth = 6; c.strokeRect(3, 3, FW - 6, FH - 6);
          c.font = 'bold 30px ui-monospace, Menlo, monospace'; c.fillStyle = '#ff4d5e'; c.textAlign = 'center'; c.fillText('PANNE !', FW / 2, 54);
        }
        c.restore();
      }
      var P = CHEMIN.pts, bp = pointSur(dist);
      c.lineJoin = 'round'; c.lineCap = 'round';
      c.strokeStyle = 'rgba(159,179,207,.35)'; c.lineWidth = 3; c.setLineDash([10, 9]); c.beginPath(); c.moveTo(P[0][0], P[0][1]); for (k = 1; k < P.length; k++) c.lineTo(P[k][0], P[k][1]); c.stroke(); c.setLineDash([]);
      c.save(); c.beginPath(); c.moveTo(P[0][0], P[0][1]);
      for (k = 1; k < bp.tronc; k++) c.lineTo(P[k][0], P[k][1]); c.lineTo(bp.x, bp.y); c.strokeStyle = 'rgba(53,224,255,.28)'; c.lineWidth = 13; c.stroke(); c.strokeStyle = '#c8f6ff'; c.lineWidth = 4.5; c.stroke(); c.restore();
      etincelles.forEach(function (e) { c.fillStyle = rgba(e.col, Math.max(0, e.vie / e.max)); c.fillRect(e.x - 2, e.y - 2, 4, 4); });
      for (k = 0; k < bille.length; k++) { var b2 = bille[k], a2 = k / bille.length; c.fillStyle = 'rgba(53,224,255,' + (a2 * .4) + ')'; c.beginPath(); c.arc(b2.x, b2.y - 9, 3 + a2 * 6, 0, TAU); c.fill(); }
      c.drawImage(lueur('#35e0ff'), bp.x - 36, bp.y - 45, 72, 72); c.fillStyle = '#e6fcff'; c.beginPath(); c.arc(bp.x, bp.y - 9, 10, 0, TAU); c.fill(); c.fillStyle = '#35e0ff'; c.beginPath(); c.arc(bp.x + 2, bp.y - 7, 6, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(bp.x - 3, bp.y - 13, 3, 0, TAU); c.fill();
      c.restore();
    }
    function dessinerFeux(c) {
      confettis.forEach(function (f) { c.save(); c.translate(f.x, f.y); c.rotate(f.r); c.fillStyle = f.col; c.fillRect(-f.w / 2, -2, f.w, 4); c.restore(); });
      c.save(); c.globalCompositeOperation = 'lighter';
      feux.forEach(function (f) {
        if (f.fusee) { c.fillStyle = rgba(f.col, .5); c.fillRect(f.x - 4, f.y, 8, 22); c.fillStyle = '#fff'; c.fillRect(f.x - 2, f.y, 4, 14); return; }
        var a = Math.max(0, f.vie / f.max); if (a > 1) a = 1;
        var rr = 6 + (f.fixeP ? 0 : a * 5); c.globalAlpha = f.fixeP ? .9 : a; c.drawImage(lueur(f.col), f.x - rr, f.y - rr, rr * 2, rr * 2);
      });
      c.globalAlpha = 1; c.restore();
    }
    function dessinerCompte(c) {
      var dureeCompte = reduit ? 2.4 : 5.2, reste = dureeCompte - tphase, n = dernierCompte;
      var txt = n >= 1 && n <= 3 ? String(n) : (n === 0 ? 'C\'EST PARTI !' : '');
      if (!txt) return;
      var cx = W / 2, cy = H * .36, r = Math.min(W, H) * .17;
      c.save(); c.fillStyle = 'rgba(5,10,22,.72)'; c.beginPath(); c.arc(cx, cy, r, 0, TAU); c.fill();
      c.strokeStyle = '#35e0ff'; c.lineWidth = 4; c.shadowColor = '#35e0ff'; c.shadowBlur = 18; c.stroke();
      var seg = (dureeCompte - 1.2) / 3;
      if (n >= 1 && n <= 3) { var fr = (reste - (n - 1) * seg) / seg; c.beginPath(); c.arc(cx, cy, r + 10, -Math.PI / 2, -Math.PI / 2 + TAU * Math.max(0, Math.min(1, fr)), false); c.strokeStyle = '#ffd23d'; c.stroke(); }
      c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '800 ' + (txt.length > 2 ? r * .34 : r * 1.1) + 'px "Segoe UI", system-ui, sans-serif'; c.shadowColor = '#35e0ff'; c.shadowBlur = 24; c.fillText(txt, cx, cy + (txt.length > 2 ? 0 : 4));
      c.restore();
    }
    /* Vignette décorative (règle §9) : silhouette de l'étage, SANS titre ni étiquette, jamais le mécanisme de la notion posée. */
    function vignetteEtage(x, e, t, bouge, notion) {
      var C = COUL[e] || '#35e0ff', k = bouge ? t : 0;
      x.lineWidth = 3; x.lineJoin = 'round'; x.lineCap = 'round'; x.strokeStyle = C; x.fillStyle = rgba(C, .16);
      function caisse(cx, cy, w) { x.fillRect(cx, cy, w, w); x.strokeRect(cx, cy, w, w); x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + w, cy + w); x.moveTo(cx + w, cy); x.lineTo(cx, cy + w); x.stroke(); }
      function sol(y) { x.beginPath(); x.moveTo(20, y); x.lineTo(380, y); x.stroke(); }
      var i, a, d;
      if (e === 0) { // quai : tapis et caisses
        x.strokeRect(40, 200, 320, 22); for (i = 0; i < 9; i++) { x.beginPath(); x.arc(58 + i * 36, 211, 6, 0, TAU); x.stroke(); }
        d = (k * 40) % 120; for (i = 0; i < 3; i++) caisse(60 + i * 120 + d - (bouge ? 0 : 0), 150, 48);
        x.clearRect(0, 0, 0, 0); sol(240);
      } else if (e === 1) { // presse : bâti, tête qui descend sur une pièce
        var h = bouge ? 30 + 22 * Math.sin(k * 3) : 30;
        x.strokeRect(70, 40, 20, 220); x.strokeRect(310, 40, 20, 220); x.strokeRect(70, 40, 260, 22);
        x.fillRect(190, 62, 20, 40 + h); x.strokeRect(190, 62, 20, 40 + h); x.fillRect(150, 102 + h, 100, 18); x.strokeRect(150, 102 + h, 100, 18);
        x.fillRect(120, 232, 160, 20); x.strokeRect(120, 232, 160, 20); x.strokeRect(160, 205, 80, 27); sol(260);
      } else if (e === 2) { // bras articulé à deux segments
        a = bouge ? Math.sin(k * 1.6) * .5 : 0; x.strokeRect(120, 230, 100, 24);
        var bx = 170, by = 230, x1 = bx + Math.cos(-1.7 + a) * 100, y1 = by + Math.sin(-1.7 + a) * 100, x2 = x1 + Math.cos(-.5 - a) * 90, y2 = y1 + Math.sin(-.5 - a) * 90;
        x.lineWidth = 12; x.beginPath(); x.moveTo(bx, by); x.lineTo(x1, y1); x.lineTo(x2, y2); x.stroke(); x.lineWidth = 3;
        for (i = 0; i < 3; i++) { var px = [bx, x1, x2][i], py = [by, y1, y2][i]; x.fillStyle = '#0b1a2e'; x.beginPath(); x.arc(px, py, 10, 0, TAU); x.fill(); x.stroke(); }
        x.fillStyle = rgba(C, .16); sol(254);
      } else if (e === 3) { // chaîne de montage : bouteilles sur tapis + poste
        x.strokeRect(30, 210, 340, 18); d = (k * 50) % 90;
        for (i = 0; i < 4; i++) { var bx2 = 60 + i * 90 + d; if (bx2 > 330) continue; x.fillRect(bx2, 160, 28, 50); x.strokeRect(bx2, 160, 28, 50); x.strokeRect(bx2 + 8, 146, 12, 14); }
        x.strokeRect(150, 60, 100, 60); x.beginPath(); x.moveTo(200, 120); x.lineTo(200, 140); x.stroke(); x.strokeRect(120, 40, 160, 20);
      } else if (e === 4) { // centrale : ampoule qui s'allume
        var pul = bouge ? .5 + .5 * Math.sin(k * 3) : .3; x.fillStyle = rgba('#ffd23d', .1 + .35 * pul); x.strokeStyle = '#ffd23d';
        x.beginPath(); x.arc(200, 120, 56, 0, TAU); x.fill(); x.stroke(); x.fillStyle = rgba(C, .16); x.strokeStyle = C;
        x.strokeRect(176, 180, 48, 30); x.beginPath(); x.moveTo(184, 218); x.lineTo(216, 218); x.stroke();
        x.strokeStyle = rgba('#ffd23d', .4 + .5 * pul); for (i = 0; i < 8; i++) { a = i * TAU / 8 + .2; x.beginPath(); x.moveTo(200 + Math.cos(a) * 72, 120 + Math.sin(a) * 72); x.lineTo(200 + Math.cos(a) * 92, 120 + Math.sin(a) * 92); x.stroke(); }
      } else { // salle des engrenages : roues dentées (cadrans si la notion est justement l'engrenage)
        if (/engren|rapport|reducteur|multiplic/.test(String(notion || ''))) {
          for (i = 0; i < 3; i++) { var cx = 90 + i * 110, a0 = bouge ? k * (i % 2 ? -1 : 1) : 0; x.beginPath(); x.arc(cx, 150, 44, 0, TAU); x.stroke(); x.beginPath(); x.moveTo(cx, 150); x.lineTo(cx + Math.cos(a0 + i) * 36, 150 + Math.sin(a0 + i) * 36); x.stroke(); }
        } else {
          var rr = [52, 36, 28], px2 = [130, 232, 306], py2 = [150, 168, 120];
          for (i = 0; i < 3; i++) { var z = 8 + i * 2, r = rr[i], a1 = (bouge ? k * (i % 2 ? -1 : 1) * 48 / r : 0); x.beginPath();
            for (var j = 0; j < z * 2; j++) { var rad = j % 2 ? r - 8 : r, aa = a1 + j * Math.PI / z; x.lineTo(px2[i] + Math.cos(aa) * rad, py2[i] + Math.sin(aa) * rad); }
            x.closePath(); x.fill(); x.stroke(); x.beginPath(); x.arc(px2[i], py2[i], 6, 0, TAU); x.stroke(); }
        }
      }
    }
    function dessinerMeca() {
      var c = courante; if (!c || !c.ui) return;
      var u = c.ui, x = u.ctx;
      x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = '#0b1a2e'; x.fillRect(0, 0, u.cm.width, u.cm.height);
      x.setTransform(u.cm.width / 400, 0, 0, u.cm.height / 300, 0, 0);
      u.t = (u.t || 0) + (u.marche ? (dtGlobal || 0) : 0);
      try { vignetteEtage(x, c.panne.etage, u.t, u.marche, c.panne.notion); } catch (e) {}
    }

    // ----- boucle -----
    var tick = -1;
    function boucle(ts) {
      if (ferme) return;
      raf = requestAnimationFrame(boucle);
      var dt = Math.min(.05, (ts - (dernier || ts)) / 1000); dernier = ts; dtGlobal = dt; t += dt; tphase += dt;
      var k;
      for (k = etincelles.length - 1; k >= 0; k--) { var e = etincelles[k]; e.vy += 300 * dt; e.x += e.vx * dt; e.y += e.vy * dt; e.vie -= dt; if (e.vie <= 0) etincelles.splice(k, 1); }
      for (k = 0; k < NB; k++) {
        var allume = phase !== 'intro' && (dist >= CHEMIN.starts[k] - 1 || phase === 'final');
        lum[k] += ((allume ? 1 : .3) - lum[k]) * Math.min(1, dt * 3);
        if (allume && enAlerte !== k) ph[k] += dt;
        if (eclatVert[k] > 0) eclatVert[k] = Math.max(0, eclatVert[k] - dt * 1.4);
      }
      if (phase === 'run') majRun(dt);
      else if (phase === 'panne') {
        var cc = courante;
        if (cc && cc.actif && cc.ui) {
          cc.reste -= dt; chrono += dt;
          cc.ui.sp.style.width = Math.max(0, cc.reste / TEMPS_QUESTION * 100) + '%';
          cc.ui.sec.textContent = Math.ceil(Math.max(0, cc.reste)) + ' s';
          if (cc.reste <= 6) cc.ui.jauge.classList.add('rl-urgent');
          if (cc.reste <= 0) { try { cc.h.desactiver(); } catch (er) {} reponse(false, true); }
        }
      } else if (phase === 'intro') majIntro();
      else if (phase === 'final') majFinal(dt);
      if (phase === 'run' || phase === 'sortie-panne' || phase === 'panne') { var pb = pointSur(dist); bille.push({ x: pb.x, y: pb.y }); if (bille.length > 18) bille.shift(); }
      if (phase === 'panne' || phase === 'sortie-panne') dessinerMeca();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      try {
        if (phase === 'intro' || phase === 'final' || phase === 'score' || phase === 'histoire' || phase === 'credits' || phase === 'fin') {
          ctx.save(); ctx.scale(dpr, dpr); panorama(ctx, W, H, t, decor); if (phase === 'intro') dessinerCompte(ctx); dessinerFeux(ctx); ctx.restore();
        } else dessinerMachine(ctx);
      } catch (err) { if (!decor._err) { decor._err = true; if (window.console) console.error('relance : dessin', err); } }
      if (((t * 4) | 0) !== tick) { tick = (t * 4) | 0; majHud(); }
    }

    preparerPannes();
    changerPhase('intro');
    raf = requestAnimationFrame(boucle);

    LM.relance.etat = function () { return { phase: phase, dist: dist, pannes: pannes.length, faites: panneFaite, premiers: premiers, chrono: chrono, vitesse: vit }; };
    LM.relance.courante = function () { return courante && courante.q ? { question: courante.q, essai: courante.essai, repondu: courante.repondu } : null; };

    fermerFn = function () {
      ferme = true; if (raf) cancelAnimationFrame(raf);
      minuteurs.forEach(clearTimeout); window.removeEventListener('resize', taille); document.removeEventListener('keydown', touche);
      robotTait(); LM.relance._question = null; LM.relance._suivantHistoire = null; LM.relance._quitterHistoire = null; LM.relance.etat = null; LM.relance.courante = null;
      fermerFn = null;
    };
  }
})();
