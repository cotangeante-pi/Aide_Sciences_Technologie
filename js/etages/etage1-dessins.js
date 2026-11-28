/* etage1-dessins.js : tous les dessins de l'étage 1 « Le quai de chargement » (sprites, scènes, fonds, tests animés,
   réaction en chaîne finale). Chargé AVANT etage1.js. C4. */
window.LM = window.LM || {};
(function () {
  var E = LM.enquete = LM.enquete || {};
  var D = E.dessins = E.dessins || {};
  var rr = function (c, x, y, w, h, r) { E.arrondi(c, x, y, w, h, r); };
  var TAU = 6.2832;

  function T(c, s, x, y, px, col, al, gras) {
    c.save(); c.font = (gras === false ? '' : 'bold ') + px + 'px system-ui,sans-serif'; c.fillStyle = col || '#e8f1ff';
    c.textAlign = al || 'center'; c.textBaseline = 'middle'; c.fillText(s, x, y); c.restore();
  }
  function lignes(c, arr, x, y, px, col, al, inter) { arr.forEach(function (s, i) { T(c, s, x, y + i * (inter || px + 4), px, col, al); }); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function lisse(v) { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); }
  function bandeau(c, txt, col) {
    c.save(); c.font = 'bold 21px system-ui'; var w = c.measureText(txt).width + 40; rr(c, 480 - w / 2, 28, w, 40, 10);
    c.fillStyle = '#06101cdd'; c.fill(); c.strokeStyle = col || '#35e0ff'; c.lineWidth = 2; c.stroke(); c.restore();
    T(c, txt, 480, 49, 21, '#e8f1ff');
  }

  /* =========================================================
     SPRITES (centrés en x,y ; taille s ≈ 40 = un objet moyen)
     ========================================================= */
  var SP = E.sprites = {};
  function sp(nom, f) { SP[nom] = function (c, x, y, s) { c.save(); c.translate(x, y); c.scale((s || 40) / 40, (s || 40) / 40); f(c); c.restore(); }; }
  sp('minerai', function (c) {
    c.beginPath(); c.moveTo(-18, 8); c.lineTo(-14, -8); c.lineTo(-2, -18); c.lineTo(12, -12); c.lineTo(19, 2); c.lineTo(12, 14); c.lineTo(-8, 16); c.closePath();
    c.fillStyle = '#6b5a52'; c.strokeStyle = '#1f1612'; c.lineWidth = 2; c.fill(); c.stroke();
    c.fillStyle = '#d0622f'; [[-6, -4, 3.4], [6, 3, 3.8], [-2, 9, 2.6], [9, -7, 2.6]].forEach(function (p) { c.beginPath(); c.arc(p[0], p[1], p[2], 0, TAU); c.fill(); });
    c.fillStyle = '#ffffff33'; c.beginPath(); c.moveTo(-14, -8); c.lineTo(-2, -18); c.lineTo(3, -8); c.closePath(); c.fill();
  });
  sp('coton', function (c) {
    c.fillStyle = '#2f7a4d'; c.beginPath(); c.moveTo(0, 18); c.lineTo(-13, 4); c.lineTo(0, 8); c.lineTo(13, 4); c.closePath(); c.fill();
    c.fillStyle = '#f4f7ff'; c.strokeStyle = '#9fb3cf'; c.lineWidth = 1.5;
    [[-9, -2, 10], [9, -2, 10], [0, -9, 11], [0, 1, 10]].forEach(function (p) { c.beginPath(); c.arc(p[0], p[1], p[2], 0, TAU); c.fill(); c.stroke(); });
    c.fillStyle = '#f4f7ff'; c.beginPath(); c.arc(0, 1, 9, 0, TAU); c.fill();
  });
  sp('petrole', function (c) {
    rr(c, -14, -17, 28, 34, 5); c.fillStyle = '#1b1d28'; c.fill(); c.strokeStyle = '#ffd23d'; c.lineWidth = 2; c.stroke();
    c.beginPath(); c.moveTo(-14, -7); c.lineTo(14, -7); c.moveTo(-14, 7); c.lineTo(14, 7); c.stroke();
    c.fillStyle = '#35e0ff'; c.beginPath(); c.moveTo(0, -5); c.quadraticCurveTo(7, 4, 0, 6); c.quadraticCurveTo(-7, 4, 0, -5); c.fill();
  });
  sp('alu', function (c) {
    c.fillStyle = '#e7f1fa'; c.beginPath(); c.moveTo(-19, -4); c.lineTo(-11, -12); c.lineTo(21, -12); c.lineTo(13, -4); c.closePath(); c.fill();
    c.fillStyle = '#b6c7d8'; rr(c, -19, -4, 32, 14, 2); c.fill(); c.fillStyle = '#8fa6c4'; c.beginPath(); c.moveTo(13, -4); c.lineTo(21, -12); c.lineTo(21, -2); c.lineTo(13, 10); c.closePath(); c.fill();
    c.strokeStyle = '#4f6788'; c.lineWidth = 1.5; rr(c, -19, -4, 32, 14, 2); c.stroke(); c.fillStyle = '#ffffff99'; c.fillRect(-16, -2, 22, 3);
  });
  sp('plastique', function (c) {
    c.save(); c.rotate(-0.12); rr(c, -19, -12, 38, 24, 5); c.fillStyle = '#6ee7c8'; c.fill(); c.strokeStyle = '#1c8a73'; c.lineWidth = 2; c.stroke();
    c.fillStyle = '#ffffff66'; [[-10, -4, 3], [2, 3, 3.5], [10, -5, 2.5], [-4, 6, 2.2], [12, 5, 2]].forEach(function (p) { c.beginPath(); c.arc(p[0], p[1], p[2], 0, TAU); c.fill(); }); c.restore();
  });
  sp('nylon', function (c) {
    c.fillStyle = '#c9d6e6'; rr(c, -15, -16, 30, 6, 2); c.fill(); rr(c, -15, 10, 30, 6, 2); c.fill();
    c.fillStyle = '#ff8a3d'; rr(c, -11, -10, 22, 20, 2); c.fill(); c.strokeStyle = '#a34c12'; c.lineWidth = 1.5;
    for (var i = -7; i <= 7; i += 4) { c.beginPath(); c.moveTo(-11, i); c.lineTo(11, i + 2); c.stroke(); }
  });
  sp('tournevis', function (c) {
    c.save(); c.rotate(-0.5); rr(c, -9, -17, 18, 22, 4); c.fillStyle = '#ff8a3d'; c.fill(); c.strokeStyle = '#7a3a0c'; c.lineWidth = 2; c.stroke();
    rr(c, -7, -11, 14, 8, 2); c.fillStyle = '#16294a'; c.fill(); c.fillStyle = '#ffd23d'; c.fillRect(-3, -9, 6, 4);
    c.fillStyle = '#cfd9e8'; c.fillRect(-2.5, 5, 5, 8); c.beginPath(); c.moveTo(-2.5, 13); c.lineTo(2.5, 13); c.lineTo(0.5, 19); c.lineTo(-0.5, 19); c.closePath(); c.fill();
    c.fillStyle = '#16294a'; rr(c, -5, 5, 10, 4, 1); c.fill(); c.restore();
  });
  sp('fersouder', function (c) {
    c.save(); c.rotate(0.6); rr(c, -5, -18, 10, 20, 4); c.fillStyle = '#2a3b55'; c.fill(); c.strokeStyle = '#35e0ff'; c.lineWidth = 1.5; c.stroke();
    c.fillStyle = '#ffd23d'; c.fillRect(-5, 2, 10, 4); c.fillStyle = '#cfd9e8'; c.fillRect(-2, 6, 4, 10);
    c.fillStyle = '#ff6a2a'; c.beginPath(); c.moveTo(-2, 16); c.lineTo(2, 16); c.lineTo(0, 21); c.closePath(); c.fill(); c.restore();
  });
  sp('imprimante', function (c) {
    c.strokeStyle = '#35e0ff'; c.lineWidth = 2.5; rr(c, -17, -17, 34, 34, 3); c.stroke();
    c.fillStyle = '#16294a'; c.fillRect(-17, 12, 34, 5); c.fillStyle = '#ff8a3d'; c.fillRect(-14, -2, 28, 4);
    c.fillStyle = '#ffd23d'; c.beginPath(); c.moveTo(-3, 2); c.lineTo(3, 2); c.lineTo(0, 8); c.closePath(); c.fill();
    c.fillStyle = '#6ee7c8'; c.fillRect(-6, 8, 12, 6);
  });
  sp('etabli', function (c) {
    c.fillStyle = '#9a6b3a'; c.fillRect(-19, -6, 38, 7); c.strokeStyle = '#4a2f12'; c.lineWidth = 1.5; c.strokeRect(-19, -6, 38, 7);
    c.fillStyle = '#7a5229'; c.fillRect(-16, 1, 5, 17); c.fillRect(11, 1, 5, 17); c.strokeRect(-16, 1, 5, 17); c.strokeRect(11, 1, 5, 17);
    c.fillStyle = '#cfd9e8'; c.fillRect(-13, -14, 10, 8); c.fillStyle = '#ff8a3d'; c.fillRect(4, -12, 12, 6);
  });
  sp('doc', function (c) {
    rr(c, -14, -18, 28, 36, 3); c.fillStyle = '#f2ecd8'; c.fill(); c.strokeStyle = '#6b5a33'; c.lineWidth = 1.8; c.stroke();
    c.fillStyle = '#3b2c0a'; [-9, -2, 5, 12].forEach(function (y, i) { c.fillRect(-9, y - 1, 5, 4); c.fillRect(-1, y, i === 3 ? 6 : 11, 2); });
    c.strokeStyle = '#17a15a'; c.lineWidth = 2; c.beginPath(); c.moveTo(-9, -8); c.lineTo(-7, -6); c.lineTo(-3, -11); c.stroke();
  });
  sp('croquis', function (c) {
    rr(c, -16, -17, 32, 34, 3); c.fillStyle = '#e8f1ff'; c.fill(); c.strokeStyle = '#2b6ea6'; c.lineWidth = 1.8; c.stroke();
    c.strokeStyle = '#2b6ea6'; c.strokeRect(-10, -2, 14, 10); c.beginPath(); c.arc(-6, 11, 3, 0, TAU); c.arc(2, 11, 3, 0, TAU); c.stroke();
    E.fleche(c, -3, -13, -3, -4, '#ff4d5e', 2.5); E.fleche(c, 6, 3, 14, 3, '#1aa8c9', 2.5);
  });
  sp('laser', function (c) {
    rr(c, -8, -18, 16, 18, 4); c.fillStyle = '#2a3b55'; c.fill(); c.strokeStyle = '#35e0ff'; c.lineWidth = 2; c.stroke();
    c.strokeStyle = '#ff4d5e'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 12); c.stroke();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(0, 14, 4, 0, TAU); c.fill(); c.fillStyle = '#ffd23d';
    for (var i = 0; i < 6; i++) { var a = i * 1.05; c.fillRect(Math.cos(a) * 10 - 1, 14 + Math.sin(a) * 6, 2.5, 2.5); }
  });

  /* ---------- décor du haut du quai (panne 1) : enseigne à LED, horloge, crochet de levage ---------- */
  D.ledQuai = function (c, o, t) {
    rr(c, o.x, o.y, o.w, o.h, 6); c.fillStyle = '#05080f'; c.fill(); c.strokeStyle = '#2b6ea6'; c.lineWidth = 2; c.stroke();
    var msg = o.texte || 'BIENVENUE AU QUAI  ·  PORTEZ VOS LUNETTES  ·  ', c0 = c; c.save(); c.beginPath(); c.rect(o.x + 4, o.y + 3, o.w - 8, o.h - 6); c.clip();
    c.font = 'bold ' + Math.round(o.h * 0.5) + 'px ui-monospace,Menlo,monospace'; c.fillStyle = '#ff8a3d'; c.textBaseline = 'middle'; c.textAlign = 'left';
    var w = c.measureText(msg).width, dx = -((t * 50) % w); c.fillText(msg + msg + msg, o.x + 6 + dx, o.y + o.h / 2 + 1); c.restore();
  };
  D.horloge = function (c, o, t) {
    var r = Math.min(o.w, o.h) / 2, cx = o.x + r, cy = o.y + r;
    c.beginPath(); c.arc(cx, cy, r, 0, TAU); c.fillStyle = '#0d1b30'; c.fill(); c.strokeStyle = '#35e0ff'; c.lineWidth = 3; c.stroke();
    c.strokeStyle = '#9fb3cf'; c.lineWidth = 2; for (var i = 0; i < 12; i++) { var a = i * TAU / 12; c.beginPath(); c.moveTo(cx + Math.cos(a) * r * .8, cy + Math.sin(a) * r * .8); c.lineTo(cx + Math.cos(a) * r * .92, cy + Math.sin(a) * r * .92); c.stroke(); }
    var ah = t * 0.05 - 1.2, am = t * 0.6 - 1.57;
    c.strokeStyle = '#e8f1ff'; c.lineWidth = 4; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(ah) * r * .5, cy + Math.sin(ah) * r * .5); c.stroke();
    c.lineWidth = 2.5; c.strokeStyle = '#ff8a3d'; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(am) * r * .75, cy + Math.sin(am) * r * .75); c.stroke();
  };
  D.crochet = function (c, o, t) {
    var sw = Math.sin(t * 1.1) * 0.05; c.save(); c.translate(o.x + o.w / 2, o.y); c.rotate(sw);
    c.fillStyle = '#16294a'; c.strokeStyle = '#35e0ff'; c.lineWidth = 2; rr(c, -16, 0, 32, 14, 4); c.fill(); c.stroke();
    c.strokeStyle = '#9fb3cf'; c.lineWidth = 4; c.setLineDash([8, 4]); c.beginPath(); c.moveTo(0, 14); c.lineTo(0, o.h - 30); c.stroke(); c.setLineDash([]);
    c.strokeStyle = '#ffd23d'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, o.h - 30); c.lineTo(0, o.h - 14); c.arc(-9, o.h - 14, 9, 0, Math.PI * 0.95); c.stroke(); c.lineCap = 'butt';
    c.restore();
  };

  /* =========================================================
     FONDS
     ========================================================= */
  E.fonds.atelier = function (c, W, Hh, t, sc) {
    var sol = sc.sol || 440, g = c.createLinearGradient(0, 0, 0, Hh); g.addColorStop(0, '#13233f'); g.addColorStop(1, '#0a1220');
    c.fillStyle = g; c.fillRect(0, 0, W, Hh);
    // panneau perforé
    c.fillStyle = '#0d1b30'; c.fillRect(30, 50, W - 60, sol - 70); c.strokeStyle = '#2b6ea6'; c.lineWidth = 3; c.strokeRect(30, 50, W - 60, sol - 70);
    c.fillStyle = '#2b6ea666'; for (var x = 46; x < W - 40; x += 24) for (var y = 66; y < sol - 30; y += 24) { c.beginPath(); c.arc(x, y, 1.7, 0, TAU); c.fill(); }
    if (sc.outils !== false) {
      c.strokeStyle = '#35e0ff55'; c.lineWidth = 2.5; c.lineCap = 'round';
      c.beginPath(); c.moveTo(70, 70); c.lineTo(70, 110); c.moveTo(56, 70); c.lineTo(84, 70); c.stroke();       // marteau
      c.beginPath(); c.arc(140, 82, 12, 0.6, 5.7); c.moveTo(150, 90); c.lineTo(168, 108); c.stroke();            // clé
      c.beginPath(); c.moveTo(880, 70); c.lineTo(920, 100); c.lineTo(900, 110); c.closePath(); c.stroke();      // scie
      c.beginPath(); c.arc(840, 90, 14, 0, TAU); c.moveTo(840, 104); c.lineTo(840, 130); c.stroke(); c.lineCap = 'butt';
    }
    var gs = c.createLinearGradient(0, sol, 0, Hh); gs.addColorStop(0, '#13243e'); gs.addColorStop(1, '#070d18'); c.fillStyle = gs; c.fillRect(0, sol, W, Hh - sol);
    c.strokeStyle = '#35e0ff'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, sol); c.lineTo(W, sol); c.stroke();
    c.fillStyle = 'rgba(159,179,207,.12)'; c.font = 'bold 54px system-ui'; c.textAlign = 'right'; c.textBaseline = 'alphabetic'; c.fillText(sc.titreFond || 'ATELIER', W - 30, Hh - 30);
  };
  E.fonds.exterieur = function (c, W, Hh, t, sc) {
    var sol = sc.sol || 440, qx = sc.quaiX || 710, qy = sc.quaiY || 200;
    var g = c.createLinearGradient(0, 0, 0, sol); g.addColorStop(0, '#070d22'); g.addColorStop(1, '#1d2f5a'); c.fillStyle = g; c.fillRect(0, 0, W, Hh);
    c.fillStyle = '#ffffff99'; for (var i = 0; i < 38; i++) { var sx = (i * 197) % W, sy = (i * 89) % 150 + 6; c.globalAlpha = .35 + .35 * Math.sin(t * 2 + i); c.fillRect(sx, sy, 2, 2); } c.globalAlpha = 1;
    // bâtiment à gauche
    c.fillStyle = '#0d1b30'; c.fillRect(0, 70, 250, sol - 70); c.strokeStyle = '#2b6ea6'; c.lineWidth = 3; c.strokeRect(0, 70, 250, sol - 70);
    c.fillStyle = '#ffd23d33'; c.fillRect(180, 100, 52, 62); c.strokeStyle = '#ffd23d'; c.lineWidth = 2; c.strokeRect(180, 100, 52, 62); c.beginPath(); c.moveTo(206, 100); c.lineTo(206, 162); c.moveTo(180, 131); c.lineTo(232, 131); c.stroke();
    // quai surélevé à droite
    c.fillStyle = '#13243e'; c.fillRect(qx, qy, W - qx, sol - qy); c.strokeStyle = '#35e0ff'; c.lineWidth = 3; c.strokeRect(qx, qy, W - qx + 4, sol - qy);
    c.save(); c.beginPath(); c.rect(qx, qy, W - qx, 12); c.clip(); c.fillStyle = '#ffb02e'; for (var x = qx - 30; x < W + 40; x += 40) { c.beginPath(); c.moveTo(x, qy + 12); c.lineTo(x + 20, qy); c.lineTo(x + 40, qy); c.lineTo(x + 20, qy + 12); c.fill(); } c.restore();
    T(c, 'QUAI', (qx + W) / 2, qy + 70, 34, 'rgba(159,179,207,.35)'); T(c, 'DE CHARGEMENT', (qx + W) / 2, qy + 104, 17, 'rgba(159,179,207,.35)');
    // sol mouillé
    var gs = c.createLinearGradient(0, sol, 0, Hh); gs.addColorStop(0, '#16294a'); gs.addColorStop(1, '#070d18'); c.fillStyle = gs; c.fillRect(0, sol, W, Hh - sol);
    c.strokeStyle = '#35e0ff'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, sol); c.lineTo(qx, sol); c.stroke();
    c.fillStyle = '#35e0ff22'; [[300, 470, 90], [520, 490, 120], [150, 500, 70]].forEach(function (f) { c.beginPath(); c.ellipse(f[0], f[1], f[2], 9, 0, 0, TAU); c.fill(); });
  };

  /* =========================================================
     DESSINS D'OBJETS
     ========================================================= */
  D.pluie = function (c, o, t) {
    c.save(); c.strokeStyle = 'rgba(160,200,255,.5)'; c.lineWidth = 1.5; c.beginPath();
    var n = 80;
    for (var i = 0; i < n; i++) {
      var x = (i * 137.3) % 960, y = ((t * 520 + i * 61.7) % 580) - 20;
      if (o.abri && x > o.abri.x && x < o.abri.x + o.abri.w && y > o.abri.y && y < o.abri.y + o.abri.h) continue;
      c.moveTo(x, y); c.lineTo(x - 5, y + 16);
    }
    c.stroke(); c.restore();
  };
  D.tapisColis = function (c, o, t) {
    D.tapis(c, o, t);
    var n = 5, esp = o.w / n, kinds = ['?', '?', '?', '?', '?'];
    for (var i = 0; i < n; i++) {
      var x = o.x + 20 + ((i * esp + t * 40) % (o.w - 50));
      c.save(); rr(c, x, o.y - 26, 28, 26, 3); c.fillStyle = '#7a5229'; c.fill(); c.strokeStyle = '#d9a066'; c.lineWidth = 2; c.stroke();
      c.fillStyle = '#ffd23d'; c.font = 'bold 15px system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(kinds[i], x + 14, o.y - 12); c.restore();
    }
  };
  D.bac = function (c, o, t) {
    var col = o.couleur || '#35e0ff';
    rr(c, o.x, o.y, o.w, 40, 6); c.fillStyle = '#06101c'; c.fill(); c.strokeStyle = col; c.lineWidth = 2.5; c.stroke();
    lignes(c, String(o.titre || '').split('\n'), o.x + o.w / 2, o.y + 20 - ((String(o.titre || '').split('\n').length - 1) * 8), 12.5, col);
    c.fillStyle = '#0d1b30'; c.fillRect(o.x + 4, o.y + 46, o.w - 8, o.h - 46); c.strokeStyle = col; c.lineWidth = 2; c.strokeRect(o.x + 4, o.y + 46, o.w - 8, o.h - 46);
    c.strokeStyle = col + '66'; c.lineWidth = 1; for (var i = 1; i < 3; i++) { c.beginPath(); c.moveTo(o.x + 4, o.y + 46 + i * (o.h - 46) / 3); c.lineTo(o.x + o.w - 4, o.y + 46 + i * (o.h - 46) / 3); c.stroke(); }
    var tail = o.taille || 34;
    (o.contenu || []).forEach(function (k, i) { if (SP[k]) SP[k](c, o.x + 20 + (i % 3) * 36, o.y + 70 + Math.floor(i / 3) * 2, tail); });
  };
  D.planchette = function (c, o, t) {
    c.save(); c.translate(o.x + o.w / 2, o.y + o.h / 2); c.rotate(-0.04);
    rr(c, -o.w / 2, -o.h / 2, o.w, o.h, 8); c.fillStyle = '#6b4a26'; c.fill(); c.strokeStyle = '#3a2610'; c.lineWidth = 2; c.stroke();
    c.fillStyle = '#e9dcb8'; c.fillRect(-o.w / 2 + 8, -o.h / 2 + 18, o.w - 16, o.h - 26);
    c.fillStyle = '#cfd9e8'; rr(c, -22, -o.h / 2 - 4, 44, 16, 4); c.fill(); c.strokeStyle = '#4f6788'; c.stroke();
    c.fillStyle = '#3b2c0a'; c.font = 'bold 12px system-ui'; c.textAlign = 'left'; c.textBaseline = 'middle';
    ['Règle du tri', '1 : naturel', '2 : transformé', '3 : outils'].forEach(function (s, i) { c.fillText(s, -o.w / 2 + 14, -o.h / 2 + 32 + i * 22); });
    c.restore();
  };
  D.gamelle = function (c, o, t) {
    rr(c, o.x, o.y + 10, o.w, o.h - 10, 6); c.fillStyle = '#d94b4b'; c.fill(); c.strokeStyle = '#7a1c1c'; c.lineWidth = 2; c.stroke();
    c.fillStyle = '#e9dcb8'; c.fillRect(o.x + 6, o.y + 4, o.w - 12, 10); c.fillStyle = '#7ec26b'; c.fillRect(o.x + 10, o.y + 2, o.w - 20, 5);
    c.strokeStyle = '#cfd9e8'; c.lineWidth = 3; c.beginPath(); c.arc(o.x + o.w / 2, o.y + 10, o.w / 4, Math.PI, 0); c.stroke();
    T(c, 'MIAM', o.x + o.w / 2, o.y + o.h / 2 + 8, 11, '#fff');
  };
  D.facture = function (c, o, t) {
    c.save(); c.translate(o.x + o.w / 2, o.y + o.h / 2); c.rotate(0.05);
    c.fillStyle = '#f2ecd8'; c.fillRect(-o.w / 2, -o.h / 2, o.w, o.h); c.strokeStyle = '#8a7a55'; c.lineWidth = 1.5; c.strokeRect(-o.w / 2, -o.h / 2, o.w, o.h);
    c.fillStyle = '#ff4d5e'; c.beginPath(); c.arc(0, -o.h / 2, 7, 0, TAU); c.fill();
    T(c, 'FACTURE', 0, -o.h / 2 + 24, 17, '#3b2c0a'); T(c, 'Rampe n° 2', 0, -o.h / 2 + 46, 13, '#3b2c0a', 'center', false);
    c.strokeStyle = '#8a7a55'; c.beginPath(); c.moveTo(-o.w / 2 + 10, -o.h / 2 + 58); c.lineTo(o.w / 2 - 10, -o.h / 2 + 58); c.stroke();
    T(c, 'TOTAL : 2 400 $', 0, -o.h / 2 + 80, 14, '#c0182b'); T(c, 'Budget : 800 $', 0, -o.h / 2 + 102, 13, '#3b2c0a', 'center', false);
    c.save(); c.rotate(-0.25); c.strokeStyle = '#c0182b'; c.lineWidth = 3; rr(c, -44, o.h / 2 - 42, 88, 26, 4); c.stroke(); T(c, 'DÉPASSÉ', 0, o.h / 2 - 29, 15, '#c0182b'); c.restore();
    c.restore();
  };
  D.cone = function (c, o) {
    c.fillStyle = '#ff7a1f'; c.beginPath(); c.moveTo(o.x + o.w / 2, o.y); c.lineTo(o.x + o.w - 4, o.y + o.h - 8); c.lineTo(o.x + 4, o.y + o.h - 8); c.closePath(); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.moveTo(o.x + o.w * .36, o.y + o.h * .38); c.lineTo(o.x + o.w * .64, o.y + o.h * .38); c.lineTo(o.x + o.w * .72, o.y + o.h * .6); c.lineTo(o.x + o.w * .28, o.y + o.h * .6); c.closePath(); c.fill();
    c.fillStyle = '#1b1d28'; c.fillRect(o.x, o.y + o.h - 8, o.w, 8);
  };
  D.palette = function (c, o) {
    c.fillStyle = '#7a5229'; c.fillRect(o.x, o.y + o.h - 12, o.w, 12); c.strokeStyle = '#d9a066'; c.lineWidth = 2; c.strokeRect(o.x, o.y + o.h - 12, o.w, 12);
    for (var i = 0; i < 2; i++) for (var j = 0; j < 3 - i; j++) { var x = o.x + 10 + j * 48 + i * 24, y = o.y + o.h - 12 - (i + 1) * 36; rr(c, x, y, 44, 36, 3); c.fillStyle = '#2a4a76'; c.fill(); c.strokeStyle = '#ff8a3d'; c.lineWidth = 2; c.stroke(); }
  };
  // rampe : (x,y) coin haut-gauche de la boîte ; elle monte du bas-gauche vers le haut-droit
  D.rampe = function (c, o, t, S) {
    var ax = o.x, ay = o.y + o.h, bx = o.x + o.w, by = o.y, L = Math.hypot(bx - ax, by - ay), dx = (bx - ax) / L, dy = (by - ay) / L, nx = dy, ny = -dx, ep = o.epais || 16;
    var ang = Math.atan2(dy, dx);
    c.save();
    if (o.toit) { // abri
      c.fillStyle = '#16294acc'; c.strokeStyle = '#35e0ff'; c.lineWidth = 3; c.beginPath(); c.moveTo(ax - 20 + nx * 100, ay + ny * 100); c.lineTo(bx + 10 + nx * 100, by + ny * 100); c.lineTo(bx + 10 + nx * 112, by + ny * 112); c.lineTo(ax - 20 + nx * 112, ay + ny * 112); c.closePath(); c.fill(); c.stroke();
      c.strokeStyle = '#35e0ff88'; c.lineWidth = 3; [0.05, 0.5, 0.97].forEach(function (f) { var px = ax + dx * L * f, py = ay + dy * L * f; c.beginPath(); c.moveTo(px + nx * 100, py + ny * 100); c.lineTo(px, py); c.stroke(); });
    }
    [0.1, 0.5, 0.9].forEach(function (f) { var px = ax + dx * L * f, py = ay + dy * L * f; c.fillStyle = '#16294a'; c.strokeStyle = '#2b6ea6'; c.lineWidth = 2; c.fillRect(px - 5, py, 10, 440 - py); c.strokeRect(px - 5, py, 10, 440 - py); });
    c.beginPath(); c.moveTo(ax, ay); c.lineTo(bx, by); c.lineTo(bx - nx * ep, by - ny * ep); c.lineTo(ax - nx * ep, ay - ny * ep); c.closePath();
    c.fillStyle = o.couleur || '#3b5578'; c.fill(); c.strokeStyle = o.bord || '#9fb3cf'; c.lineWidth = 3; c.stroke();
    if (o.convoyeur) { // bande qui monte
      c.save(); c.strokeStyle = '#ffd23d'; c.lineWidth = 3; var off = (t * 70) % 30;
      for (var s = -30; s < L; s += 30) { var k = s + off; if (k < 4 || k > L - 4) continue; var px = ax + dx * k, py = ay + dy * k; c.beginPath(); c.moveTo(px + nx * 3 - dx * 6, py + ny * 3 - dy * 6); c.lineTo(px + nx * 3 + dx * 4, py + ny * 3 + dy * 4); c.lineTo(px + nx * 3 - dx * 6, py + ny * 3 - dy * 6 + 0); c.stroke(); }
      c.restore();
    }
    if (o.rouille) { c.fillStyle = '#c4572b'; [[.2, 3], [.34, 5], [.58, 4], [.72, 6], [.86, 4], [.47, 3]].forEach(function (r) { var px = ax + dx * L * r[0] - nx * 5, py = ay + dy * L * r[0] - ny * 5; c.beginPath(); c.arc(px, py, r[1] + 2, 0, TAU); c.fill(); }); }
    if (o.flaque) { c.fillStyle = '#35e0ff55'; c.save(); c.translate(ax + dx * L * .3, ay + dy * L * .3); c.rotate(ang); c.beginPath(); c.ellipse(0, 1, 34, 4, 0, 0, TAU); c.fill(); c.restore(); }
    (o.caisses || []).forEach(function (f) {
      var px = ax + dx * L * f.f + nx * 1, py = ay + dy * L * f.f + ny * 1;
      c.save(); c.translate(px, py); c.rotate(ang + (f.vibre ? Math.sin(t * 14) * 0.02 : 0)); D.caisse(c, { x: -26, y: -46, w: 52, h: 46, etiquette: f.etiquette || '' }, t); c.restore();
    });
    c.restore();
  };
  D.feuilleA = function (c, o, t) {
    c.save(); c.translate(o.x + o.w / 2, o.y + o.h / 2); c.rotate(-0.03);
    c.fillStyle = '#f4f1e6'; c.fillRect(-o.w / 2, -o.h / 2, o.w, o.h); c.strokeStyle = '#8a7a55'; c.lineWidth = 2; c.strokeRect(-o.w / 2, -o.h / 2, o.w, o.h);
    c.fillStyle = '#ffd23d'; c.beginPath(); c.arc(0, -o.h / 2, 7, 0, TAU); c.fill();
    T(c, 'SCHÉMA 1', 0, -o.h / 2 + 22, 15, '#2b4a7a');
    c.strokeStyle = '#2b4a7a'; c.lineWidth = 2.5; c.strokeRect(-48, 6, 96, 28); c.beginPath(); c.arc(-30, 42, 9, 0, TAU); c.arc(30, 42, 9, 0, TAU); c.stroke();
    E.fleche(c, 0, -34, 0, 2, '#d0283a', 3.5); T(c, 'poids', 24, -22, 12, '#d0283a');
    E.fleche(c, -40, 62, 44, 62, '#0f8fb0', 3.5); T(c, 'avance', 0, 76, 12, '#0f8fb0');
    c.restore();
  };
  D.feuilleB = function (c, o, t) {
    c.save(); c.translate(o.x + o.w / 2, o.y + o.h / 2); c.rotate(0.025);
    c.fillStyle = '#d8e8f7'; c.fillRect(-o.w / 2, -o.h / 2, o.w, o.h); c.strokeStyle = '#2b6ea6'; c.lineWidth = 2; c.strokeRect(-o.w / 2, -o.h / 2, o.w, o.h);
    c.fillStyle = '#ffd23d'; c.beginPath(); c.arc(0, -o.h / 2, 7, 0, TAU); c.fill();
    T(c, 'SCHÉMA 2', 0, -o.h / 2 + 20, 15, '#10335a');
    c.strokeStyle = '#10335a'; c.lineWidth = 2; c.strokeRect(-70, -30, 140, 22); c.beginPath(); c.arc(-48, 12, 11, 0, TAU); c.arc(48, 12, 11, 0, TAU); c.stroke();
    c.setLineDash([4, 3]); c.beginPath(); c.moveTo(-48, -8); c.lineTo(-48, 1); c.moveTo(48, -8); c.lineTo(48, 1); c.stroke(); c.setLineDash([]);
    c.strokeStyle = '#c0182b'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(-70, -42); c.lineTo(70, -42); c.moveTo(-70, -46); c.lineTo(-70, -38); c.moveTo(70, -46); c.lineTo(70, -38); c.stroke();
    T(c, '120 cm', 0, -48, 11, '#c0182b'); T(c, 'Ø 15 cm', 48, 32, 11, '#c0182b');
    lignes(c, ['panneau : bois 10 mm', 'axes : vis acier 5 mm'], -o.w / 2 + 14, 54, 12, '#10335a', 'left', 17);
    c.restore();
  };
  D.chariot = function (c, o, t) { // o.x,y,w,h ; o.fini : bien construit ; o.rouler : décalage
    var fini = !!o.fini, x = o.x, y = o.y, w = o.w, h = o.h, rA = fini ? 17 : 12, rB = fini ? 17 : 24;
    c.save(); c.lineWidth = 3;
    // panneau
    c.save(); c.translate(x + w / 2, y + h - 52); if (!fini) c.rotate(-0.07);
    rr(c, -w / 2, -20, w, fini ? 22 : 16, 3); c.fillStyle = fini ? '#b98b55' : '#d9a066'; c.fill(); c.strokeStyle = '#6b4a26'; c.stroke();
    if (!fini) { c.strokeStyle = '#6b4a26'; c.beginPath(); c.moveTo(-w * .1, -20); c.lineTo(-w * .05, -4); c.stroke(); }
    c.restore();
    // roues
    var rx = o.roule || 0;
    [[x + 36, rA, 0], [x + w - 36, rB, 1]].forEach(function (r) {
      var cy = y + h - r[1]; c.beginPath(); c.arc(r[0], cy, r[1], 0, TAU); c.fillStyle = '#16294a'; c.fill(); c.strokeStyle = '#35e0ff'; c.stroke();
      c.save(); c.translate(r[0], cy); c.rotate(rx / r[1] + t * (o.tourne || 0)); c.beginPath(); c.moveTo(-r[1] + 3, 0); c.lineTo(r[1] - 3, 0); c.moveTo(0, -r[1] + 3); c.lineTo(0, r[1] - 3); c.lineWidth = 2; c.stroke(); c.restore();
    });
    // essieux
    c.strokeStyle = '#cfd9e8'; c.lineWidth = 6; c.beginPath(); c.moveTo(x + 36, y + h - rA); c.lineTo(x + 36, y + h - 48); c.moveTo(x + w - 36, y + h - rB); c.lineTo(x + w - 36, y + h - 48 + (fini ? 0 : -4)); c.stroke();
    if (o.etiquette) { c.fillStyle = '#f2e6a8'; c.fillRect(x + w / 2 - 150, y + 2, 300, 22); T(c, o.etiquette, x + w / 2, y + 13, 13, '#3b2c0a'); }
    c.restore();
  };
  D.metre = function (c, o, t) {
    c.fillStyle = '#ffd23d'; c.strokeStyle = '#7a5a0a'; c.lineWidth = 2; rr(c, o.x, o.y, o.w, o.h, 8); c.fill(); c.stroke();
    c.fillStyle = '#16294a'; c.beginPath(); c.arc(o.x + o.w / 2, o.y + o.h / 2, o.h / 4, 0, TAU); c.fill();
    c.strokeStyle = '#ffffff88'; c.lineWidth = 2; c.beginPath(); c.moveTo(o.x + 4, o.y + 6); c.lineTo(o.x + o.w - 4, o.y + 6); c.stroke();
    T(c, 'NEUF', o.x + o.w / 2, o.y + o.h - 6, 9, '#7a5a0a');
  };
  D.thermos = function (c, o) {
    rr(c, o.x, o.y, o.w, o.h, 8); c.fillStyle = '#4fb3a6'; c.fill(); c.strokeStyle = '#1c6b61'; c.lineWidth = 2; c.stroke();
    c.fillStyle = '#16294a'; c.fillRect(o.x - 2, o.y - 8, o.w + 4, 10); c.fillStyle = '#ffffff55'; c.fillRect(o.x + 5, o.y + 8, 4, o.h - 16);
  };
  D.soudeur = function (c, o, t) {
    var bx = o.x + 60, by = o.y + o.h - 10, a1 = -1.15 + Math.sin(t * 1.4) * 0.05, a2 = 0.95 + Math.sin(t * 1.4) * 0.12;
    c.save(); c.lineCap = 'round';
    c.fillStyle = '#16294a'; c.strokeStyle = '#35e0ff'; c.lineWidth = 2.5; rr(c, o.x + 10, by - 12, 100, 22, 4); c.fill(); c.stroke();
    var j1x = bx + Math.cos(a1) * 120, j1y = by - 12 + Math.sin(a1) * 120, j2x = j1x + Math.cos(a1 + a2) * 100, j2y = j1y + Math.sin(a1 + a2) * 100;
    c.strokeStyle = '#0a1426'; c.lineWidth = 22; c.beginPath(); c.moveTo(bx, by - 12); c.lineTo(j1x, j1y); c.lineTo(j2x, j2y); c.stroke();
    c.strokeStyle = o.eteint ? '#4f6788' : '#ff8a3d'; c.lineWidth = 14; c.beginPath(); c.moveTo(bx, by - 12); c.lineTo(j1x, j1y); c.lineTo(j2x, j2y); c.stroke();
    c.fillStyle = '#cfd9e8'; [[bx, by - 12], [j1x, j1y]].forEach(function (p) { c.beginPath(); c.arc(p[0], p[1], 11, 0, TAU); c.fill(); c.strokeStyle = '#0a1426'; c.lineWidth = 3; c.stroke(); });
    var tx = j2x + 14, ty = j2y + 26; c.fillStyle = '#2a3b55'; rr(c, j2x - 12, j2y - 4, 26, 30, 4); c.fill(); c.strokeStyle = '#35e0ff'; c.lineWidth = 2; c.stroke();
    // pièce à souder
    var py = j2y + 62; c.fillStyle = '#16294a'; c.fillRect(tx - 10, py + 6, 20, o.y + o.h - py - 6); c.strokeStyle = '#2b6ea6'; c.lineWidth = 2; c.strokeRect(tx - 10, py + 6, 20, o.y + o.h - py - 6);
    c.fillStyle = '#8fa6c4'; c.fillRect(tx - 70, py - 8, 140, 14); c.strokeStyle = '#4f6788'; c.lineWidth = 2; c.strokeRect(tx - 70, py - 8, 140, 14);
    if (o.eteint) { T(c, 'VERROUILLÉ', tx, py - 30, 15, '#ff4d5e'); }
    else {
      var sx = tx - 50 + ((t * 70) % 100); c.strokeStyle = '#cfe9ff'; c.lineWidth = 3; c.beginPath(); c.moveTo(j2x + 1, j2y + 26); c.lineTo(sx, py - 8); c.stroke();
      var g = c.createRadialGradient(sx, py - 8, 1, sx, py - 8, 30); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(.4, 'rgba(255,210,61,.6)'); g.addColorStop(1, 'rgba(255,138,61,0)'); c.fillStyle = g; c.beginPath(); c.arc(sx, py - 8, 30, 0, TAU); c.fill();
      c.fillStyle = '#ffd23d'; for (var i = 0; i < 10; i++) { var a = i * 0.9 + t * 9, r = (i * 7 + t * 90) % 30; c.fillRect(sx + Math.cos(a) * r, py - 8 - Math.abs(Math.sin(a)) * r, 3, 3); }
      c.strokeStyle = '#ff6a2a'; c.lineWidth = 3; c.beginPath(); c.moveTo(tx - 68, py - 8); c.lineTo(Math.min(sx, tx + 68), py - 8); c.stroke();
    }
    c.restore();
  };
  D.borne = function (c, o, t) {
    rr(c, o.x, o.y, o.w, o.h, 8); c.fillStyle = '#16294a'; c.fill(); c.strokeStyle = '#35e0ff'; c.lineWidth = 2.5; c.stroke();
    rr(c, o.x + 10, o.y + 10, o.w - 20, o.h * .5, 5); c.fillStyle = '#04100a'; c.fill(); c.strokeStyle = '#3dff9a'; c.lineWidth = 1.5; c.stroke();
    var ok = !!o.ok;
    T(c, ok ? 'ACCÈS ACCORDÉ' : 'PHRASE DE PASSE :', o.x + o.w / 2, o.y + 26, 12.5, ok ? '#3dff9a' : '#3dff9a');
    if (!ok) { T(c, 'La ______ est…', o.x + o.w / 2, o.y + 46, 13, '#3dff9a'); if (Math.sin(t * 6) > 0) { c.fillStyle = '#3dff9a'; c.fillRect(o.x + o.w / 2 + 44, o.y + 40, 8, 13); } }
    else T(c, '✓ phrase reconnue', o.x + o.w / 2, o.y + 46, 13, '#3dff9a');
    c.fillStyle = '#ff8a3d'; for (var i = 0; i < 6; i++) { c.beginPath(); c.arc(o.x + 24 + (i % 3) * 22, o.y + o.h * .62 + Math.floor(i / 3) * 20, 6, 0, TAU); c.fill(); }
    c.fillStyle = ok ? '#3dff9a' : '#ff4d5e'; c.beginPath(); c.arc(o.x + o.w - 22, o.y + o.h - 22, 8, 0, TAU); c.fill();
  };
  D.moulage = function (c, o, t) {
    rr(c, o.x, o.y + 20, o.w, o.h - 20, 6); c.fillStyle = '#16294a'; c.fill(); c.strokeStyle = '#35e0ff'; c.lineWidth = 2.5; c.stroke();
    c.beginPath(); c.moveTo(o.x + 14, o.y + 20); c.lineTo(o.x + o.w / 2 - 6, o.y); c.lineTo(o.x + o.w / 2 + 6, o.y); c.lineTo(o.x + o.w - 14, o.y + 20); c.fillStyle = '#2a3b55'; c.fill(); c.stroke();
    c.fillStyle = '#ff8a3d'; c.fillRect(o.x + 14, o.y + o.h - 14, o.w - 28, 6);
    [['#ff4d5e', 0], ['#ffd23d', 1], ['#35e0ff', 2]].forEach(function (p) { var px = o.x + 12 + p[1] * 30, py = o.y + o.h - 18; rr(c, px, py - 20, 24, 20, 3); c.fillStyle = p[0]; c.fill(); c.strokeStyle = '#06101c'; c.lineWidth = 2; c.stroke(); c.fillStyle = p[0]; c.fillRect(px + 4, py - 24, 6, 5); c.fillRect(px + 14, py - 24, 6, 5); });
  };
  D.panier = function (c, o, t) {
    c.save(); c.beginPath(); c.moveTo(o.x + 6, o.y + 22); c.lineTo(o.x + o.w - 6, o.y + 22); c.lineTo(o.x + o.w - 22, o.y + o.h); c.lineTo(o.x + 22, o.y + o.h); c.closePath(); c.fillStyle = '#b98b55'; c.fill(); c.clip();
    c.strokeStyle = '#6b4a26'; c.lineWidth = 3;
    for (var i = -6; i < 16; i++) { c.beginPath(); c.moveTo(o.x + i * 12, o.y + 18); c.lineTo(o.x + i * 12 + 40, o.y + o.h); c.moveTo(o.x + i * 12 + 40, o.y + 18); c.lineTo(o.x + i * 12, o.y + o.h); c.stroke(); }
    c.restore(); c.strokeStyle = '#6b4a26'; c.lineWidth = 4; c.beginPath(); c.ellipse(o.x + o.w / 2, o.y + 22, o.w / 2 - 6, 8, 0, 0, TAU); c.stroke();
    c.beginPath(); c.arc(o.x + o.w / 2, o.y + 22, o.w / 2 - 14, Math.PI, 0); c.stroke();
  };
  D.ecranTelecom = function (c, o, t) {
    rr(c, o.x, o.y, o.w, o.h, 8); c.fillStyle = '#04100a'; c.fill(); c.strokeStyle = '#35e0ff'; c.lineWidth = 3; c.stroke();
    T(c, 'ANALYSE · TÉLÉCOMMUNICATIONS', o.x + o.w / 2, o.y + 16, 11.5, '#3dff9a');
    var cx = o.x + o.w * .3, cy = o.y + o.h * .78;
    c.strokeStyle = '#3dff9a'; c.lineWidth = 3; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx, cy - 46); c.moveTo(cx - 10, cy); c.lineTo(cx, cy - 46); c.lineTo(cx + 10, cy); c.stroke();
    for (var i = 0; i < 3; i++) { var p = ((t * 0.9 + i / 3) % 1); c.strokeStyle = 'rgba(61,255,154,' + (1 - p) + ')'; c.lineWidth = 2; c.beginPath(); c.arc(cx, cy - 46, 8 + p * 40, -1, 1); c.stroke(); c.beginPath(); c.arc(cx, cy - 46, 8 + p * 40, Math.PI - 1, Math.PI + 1); c.stroke(); }
    c.strokeStyle = '#3dff9a'; c.lineWidth = 2; c.beginPath(); for (var k = 0; k <= 60; k++) { var xx = o.x + o.w * .55 + k * (o.w * .4 / 60), yy = o.y + o.h * .55 + Math.sin(k * .4 + t * 4) * 14; if (k) c.lineTo(xx, yy); else c.moveTo(xx, yy); } c.stroke();
  };
  D.tasse = function (c, o, t) {
    rr(c, o.x, o.y + 12, o.w - 10, o.h - 12, 6); c.fillStyle = '#f2f2f2'; c.fill(); c.strokeStyle = '#8a8a8a'; c.lineWidth = 2; c.stroke();
    c.beginPath(); c.arc(o.x + o.w - 10, o.y + o.h * .55, 9, -1.5, 1.5); c.stroke();
    c.fillStyle = '#5a3a1a'; c.fillRect(o.x + 4, o.y + 16, o.w - 18, 5);
    c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 2; for (var i = 0; i < 3; i++) { c.beginPath(); c.moveTo(o.x + 12 + i * 10, o.y + 8); c.quadraticCurveTo(o.x + 7 + i * 10 + Math.sin(t * 3 + i) * 5, o.y - 6, o.x + 12 + i * 10, o.y - 18); c.stroke(); }
  };
  D.boite = function (c, o) { // boîte d'identité : texte libre sur fond sombre
    rr(c, o.x, o.y, o.w, o.h, 8); c.fillStyle = '#06101cdd'; c.fill(); c.strokeStyle = o.couleur || '#35e0ff'; c.lineWidth = 2; c.stroke();
    lignes(c, String(o.texte).split('\n'), o.x + o.w / 2, o.y + o.h / 2 - (String(o.texte).split('\n').length - 1) * (o.taille || 14) / 2 - 1, o.taille || 14, o.couleur || '#e8f1ff');
  };

  /* =========================================================
     TESTS ANIMÉS (une scène par panne). fonction (c, t, T, info) ; t = secondes depuis le lancement (0 = prêt)
     ========================================================= */
  var TS = E.tests1 = {};
  // 1. le tri : tout arrive dans le bon bac
  var ITEMS = [['minerai', 0], ['alu', 1], ['tournevis', 2], ['coton', 0], ['nylon', 1], ['imprimante', 2], ['petrole', 0], ['plastique', 1], ['fersouder', 2], ['etabli', 2]];
  TS.tri = function (c, t, TT) {
    E.fonds.quai(c, 960, 540, TT, { sol: 430 });
    var bacs = [{ x: 600, titre: 'MATIÈRES\nPREMIÈRES', couleur: '#ff8a3d' }, { x: 720, titre: 'MATÉRIAUX', couleur: '#3dff9a' }, { x: 840, titre: 'MATÉRIEL', couleur: '#35e0ff' }];
    var cnt = [0, 0, 0], arr = [[], [], []];
    var items = [];
    ITEMS.forEach(function (it, i) {
      var u0 = (t - 0.3 - i * 0.5) / 1.5; items.push({ k: it[0], b: it[1], u: u0, i: i });
      if (u0 >= 1) arr[it[1]].push(it[0]);
    });
    bacs.forEach(function (b, k) { b.contenu = []; b.y = 336; b.w = 112; b.h = 94; b.taille = 26; D.bac(c, b, TT); });
    // contenu arrivé (4 par rangée)
    bacs.forEach(function (b, k) { arr[k].forEach(function (nom, j) { SP[nom](c, b.x + 18 + (j % 4) * 26, b.y + 64 + Math.floor(j / 4) * 24, 24); }); });
    D.tapis(c, { x: 30, y: 396, w: 540, h: 34 }, TT);
    items.forEach(function (it) {
      if (it.u <= 0 || it.u >= 1) return;
      var x, y, b = bacs[it.b], tx = b.x + 18 + (arr[it.b].length % 4) * 26, ty = b.y + 66;
      if (it.u < 0.6) { x = 60 + (it.u / 0.6) * 520; y = 372; } else { var v = (it.u - 0.6) / 0.4; x = 580 + (tx - 580) * v; y = 372 + (ty - 372) * v - Math.sin(v * Math.PI) * 50; }
      SP[it.k](c, x, y, 30);
    });
    var fini = t > 0.3 + ITEMS.length * 0.5 + 1.5;
    if (t <= 0) bandeau(c, 'PRÊT : le tapis va trier tout seul', '#35e0ff');
    else if (!fini) bandeau(c, 'Chaque chose dans le bon bac…', '#ff8a3d');
    else bandeau(c, 'TRI TERMINÉ : plus rien ne se mélange', '#3dff9a');
  };
  // 2. la rampe neuve : cahier des charges respecté
  TS.rampe = function (c, t, TT) {
    E.fonds.exterieur(c, 960, 540, TT, { quaiX: 720, quaiY: 300 });
    var cs = [], k;
    for (k = 0; k < 3; k++) { var f = ((t * 0.16 - k * 0.3) % 1 + 1) % 1; if (t > 0 && f > 0.02 && t * 0.16 - k * 0.3 > 0) cs.push({ f: Math.min(f, 0.98), etiquette: '40 kg' }); }
    D.rampe(c, { x: 260, y: 300, w: 460, h: 140, couleur: '#4a6c96', toit: true, convoyeur: t > 0, caisses: cs, epais: 14 }, TT);
    D.panneau(c, { x: 60, y: 120, w: 190, h: 40, texte: 'RAMPE N° 3', taille: 18 });
    var lst = [['Pente douce : 17° (max 20°)', 1.0], ['Abritée de la pluie, acier peint', 2.4], ['Facture : 795 $ (budget 800 $)', 3.8]];
    lst.forEach(function (l, i) {
      var a = lisse((t - l[1]) / 0.5), y = 190 + i * 38; if (a <= 0) return;
      c.save(); c.globalAlpha = a; rr(c, 30, y, 290, 30, 8); c.fillStyle = '#06101ce8'; c.fill(); c.strokeStyle = '#3dff9a'; c.lineWidth = 2; c.stroke();
      T(c, '✓', 50, y + 15, 20, '#3dff9a'); T(c, l[0], 70, y + 15, 14, '#e8f1ff', 'left'); c.restore();
    });
    D.pluie(c, { abri: { x: 240, y: 190, w: 500, h: 260 } }, TT);
    if (t <= 0) bandeau(c, 'PRÊT : la rampe neuve va être testée', '#35e0ff');
    else if (t < 4.6) bandeau(c, 'Les caisses montent sans glisser', '#ff8a3d');
    else bandeau(c, 'RAMPE VALIDÉE : tout le cahier des charges est respecté', '#3dff9a');
  };
  // 3. le chariot : on le fabrique avec le schéma de construction
  TS.chariot = function (c, t, TT) {
    E.fonds.atelier(c, 960, 540, TT, { sol: 440, outils: false, titreFond: 'ATELIER' });
    var a1 = lisse((t - 0.3) / 0.8), a2 = lisse((t - 1.3) / 0.8), a3 = lisse((t - 2.3) / 0.8), a4 = lisse((t - 3.3) / 0.6), roule = t > 4.2 ? Math.min(2.8, t - 4.2) * 55 : 0;
    var x0 = 300 + roule, y0 = 280;
    D.feuilleB(c, { x: 60, y: 60, w: 200, h: 150 }, TT);
    if (t > 0) D.chariot(c, { x: x0, y: y0 + 40 - (1 - a1) * 90, w: 280, h: 110, fini: true, roule: roule, etiquette: a4 > 0.5 ? 'chariot conforme au schéma 2' : '' }, TT);
    // cotes qui s'écrivent
    if (a2 > 0) { c.save(); c.globalAlpha = a2; T(c, 'longueur 120 cm', x0 + 140, y0 + 200, 14, '#ff6b78'); c.restore(); }
    if (a3 > 0) { c.save(); c.globalAlpha = a3; T(c, 'Ø 15 cm', x0 + 36, y0 + 178, 14, '#ff6b78'); T(c, 'vis acier 5 mm', x0 + 190, y0 + 178, 14, '#ffd23d'); c.restore(); }
    if (a4 > 0.5) { // caisse posée
      var cy = y0 - 6 - (1 - lisse((t - 3.9) / 0.4)) * 80; D.caisse(c, { x: x0 + 100, y: cy - 20, w: 70, h: 60, etiquette: '80 kg' }, TT);
    }
    if (t <= 0) bandeau(c, 'PRÊT : on fabrique d’après le schéma de construction', '#35e0ff');
    else if (t < 4.2) bandeau(c, 'Dimensions et matériaux respectés…', '#ff8a3d');
    else bandeau(c, 'LE CHARIOT ROULE, DROIT ET SOLIDE', '#3dff9a');
  };
  // 4. le robot soudeur déverrouillé
  TS.soudeur = function (c, t, TT) {
    E.fonds.atelier(c, 960, 540, TT, { sol: 440, outils: false, titreFond: 'SOUDURE' });
    var ok = t > 1.2;
    D.soudeur(c, { x: 60, y: 120, w: 400, h: 320, eteint: !ok }, ok ? TT : 0);
    D.borne(c, { x: 540, y: 270, w: 150, h: 160, ok: ok }, TT);
    D.moulage(c, { x: 730, y: 330, w: 110, h: 100 }, TT); D.panier(c, { x: 850, y: 350, w: 90, h: 80 }, TT);
    var a = lisse((t - 2.6) / 0.6);
    if (a > 0) { c.save(); c.globalAlpha = a; var lst = [['Soudage au laser', 'technique'], ['Moulage par injection', 'technique'], ['Tressage', 'technique']]; lst.forEach(function (l, i) { rr(c, 640, 100 + i * 40, 290, 32, 8); c.fillStyle = '#06101ce8'; c.fill(); c.strokeStyle = '#3dff9a'; c.lineWidth = 2; c.stroke(); T(c, l[0], 654, 116 + i * 40, 15, '#e8f1ff', 'left'); T(c, l[1], 920, 116 + i * 40, 13, '#3dff9a', 'right'); }); c.restore(); }
    if (t <= 0) bandeau(c, 'PRÊT : le robot attend sa phrase de passe', '#35e0ff');
    else if (t < 1.2) bandeau(c, 'Phrase envoyée…', '#ff8a3d');
    else bandeau(c, 'ROBOT DÉVERROUILLÉ : TECHNOLOGIE ET TECHNIQUES REMISES À L’ENDROIT', '#3dff9a');
  };

  /* =========================================================
     LA RÉACTION EN CHAÎNE FINALE (bande 960 x 300)
     ========================================================= */
  E.etage1Final = {
    depart: { x: 40 }, fin: { x: 900 }, arret: 50,
    rail: function (x) { return 214 + Math.sin(x / 70) * 3; },
    dessiner: function (c, t, S) {
      var W = 960, Hh = 300, g = c.createLinearGradient(0, 0, 0, Hh); g.addColorStop(0, '#0b1830'); g.addColorStop(1, '#0a1220'); c.fillStyle = g; c.fillRect(0, 0, W, Hh);
      c.strokeStyle = 'rgba(53,224,255,.07)'; c.lineWidth = 1; c.beginPath(); for (var x = 0; x <= W; x += 40) { c.moveTo(x, 0); c.lineTo(x, Hh); } for (var y = 0; y <= Hh; y += 40) { c.moveTo(0, y); c.lineTo(W, y); } c.stroke();
      // rail
      c.strokeStyle = '#2b6ea6'; c.lineWidth = 6; c.beginPath(); for (x = 0; x <= W; x += 10) { var yy = E.etage1Final.rail(x) + 18; if (x) c.lineTo(x, yy); else c.moveTo(x, yy); } c.stroke();
      c.strokeStyle = '#35e0ff66'; c.lineWidth = 2; c.beginPath(); for (x = 0; x <= W; x += 10) { yy = E.etage1Final.rail(x) + 15; if (x) c.lineTo(x, yy); else c.moveTo(x, yy); } c.stroke();
      c.fillStyle = '#16294a'; for (x = 30; x < W; x += 90) c.fillRect(x, E.etage1Final.rail(x) + 22, 8, 60);
      // stations
      var noms = ['L’ÉTABLI', 'LE DOSSIER', 'LE CROQUIS', 'LE LASER'], sprites = ['etabli', 'doc', 'croquis', 'laser'], xs = [230, 430, 630, 810];
      xs.forEach(function (sx, i) {
        var fait = !!S.fait[i], act = S.i === i && S.mode === 'question', an = S.anim[i] != null ? S.t - S.anim[i] : -1, pop = an >= 0 && an < 0.8 ? Math.sin(an / 0.8 * Math.PI) : 0;
        c.save(); if (act) { c.shadowColor = '#ffd23d'; c.shadowBlur = 24 + Math.sin(t * 8) * 8; }
        rr(c, sx - 52, 62 - pop * 8, 104, 100, 14); c.fillStyle = fait ? '#0d3a2a' : '#0f1f36'; c.fill(); c.strokeStyle = fait ? '#3dff9a' : act ? '#ffd23d' : '#2b6ea6'; c.lineWidth = 3; c.stroke(); c.restore();
        SP[sprites[i]](c, sx, 108 - pop * 8, 56 + pop * 16);
        T(c, noms[i], sx, 142 - pop * 8, 11, fait ? '#3dff9a' : '#9fb3cf');
        if (act) T(c, '?', sx, 40, 32, '#ffd23d');
        if (fait) { T(c, '✓', sx + 40, 76 - pop * 8, 22, '#3dff9a'); }
        if (pop > 0) { c.fillStyle = '#ffd23d'; for (var k = 0; k < 8; k++) { var a = k * 0.8 + an * 3, r = 36 + an * 70; c.fillRect(sx + Math.cos(a) * r, 108 + Math.sin(a) * r * .7, 4, 4); } }
      });
      // lampe finale
      var lx = 900, ly = 100, al = S.allume != null ? lisse((S.t - S.allume) / 1.2) : 0;
      c.strokeStyle = '#35e0ff'; c.lineWidth = 2; c.beginPath(); c.moveTo(lx, 0); c.lineTo(lx, ly - 24); c.stroke();
      if (al > 0) { var gl = c.createRadialGradient(lx, ly, 6, lx, ly, 150 * al); gl.addColorStop(0, 'rgba(255,230,120,.9)'); gl.addColorStop(1, 'rgba(255,210,61,0)'); c.fillStyle = gl; c.beginPath(); c.arc(lx, ly, 150 * al, 0, TAU); c.fill(); }
      c.beginPath(); c.arc(lx, ly, 22, 0, TAU); c.fillStyle = al > 0 ? '#fff6b0' : '#243a57'; c.fill(); c.strokeStyle = '#ffd23d'; c.lineWidth = 3; c.stroke();
      c.fillStyle = '#16294a'; c.fillRect(lx - 12, ly - 30, 24, 10);
      if (al > 0.5) { for (k = 0; k < 24; k++) { var ca = k * 2.4 + t * 0.4, cr = (S.t - S.allume) * 90 + k * 4; c.fillStyle = ['#ff4d5e', '#ffd23d', '#3dff9a', '#35e0ff', '#ff8a3d'][k % 5]; c.fillRect(lx - 400 * ((k % 7) / 7) + Math.cos(ca) * 40, (cr % 320) - 10, 6, 10); } T(c, 'QUAI RÉPARÉ !', 700, 270, 30, '#ffd23d'); }
      // bille
      var sh = S.t - S.erreur < 0.5 ? Math.sin((S.t - S.erreur) * 60) * 5 : 0;
      c.save(); c.translate(S.x + sh, S.y); c.shadowColor = '#ff8a3d'; c.shadowBlur = 16; var gb = c.createRadialGradient(-5, -6, 2, 0, 0, 16); gb.addColorStop(0, '#fff'); gb.addColorStop(.4, '#ffb27d'); gb.addColorStop(1, '#e8731f'); c.fillStyle = gb; c.beginPath(); c.arc(0, 0, 15, 0, TAU); c.fill(); c.restore();
      if (S.t - S.erreur < 0.5) { c.fillStyle = '#ff4d5e'; for (k = 0; k < 6; k++) c.fillRect(S.x + Math.cos(k + S.t * 30) * 24, S.y + Math.sin(k * 2) * 18 - 10, 4, 4); }
    }
  };
})();
