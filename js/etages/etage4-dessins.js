/* etage4-dessins.js : tous les dessins de l'étage 4 « La chaîne de montage » (fond d'usine, sprites, robot, pupitre,
   tableau de la gamme, tests animés, test de fin d'étage). Chargé AVANT etage4.js. C2-4. */
window.LM = window.LM || {};
(function () {
  var E = LM.enquete = LM.enquete || {};
  var D = E.dessins = E.dessins || {};
  E.fonds = E.fonds || {};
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
    c.save(); c.font = 'bold 21px system-ui'; var w = c.measureText(txt).width + 40; rr(c, 480 - w / 2, 22, w, 40, 10);
    c.fillStyle = '#06101cdd'; c.fill(); c.strokeStyle = col || '#35e0ff'; c.lineWidth = 2; c.stroke(); c.restore();
    T(c, txt, 480, 43, 21, '#e8f1ff');
  }
  function coupe(c, txt, maxw, px) {   // coupe un texte en lignes qui tiennent dans maxw
    c.save(); c.font = 'bold ' + px + 'px system-ui'; var mots = String(txt).split(' '), out = [], cur = '';
    mots.forEach(function (m) { var essai = cur ? cur + ' ' + m : m; if (c.measureText(essai).width > maxw && cur) { out.push(cur); cur = m; } else cur = essai; });
    if (cur) out.push(cur); c.restore(); return out;
  }

  /* =========================================================
     LE FOND : l'usine (mur de panneaux, fenêtre-plan, bande de sécurité, rail de lampes)
     ========================================================= */
  E.fonds.usine = function (c, W, Hh, t, sc) {
    var sol = sc.sol || 430, noir = !!sc.noir;
    var g = c.createLinearGradient(0, 0, 0, sol); g.addColorStop(0, noir ? '#070c16' : '#14233f'); g.addColorStop(1, noir ? '#05080f' : '#0c1730');
    c.fillStyle = g; c.fillRect(0, 0, W, Hh);
    // panneaux du mur
    for (var x = 20; x < W - 40; x += 120) {
      c.fillStyle = noir ? '#0a1220' : '#0f2038'; c.fillRect(x, 70, 110, sol - 90); c.strokeStyle = noir ? '#16304f' : '#2b6ea6'; c.lineWidth = 2; c.strokeRect(x, 70, 110, sol - 90);
      c.fillStyle = noir ? '#16304f' : '#35e0ff55'; [[x + 8, 78], [x + 102, 78], [x + 8, sol - 28], [x + 102, sol - 28]].forEach(function (p) { c.beginPath(); c.arc(p[0], p[1], 2.4, 0, TAU); c.fill(); });
    }
    // rail de plafond
    c.fillStyle = '#1b2f4d'; c.fillRect(0, 0, W, 16); c.fillStyle = '#35e0ff33'; c.fillRect(0, 14, W, 2);
    if (!noir && sc.lampes !== false) {
      [140, 380, 620, 860].forEach(function (lx, i) {
        var fl = 0.85 + Math.sin(t * 2 + i) * 0.05;
        var gl = c.createRadialGradient(lx, 30, 4, lx, 30, 150); gl.addColorStop(0, 'rgba(255,240,170,' + 0.35 * fl + ')'); gl.addColorStop(1, 'rgba(255,240,170,0)');
        c.fillStyle = gl; c.beginPath(); c.arc(lx, 30, 150, 0, TAU); c.fill();
        c.fillStyle = '#243a57'; rr(c, lx - 34, 16, 68, 12, 5); c.fill(); c.fillStyle = '#fff6b0'; rr(c, lx - 28, 24, 56, 5, 2); c.fill();
      });
    }
    // sol et bande de sécurité
    var gs = c.createLinearGradient(0, sol, 0, Hh); gs.addColorStop(0, noir ? '#0b1626' : '#13243e'); gs.addColorStop(1, '#070d18'); c.fillStyle = gs; c.fillRect(0, sol, W, Hh - sol);
    c.save(); c.beginPath(); c.rect(0, sol, W, 10); c.clip(); c.fillStyle = '#ffd23d'; c.fillRect(0, sol, W, 10); c.fillStyle = '#16120a';
    for (x = -20; x < W + 20; x += 28) { c.beginPath(); c.moveTo(x, sol + 10); c.lineTo(x + 14, sol + 10); c.lineTo(x + 24, sol); c.lineTo(x + 10, sol); c.closePath(); c.fill(); } c.restore();
    c.strokeStyle = noir ? '#2b6ea6' : '#35e0ff'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, sol); c.lineTo(W, sol); c.stroke();
    c.fillStyle = 'rgba(159,179,207,.12)'; c.font = 'bold 50px system-ui'; c.textAlign = 'right'; c.textBaseline = 'alphabetic'; c.fillText(sc.titreFond || 'CHAÎNE DE MONTAGE', W - 24, Hh - 26);
  };

  /* =========================================================
     SPRITES (centrés en x,y ; taille s ≈ 40 = un objet moyen)
     ========================================================= */
  var SP = E.sprites4 = {};
  function sp(nom, f) { SP[nom] = function (c, x, y, s) { c.save(); c.translate(x, y); c.scale((s || 40) / 40, (s || 40) / 40); f(c); c.restore(); }; }
  sp('regle', function (c) {
    c.save(); c.rotate(-0.35); rr(c, -21, -6, 42, 12, 2); c.fillStyle = '#ffd23d'; c.fill(); c.strokeStyle = '#7a5a00'; c.lineWidth = 1.5; c.stroke();
    c.strokeStyle = '#3b2c0a'; c.lineWidth = 1; for (var i = -17; i <= 17; i += 4) { c.beginPath(); c.moveTo(i, -6); c.lineTo(i, i % 8 === 1 || i % 8 === -7 ? 1 : -2); c.stroke(); } c.restore();
  });
  sp('crayon', function (c) {
    c.save(); c.rotate(0.7); c.fillStyle = '#ff8a3d'; c.fillRect(-18, -4, 28, 8); c.fillStyle = '#f2d9a8'; c.beginPath(); c.moveTo(10, -4); c.lineTo(18, 0); c.lineTo(10, 4); c.closePath(); c.fill();
    c.fillStyle = '#333'; c.beginPath(); c.moveTo(15, -1.3); c.lineTo(18, 0); c.lineTo(15, 1.3); c.closePath(); c.fill(); c.fillStyle = '#ff4d5e'; c.fillRect(-21, -4, 4, 8); c.restore();
  });
  sp('scie', function (c) {
    c.save(); c.rotate(-0.3); c.fillStyle = '#cfd9e8'; c.beginPath(); c.moveTo(-6, -10); c.lineTo(22, -10); c.lineTo(22, 4); c.lineTo(-6, 4); c.closePath(); c.fill();
    c.fillStyle = '#4f6788'; for (var i = 0; i < 9; i++) { c.beginPath(); c.moveTo(-6 + i * 3.2, 4); c.lineTo(-4.4 + i * 3.2, 9); c.lineTo(-2.8 + i * 3.2, 4); c.closePath(); c.fill(); }
    rr(c, -22, -12, 17, 18, 5); c.fillStyle = '#ff8a3d'; c.fill(); c.strokeStyle = '#7a3a0c'; c.lineWidth = 2; c.stroke(); c.fillStyle = '#16294a'; rr(c, -18, -6, 9, 7, 3); c.fill(); c.restore();
  });
  sp('bloc', function (c) {   // bloc à poncer + papier émeri
    rr(c, -17, -9, 34, 18, 4); c.fillStyle = '#6b4a2a'; c.fill(); c.strokeStyle = '#2b1a0a'; c.lineWidth = 2; c.stroke();
    c.fillStyle = '#c9a24a'; rr(c, -17, 4, 34, 7, 2); c.fill(); c.fillStyle = '#7a5a1a'; for (var i = 0; i < 18; i++) c.fillRect(-15 + (i * 7) % 31, 5 + (i * 3) % 5, 1.6, 1.6);
  });
  sp('rape', function (c) {
    c.save(); c.rotate(-0.3); c.fillStyle = '#9fb3cf'; c.fillRect(-6, -9, 28, 14); c.strokeStyle = '#2b3f5d'; c.lineWidth = 1; c.strokeRect(-6, -9, 28, 14);
    c.fillStyle = '#2b3f5d'; for (var i = 0; i < 6; i++) for (var j = 0; j < 3; j++) c.fillRect(-3 + i * 4.5, -6 + j * 4, 1.8, 1.8);
    rr(c, -22, -9, 15, 14, 4); c.fillStyle = '#35e0ff'; c.fill(); c.restore();
  });
  sp('vis', function (c) {
    c.fillStyle = '#9fb3cf'; rr(c, -12, -17, 24, 8, 3); c.fill(); c.fillStyle = '#cfd9e8'; c.fillRect(-4, -9, 8, 26); c.strokeStyle = '#4f6788'; c.lineWidth = 1.5;
    for (var y = -6; y < 16; y += 4) { c.beginPath(); c.moveTo(-5, y); c.lineTo(5, y + 2); c.stroke(); } c.fillStyle = '#16294a'; c.fillRect(-1.2, -16, 2.4, 6);
  });
  sp('joint', function (c) {
    c.beginPath(); c.arc(0, 0, 16, 0, TAU); c.arc(0, 0, 9, 0, TAU, true); c.fillStyle = '#26262e'; c.fill('evenodd'); c.strokeStyle = '#6b6b78'; c.lineWidth = 2; c.stroke();
    c.fillStyle = '#ffffff22'; c.beginPath(); c.arc(-5, -8, 4, 0, TAU); c.fill();
  });
  sp('resistance', function (c) {
    c.strokeStyle = '#ff6a2a'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(-18, 10); for (var i = 0; i < 5; i++) { c.lineTo(-12 + i * 8, i % 2 ? 10 : -10); } c.lineTo(20, 10); c.stroke(); c.lineCap = 'butt';
    c.fillStyle = '#ffd23d55'; c.beginPath(); c.arc(0, 0, 18, 0, TAU); c.fill();
  });
  sp('moteur', function (c) {
    rr(c, -16, -12, 30, 24, 5); c.fillStyle = '#2a3b55'; c.fill(); c.strokeStyle = '#35e0ff'; c.lineWidth = 2; c.stroke();
    c.fillStyle = '#cfd9e8'; c.fillRect(14, -3, 7, 6); c.strokeStyle = '#35e0ff66'; c.lineWidth = 1.5; [-6, 0, 6].forEach(function (y) { c.beginPath(); c.moveTo(-12, y); c.lineTo(8, y); c.stroke(); });
  });
  sp('pince', function (c) {
    rr(c, -14, -18, 28, 14, 4); c.fillStyle = '#2a3b55'; c.fill(); c.strokeStyle = '#35e0ff'; c.lineWidth = 2; c.stroke();
    c.strokeStyle = '#ff8a3d'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(-9, -5); c.lineTo(-12, 8); c.lineTo(-5, 16); c.moveTo(9, -5); c.lineTo(12, 8); c.lineTo(5, 16); c.stroke(); c.lineCap = 'butt';
    c.fillStyle = '#3dff9a'; c.beginPath(); c.arc(0, -11, 3, 0, TAU); c.fill();
  });
  sp('bras', function (c) {
    c.fillStyle = '#2a3b55'; rr(c, -16, 10, 32, 8, 3); c.fill(); c.strokeStyle = '#ff8a3d'; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 10); c.lineTo(-8, -6); c.lineTo(12, -14); c.stroke();
    c.fillStyle = '#35e0ff'; [[0, 10], [-8, -6], [12, -14]].forEach(function (p) { c.beginPath(); c.arc(p[0], p[1], 3.5, 0, TAU); c.fill(); }); c.lineCap = 'butt';
  });
  sp('convoyeur', function (c) {
    rr(c, -20, -4, 40, 12, 6); c.fillStyle = '#0d1b30'; c.fill(); c.strokeStyle = '#35e0ff'; c.lineWidth = 2; c.stroke();
    c.fillStyle = '#ff8a3d'; [-12, 12].forEach(function (x) { c.beginPath(); c.arc(x, 2, 4, 0, TAU); c.fill(); }); c.strokeStyle = '#2b6ea6'; c.lineWidth = 2; c.setLineDash([4, 3]); c.beginPath(); c.moveTo(-12, -2); c.lineTo(12, -2); c.stroke(); c.setLineDash([]);
    c.fillStyle = '#c9a24a'; c.fillRect(-6, -14, 12, 10);
  });
  sp('glacons', function (c) {
    rr(c, -15, -18, 30, 36, 4); c.fillStyle = '#dbe9f7'; c.fill(); c.strokeStyle = '#6b8bb0'; c.lineWidth = 2; c.stroke();
    rr(c, -10, -3, 20, 14, 3); c.fillStyle = '#a8c6e6'; c.fill(); c.fillStyle = '#f4fbff'; [[-5, 4], [2, 6], [5, 1]].forEach(function (p) { c.fillRect(p[0] - 2.5, p[1] - 2.5, 5, 5); });
    c.fillStyle = '#35e0ff'; c.fillRect(-6, -13, 12, 6);
  });
  sp('capteur', function (c) {
    c.fillStyle = '#16294a'; c.beginPath(); c.arc(0, 0, 14, 0, TAU); c.fill(); c.strokeStyle = '#35e0ff'; c.lineWidth = 2; c.stroke();
    c.fillStyle = '#35e0ff'; c.beginPath(); c.arc(0, 0, 6, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(-2, -2, 2, 0, TAU); c.fill();
  });
  sp('ressort', function (c) {
    c.strokeStyle = '#cfd9e8'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, -18); for (var i = 0; i < 6; i++) { c.lineTo(i % 2 ? -10 : 10, -14 + i * 6); } c.lineTo(0, 18); c.stroke();
  });
  sp('ecran', function (c) {
    rr(c, -18, -13, 36, 24, 3); c.fillStyle = '#06131f'; c.fill(); c.strokeStyle = '#35e0ff'; c.lineWidth = 2; c.stroke();
    c.fillStyle = '#3dff9a'; c.fillRect(-13, -8, 14, 3); c.fillRect(-13, -2, 22, 3); c.fillRect(-13, 4, 10, 3); c.fillStyle = '#2b6ea6'; c.fillRect(-4, 11, 8, 5); c.fillRect(-10, 16, 20, 2);
  });
  sp('bouton', function (c) {
    rr(c, -17, -3, 34, 20, 4); c.fillStyle = '#16294a'; c.fill(); c.strokeStyle = '#35e0ff'; c.lineWidth = 2; c.stroke();
    c.beginPath(); c.arc(0, -4, 12, 0, TAU); c.fillStyle = '#ff4d5e'; c.fill(); c.strokeStyle = '#7a1522'; c.lineWidth = 2; c.stroke(); c.fillStyle = '#ffffff66'; c.beginPath(); c.arc(-4, -8, 4, 0, TAU); c.fill();
  });
  sp('prise', function (c) {
    rr(c, -14, -16, 28, 32, 5); c.fillStyle = '#e8f1ff'; c.fill(); c.strokeStyle = '#6b8bb0'; c.lineWidth = 2; c.stroke();
    c.fillStyle = '#16294a'; c.fillRect(-7, -7, 3.4, 8); c.fillRect(4, -7, 3.4, 8); c.beginPath(); c.arc(0, 8, 2.6, 0, TAU); c.fill();
    c.strokeStyle = '#ffd23d'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(6, -22); c.lineTo(1, -14); c.lineTo(6, -14); c.lineTo(0, -6); c.stroke();
  });
  sp('planche', function (c) {
    c.fillStyle = '#c99a5b'; rr(c, -19, -10, 38, 20, 2); c.fill(); c.strokeStyle = '#6b4a22'; c.lineWidth = 2; c.stroke();
    c.strokeStyle = '#a77a3f'; c.lineWidth = 1; [-4, 0, 4].forEach(function (y) { c.beginPath(); c.moveTo(-17, y); c.bezierCurveTo(-6, y - 3, 6, y + 3, 17, y); c.stroke(); });
  });
  sp('doc', function (c) {
    rr(c, -14, -18, 28, 36, 3); c.fillStyle = '#f2ecd8'; c.fill(); c.strokeStyle = '#6b5a33'; c.lineWidth = 1.8; c.stroke();
    c.strokeStyle = '#2b6ea6'; c.lineWidth = 1; for (var i = 0; i < 4; i++) { c.strokeRect(-10, -12 + i * 7, 20, 7); } c.fillStyle = '#3b2c0a'; c.fillRect(-9, -11, 7, 2);
  });
  sp('lampe', function (c) {
    c.fillStyle = '#fff6b0'; c.beginPath(); c.arc(0, -4, 13, 0, TAU); c.fill(); c.strokeStyle = '#ffd23d'; c.lineWidth = 2.5; c.stroke();
    c.fillStyle = '#9fb3cf'; rr(c, -7, 8, 14, 9, 2); c.fill(); c.strokeStyle = '#ff8a3d'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-4, 8); c.lineTo(-3, -2); c.lineTo(0, 2); c.lineTo(3, -2); c.lineTo(4, 8); c.stroke();
  });

  /* =========================================================
     OBJETS DE SCÈNE (D.xxx(c, o, t))
     ========================================================= */
  function along(pts, f) {   // point à la fraction f (0..1) d'une ligne brisée
    var L = 0, seg = [], i; for (i = 1; i < pts.length; i++) { var l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(l); L += l; }
    var d = f * L; for (i = 0; i < seg.length; i++) { if (d <= seg[i] || i === seg.length - 1) { var u = seg[i] ? d / seg[i] : 0; return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * u, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * u]; } d -= seg[i]; }
    return pts[pts.length - 1];
  }
  // câble : o.pts = [[x,y],…] ; o.courant = true pour des impulsions jaunes ; o.coupe = true : câble sectionné
  D.cable4 = function (c, o, t) {
    c.save(); c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = '#0a1426'; c.lineWidth = 9; c.beginPath(); o.pts.forEach(function (p, i) { if (i) c.lineTo(p[0], p[1]); else c.moveTo(p[0], p[1]); }); c.stroke();
    c.strokeStyle = o.couleur || '#ff8a3d'; c.lineWidth = 5; c.stroke();
    if (o.courant) { for (var k = 0; k < 6; k++) { var f = ((t * 0.5 + k / 6) % 1), p = along(o.pts, f); c.fillStyle = '#ffe97a'; c.shadowColor = '#ffd23d'; c.shadowBlur = 12; c.beginPath(); c.arc(p[0], p[1], 4, 0, TAU); c.fill(); } }
    c.restore();
  };
  D.ampoule = function (c, o, t) {   // ampoule suspendue : (o.x, o.y) = centre du verre ; o.allume, o.grille (filament brûlé)
    var r = o.r || 26;
    c.save(); c.strokeStyle = '#243a57'; c.lineWidth = 4; c.beginPath(); c.moveTo(o.x, 0); c.lineTo(o.x, o.y - r - 18); c.stroke();
    if (o.allume) {
      var a = o.allume === true ? 1 : o.allume, gl = c.createRadialGradient(o.x, o.y, r * 0.5, o.x, o.y, (o.rayon || 300) * a);
      gl.addColorStop(0, 'rgba(255,236,150,.85)'); gl.addColorStop(1, 'rgba(255,210,61,0)'); c.fillStyle = gl; c.beginPath(); c.arc(o.x, o.y, (o.rayon || 300) * a, 0, TAU); c.fill();
    }
    c.fillStyle = '#4f6788'; rr(c, o.x - 11, o.y - r - 18, 22, 20, 3); c.fill(); c.strokeStyle = '#243a57'; c.lineWidth = 2; c.stroke();
    c.beginPath(); c.arc(o.x, o.y, r, 0, TAU); c.fillStyle = o.allume ? '#fff6b0' : 'rgba(150,175,210,.18)'; c.fill(); c.strokeStyle = o.allume ? '#ffd23d' : '#9fb3cf'; c.lineWidth = 3; c.stroke();
    c.strokeStyle = o.allume ? '#ff9a3d' : '#6b7f9c'; c.lineWidth = 2; c.beginPath();
    if (o.grille) { c.moveTo(o.x - 8, o.y + r - 6); c.lineTo(o.x - 6, o.y - 4); c.lineTo(o.x - 2, o.y + 1); c.moveTo(o.x + 3, o.y - 2); c.lineTo(o.x + 6, o.y - 6); c.lineTo(o.x + 8, o.y + r - 6); }
    else { c.moveTo(o.x - 8, o.y + r - 6); c.lineTo(o.x - 6, o.y - 4); c.lineTo(o.x - 3, o.y + 1); c.lineTo(o.x, o.y - 4); c.lineTo(o.x + 3, o.y + 1); c.lineTo(o.x + 6, o.y - 4); c.lineTo(o.x + 8, o.y + r - 6); }
    c.stroke(); c.restore();
  };
  D.interrupteur = function (c, o, t) {   // plaque murale ; o.on ; o.arrache : plaque pendante avec fils nus
    c.save();
    if (o.arrache) {
      c.strokeStyle = '#ff4d5e'; c.lineWidth = 3; c.beginPath(); c.moveTo(o.x + 20, o.y); c.bezierCurveTo(o.x + 14, o.y + 30, o.x + 40, o.y + 40, o.x + 24, o.y + 70); c.stroke();
      c.strokeStyle = '#35e0ff'; c.beginPath(); c.moveTo(o.x + 30, o.y); c.bezierCurveTo(o.x + 36, o.y + 24, o.x + 8, o.y + 44, o.x + 22, o.y + 72); c.stroke();
    }
    var dy = o.arrache ? 30 : 0; c.translate(o.x + o.w / 2, o.y + dy + o.h / 2); if (o.arrache) c.rotate(0.28);
    rr(c, -o.w / 2, -o.h / 2, o.w, o.h, 6); c.fillStyle = '#e8f1ff'; c.fill(); c.strokeStyle = '#6b8bb0'; c.lineWidth = 2.5; c.stroke();
    rr(c, -9, -o.h / 2 + 10, 18, o.h - 20, 5); c.fillStyle = '#16294a'; c.fill();
    rr(c, -7, o.on ? -o.h / 2 + 12 : 0, 14, o.h / 2 - 12, 4); c.fillStyle = o.on ? '#3dff9a' : '#ff8a3d'; c.fill();
    c.restore();
    if (o.arrache && Math.sin(t * 9) > 0.7) { c.save(); c.fillStyle = '#ffe97a'; for (var k = 0; k < 4; k++) c.fillRect(o.x + 24 + Math.cos(k * 2 + t * 5) * 14, o.y + 70 + Math.sin(k * 3) * 8, 3, 3); c.restore(); }
  };
  D.voltmetre = function (c, o, t) {
    rr(c, o.x, o.y, o.w, o.h, 8); c.fillStyle = '#26324a'; c.fill(); c.strokeStyle = '#ffd23d'; c.lineWidth = 3; c.stroke();
    rr(c, o.x + 10, o.y + 10, o.w - 20, o.h * 0.5, 4); c.fillStyle = '#06131f'; c.fill();
    T(c, o.valeur || '230 V', o.x + o.w / 2, o.y + 10 + o.h * 0.25, 22, '#3dff9a');
    c.fillStyle = '#ff4d5e'; c.beginPath(); c.arc(o.x + 24, o.y + o.h - 14, 6, 0, TAU); c.fill(); c.fillStyle = '#111'; c.beginPath(); c.arc(o.x + o.w - 24, o.y + o.h - 14, 6, 0, TAU); c.fill();
    T(c, o.titre || 'VOLTMÈTRE', o.x + o.w / 2, o.y + o.h - 14, 11, '#9fb3cf');
  };
  D.luxmetre = function (c, o, t) {
    D.voltmetre(c, { x: o.x, y: o.y, w: o.w, h: o.h, valeur: o.valeur || '0 lux', titre: 'LUXMÈTRE' }, t);
  };
  D.mug = function (c, o) {
    c.fillStyle = '#e8f1ff'; rr(c, o.x, o.y, o.w * 0.78, o.h, 6); c.fill(); c.strokeStyle = '#6b8bb0'; c.lineWidth = 2.5; c.stroke();
    c.beginPath(); c.arc(o.x + o.w * 0.78, o.y + o.h * 0.45, o.h * 0.28, -1.2, 1.2); c.stroke(); c.fillStyle = '#6b4a2a'; c.fillRect(o.x + 4, o.y + 6, o.w * 0.78 - 8, 8);
    T(c, 'FROID', o.x + o.w * 0.39, o.y + o.h * 0.68, 10, '#2b3f5d');
  };
  D.planche4 = function (c, o, t) {   // état : brute, tracee, coupee, poncee, percee, ratee
    var e = o.etat || 'brute', x = o.x, y = o.y, w = o.w, h = o.h;
    c.save();
    if (e === 'ratee') { c.translate(x + w / 2, y + h / 2); c.rotate(-0.1); x = -w / 2; y = -h / 2; }
    var g = c.createLinearGradient(x, y, x, y + h); g.addColorStop(0, e === 'poncee' ? '#e0b676' : '#c99a5b'); g.addColorStop(1, e === 'poncee' ? '#c9975a' : '#a47a42');
    c.beginPath();
    if (e === 'ratee') { c.moveTo(x, y + 6); c.lineTo(x + w * 0.3, y); c.lineTo(x + w * 0.62, y + 7); c.lineTo(x + w, y + 2); c.lineTo(x + w - 5, y + h * 0.5); c.lineTo(x + w, y + h - 3); c.lineTo(x + w * 0.55, y + h); c.lineTo(x + w * 0.25, y + h - 8); c.lineTo(x, y + h); c.closePath(); }
    else c.rect(x, y, w, h);
    c.fillStyle = g; c.fill(); c.strokeStyle = '#4a2f12'; c.lineWidth = 2.5; c.stroke();
    c.strokeStyle = e === 'poncee' ? '#c9975a' : '#8d6430'; c.lineWidth = 1.2;
    for (var i = 1; i < 6; i++) { var yy = y + h * i / 6; c.beginPath(); c.moveTo(x + 6, yy); c.bezierCurveTo(x + w * 0.3, yy - 4, x + w * 0.65, yy + 4, x + w - 6, yy); c.stroke(); }
    if (e === 'tracee') { c.strokeStyle = '#1b1b1b'; c.lineWidth = 2; c.setLineDash([7, 4]); c.strokeRect(x + 8, y + 8, w - 16, h * 0.5); c.setLineDash([]); }
    if (e === 'percee') { c.fillStyle = '#2a1a08'; for (var k = 0; k < 4; k++) { c.beginPath(); c.arc(x + w * (0.18 + k * 0.21), y + h / 2, Math.min(h, w) * 0.07, 0, TAU); c.fill(); } }
    if (e === 'ratee') { c.fillStyle = '#e8d3a8'; for (k = 0; k < 9; k++) { var ex = x + (k * 0.12 + 0.04) * w; c.beginPath(); c.moveTo(ex, y + h - 2); c.lineTo(ex + 6, y + h + 9 + (k % 3) * 3); c.lineTo(ex + 9, y + h - 2); c.closePath(); c.fill(); } }
    c.restore();
  };
  D.pupitre = function (c, o, t) {   // console de commande. o.trou : le bouton marche-arrêt a disparu ; o.on ; o.ecran : [lignes]
    var x = o.x, y = o.y, w = o.w, h = o.h;
    c.beginPath(); c.moveTo(x + 12, y + h); c.lineTo(x + 24, y + h * 0.38); c.lineTo(x + w - 24, y + h * 0.38); c.lineTo(x + w - 12, y + h); c.closePath(); c.fillStyle = '#16294a'; c.fill(); c.strokeStyle = '#35e0ff'; c.lineWidth = 3; c.stroke();
    rr(c, x, y, w, h * 0.42, 8); c.fillStyle = '#26324a'; c.fill(); c.strokeStyle = '#35e0ff'; c.lineWidth = 3; c.stroke();
    rr(c, x + 12, y + 10, w - 24, h * 0.42 - 20, 5); c.fillStyle = '#06131f'; c.fill(); c.strokeStyle = '#2b6ea6'; c.lineWidth = 1.5; c.stroke();
    lignes(c, o.ecran || ['EN ATTENTE'], x + w / 2, y + 10 + (h * 0.42 - 20) / 2 - ((o.ecran || ['x']).length - 1) * 8, 14, o.on ? '#3dff9a' : '#ffd23d', 'center', 17);
    var by = y + h * 0.72;
    [0.2, 0.8].forEach(function (f, i) { c.beginPath(); c.arc(x + w * f, by, 11, 0, TAU); c.fillStyle = i ? '#2b6ea6' : '#6b4a2a'; c.fill(); c.strokeStyle = '#0a1426'; c.lineWidth = 2; c.stroke(); });
    var bx = x + w / 2;
    if (o.trou) {
      c.beginPath(); c.arc(bx, by, 17, 0, TAU); c.fillStyle = '#04070d'; c.fill(); c.strokeStyle = '#ff4d5e'; c.lineWidth = 3; c.setLineDash([5, 4]); c.stroke(); c.setLineDash([]);
      c.strokeStyle = '#ff8a3d'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(bx - 6, by); c.quadraticCurveTo(bx - 14, by + 16, bx - 4, by + 26); c.moveTo(bx + 6, by); c.quadraticCurveTo(bx + 16, by + 12, bx + 8, by + 24); c.stroke();
      if (Math.sin(t * 8) > 0.6) { c.fillStyle = '#ffe97a'; c.fillRect(bx - 6 + Math.cos(t * 20) * 5, by + 22 + Math.sin(t * 17) * 3, 3, 3); }
    } else {
      c.beginPath(); c.arc(bx, by, 17, 0, TAU); c.fillStyle = o.on ? '#3dff9a' : '#ff4d5e'; c.shadowColor = o.on ? '#3dff9a' : '#ff4d5e'; c.shadowBlur = o.on ? 18 : 6; c.fill(); c.shadowBlur = 0;
      c.strokeStyle = '#0a1426'; c.lineWidth = 3; c.stroke(); c.fillStyle = '#ffffff66'; c.beginPath(); c.arc(bx - 5, by - 6, 5, 0, TAU); c.fill();
      T(c, o.on ? 'MARCHE' : 'ARRÊT', bx, by + 32, 11, '#9fb3cf');
    }
    c.fillStyle = o.on ? '#3dff9a' : '#ff4d5e'; c.beginPath(); c.arc(x + w - 22, y + h * 0.42 + 14, 4, 0, TAU); c.fill();
  };
  // bras de robot : o.angle (rad, 0 = bras levé), o.outil : 'perceuse' | 'pince' | 'scie' ; o.marche : animation automatique ; o.eteint
  D.robotBras = function (c, o, t) {
    var cx = o.x + o.w / 2, by = o.y + o.h, h = o.h, a1, a2;
    if (o.marche) { a1 = -0.9 + Math.sin(t * 2) * 0.55; a2 = 1.2 + Math.sin(t * 2 + 1) * 0.7; } else { a1 = o.a1 != null ? o.a1 : -0.5; a2 = o.a2 != null ? o.a2 : 1.6; }
    var l1 = h * 0.42, l2 = h * 0.36, sx = cx, sy = by - 46;
    var ex = sx + Math.sin(a1) * l1, ey = sy - Math.cos(a1) * l1, tx = ex + Math.sin(a1 + a2) * l2, ty = ey - Math.cos(a1 + a2) * l2;
    c.save(); c.lineCap = 'round';
    rr(c, cx - o.w * 0.3, by - 22, o.w * 0.6, 22, 5); c.fillStyle = '#26324a'; c.fill(); c.strokeStyle = '#35e0ff'; c.lineWidth = 2.5; c.stroke();
    rr(c, cx - 26, by - 52, 52, 34, 8); c.fillStyle = '#16294a'; c.fill(); c.stroke();
    c.strokeStyle = '#0a1426'; c.lineWidth = 21; c.beginPath(); c.moveTo(sx, sy); c.lineTo(ex, ey); c.lineTo(tx, ty); c.stroke();
    c.strokeStyle = o.eteint ? '#566985' : '#ff8a3d'; c.lineWidth = 15; c.beginPath(); c.moveTo(sx, sy); c.lineTo(ex, ey); c.stroke();
    c.strokeStyle = o.eteint ? '#4a5c78' : '#ffb27d'; c.lineWidth = 13; c.beginPath(); c.moveTo(ex, ey); c.lineTo(tx, ty); c.stroke();
    [[sx, sy], [ex, ey]].forEach(function (p) { c.beginPath(); c.arc(p[0], p[1], 12, 0, TAU); c.fillStyle = '#16294a'; c.fill(); c.strokeStyle = '#35e0ff'; c.lineWidth = 2.5; c.stroke(); });
    // outil au bout
    var ang = a1 + a2; c.translate(tx, ty); c.rotate(ang);
    if (o.outil === 'pince') { c.strokeStyle = '#cfd9e8'; c.lineWidth = 5; c.beginPath(); c.moveTo(-8, 0); c.lineTo(-10, 18); c.moveTo(8, 0); c.lineTo(10, 18); c.stroke(); }
    else { c.fillStyle = '#cfd9e8'; c.fillRect(-4, 0, 8, 22); c.fillStyle = '#4f6788'; for (var k = 0; k < 4; k++) c.fillRect(-4, 3 + k * 5, 8, 1.6); if (o.marche) { c.fillStyle = '#ffe97a'; for (k = 0; k < 4; k++) c.fillRect(Math.cos(t * 40 + k) * 8 - 1, 24 + (k * 5 + t * 80) % 8, 2.4, 2.4); } }
    c.restore();
    c.fillStyle = o.eteint ? '#ff4d5e' : '#3dff9a'; c.beginPath(); c.arc(cx + 14, by - 38, 4.5, 0, TAU); c.fill();
    o._bout = { x: tx, y: ty };
  };
  D.convoyeur4 = function (c, o, t) {   // o.marche ; o.planches : nombre de planches empilées au départ
    var x = o.x, y = o.y, w = o.w, h = o.h;
    rr(c, x, y, w, h, h / 2); c.fillStyle = '#0d1b30'; c.fill(); c.strokeStyle = '#35e0ff'; c.lineWidth = 2.5; c.stroke();
    c.strokeStyle = '#2b6ea6'; c.lineWidth = 4; c.setLineDash([14, 12]); c.lineDashOffset = o.marche ? -t * 60 : 0; c.beginPath(); c.moveTo(x + h / 2, y + h / 2); c.lineTo(x + w - h / 2, y + h / 2); c.stroke(); c.setLineDash([]);
    [x + h / 2, x + w - h / 2].forEach(function (cx) { c.fillStyle = '#16294a'; c.strokeStyle = '#ff8a3d'; c.lineWidth = 2; c.beginPath(); c.arc(cx, y + h / 2, h / 2 - 6, 0, TAU); c.fill(); c.stroke(); c.beginPath(); c.moveTo(cx, y + h / 2); c.lineTo(cx + Math.cos(t * 3) * (h / 2 - 8) * (o.marche ? 1 : 0.2), y + h / 2 + Math.sin(t * 3) * (h / 2 - 8) * (o.marche ? 1 : 0.2)); c.stroke(); });
    for (var i = 0; i < (o.planches || 0); i++) D.planche4(c, { x: x + 14, y: y - 12 - i * 10, w: 70, h: 14, etat: 'brute' }, t);
    c.fillStyle = '#16294a'; c.fillRect(x + 30, y + h, 8, 40); c.fillRect(x + w - 40, y + h, 8, 40);
  };
  D.bacSortie = function (c, o, t) {
    c.beginPath(); c.moveTo(o.x, o.y); c.lineTo(o.x + 8, o.y + o.h); c.lineTo(o.x + o.w - 8, o.y + o.h); c.lineTo(o.x + o.w, o.y); c.closePath(); c.fillStyle = '#16294a'; c.fill(); c.strokeStyle = '#3dff9a'; c.lineWidth = 3; c.stroke();
    var n = o.contenu || 0; for (var i = 0; i < n; i++) D.planche4(c, { x: o.x + 14, y: o.y + o.h - 16 - i * 11, w: o.w - 28, h: 11, etat: o.etat || 'percee' }, t);
    T(c, 'SORTIE', o.x + o.w / 2, o.y + 14, 12, '#3dff9a');
  };
  D.etagere4 = function (c, o, t) {   // étagère à étiquette : o.titre, o.couleur, o.contenu : [noms de sprites4]
    var x = o.x, y = o.y, w = o.w, h = o.h, col = o.couleur || '#35e0ff';
    c.fillStyle = '#0d1b30'; rr(c, x, y, w, h, 6); c.fill(); c.strokeStyle = col; c.lineWidth = 3; c.stroke();
    c.fillStyle = col; rr(c, x + 10, y - 14, w - 20, 26, 6); c.fill(); lignes(c, String(o.titre).split('\n'), x + w / 2, y - 1, 13, '#06101c', 'center', 14);
    var rows = 2, per = Math.ceil((o.contenu || []).length / rows);
    c.strokeStyle = '#2b6ea6'; c.lineWidth = 4; for (var r = 1; r <= rows; r++) { var yy = y + 18 + r * (h - 24) / rows; c.beginPath(); c.moveTo(x + 6, yy); c.lineTo(x + w - 6, yy); c.stroke(); }
    (o.contenu || []).forEach(function (n, i) { var rw = Math.floor(i / per), cl = i % per, sw = (w - 20) / per; SP[n](c, x + 10 + sw * (cl + 0.5), y + 16 + (rw + 1) * (h - 24) / rows - 22, o.taille || 34); });
  };
  D.balai = function (c, o) {
    c.save(); c.translate(o.x + o.w / 2, o.y); c.rotate(0.12); c.fillStyle = '#6b4a2a'; c.fillRect(-3, 0, 6, o.h - 30); c.fillStyle = '#c9a24a'; c.beginPath(); c.moveTo(-14, o.h - 30); c.lineTo(14, o.h - 30); c.lineTo(20, o.h); c.lineTo(-20, o.h); c.closePath(); c.fill(); c.strokeStyle = '#6b4a2a'; c.lineWidth = 2; c.stroke(); c.restore();
  };
  D.fantome = function () {};   // zone sans dessin
  D.pieceSprite = function (c, o, t) { if (SP[o.sprite]) SP[o.sprite](c, o.x + o.w / 2, o.y + o.h / 2, o.taille || Math.min(o.w, o.h)); };
  D.casque = function (c, o) {
    c.fillStyle = '#ffd23d'; c.beginPath(); c.arc(o.x + o.w / 2, o.y + o.h, o.w / 2, Math.PI, 0); c.closePath(); c.fill(); c.strokeStyle = '#7a5a00'; c.lineWidth = 2.5; c.stroke();
    c.fillStyle = '#ffd23d'; c.fillRect(o.x - 4, o.y + o.h - 4, o.w + 8, 7); c.strokeRect(o.x - 4, o.y + o.h - 4, o.w + 8, 7); c.fillStyle = '#ffffff66'; c.fillRect(o.x + o.w / 2 - 3, o.y + 6, 6, o.h - 8);
  };

  /* ---- LE TABLEAU DE LA GAMME (exactement celui du cours) ---- */
  var GAMME = [
    { nr: '1.0', op: 'Mesurage et traçage', mat: '', tps: '', titre: true },
    { nr: '1.1', op: 'Tracer un rectangle de 50cm par 20 cm', mat: 'Règle, crayon', tps: '5 minutes' },
    { nr: '2.0', op: 'Usinage et formage', mat: '', tps: '', titre: true },
    { nr: '2.1', op: 'Couper le bois sur la ligne', mat: 'Scie à bois', tps: '15 minutes' },
    { nr: '3.0', op: 'Finition', mat: 'Bloc à poncer et papier émeri', tps: '', titre: true },
    { nr: '3.1', op: 'Passer le papier à sabler sur les côtés coupées', mat: 'Râpe à bois', tps: '10 minutes' }
  ];
  E.gamme4 = GAMME;
  // o.visibles : nombre de lignes montrées (défaut 6) ; o.masque : lignes dont le matériel et le temps sont effacés (indices) ; o.dechire : bord déchiré ; o.surligne : n° de ligne actif
  D.tableauGamme = function (c, o, t) {
    var x = o.x, y = o.y, w = o.w, h = o.h, vis = o.visibles == null ? 6 : o.visibles, px = o.taille || 13;
    c.save(); c.fillStyle = '#eee5c8'; c.strokeStyle = '#6b5a33'; c.lineWidth = 2.5; c.beginPath();
    if (o.dechire) { c.moveTo(x, y); c.lineTo(x + w, y); c.lineTo(x + w - 10, y + h * 0.25); c.lineTo(x + w + 4, y + h * 0.5); c.lineTo(x + w - 12, y + h * 0.75); c.lineTo(x + w, y + h); c.lineTo(x, y + h); c.closePath(); } else { c.rect(x, y, w, h); }
    c.fill(); c.stroke(); c.restore();
    T(c, 'Gamme de fabrication', x + 12, y + 14, px + 3, '#3b2c0a', 'left');
    T(c, 'Pièce : tablier pont', x + w * 0.55, y + 14, px, '#3b2c0a', 'left');
    T(c, 'Matériau : planche de bois de 50cm x 50cm', x + 12, y + 33, px - 1, '#3b2c0a', 'left');
    var cols = [0, 0.07, 0.5, 0.77, 1].map(function (f) { return x + 10 + f * (w - 20); }), ty = y + 46, hh = (h - 52) / 7;
    ['Nr.', 'Opération', 'Matériel', 'Temps d’exécution'].forEach(function (s, i) { c.fillStyle = '#2b6ea6'; c.fillRect(cols[i], ty, cols[i + 1] - cols[i], hh); T(c, s, cols[i] + 5, ty + hh / 2, px - 2, '#fff', 'left'); });
    GAMME.forEach(function (r, i) {
      var ry = ty + hh * (i + 1), cache = i >= vis, masque = o.masque && o.masque.indexOf(i) >= 0;
      c.fillStyle = (o.surligne === i) ? '#ffe97a' : (r.titre ? '#d9cfae' : '#f6efd6'); c.fillRect(cols[0], ry, cols[4] - cols[0], hh);
      c.strokeStyle = '#6b5a33'; c.lineWidth = 1; c.strokeRect(cols[0], ry, cols[4] - cols[0], hh); cols.slice(1, 4).forEach(function (cx) { c.beginPath(); c.moveTo(cx, ry); c.lineTo(cx, ry + hh); c.stroke(); });
      if (cache) { T(c, '', cols[0], ry, px); return; }
      if (o.cacheOp && o.cacheOp.indexOf(i) >= 0) {   // opération effacée : le tableau du mur ne doit pas donner la réponse de la gamme
        c.fillStyle = '#b9ad88'; c.fillRect(cols[0] + 3, ry + 3, cols[2] - cols[0] - 6, hh - 6); T(c, '▒ ▒ ▒ ▒ ▒ taché de café', cols[0] + 10, ry + hh / 2, px - 2, '#6b5a33', 'left');
        c.fillStyle = '#b9ad88'; c.fillRect(cols[2] + 3, ry + 3, cols[4] - cols[2] - 6, hh - 6); T(c, '▒ ▒ ▒ arraché', cols[2] + 10, ry + hh / 2, px - 2, '#6b5a33', 'left');
        return;
      }
      T(c, r.nr, cols[0] + 5, ry + hh / 2, px, '#3b2c0a', 'left');
      var ls = coupe(c, r.op, cols[2] - cols[1] - 10, px - 1); lignes(c, ls, cols[1] + 5, ry + hh / 2 - (ls.length - 1) * (px) / 2, px - 1, r.titre ? '#0e3a63' : '#3b2c0a', 'left', px);
      if (masque) { c.fillStyle = '#b9ad88'; c.fillRect(cols[2] + 3, ry + 3, cols[4] - cols[2] - 6, hh - 6); T(c, '▒ ▒ ▒ arraché', cols[2] + 10, ry + hh / 2, px - 2, '#6b5a33', 'left'); }
      else {
        var lm = coupe(c, r.mat, cols[3] - cols[2] - 10, px - 1); lignes(c, lm, cols[2] + 5, ry + hh / 2 - (lm.length - 1) * px / 2, px - 1, '#3b2c0a', 'left', px);
        T(c, r.tps, cols[3] + 5, ry + hh / 2, px - 1, '#3b2c0a', 'left');
      }
    });
  };

  /* =========================================================
     TESTS ANIMÉS (une scène par panne). fonction (c, t, T) ; t = secondes depuis le lancement (0 = prêt)
     ========================================================= */
  var TS = E.tests4 = {};
  // 1. l'atelier éclairé : on suit l'électricité jusqu'à la lumière
  TS.eclairage = function (c, t, TT) {
    var on = t > 1.6, a = lisse((t - 1.6) / 1.3);
    E.fonds.usine(c, 960, 540, TT, { sol: 440, noir: !on, titreFond: 'ATELIER' });
    D.convoyeur4(c, { x: 60, y: 392, w: 520, h: 36, marche: a > 0.5, planches: 2 }, TT);
    D.robotBras(c, { x: 640, y: 190, w: 250, h: 250, marche: a > 0.7, outil: 'perceuse' }, TT);
    D.cable4(c, { pts: [[860, 440], [860, 120], [560, 120], [500, 120]], courant: t > 0.9 }, TT);
    D.ampoule(c, { x: 480, y: 170, allume: a, rayon: 380 }, TT);
    D.interrupteur(c, { x: 130, y: 268, w: 50, h: 76, on: t > 0.5 }, TT);
    D.cable4(c, { pts: [[155, 344], [155, 368], [460, 368]], courant: false, couleur: '#2b6ea6' }, TT);
    // le tableau du cours s'écrit au fur et à mesure
    var L = [['1. Fonction globale', 'Éclairer', 3.6], ['2. Intrant', 'Électricité', 0.9], ['3. Procédé', 'Incandescences', 1.6], ['4. Extrant', 'Lumière', 2.4], ['5. Commande', 'Interrupteur', 0.4]];
    c.save(); c.globalAlpha = 0.97; rr(c, 22, 78, 360, 24 + L.length * 30, 10); c.fillStyle = '#06101ce8'; c.fill(); c.strokeStyle = '#35e0ff'; c.lineWidth = 2; c.stroke(); c.restore();
    T(c, 'SYSTÈME D’ÉCLAIRAGE', 202, 94, 14, '#35e0ff');
    L.forEach(function (l, i) { var al = lisse((t - l[2]) / 0.5), y = 124 + i * 30; if (al <= 0) { T(c, l[0], 34, y, 14, '#566985', 'left'); return; }
      T(c, l[0], 34, y, 14, '#9fb3cf', 'left'); c.save(); c.globalAlpha = al; T(c, l[1], 370, y, 15, '#3dff9a', 'right'); c.restore(); });
    if (t <= 0) bandeau(c, 'PRÊT : on appuie sur l’interrupteur', '#35e0ff');
    else if (t < 1.6) bandeau(c, 'La commande envoie l’électricité…', '#ff8a3d');
    else if (t < 3.6) bandeau(c, 'Le procédé produit la lumière…', '#ffd23d');
    else bandeau(c, 'ATELIER ÉCLAIRÉ : LE SYSTÈME FONCTIONNE', '#3dff9a');
  };
  // 2. le robot perceur démarre : commande, intrants, procédé, extrants
  TS.robot = function (c, t, TT) {
    var on = t > 0.8, p = Math.max(0, t - 1.4);
    E.fonds.usine(c, 960, 540, TT, { sol: 440, titreFond: 'ROBOT PERCEUR' });
    D.convoyeur4(c, { x: 40, y: 392, w: 520, h: 36, marche: on, planches: 0 }, TT);
    D.robotBras(c, { x: 330, y: 140, w: 260, h: 260, marche: on && t < 6.4, outil: 'perceuse', eteint: !on }, TT);
    D.pupitre(c, { x: 640, y: 290, w: 170, h: 150, trou: false, on: on, ecran: [on ? 'ROBOT : EN MARCHE' : 'EN ATTENTE', on ? 'PERÇAGE…' : ''] }, TT);
    D.bacSortie(c, { x: 820, y: 360, w: 110, h: 72, contenu: Math.min(4, Math.floor(Math.max(0, p - 2.4) / 0.9)), etat: 'percee' }, TT);
    D.cable4(c, { pts: [[40, 470], [600, 470], [600, 400], [460, 400]], courant: on }, TT);
    if (!on) T(c, '← prise', 120, 456, 13, '#9fb3cf');
    // planches qui avancent sur le tapis, percées au passage
    for (var k = 0; k < 4; k++) { var f = (p - k * 0.9) / 3.4; if (p <= 0 || f <= 0 || f >= 1) continue; var x = 60 + f * 440, percee = x > 330; D.planche4(c, { x: x, y: 376, w: 70, h: 16, etat: percee ? 'percee' : 'brute' }, TT); }
    // légende des quatre rôles
    var L = [['COMMANDE', 'bouton MARCHE', 0.8, '#ff4d5e'], ['INTRANTS', 'planches + électricité', 1.4, '#ffd23d'], ['PROCÉDÉ', 'perçage par le bras', 2.4, '#35e0ff'], ['EXTRANT', 'planches percées', 3.8, '#3dff9a']];
    L.forEach(function (l, i) { var al = lisse((t - l[2]) / 0.5); if (al <= 0) return; c.save(); c.globalAlpha = al; rr(c, 28 + i * 226, 84, 214, 44, 9); c.fillStyle = '#06101ce8'; c.fill(); c.strokeStyle = l[3]; c.lineWidth = 2.5; c.stroke();
      T(c, l[0], 28 + i * 226 + 107, 98, 14, l[3]); T(c, l[1], 28 + i * 226 + 107, 116, 12, '#e8f1ff', 'center', false); c.restore(); });
    if (t <= 0) bandeau(c, 'PRÊT : le pupitre a retrouvé son bouton', '#35e0ff');
    else if (t < 1.4) bandeau(c, 'On appuie sur MARCHE…', '#ff8a3d');
    else if (t < 6) bandeau(c, 'Le robot perce les planches', '#ffd23d');
    else bandeau(c, 'LE ROBOT FONCTIONNE : IL ÉTAIT SEULEMENT SANS COMMANDE', '#3dff9a');
  };
  // 3. la gamme de fabrication : la planche devient un tablier de pont
  TS.gamme = function (c, t, TT) {
    E.fonds.usine(c, 960, 540, TT, { sol: 470, titreFond: 'ATELIER DE BOIS', lampes: false });
    var etape = t < 2 ? 0 : t < 4.4 ? 1 : t < 7 ? 2 : 3, ligne = t < 1 ? -1 : t < 2 ? 1 : t < 3.4 ? 3 : t < 4.4 ? 3 : t < 6 ? 4 : t < 7 ? 5 : -1;
    var vis = t < 0.5 ? 0 : t < 1.2 ? 2 : t < 3 ? 4 : 6;
    D.tableauGamme(c, { x: 28, y: 76, w: 600, h: 262, visibles: vis, surligne: ligne, taille: 14 }, TT);
    // établi
    c.fillStyle = '#7a5229'; c.fillRect(120, 410, 720, 20); c.strokeStyle = '#2b1a0a'; c.lineWidth = 3; c.strokeRect(120, 410, 720, 20); c.fillStyle = '#5a3a1c'; c.fillRect(150, 430, 20, 40); c.fillRect(790, 430, 20, 40);
    var etat = t < 1.2 ? 'brute' : t < 3 ? 'tracee' : t < 5.2 ? 'coupee' : 'poncee', bx = 340, bw = 260, bh = t >= 4.4 ? 32 : 50, by = 360 + (50 - bh);
    D.planche4(c, { x: bx, y: by, w: bw, h: bh, etat: etat === 'coupee' ? 'brute' : etat }, TT);
    if (t >= 4.4) { // la chute coupée tombe
      var u = lisse((t - 4.4) / 0.8); c.save(); c.globalAlpha = 1 - u * 0.3; D.planche4(c, { x: bx + bw + 20 + u * 30, y: by + (390 - 20 - by) * u, w: 90, h: 20, etat: 'brute' }, TT); c.restore();
    }
    // outil actif
    if (t > 0.3 && t < 3) { var px = bx + 20 + Math.min(1, (t - 1) / 1.6) * 170; SP.regle(c, bx + 40, by - 24 + (t < 1.2 ? Math.sin(t * 6) * 3 : 0), 46); SP.crayon(c, px, by - 14 + Math.sin(t * 9) * 2, 40); T(c, 'Règle, crayon', 470, 452, 15, '#ffd23d'); }
    else if (t >= 3 && t < 5.2) { var sx = bx + 150 + Math.sin(t * 14) * 9; SP.scie(c, sx, by - 6 + Math.abs(Math.sin(t * 14)) * 4, 62); T(c, 'Scie à bois', 470, 452, 15, '#ffd23d');
      c.fillStyle = '#e8d3a8'; for (var k = 0; k < 6; k++) c.fillRect(bx + 130 + Math.sin(k + t * 9) * 8, by + bh + ((t * 60 + k * 9) % 26), 3, 3); }
    else if (t >= 5.2 && t < 7) { var ox = bx + 30 + (Math.sin(t * 9) * 0.5 + 0.5) * 190; SP.bloc(c, ox, by - 14, 48); T(c, 'Bloc à poncer et papier émeri', 470, 452, 15, '#ffd23d'); }
    if (t >= 7) { D.planche4(c, { x: 700, y: 330, w: 190, h: 40, etat: 'poncee' }, TT); T(c, 'TABLIER DE PONT', 795, 388, 13, '#3dff9a');
      c.fillStyle = '#ffd23d'; for (k = 0; k < 14; k++) { var a = k * 0.9 + t * 2, r = 20 + ((t - 7) * 60 + k * 7) % 70; c.fillRect(795 + Math.cos(a) * r * 1.4, 350 + Math.sin(a) * r * 0.5 - 8, 4, 4); } }
    if (t <= 0) bandeau(c, 'PRÊT : on suit la gamme, étape par étape', '#35e0ff');
    else if (etape === 0) bandeau(c, 'Étape 1 : mesurage et traçage', '#ff8a3d');
    else if (etape === 1) bandeau(c, 'Étape 2 : usinage et formage', '#ffd23d');
    else if (etape === 2) bandeau(c, 'Étape 3 : finition', '#35e0ff');
    else bandeau(c, 'TABLIER CONFORME : LA GAMME A ÉTÉ SUIVIE', '#3dff9a');
  };
  // 4. le robot rangé : composantes et sous-systèmes
  TS.sousSystemes = function (c, t, TT) {
    E.fonds.usine(c, 960, 540, TT, { sol: 450, titreFond: 'ENTREPÔT' });
    var a1 = lisse((t - 0.6) / 0.6), a2 = lisse((t - 2.0) / 0.6), a3 = lisse((t - 3.4) / 0.6), go = t > 5.6;
    D.convoyeur4(c, { x: 60, y: 400, w: 400, h: 34, marche: t > 0.4, planches: 0 }, TT);
    D.robotBras(c, { x: 330, y: 150, w: 260, h: 250, marche: false, outil: 'pince', a1: -0.4, a2: 1.2 }, TT);
    D.pupitre(c, { x: 700, y: 300, w: 170, h: 140, on: true, ecran: ['ROBOT : COMPLET', '3 SOUS-SYSTÈMES'] }, TT);
    function cadre(x, y, w, h, col, titre, al) {
      if (al <= 0) return; c.save(); c.globalAlpha = al; c.setLineDash([9, 6]); c.lineDashOffset = -TT * 20; c.strokeStyle = col; c.lineWidth = 3; rr(c, x, y, w, h, 12); c.stroke(); c.setLineDash([]);
      rr(c, x + 6, y - 13, 214, 26, 8); c.fillStyle = '#06101c'; c.fill(); c.strokeStyle = col; c.lineWidth = 2; c.stroke(); T(c, titre, x + 6 + 107, y, 12, col); c.restore();
    }
    cadre(370, 188, 136, 224, '#ff8a3d', 'SOUS-SYSTÈME : BRAS', a1);
    cadre(50, 372, 420, 86, '#3dff9a', 'SOUS-SYSTÈME : CONVOYEUR', a2);
    cadre(436, 146, 108, 94, '#35e0ff', 'SOUS-SYSTÈME : PINCE', a3);
    // les composantes qui forment ces sous-systèmes
    var cps = [['moteur', 'moteur'], ['vis', 'vis'], ['joint', 'joint'], ['capteur', 'capteur']];
    if (t > 4.2) {
      var ap = lisse((t - 4.2) / 0.4); c.save(); c.globalAlpha = ap; rr(c, 600, 84, 340, 126, 12); c.fillStyle = '#06101ce8'; c.fill(); c.strokeStyle = '#ffd23d'; c.lineWidth = 2.5; c.stroke(); c.restore();
      T(c, 'LES COMPOSANTES : DES PIÈCES SEULES', 770, 104, 13, '#ffd23d');
      cps.forEach(function (p, i) { var al = lisse((t - 4.4 - i * 0.2) / 0.4); if (al <= 0) return; c.save(); c.globalAlpha = al; SP[p[0]](c, 640 + i * 82, 150, 38); T(c, p[1], 640 + i * 82, 188, 13, '#e8f1ff', 'center', false); c.restore(); });
    }
    if (go) { var u = ((t - 5.6) * 0.35) % 1; D.planche4(c, { x: 90 + u * 300, y: 386, w: 70, h: 14, etat: 'brute' }, TT); }
    if (t <= 0) bandeau(c, 'PRÊT : le robot est remonté', '#35e0ff');
    else if (t < 4.2) bandeau(c, 'Des composantes forment des sous-systèmes…', '#ff8a3d');
    else if (!go) bandeau(c, 'Chaque composante a retrouvé sa place', '#ffd23d');
    else bandeau(c, 'ROBOT REMONTÉ ET RANGÉ : COMPOSANTES ET SOUS-SYSTÈMES', '#3dff9a');
  };

  /* =========================================================
     LE TEST DE FIN D'ÉTAGE : la chaîne de montage produit une série de pièces (bande 960 x 300)
     ========================================================= */
  var NOMS = ['L’ÉCRAN', 'LA PRISE', 'LE PUPITRE', 'LA PINCE', 'LE DOSSIER'], SPR = ['ecran', 'prise', 'bouton', 'pince', 'doc'], XS = [190, 340, 490, 640, 780];
  E.etage4Final = {
    depart: { x: 40 }, fin: { x: 880 }, arret: 50,
    rail: function (x) { return 226; },
    dessiner: function (c, t, S) {
      var W = 960, Hh = 300, g = c.createLinearGradient(0, 0, 0, Hh); g.addColorStop(0, '#0b1830'); g.addColorStop(1, '#0a1220'); c.fillStyle = g; c.fillRect(0, 0, W, Hh);
      c.strokeStyle = 'rgba(53,224,255,.07)'; c.lineWidth = 1; c.beginPath(); for (var x = 0; x <= W; x += 40) { c.moveTo(x, 0); c.lineTo(x, Hh); } for (var y = 0; y <= Hh; y += 40) { c.moveTo(0, y); c.lineTo(W, y); } c.stroke();
      // tapis de la chaîne
      D.convoyeur4(c, { x: 0, y: 236, w: W, h: 32, marche: S.mode === 'roule' || S.mode === 'allume' }, S.t);
      // stations
      XS.forEach(function (sx, i) {
        var fait = !!S.fait[i], act = S.i === i && S.mode === 'question', an = S.anim[i] != null ? S.t - S.anim[i] : -1, pop = an >= 0 && an < 0.8 ? Math.sin(an / 0.8 * Math.PI) : 0;
        c.save(); if (act) { c.shadowColor = '#ffd23d'; c.shadowBlur = 24 + Math.sin(t * 8) * 8; }
        rr(c, sx - 54, 58 - pop * 8, 108, 104, 14); c.fillStyle = fait ? '#0d3a2a' : '#0f1f36'; c.fill(); c.strokeStyle = fait ? '#3dff9a' : act ? '#ffd23d' : '#2b6ea6'; c.lineWidth = 3; c.stroke(); c.restore();
        SP[SPR[i]](c, sx, 100 - pop * 8, 54 + pop * 16);
        T(c, NOMS[i], sx, 142 - pop * 8, 11, fait ? '#3dff9a' : '#9fb3cf');
        c.strokeStyle = fait ? '#3dff9a' : '#2b6ea6'; c.lineWidth = 3; c.beginPath(); c.moveTo(sx, 162 - pop * 8); c.lineTo(sx, 205); c.stroke();
        if (act) T(c, '?', sx, 38, 30, '#ffd23d');
        if (fait) T(c, '✓', sx + 40, 72 - pop * 8, 22, '#3dff9a');
        if (pop > 0) { c.fillStyle = '#ffd23d'; for (var k = 0; k < 8; k++) { var a = k * 0.8 + an * 3, r = 36 + an * 70; c.fillRect(sx + Math.cos(a) * r, 100 + Math.sin(a) * r * .7, 4, 4); } }
      });
      // caisse de sortie
      var nb = S.allume != null ? Math.min(5, Math.floor((S.t - S.allume) / 0.35)) : 0;
      c.beginPath(); c.moveTo(900, 150); c.lineTo(906, 238); c.lineTo(954, 238); c.lineTo(958, 150); c.closePath(); c.fillStyle = '#16294a'; c.fill(); c.strokeStyle = '#3dff9a'; c.lineWidth = 3; c.stroke();
      // pièces finies de la série (voyagent sur le tapis puis s'empilent)
      if (S.allume != null) {
        for (var q = 0; q < 5; q++) {
          var tt = S.t - S.allume - q * 0.35; if (tt < 0) continue; var px = 40 + tt * 780;
          if (px < 905) D.planche4(c, { x: px - 38, y: 214, w: 76, h: 18, etat: 'poncee' }, S.t);
          else D.planche4(c, { x: 908, y: 236 - (Math.min(q, 4) + 1) * 14, w: 46, h: 12, etat: 'poncee' }, S.t);
        }
        T(c, 'SÉRIE : ' + nb + ' / 5 TABLIERS', 480, 22, 22, nb >= 5 ? '#3dff9a' : '#ffd23d');
        if (nb >= 5) { for (var m = 0; m < 24; m++) { var ca = m * 2.4 + t * 0.4, cr = (S.t - S.allume) * 90 + m * 4; c.fillStyle = ['#ff4d5e', '#ffd23d', '#3dff9a', '#35e0ff', '#ff8a3d'][m % 5]; c.fillRect(480 - 400 * ((m % 7) / 7) + Math.cos(ca) * 40 + 340 * (m % 3), (cr % 240) - 10, 6, 10); } }
      } else {
        // la pièce du test : une planche qui se transforme à chaque station réussie
        var nf = 0; for (var s = 0; s < S.fait.length; s++) if (S.fait[s]) nf++;
        var etat = nf < 2 ? 'brute' : nf < 3 ? 'tracee' : nf < 5 ? 'coupee' : 'poncee';
        var sh = S.t - S.erreur < 0.5 ? Math.sin((S.t - S.erreur) * 60) * 5 : 0;
        D.planche4(c, { x: S.x - 38 + sh, y: 214, w: 76, h: 18, etat: etat === 'coupee' ? 'brute' : etat }, S.t);
        if (S.t - S.erreur < 0.5) { c.fillStyle = '#ff4d5e'; for (var e = 0; e < 6; e++) c.fillRect(S.x + Math.cos(e + S.t * 30) * 24, 210 + Math.sin(e * 2) * 14, 4, 4); }
      }
      if (S.mode === 'question') T(c, 'La chaîne attend ta réponse', 480, 282, 14, '#9fb3cf', 'center', false);
    }
  };
})();
