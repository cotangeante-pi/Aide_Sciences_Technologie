/* etage5-dessins.js : tous les dessins de l'étage 5 « La centrale » (chapitre 8, l'énergie) : fond de centrale, chute d'eau,
   turbine, alternateur, panneau solaire, lampe, radiateur, pile, grille-pain, écran, prise, diagramme déchiré, flux d'énergie
   animés (une couleur par forme d'énergie + légende), tests animés et test de fin d'étage. Chargé AVANT etage5.js. C2-5. */
window.LM = window.LM || {};
(function () {
  var E = LM.enquete = LM.enquete || {};
  var D = E.dessins = E.dessins || {};
  E.fonds = E.fonds || {};
  var rr = function (c, x, y, w, h, r) { E.arrondi(c, x, y, w, h, r); };
  var TAU = 6.2832;

  /* Une couleur par forme d'énergie (toujours accompagnée du NOM de la forme : jamais la couleur seule) */
  var COL = E.coulEnergie = { meca: '#35e0ff', therm: '#ff8a3d', lum: '#ffd23d', elec: '#c58bff', nuc: '#3dff9a' };
  var NOMF = { meca: 'Mécanique', therm: 'Thermique', lum: 'Lumineuse', elec: 'Électrique', nuc: 'Nucléaire' };

  function T(c, s, x, y, px, col, al, gras) {
    c.save(); c.font = (gras === false ? '' : 'bold ') + px + 'px system-ui,sans-serif'; c.fillStyle = col || '#e8f1ff';
    c.textAlign = al || 'center'; c.textBaseline = 'middle'; c.fillText(s, x, y); c.restore();
  }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function lisse(v) { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); }
  function bandeau(c, txt, col) {
    c.save(); c.font = 'bold 21px system-ui'; var w = c.measureText(txt).width + 40; rr(c, 480 - w / 2, 22, w, 40, 10);
    c.fillStyle = '#06101cdd'; c.fill(); c.strokeStyle = col || '#35e0ff'; c.lineWidth = 2; c.stroke(); c.restore();
    T(c, txt, 480, 43, 21, '#e8f1ff');
  }
  function along(pts, f) {
    var L = 0, seg = [], i; for (i = 1; i < pts.length; i++) { var l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(l); L += l; }
    var d = clamp(f, 0, 1) * L; for (i = 0; i < seg.length; i++) { if (d <= seg[i] || i === seg.length - 1) { var u = seg[i] ? d / seg[i] : 0; return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * u, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * u]; } d -= seg[i]; }
    return pts[pts.length - 1];
  }
  function ligne(c, pts) { c.beginPath(); pts.forEach(function (p, i) { if (i) c.lineTo(p[0], p[1]); else c.moveTo(p[0], p[1]); }); }
  /* particules lumineuses qui voyagent le long d'une ligne brisée */
  function flux(c, pts, col, t, o) {
    o = o || {}; var n = o.n || 7, v = o.v || 0.45, r = o.r || 4.5;
    c.save(); c.shadowColor = col; c.shadowBlur = 14; c.fillStyle = col;
    for (var k = 0; k < n; k++) { var f = ((t * v * (o.sens || 1) + k / n) % 1 + 1) % 1; if (o.de != null && (f < o.de || f > o.a)) continue; var p = along(pts, f); c.globalAlpha = 0.95; c.beginPath(); c.arc(p[0], p[1], r, 0, TAU); c.fill(); c.globalAlpha = 0.35; c.beginPath(); c.arc(p[0], p[1], r * 2, 0, TAU); c.fill(); }
    c.restore();
  }
  E.flux5 = flux;
  // légende des formes d'énergie : pastille + nom
  function legende(c, x, y, formes) {
    var cx = x; formes.forEach(function (k) {
      c.save(); c.font = 'bold 15px system-ui'; var w = c.measureText(NOMF[k]).width + 44;
      rr(c, cx, y - 14, w, 28, 14); c.fillStyle = '#06101ccc'; c.fill(); c.strokeStyle = COL[k]; c.lineWidth = 2; c.stroke();
      c.shadowColor = COL[k]; c.shadowBlur = 10; c.fillStyle = COL[k]; c.beginPath(); c.arc(cx + 16, y, 6, 0, TAU); c.fill(); c.restore();
      T(c, NOMF[k], cx + 29, y, 15, '#e8f1ff', 'left'); cx += w + 10;
    });
  }

  /* =========================================================
     LE FOND : la centrale (4 lieux : barrage, toit, salle de contrôle, réacteur) + la légende des énergies
     ========================================================= */
  E.fonds.centrale = function (c, W, Hh, t, sc) {
    var sol = sc.sol || 450, lieu = sc.lieu || 'salle', x, i;
    var g = c.createLinearGradient(0, 0, 0, sol);
    if (lieu === 'toit') { g.addColorStop(0, sc.sombre ? '#10192e' : '#2a6fb0'); g.addColorStop(1, sc.sombre ? '#0b1224' : '#8fd0f0'); }
    else if (lieu === 'barrage') { g.addColorStop(0, '#0e2038'); g.addColorStop(1, '#1b3a5c'); }
    else { g.addColorStop(0, '#0f2038'); g.addColorStop(1, '#0a1428'); }
    c.fillStyle = g; c.fillRect(0, 0, W, Hh);
    if (lieu === 'toit') {   // nuages doux et collines
      c.fillStyle = 'rgba(255,255,255,.55)';
      [[120, 90, 1], [520, 60, 1.3], [700, 150, .8]].forEach(function (n, k) { if (sc.sombre) return;
        var bx = (n[0] + t * 6 * n[2]) % 1100 - 80; c.beginPath(); c.ellipse(bx, n[1], 70 * n[2], 22 * n[2], 0, 0, TAU); c.ellipse(bx + 40 * n[2], n[1] - 10, 46 * n[2], 22 * n[2], 0, 0, TAU); c.fill(); });
      c.fillStyle = '#16456b'; c.beginPath(); c.moveTo(0, sol - 60); for (x = 0; x <= W; x += 40) c.lineTo(x, sol - 60 - Math.sin(x * 0.011) * 28 - 14); c.lineTo(W, sol); c.lineTo(0, sol); c.fill();
    } else if (lieu === 'barrage') {   // mur du barrage + lac à gauche + collines
      c.fillStyle = '#16304f'; c.beginPath(); c.moveTo(0, 150); for (x = 0; x <= W; x += 40) c.lineTo(x, 190 + Math.sin(x * 0.02) * 20 + (x > 400 ? 30 : 0)); c.lineTo(W, sol); c.lineTo(0, sol); c.fill();
      c.fillStyle = '#2b6ea6'; c.globalAlpha = 0.35; for (i = 0; i < 6; i++) c.fillRect(0, 70 + i * 6, 170, 3); c.globalAlpha = 1;
      c.fillStyle = '#20406a'; c.fillRect(0, 70, 30, sol - 70); c.strokeStyle = '#2b6ea6'; c.lineWidth = 2; c.strokeRect(0, 70, 30, sol - 70);
    } else if (lieu === 'reacteur') {   // tours de refroidissement au fond
      [[100, 1], [820, 1.1]].forEach(function (tr) {
        c.fillStyle = '#122744'; c.beginPath(); c.moveTo(tr[0] - 70 * tr[1], sol); c.quadraticCurveTo(tr[0] - 30 * tr[1], sol - 130, tr[0] - 52 * tr[1], sol - 230 * tr[1]); c.lineTo(tr[0] + 52 * tr[1], sol - 230 * tr[1]); c.quadraticCurveTo(tr[0] + 30 * tr[1], sol - 130, tr[0] + 70 * tr[1], sol); c.fill();
        c.strokeStyle = '#2b6ea6'; c.lineWidth = 2; c.stroke();
        c.fillStyle = 'rgba(200,225,255,.16)'; for (i = 0; i < 4; i++) { var fy = sol - 240 * tr[1] - ((t * 18 + i * 30) % 120), fr = 22 + ((t * 18 + i * 30) % 120) * 0.35; c.beginPath(); c.arc(tr[0] + Math.sin(t + i) * 8, fy, fr, 0, TAU); c.fill(); }
      });
    }
    if (lieu === 'salle' || lieu === 'reacteur') {   // panneaux du mur
      for (x = 20; x < W - 40; x += 120) { c.fillStyle = 'rgba(15,32,56,.55)'; c.fillRect(x, 70, 110, sol - 90); c.strokeStyle = '#1d4a78'; c.lineWidth = 2; c.strokeRect(x, 70, 110, sol - 90); }
    }
    c.fillStyle = '#1b2f4d'; c.fillRect(0, 0, W, 16); c.fillStyle = '#35e0ff33'; c.fillRect(0, 14, W, 2);
    // sol
    var gs = c.createLinearGradient(0, sol, 0, Hh); gs.addColorStop(0, lieu === 'toit' ? '#3a4a60' : '#13243e'); gs.addColorStop(1, '#070d18'); c.fillStyle = gs; c.fillRect(0, sol, W, Hh - sol);
    if (lieu === 'toit') { c.strokeStyle = 'rgba(255,255,255,.1)'; c.lineWidth = 2; for (x = 0; x < W; x += 60) { c.beginPath(); c.moveTo(x, sol); c.lineTo(x - 20, Hh); c.stroke(); } }
    c.strokeStyle = '#35e0ff'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, sol); c.lineTo(W, sol); c.stroke();
    c.fillStyle = 'rgba(159,179,207,.13)'; c.font = 'bold 40px system-ui'; c.textAlign = 'right'; c.textBaseline = 'alphabetic'; c.fillText(sc.titreFond || 'CENTRALE', W - 24, Hh - 20);
    if (sc.legende !== false) legende(c, 24, Hh - 40, sc.formes || ['meca', 'therm', 'lum', 'elec']);
  };

  /* =========================================================
     OBJETS DE LA SCÈNE
     ========================================================= */
  // chute d'eau : o.x,o.y,o.w,o.h ; o.debit 0..1
  D.chute = function (c, o, t) {
    var deb = o.debit == null ? 1 : o.debit, k, bas = o.y + o.h;
    c.fillStyle = '#34465f'; c.beginPath(); c.moveTo(o.x - 20, o.y + 36); c.lineTo(o.x + o.w + 24, o.y + 36); c.lineTo(o.x + o.w + 24, o.y - 6); c.lineTo(o.x - 20, o.y + 6); c.closePath(); c.fill();
    c.fillStyle = '#243651'; c.fillRect(o.x - 20, o.y + 8, 10, 28);
    var g = c.createLinearGradient(0, o.y + 20, 0, bas); g.addColorStop(0, 'rgba(120,230,255,.85)'); g.addColorStop(1, 'rgba(53,224,255,.55)');
    c.fillStyle = g; c.fillRect(o.x, o.y + 30, o.w, o.h - 60);
    c.save(); c.strokeStyle = '#e8f6ff'; c.lineWidth = 3; c.lineCap = 'round'; c.globalAlpha = 0.85;
    for (k = 0; k < 11; k++) { var yy = ((t * 260 * deb + k * 61) % (o.h - 90)) + o.y + 36, xx = o.x + 8 + k * (o.w - 16) / 10; c.beginPath(); c.moveTo(xx, yy); c.lineTo(xx, yy + 26); c.stroke(); }
    c.restore();
    c.fillStyle = 'rgba(53,224,255,.45)'; c.beginPath(); c.ellipse(o.x + o.w / 2, bas - 14, o.w * 0.75, 16, 0, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(232,246,255,.7)'; c.lineWidth = 2; for (k = 0; k < 3; k++) { var rp = ((t * 0.9 + k / 3) % 1); c.globalAlpha = 1 - rp; c.beginPath(); c.ellipse(o.x + o.w / 2, bas - 14, o.w * 0.3 + rp * o.w * 0.5, 4 + rp * 12, 0, 0, TAU); c.stroke(); } c.globalAlpha = 1;
    if (o.etiquette) T(c, o.etiquette, o.x + o.w / 2, o.y + o.h / 2, 13, '#06101c');
  };
  D.tuyau = function (c, o, t) {   // conduite d'eau : o.pts, o.debit (0 = sec)
    c.save(); c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = '#1a2b44'; c.lineWidth = 24; ligne(c, o.pts); c.stroke();
    c.strokeStyle = '#4f6788'; c.lineWidth = 18; ligne(c, o.pts); c.stroke(); c.strokeStyle = '#0a1a2e'; c.lineWidth = 12; ligne(c, o.pts); c.stroke(); c.restore();
    if (o.debit == null || o.debit > 0) flux(c, o.pts, COL.meca, t, { n: 7, v: 0.4 * (o.debit == null ? 1 : o.debit), r: 5 });
  };
  D.turbine = function (c, o, t) {   // roue à aubes dans un carter ; o.vitesse en rad/s
    var cx = o.x + o.w / 2, cy = o.y + o.h / 2, R = Math.min(o.w, o.h) / 2 - 4, a = t * (o.vitesse || 0), k;
    c.fillStyle = '#1a2b44'; c.fillRect(cx - 34, cy + R - 4, 68, o.y + o.h - cy - R + 6);
    c.beginPath(); c.arc(cx, cy, R, 0, TAU); c.fillStyle = '#0d1b30'; c.fill(); c.strokeStyle = '#4f6788'; c.lineWidth = 8; c.stroke();
    c.save(); c.translate(cx, cy); c.rotate(a);
    for (k = 0; k < 8; k++) { c.rotate(TAU / 8); c.beginPath(); c.moveTo(6, -5); c.quadraticCurveTo(R * 0.55, -R * 0.35, R - 12, -R * 0.12); c.lineTo(R - 12, R * 0.1); c.quadraticCurveTo(R * 0.5, R * 0.08, 6, 6); c.closePath(); c.fillStyle = COL.meca; c.globalAlpha = 0.85; c.fill(); c.globalAlpha = 1; c.strokeStyle = '#06101c'; c.lineWidth = 2; c.stroke(); }
    c.restore();
    c.beginPath(); c.arc(cx, cy, 12, 0, TAU); c.fillStyle = '#9fb3cf'; c.fill(); c.strokeStyle = '#06101c'; c.lineWidth = 3; c.stroke();
    T(c, 'TURBINE', cx, o.y - 12, 13, '#9fb3cf');
  };
  D.arbre = function (c, o, t) {   // arbre d'acier de x1 à x2 (o.tourne) ; hachures qui défilent
    var h = 14, off = o.tourne ? (t * (o.vitesse || 90)) % 16 : 0, x; o = Object.assign({}, o, { y: o.yc != null ? o.yc : o.y });
    c.save(); c.beginPath(); c.rect(o.x1, o.y - h / 2, o.x2 - o.x1, h); c.fillStyle = '#7f93b0'; c.fill(); c.clip();
    c.strokeStyle = '#33465f'; c.lineWidth = 3; for (x = o.x1 - 16 + off; x < o.x2; x += 16) { c.beginPath(); c.moveTo(x, o.y + h / 2); c.lineTo(x + 8, o.y - h / 2); c.stroke(); }
    c.restore(); c.strokeStyle = '#06101c'; c.lineWidth = 2; c.strokeRect(o.x1, o.y - h / 2, o.x2 - o.x1, h);
    if (o.tourne && o.flux) flux(c, [[o.x1, o.y], [o.x2, o.y]], COL.meca, t, { n: 4, v: 0.7 });
  };
  D.goupille = function (c, o, t) {
    c.save(); c.translate(o.x, o.y); c.rotate(-0.4); rr(c, -22, -5, 44, 10, 4); c.fillStyle = '#ffd23d'; c.fill(); c.strokeStyle = '#06101c'; c.lineWidth = 2; c.stroke();
    c.beginPath(); c.arc(-22, 0, 7, 0, TAU); c.stroke(); c.restore();
  };
  D.alternateur = function (c, o, t) {   // o.tourne, o.sorti (accouplement défait : bout d'arbre court), o.vitesse
    var cx = o.x + o.w / 2, cy = o.y + o.h / 2, k;
    if (o.tourne) { c.save(); c.shadowColor = COL.elec; c.shadowBlur = 24 + Math.sin(t * 6) * 6; rr(c, o.x, o.y, o.w, o.h, 14); c.fillStyle = '#16294a'; c.fill(); c.restore(); }
    rr(c, o.x, o.y, o.w, o.h, 14); c.fillStyle = '#16294a'; c.fill(); c.strokeStyle = o.tourne ? COL.elec : '#4f6788'; c.lineWidth = 4; c.stroke();
    c.beginPath(); c.arc(cx, cy - 4, o.h * 0.31, 0, TAU); c.fillStyle = '#06101c'; c.fill(); c.strokeStyle = '#2b6ea6'; c.lineWidth = 3; c.stroke();
    c.save(); c.translate(cx, cy - 4); c.rotate(o.tourne ? t * (o.vitesse || 7) : 0.4);
    for (k = 0; k < 4; k++) { c.rotate(TAU / 4); c.fillStyle = k % 2 ? '#ff8a3d' : '#c58bff'; c.fillRect(8, -6, o.h * 0.22, 12); }
    c.beginPath(); c.arc(0, 0, 8, 0, TAU); c.fillStyle = '#9fb3cf'; c.fill(); c.restore();
    c.fillStyle = '#7f93b0'; c.fillRect(o.x - (o.sorti ? 14 : 6), cy - 11, o.sorti ? 14 : 6, 14);
    c.fillStyle = '#ff4d5e'; c.beginPath(); c.arc(o.x + o.w - 16, o.y + 16, 6, 0, TAU); c.fill();
    c.fillStyle = '#ff8a3d'; for (k = 0; k < 4; k++) c.fillRect(o.x + 20 + k * 12, o.y + o.h - 12, 7, 5);
    T(c, 'ALTERNATEUR', cx, o.y - 12, 13, '#9fb3cf');
  };
  D.cable5 = function (c, o, t) {   // câble ; o.forme = clé de COL ; o.courant : particules ; o.coupe
    var col = COL[o.forme || 'elec'];
    c.save(); c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = '#0a1426'; c.lineWidth = 9; ligne(c, o.pts); c.stroke(); c.strokeStyle = o.couleur || '#2b3f60'; c.lineWidth = 5; ligne(c, o.pts); c.stroke(); c.restore();
    if (o.courant) flux(c, o.pts, col, t, { n: o.n || 7, v: o.v || 0.5, de: o.de, a: o.a, sens: o.sens });
  };
  D.lampe5 = function (c, o, t) {   // ampoule sur son culot : (o.x,o.y) = centre du verre ; o.allume 0..1 ; o.chaleur 0..1
    var r = o.r || 30, a = o.allume === true ? 1 : (o.allume || 0), k;
    if (a > 0) { var gl = c.createRadialGradient(o.x, o.y, r * 0.4, o.x, o.y, (o.rayon || 200) * a); gl.addColorStop(0, 'rgba(255,236,150,.8)'); gl.addColorStop(1, 'rgba(255,210,61,0)'); c.fillStyle = gl; c.beginPath(); c.arc(o.x, o.y, (o.rayon || 200) * a, 0, TAU); c.fill(); }
    c.fillStyle = '#4f6788'; rr(c, o.x - 14, o.y + r - 6, 28, 26, 4); c.fill(); c.strokeStyle = '#243a57'; c.lineWidth = 2; c.stroke();
    c.fillStyle = '#243a57'; for (k = 0; k < 3; k++) c.fillRect(o.x - 12, o.y + r + 2 + k * 6, 24, 2);
    c.beginPath(); c.arc(o.x, o.y, r, 0, TAU); c.fillStyle = a > 0 ? 'rgba(255,246,176,' + (0.35 + 0.65 * a) + ')' : 'rgba(150,175,210,.18)'; c.fill(); c.strokeStyle = a > 0 ? COL.lum : '#9fb3cf'; c.lineWidth = 3; c.stroke();
    c.strokeStyle = a > 0 ? '#ff9a3d' : '#6b7f9c'; c.lineWidth = 2; c.beginPath(); c.moveTo(o.x - 8, o.y + r - 4); c.lineTo(o.x - 6, o.y - 4); c.lineTo(o.x - 3, o.y + 1); c.lineTo(o.x, o.y - 4); c.lineTo(o.x + 3, o.y + 1); c.lineTo(o.x + 6, o.y - 4); c.lineTo(o.x + 8, o.y + r - 4); c.stroke();
    if (o.chaleur > 0) { c.save(); c.strokeStyle = COL.therm; c.lineWidth = 3; c.lineCap = 'round'; c.shadowColor = COL.therm; c.shadowBlur = 8; for (k = -1; k <= 1; k++) { var ph = (t * 1.2 + k * 0.33) % 1; c.globalAlpha = (1 - ph) * o.chaleur; var bx = o.x + k * 22 + 26 * 0, by = o.y - r - 8 - ph * 46; c.beginPath(); c.moveTo(bx, by + 18); c.bezierCurveTo(bx - 9, by + 8, bx + 9, by, bx, by - 10); c.stroke(); } c.restore(); }
  };
  D.compteur5 = function (c, o, t) {   // voltmètre / ampèremètre : o.titre, o.valeur, o.couleur
    rr(c, o.x, o.y, o.w, o.h, 8); c.fillStyle = '#26324a'; c.fill(); c.strokeStyle = o.couleur || COL.elec; c.lineWidth = 3; c.stroke();
    rr(c, o.x + 10, o.y + 22, o.w - 20, o.h - 34, 4); c.fillStyle = '#06131f'; c.fill();
    T(c, o.titre || 'VOLTMÈTRE', o.x + o.w / 2, o.y + 11, 11, '#9fb3cf');
    T(c, o.valeur || '0 V', o.x + o.w / 2, o.y + 22 + (o.h - 34) / 2, 22, o.vert ? '#3dff9a' : '#ff4d5e');
  };
  D.canard = function (c, o, t) {   // canard en plastique qui flotte
    var b = Math.sin(t * 2) * 2; c.save(); c.translate(o.x, o.y + b);
    c.fillStyle = '#ffd23d'; c.beginPath(); c.ellipse(0, 0, 24, 14, 0, 0, TAU); c.fill(); c.beginPath(); c.arc(18, -16, 11, 0, TAU); c.fill();
    c.fillStyle = '#ff8a3d'; c.beginPath(); c.moveTo(27, -17); c.lineTo(38, -13); c.lineTo(27, -11); c.fill();
    c.fillStyle = '#06101c'; c.beginPath(); c.arc(21, -19, 2, 0, TAU); c.fill(); c.strokeStyle = '#06101c'; c.lineWidth = 2; c.beginPath(); c.ellipse(0, 0, 24, 14, 0, 0, TAU); c.stroke();
    c.restore();
  };
  D.soleil = function (c, o, t) {
    var r = o.r || 46, k; c.save(); c.translate(o.x, o.y);
    var gl = c.createRadialGradient(0, 0, r * 0.6, 0, 0, r * 3); gl.addColorStop(0, 'rgba(255,230,120,.55)'); gl.addColorStop(1, 'rgba(255,230,120,0)'); c.fillStyle = gl; c.beginPath(); c.arc(0, 0, r * 3, 0, TAU); c.fill();
    c.rotate(t * 0.3); c.strokeStyle = COL.lum; c.lineWidth = 5; c.lineCap = 'round'; for (k = 0; k < 12; k++) { c.rotate(TAU / 12); c.beginPath(); c.moveTo(r + 10, 0); c.lineTo(r + 26 + Math.sin(t * 3 + k) * 5, 0); c.stroke(); }
    c.rotate(-t * 0.3); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fillStyle = '#ffe36b'; c.fill(); c.strokeStyle = '#ff9a3d'; c.lineWidth = 4; c.stroke();
    if (o.lunettes !== false) { c.fillStyle = '#06101c'; rr(c, -r * 0.62, -r * 0.25, r * 0.55, r * 0.34, 5); c.fill(); rr(c, r * 0.07, -r * 0.25, r * 0.55, r * 0.34, 5); c.fill(); c.fillRect(-r * 0.08, -r * 0.18, r * 0.16, 4); c.strokeStyle = '#06101c'; c.lineWidth = 3; c.beginPath(); c.arc(0, r * 0.12, r * 0.4, 0.2, Math.PI - 0.2); c.stroke(); }
    c.restore();
  };
  // panneau solaire : trapèze incliné de cellules ; o.lum 0..1 (éclat des cellules)
  function PS(o, u, v) { var inset = o.w * 0.13 * (1 - v) ; return [o.x + inset + u * (o.w - 2 * inset), o.y + v * o.h]; }
  D.panneauSolaire = function (c, o, t) {
    var i, j, a = o.lum || 0, p0 = PS(o, 0, 0), p1 = PS(o, 1, 0), p2 = PS(o, 1, 1), p3 = PS(o, 0, 1);
    c.fillStyle = '#7f93b0'; c.fillRect(o.x + o.w * 0.5 - 7, o.y + o.h - 4, 14, 52); c.fillRect(o.x + o.w * 0.3, o.y + o.h + 44, o.w * 0.4, 8);
    c.beginPath(); c.moveTo(p0[0] - 6, p0[1] - 6); c.lineTo(p1[0] + 6, p1[1] - 6); c.lineTo(p2[0] + 6, p2[1] + 6); c.lineTo(p3[0] - 6, p3[1] + 6); c.closePath(); c.fillStyle = '#9fb3cf'; c.fill(); c.strokeStyle = '#06101c'; c.lineWidth = 3; c.stroke();
    for (i = 0; i < 6; i++) for (j = 0; j < 3; j++) {
      var a0 = PS(o, i / 6 + 0.006, j / 3 + 0.02), a1 = PS(o, (i + 1) / 6 - 0.006, j / 3 + 0.02), a2 = PS(o, (i + 1) / 6 - 0.006, (j + 1) / 3 - 0.02), a3 = PS(o, i / 6 + 0.006, (j + 1) / 3 - 0.02);
      c.beginPath(); c.moveTo(a0[0], a0[1]); c.lineTo(a1[0], a1[1]); c.lineTo(a2[0], a2[1]); c.lineTo(a3[0], a3[1]); c.closePath();
      c.fillStyle = a > 0 ? 'rgb(' + Math.round(20 + 50 * a) + ',' + Math.round(60 + 90 * a) + ',' + Math.round(130 + 100 * a) + ')' : '#1a2f55'; c.fill(); c.strokeStyle = '#7fb0e8'; c.lineWidth = 1; c.stroke();
    }
    if (a > 0) { c.save(); c.beginPath(); c.moveTo(p0[0], p0[1]); c.lineTo(p1[0], p1[1]); c.lineTo(p2[0], p2[1]); c.lineTo(p3[0], p3[1]); c.closePath(); c.clip(); var sx = ((t * 0.4) % 1.6 - 0.3) * o.w + o.x; c.fillStyle = 'rgba(255,255,255,' + 0.35 * a + ')'; c.beginPath(); c.moveTo(sx, o.y); c.lineTo(sx + 36, o.y); c.lineTo(sx + 6, o.y + o.h); c.lineTo(sx - 30, o.y + o.h); c.fill(); c.restore(); }
    T(c, 'PANNEAU SOLAIRE', o.x + o.w / 2, o.y - 16, 13, '#9fb3cf');
  };
  D.bache = function (c, o, t) {   // bâche grise posée sur le panneau ; o.leve 0..1 (soulevée)
    var w = o.w, h = o.h, fl = Math.sin(t * 2.2) * 5, lev = o.leve || 0;
    c.save(); c.translate(o.x, o.y - lev * 160); c.rotate(-lev * 0.5);
    c.beginPath(); c.moveTo(-8, -8); c.lineTo(w + 10, -8); c.lineTo(w * 0.88 + 8, h + 8); c.quadraticCurveTo(w * 0.6, h + 22 + fl, w * 0.34, h + 6); c.quadraticCurveTo(w * 0.14, h + 14 - fl, -8, h + 8); c.closePath();
    c.fillStyle = '#3d567a'; c.fill(); c.strokeStyle = '#06101c'; c.lineWidth = 3; c.stroke();
    c.strokeStyle = 'rgba(159,179,207,.35)'; c.lineWidth = 1.5; for (var k = 1; k < 5; k++) { c.beginPath(); c.moveTo(k * w / 5, -6); c.lineTo(k * w / 5 - w * 0.05, h); c.stroke(); }
    c.fillStyle = '#ffd23d'; [[4, 2], [w - 4, 2], [w * 0.86, h - 4], [8, h - 2]].forEach(function (p) { c.beginPath(); c.arc(p[0], p[1], 4, 0, TAU); c.fill(); });
    T(c, 'BÂCHE « TEMPÊTE »', w / 2, h * 0.45, 15, '#d6e4f7');
    c.restore();
  };
  D.pile5 = function (c, o, t) {   // batterie : o.niveau 0..1 ; o.forme du flux entrant
    rr(c, o.x, o.y + 10, o.w, o.h - 10, 10); c.fillStyle = '#16294a'; c.fill(); c.strokeStyle = o.niveau > 0 ? COL.elec : '#4f6788'; c.lineWidth = 3; c.stroke();
    c.fillStyle = '#9fb3cf'; c.fillRect(o.x + o.w * 0.3, o.y, 14, 12); c.fillRect(o.x + o.w * 0.65, o.y, 14, 12);
    T(c, '+', o.x + o.w * 0.3 + 7, o.y + 26, 16, '#ff4d5e'); T(c, '−', o.x + o.w * 0.65 + 7, o.y + 26, 18, '#35e0ff');
    for (var k = 0; k < 4; k++) { c.fillStyle = (k + 1) / 4 <= (o.niveau || 0) + 0.001 ? '#3dff9a' : '#0a1426'; c.fillRect(o.x + 12 + k * ((o.w - 24) / 4), o.y + o.h - 30, (o.w - 24) / 4 - 4, 18); }
    T(c, o.titre || 'BATTERIE', o.x + o.w / 2, o.y + 42, 11, '#9fb3cf');
  };
  D.radiateur = function (c, o, t) {   // o.chaud 0..1
    var a = o.chaud || 0, k; rr(c, o.x, o.y, o.w, o.h, 8); c.fillStyle = '#2a3b57'; c.fill(); c.strokeStyle = a > 0 ? COL.therm : '#4f6788'; c.lineWidth = 3; c.stroke();
    for (k = 0; k < 6; k++) { rr(c, o.x + 8 + k * ((o.w - 16) / 6), o.y + 8, (o.w - 16) / 6 - 5, o.h - 16, 4); c.fillStyle = a > 0 ? 'rgb(' + Math.round(110 + 140 * a) + ',' + Math.round(50 + 40 * a) + ',30)' : '#16294a'; c.fill(); }
    if (a > 0) { c.save(); c.strokeStyle = COL.therm; c.lineWidth = 3; c.lineCap = 'round'; c.shadowColor = COL.therm; c.shadowBlur = 8; for (k = 0; k < 5; k++) { var ph = (t * 0.8 + k * 0.2) % 1; c.globalAlpha = (1 - ph) * a; var bx = o.x + 14 + k * (o.w - 28) / 4, by = o.y - 8 - ph * 50; c.beginPath(); c.moveTo(bx, by + 18); c.bezierCurveTo(bx - 9, by + 8, bx + 9, by, bx, by - 10); c.stroke(); } c.restore(); }
    T(c, 'RADIATEUR', o.x + o.w / 2, o.y + o.h + 14, 12, '#9fb3cf');
  };
  D.grillepain = function (c, o, t) {   // o.chaud 0..1
    var a = o.chaud == null ? 1 : o.chaud; rr(c, o.x, o.y + 20, o.w, o.h - 20, 12); c.fillStyle = '#9fb3cf'; c.fill(); c.strokeStyle = '#06101c'; c.lineWidth = 3; c.stroke();
    rr(c, o.x + 12, o.y + 8, o.w * 0.3, 20, 4); c.fillStyle = '#d5a56a'; c.fill(); rr(c, o.x + o.w - 12 - o.w * 0.3, o.y + 8, o.w * 0.3, 20, 4); c.fill();
    c.fillStyle = '#06101c'; c.fillRect(o.x + 10, o.y + 20, o.w - 20, 8);
    c.save(); c.shadowColor = COL.therm; c.shadowBlur = 16 * a; c.fillStyle = 'rgb(' + Math.round(130 + 125 * a) + ',' + Math.round(60 + 40 * a) + ',40)'; c.fillRect(o.x + 14, o.y + 24, o.w - 28, 4); c.restore();
    c.fillStyle = '#243a57'; c.fillRect(o.x + o.w - 20, o.y + o.h - 28, 8, 20);
    c.fillStyle = '#16294a'; c.fillRect(o.x + 10, o.y + o.h - 8, o.w - 20, 8);
    for (var k = 0; k < 3; k++) { var ph = (t * 0.7 + k / 3) % 1; c.strokeStyle = COL.therm; c.globalAlpha = (1 - ph) * a; c.lineWidth = 3; c.lineCap = 'round'; var bx = o.x + o.w * (0.3 + 0.2 * k), by = o.y - 6 - ph * 36; c.beginPath(); c.moveTo(bx, by + 14); c.bezierCurveTo(bx - 7, by + 6, bx + 7, by, bx, by - 8); c.stroke(); c.globalAlpha = 1; }
  };
  D.ecranTV = function (c, o, t) {   // écran à diodes ; o.lum 0..1
    var a = o.lum == null ? 1 : o.lum, i, j; rr(c, o.x, o.y, o.w, o.h - 16, 8); c.fillStyle = '#0a1426'; c.fill(); c.strokeStyle = '#7f93b0'; c.lineWidth = 4; c.stroke();
    var cols = Math.floor((o.w - 16) / 10), rows = Math.floor((o.h - 36) / 10);
    for (i = 0; i < cols; i++) for (j = 0; j < rows; j++) { var h = (i * 7 + j * 11 + Math.floor(t * 2)) % 6; c.fillStyle = ['#ffd23d', '#ff4d5e', '#3dff9a', '#35e0ff', '#c58bff', '#ffd23d'][h]; c.globalAlpha = (0.35 + 0.5 * ((i + j) % 3) / 2) * a; c.fillRect(o.x + 8 + i * 10, o.y + 8 + j * 10, 8, 8); }
    c.globalAlpha = 1; c.fillStyle = '#7f93b0'; c.fillRect(o.x + o.w / 2 - 22, o.y + o.h - 16, 44, 8); c.fillRect(o.x + o.w / 2 - 34, o.y + o.h - 8, 68, 8);
    if (a > 0.4) flux(c, [[o.x + o.w / 2, o.y + (o.h - 16) / 2], [o.x + o.w / 2, o.y - 40]], COL.lum, t, { n: 4, v: 0.5, r: 3.5 });
  };
  D.prise = function (c, o, t) {   // prise murale + fiche + fil : les électrons circulent (o.courant)
    rr(c, o.x, o.y, 64, 64, 10); c.fillStyle = '#e8f1ff'; c.fill(); c.strokeStyle = '#6b8bb0'; c.lineWidth = 3; c.stroke();
    c.fillStyle = '#16294a'; rr(c, o.x + 14, o.y + 20, 8, 22, 3); c.fill(); rr(c, o.x + 42, o.y + 20, 8, 22, 3); c.fill();
    var pts = o.pts || [[o.x + 32, o.y + 64], [o.x + 32, o.y + 110], [o.x + 120, o.y + 110]];
    c.save(); c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = '#0a1426'; c.lineWidth = 10; ligne(c, pts); c.stroke(); c.strokeStyle = '#3a4f72'; c.lineWidth = 6; ligne(c, pts); c.stroke(); c.restore();
    if (o.courant !== false) flux(c, pts, COL.elec, t, { n: 6, v: 0.5, r: 4 });
  };
  D.thermometre5 = function (c, o, t) {
    rr(c, o.x, o.y, o.w, o.h, 8); c.fillStyle = '#26324a'; c.fill(); c.strokeStyle = COL.therm; c.lineWidth = 3; c.stroke();
    T(c, o.titre || 'THERMOMÈTRE', o.x + o.w / 2, o.y + 12, 11, '#9fb3cf'); rr(c, o.x + 10, o.y + 24, o.w - 20, o.h - 34, 4); c.fillStyle = '#06131f'; c.fill();
    T(c, o.valeur || '68 °C', o.x + o.w / 2, o.y + 24 + (o.h - 34) / 2, 22, COL.therm);
  };
  D.mug5 = function (c, o, t) { D.mug ? D.mug(c, o, t) : (c.fillStyle = '#e8f1ff', c.fillRect(o.x, o.y, o.w, o.h)); };
  [['lampe5', -8], ['soleil', 0], ['canard', 0]].forEach(function (a) {   // si l'objet a une boîte (w,h) : (x,y) = coin haut gauche
    var f = D[a[0]]; D[a[0]] = function (c, o, t) { if (o.w) o = Object.assign({}, o, { x: o.x + o.w / 2, y: o.y + o.h / 2 + a[1] }); f(c, o, t); };
  });
  D.bureau = function (c, o, t) {
    rr(c, o.x, o.y, o.w, 22, 6); c.fillStyle = '#6b4a2e'; c.fill(); c.strokeStyle = '#06101c'; c.lineWidth = 2; c.stroke();
    c.fillStyle = '#4a321e'; c.fillRect(o.x + 16, o.y + 22, 16, o.h - 22); c.fillRect(o.x + o.w - 32, o.y + 22, 16, o.h - 22);
  };

  /* Le diagramme déchiré : 4 morceaux de papier aux bords irréguliers, posés en désordre sur le bureau */
  function papier(c, x, y, w, h, ang, seed) {
    c.save(); c.translate(x + w / 2, y + h / 2); c.rotate(ang); var hw = w / 2, hh = h / 2, k, n = 9;
    c.beginPath(); c.moveTo(-hw, -hh);
    for (k = 1; k <= n; k++) c.lineTo(-hw + w * k / n, -hh + ((k * 7 + seed) % 5 - 2) * 2.2);
    c.lineTo(hw, hh); for (k = n - 1; k >= 0; k--) c.lineTo(-hw + w * k / n, hh + ((k * 5 + seed) % 5 - 2) * 2.2);
    c.closePath(); c.fillStyle = '#efe6c8'; c.fill(); c.strokeStyle = '#8a7a52'; c.lineWidth = 2; c.stroke(); c.restore();
  }
  D.morceaux = function (c, o, t) {   // o.x,o.y,o.w,o.h = zone ; o.mots = 4 noms ; o.fleches : flèches orange vers le bas sur le morceau 3
    var mots = o.mots || ['URANIUM', 'RÉACTEUR', 'GÉNÉRATEUR DE VAPEUR', 'ALTERNATEUR'], P = [
      [0.02, 0.06, 0.40, 0.36, -0.07, 3], [0.55, 0.0, 0.42, 0.36, 0.06, 1], [0.08, 0.5, 0.46, 0.42, 0.04, 2], [0.58, 0.52, 0.40, 0.38, -0.05, 4]];
    P.forEach(function (p, i) {
      var x = o.x + p[0] * o.w, y = o.y + p[1] * o.h, w = p[2] * o.w, h = p[3] * o.h; papier(c, x, y, w, h, p[4], p[5]);
      c.save(); c.translate(x + w / 2, y + h / 2); c.rotate(p[4]); rr(c, -w * 0.4, -h * 0.28, w * 0.8, h * 0.4, 6); c.fillStyle = '#c9d7ea'; c.fill(); c.strokeStyle = '#3d567a'; c.lineWidth = 2; c.stroke();
      var parts = mots[i].split(' '), mid = parts.length > 1 ? Math.ceil(parts.length / 2) : 1, l1 = parts.slice(0, mid).join(' '), l2 = parts.slice(mid).join(' ');
      T(c, l1, 0, l2 ? -h * 0.14 : -h * 0.08, 14, '#16294a'); if (l2) T(c, l2, 0, -h * 0.01, 14, '#16294a');
      if (o.fleches && i !== 0) { c.strokeStyle = COL.therm; c.fillStyle = COL.therm; c.lineWidth = 4; c.beginPath(); c.moveTo(0, h * 0.14); c.lineTo(0, h * 0.34); c.stroke(); c.beginPath(); c.moveTo(-8, h * 0.31); c.lineTo(8, h * 0.31); c.lineTo(0, h * 0.42); c.fill(); }
      c.restore();
    });
  };
  /* Le diagramme remis en état : blocs reliés par des flèches colorées ; p = nombre de maillons allumés (0..max) */
  D.diagramme = function (c, o, t) {
    var B = o.blocs, F = o.formes, n = B.length, i, bw = o.bw || 128, gap = (o.w - n * bw) / (n - 1), p = o.p == null ? 99 : o.p;
    for (i = 0; i < n; i++) {
      var x = o.x + i * (bw + gap), on = p >= i * 2 + 1, y = o.y;
      c.save(); if (on) { c.shadowColor = '#3dff9a'; c.shadowBlur = 12; } rr(c, x, y, bw, 62, 10); c.fillStyle = on ? '#0d3a2a' : '#0f1f36'; c.fill(); c.strokeStyle = on ? '#3dff9a' : '#2b6ea6'; c.lineWidth = 3; c.stroke(); c.restore();
      var parts = B[i].split(' '), mid = Math.ceil(parts.length / 2); if (parts.length > 1) { T(c, parts.slice(0, mid).join(' '), x + bw / 2, y + 24, 14, on ? '#e8f1ff' : '#9fb3cf'); T(c, parts.slice(mid).join(' '), x + bw / 2, y + 42, 14, on ? '#e8f1ff' : '#9fb3cf'); } else T(c, B[i], x + bw / 2, y + 31, 15, on ? '#e8f1ff' : '#9fb3cf');
      if (o.pertes && i >= 1 && i < n - 1) {
        var pa = p >= i * 2 + 2; if (pa) { c.strokeStyle = COL.therm; c.fillStyle = COL.therm; c.lineWidth = 4; c.beginPath(); c.moveTo(x + bw / 2, y + 62); c.lineTo(x + bw / 2, y + 98); c.stroke(); c.beginPath(); c.moveTo(x + bw / 2 - 9, y + 92); c.lineTo(x + bw / 2 + 9, y + 92); c.lineTo(x + bw / 2, y + 106); c.fill(); T(c, 'thermique', x + bw / 2, y + 122, 13, COL.therm); flux(c, [[x + bw / 2, y + 62], [x + bw / 2, y + 100]], COL.therm, t, { n: 3, v: 0.9, r: 3.5 }); }
      }
      if (i < n - 1) {
        var ax = x + bw, f = F[i], col = COL[f[1]], ap = p >= i * 2 + 2;
        c.strokeStyle = ap ? col : '#2b3f60'; c.fillStyle = ap ? col : '#2b3f60'; c.lineWidth = 5; c.beginPath(); c.moveTo(ax + 4, y + 31); c.lineTo(ax + gap - 12, y + 31); c.stroke(); c.beginPath(); c.moveTo(ax + gap - 14, y + 20); c.lineTo(ax + gap - 2, y + 31); c.lineTo(ax + gap - 14, y + 42); c.fill();
        if (ap) flux(c, [[ax + 4, y + 31], [ax + gap - 6, y + 31]], col, t, { n: 3, v: 0.8, r: 3.5 });
        T(c, f[0], ax + gap / 2, y + 10, 12, ap ? col : '#566985');
      }
    }
  };
  D.carteForme = function (c, o, t) {   // carte du tableau de contrôle : un sujet + une étiquette (qui peut être fausse)
    c.save(); c.shadowColor = o.glow ? o.glow : 'transparent'; c.shadowBlur = o.glow ? 22 : 0; rr(c, o.x, o.y, o.w, o.h, 14); c.fillStyle = '#0f1f36'; c.fill(); c.restore();
    c.strokeStyle = o.glow || '#2b6ea6'; c.lineWidth = 3; rr(c, o.x, o.y, o.w, o.h, 14); c.stroke();
    var cx = o.x + o.w / 2, cy = o.y + o.h * 0.5, s = o.sujet;
    if (s === 'chute') D.chute(c, { x: cx - 36, y: o.y + 30, w: 72, h: o.h - 100, debit: 0.9 }, t);
    else if (s === 'grillepain') D.grillepain(c, { x: cx - 56, y: cy - 36, w: 112, h: 78, chaud: 1 }, t);
    else if (s === 'ecran') D.ecranTV(c, { x: cx - 62, y: cy - 52, w: 124, h: 100, lum: 1 }, t);
    else if (s === 'prise') D.prise(c, { x: cx - 60, y: cy - 60, pts: [[cx - 28, cy + 4], [cx - 28, cy + 40], [cx + 62, cy + 40]], courant: true }, t);
    var bon = !!o.bon, col = o.couleurEt || '#ff4d5e';
    rr(c, o.x + 14, o.y + o.h - 46, o.w - 28, 32, 8); c.fillStyle = '#06101c'; c.fill(); c.strokeStyle = col; c.lineWidth = 2; c.stroke();
    T(c, o.etiquette, cx, o.y + o.h - 30, 14, col);
    if (o.titre) T(c, o.titre, cx, o.y + 16, 13, '#9fb3cf');
    if (bon) T(c, '✓', o.x + o.w - 22, o.y + 18, 20, '#3dff9a');
  };

  /* =========================================================
     TESTS ANIMÉS (une scène par panne). fonction (c, t, TT) ; t = secondes depuis le lancement (0 = prêt)
     ========================================================= */
  var TS = E.tests5 = {};
  // chaîne de maillons en bas de la scène : s'allume l'un après l'autre
  function chaineBas(c, items, p, y) {
    var n = items.length, bw = 150, gap = (900 - n * bw) / (n - 1), i;
    items.forEach(function (it, k) {
      var x = 30 + k * (bw + gap), on = p >= k + 1;
      rr(c, x, y, bw, 30, 8); c.fillStyle = on ? '#06101cee' : '#06101c99'; c.fill(); c.strokeStyle = on ? COL[it[1]] : '#2b3f60'; c.lineWidth = on ? 3 : 2; c.stroke();
      T(c, it[0], x + bw / 2, y + 15, 12, on ? '#e8f1ff' : '#566985');
      if (k < n - 1) T(c, '→', x + bw + gap / 2, y + 15, 18, on ? '#e8f1ff' : '#566985');
    });
  }
  // 1. la centrale hydroélectrique : eau (mécanique) → turbine → arbre (mécanique) → alternateur → courant (électrique)
  TS.hydro = function (c, t, TT) {
    var vit = lisse(t / 1.5), p = t < 0.4 ? 0 : t < 1.4 ? 1 : t < 2.6 ? 2 : t < 3.6 ? 3 : 4, lamp = lisse((t - 3.8) / 1.2);
    E.fonds.centrale(c, 960, 540, TT, { lieu: 'barrage', sol: 450, titreFond: 'TURBINE', legende: false });
    D.chute(c, { x: 30, y: 90, w: 120, h: 350, debit: 1 }, TT);
    D.tuyau(c, { pts: [[150, 400], [250, 400], [250, 365], [312, 365]], debit: 1 }, TT);
    D.turbine(c, { x: 310, y: 290, w: 150, h: 150, vitesse: 8 * vit }, TT);
    D.arbre(c, { x1: 458, x2: 590, y: 365, tourne: t > 1.4, vitesse: 90 * vit, flux: true }, TT);
    D.alternateur(c, { x: 590, y: 300, w: 170, h: 140, tourne: t > 2.6, vitesse: 7 * vit }, TT);
    D.cable5(c, { pts: [[760, 370], [880, 370], [880, 245]], courant: t > 3.0, de: 0, a: 1 }, TT);
    D.lampe5(c, { x: 880, y: 205, allume: lamp, rayon: 200 }, TT);
    D.compteur5(c, { x: 610, y: 170, w: 110, h: 76, valeur: t > 3.2 ? '230 V' : '0 V', vert: t > 3.2 }, TT);
    D.panneau(c, { x: 300, y: 70, w: 300, h: 56, texte: 'CENTRALE HYDROÉLECTRIQUE\nL’EAU FAIT TOURNER LA TURBINE', taille: 14 });
    chaineBas(c, [['Eau : mécanique', 'meca'], ['Turbine', 'meca'], ['Arbre : mécanique', 'meca'], ['Alternateur', 'elec'], ['Courant : électrique', 'elec']], p + (t > 4.4 ? 1 : 0), 456);
    legende(c, 24, 506, ['meca', 'elec']);
    if (t <= 0) bandeau(c, 'PRÊT : l’eau est lâchée', '#35e0ff');
    else if (t < 2.6) bandeau(c, 'L’énergie mécanique de l’eau fait tourner la turbine…', COL.meca);
    else if (t < 3.8) bandeau(c, 'L’arbre entraîne l’alternateur…', COL.meca);
    else bandeau(c, 'L’ALTERNATEUR GÉNÈRE DE L’ÉNERGIE ÉLECTRIQUE', COL.elec);
  };
  // 2. le panneau solaire : lumineuse → électrique
  TS.solaire = function (c, t, TT) {
    var lev = lisse((t - 0.2) / 1.2), lum = lisse((t - 1.4) / 1.0), bat = clamp((t - 3.0) / 3.0, 0, 1), lamp = lisse((t - 4.2) / 1.0);
    E.fonds.centrale(c, 960, 540, TT, { lieu: 'toit', sol: 450, titreFond: 'TOIT', legende: false });
    D.soleil(c, { x: 820, y: 110, r: 46 }, TT);
    D.panneauSolaire(c, { x: 300, y: 240, w: 240, h: 150, lum: lum }, TT);
    if (lev < 1) D.bache(c, { x: 300, y: 240, w: 240, h: 150, leve: lev }, TT);
    if (t > 0.9) { flux(c, [[780, 150], [470, 260]], COL.lum, TT, { n: 6, v: 0.7 }); flux(c, [[760, 170], [400, 280]], COL.lum, TT + 0.4, { n: 5, v: 0.7 }); }
    D.cable5(c, { pts: [[440, 436], [440, 420], [680, 420]], courant: t > 2.6, n: 6 }, TT);
    D.pile5(c, { x: 640, y: 346, w: 100, h: 84, niveau: bat }, TT);
    D.cable5(c, { pts: [[740, 420], [840, 420], [840, 330]], courant: t > 4.0 }, TT);
    D.lampe5(c, { x: 840, y: 290, allume: lamp, rayon: 180 }, TT);
    D.compteur5(c, { x: 90, y: 270, w: 110, h: 76, titre: 'AMPÈREMÈTRE', valeur: t > 2.4 ? '3,2 A' : '0 A', vert: t > 2.4, couleur: COL.elec }, TT);
    legende(c, 24, 506, ['lum', 'elec']);
    if (t <= 0) bandeau(c, 'PRÊT : on enlève la bâche', COL.lum);
    else if (t < 1.4) bandeau(c, 'La bâche s’envole : la lumière arrive !', COL.lum);
    else if (t < 3.0) bandeau(c, 'Énergie lumineuse → énergie électrique', COL.elec);
    else bandeau(c, 'LE PANNEAU SOLAIRE CHARGE LA BATTERIE', '#3dff9a');
  };
  // 3. le tableau de contrôle rangé : chaque exemple du cours sous sa bonne forme d'énergie
  var CARTES = [['chute', 'MÉCANIQUE', 'meca', 'Chute d’eau'], ['grillepain', 'THERMIQUE', 'therm', 'Grille-pain'], ['ecran', 'LUMINEUSE', 'lum', 'Écran à diodes'], ['prise', 'ÉLECTRIQUE', 'elec', 'Courant de la prise']];
  TS.formes = function (c, t, TT) {
    E.fonds.centrale(c, 960, 540, TT, { lieu: 'salle', sol: 450, titreFond: 'CONTRÔLE' });
    CARTES.forEach(function (k, i) {
      var on = t > 0.8 + i * 1.3, pop = on ? Math.max(0, 1 - (t - 0.8 - i * 1.3) / 0.5) : 0;
      D.carteForme(c, { x: 50 + i * 220, y: 140 - pop * 10, w: 200, h: 270, sujet: k[0], etiquette: on ? k[1] : '?', couleurEt: on ? COL[k[2]] : '#566985', bon: on, titre: k[3], glow: on ? COL[k[2]] : null }, TT);
      if (on) flux(c, [[150 + i * 220, 140], [150 + i * 220, 90], [480, 90]], COL[k[2]], TT + i, { n: 4, v: 0.5, r: 4 });
    });
    if (t <= 0.4) bandeau(c, 'PRÊT : les étiquettes se remettent en place', '#35e0ff');
    else if (t < 5.6) bandeau(c, 'Chaque forme d’énergie retrouve sa carte', COL.lum);
    else bandeau(c, 'TABLEAU REMIS EN ORDRE : 4 FORMES D’ÉNERGIE', '#3dff9a');
  };
  // 4. la centrale thermique nucléaire : diagramme reconstitué + pertes thermiques + la lampe qui chauffe
  TS.nucleaire = function (c, t, TT) {
    var p = Math.min(10, Math.floor(t / 0.7)), la = lisse((t - 6.6) / 0.8);
    E.fonds.centrale(c, 960, 540, TT, { lieu: 'reacteur', sol: 450, titreFond: 'RÉACTEUR', formes: ['nuc', 'therm', 'meca', 'elec', 'lum'] });
    rr(c, 24, 80, 912, 176, 12); c.fillStyle = '#06101cdd'; c.fill(); c.strokeStyle = '#2b6ea6'; c.lineWidth = 2; c.stroke();
    T(c, 'CENTRALE THERMIQUE NUCLÉAIRE : DIAGRAMME DE CONVERSION', 480, 96, 13, '#9fb3cf');
    D.diagramme(c, { x: 44, y: 112, w: 872, bw: 110, p: p, pertes: true, blocs: ['Uranium', 'Réacteur', 'Générateur de vapeur', 'Alternateur', 'Énergie électrique'],
      formes: [['nucléaire', 'nuc'], ['thermique', 'therm'], ['mécanique', 'meca'], ['', 'elec']] }, TT);
    D.bureau(c, { x: 330, y: 392, w: 300, h: 58 }, TT);
    D.lampe5(c, { x: 480, y: 340, allume: la, chaleur: la, r: 26, rayon: 140 }, TT);
    if (la > 0.5) { T(c, 'lumineuse', 530, 300, 14, COL.lum, 'left'); T(c, 'thermique', 530, 324, 14, COL.therm, 'left'); }
    D.thermometre5(c, { x: 660, y: 320, w: 120, h: 74, valeur: la > 0.5 ? '68 °C' : '22 °C' }, TT);
    if (t <= 0.2) bandeau(c, 'PRÊT : on suit l’énergie, de l’uranium à la lampe', COL.nuc);
    else if (t < 6.6) bandeau(c, t < 3.2 ? 'Nucléaire → thermique → mécanique → électrique' : 'Et de la chaleur s’échappe à chaque bloc…', COL.therm);
    else bandeau(c, 'LA LAMPE : LUMINEUSE… ET AUSSI THERMIQUE', '#3dff9a');
  };

  /* =========================================================
     LE TEST DE FIN D'ÉTAGE : la centrale se rallume, une station par transformation (bande 960 x 300)
     ========================================================= */
  var NOMS = ['SOLAIRE', 'HYDRO', 'RADIATEUR', 'LAMPE', 'VAPEUR'], XS = [190, 340, 490, 640, 780], ORB = [COL.lum, COL.meca, COL.elec, COL.elec, COL.therm];
  function icone(c, i, x, y, s, t, act) {
    c.save(); c.translate(x, y); c.scale(s / 54, s / 54); var k;
    if (i === 0) { c.beginPath(); c.moveTo(-22, 16); c.lineTo(-14, -14); c.lineTo(22, -14); c.lineTo(26, 16); c.closePath(); c.fillStyle = act ? '#3a78c9' : '#1a2f55'; c.fill(); c.strokeStyle = '#7fb0e8'; c.lineWidth = 2; c.stroke(); c.beginPath(); c.moveTo(-2, -14); c.lineTo(2, 16); c.moveTo(-18, 2); c.lineTo(24, 2); c.stroke(); c.fillStyle = COL.lum; c.beginPath(); c.arc(-20, -20, 7, 0, TAU); c.fill(); }
    else if (i === 1) { c.beginPath(); c.arc(0, 0, 24, 0, TAU); c.fillStyle = '#0d1b30'; c.fill(); c.strokeStyle = '#4f6788'; c.lineWidth = 4; c.stroke(); c.rotate(act ? t * 6 : 0); for (k = 0; k < 6; k++) { c.rotate(TAU / 6); c.fillStyle = COL.meca; c.fillRect(2, -4, 18, 8); } }
    else if (i === 2) { for (k = 0; k < 4; k++) { rr(c, -22 + k * 12, -16, 9, 34, 3); c.fillStyle = act ? '#ff7a30' : '#16294a'; c.fill(); } c.strokeStyle = '#7f93b0'; c.lineWidth = 2; c.strokeRect(-24, -18, 48, 38); }
    else if (i === 3) { c.beginPath(); c.arc(0, -4, 16, 0, TAU); c.fillStyle = act ? '#fff6b0' : 'rgba(150,175,210,.2)'; c.fill(); c.strokeStyle = act ? COL.lum : '#9fb3cf'; c.lineWidth = 3; c.stroke(); c.fillStyle = '#7f93b0'; c.fillRect(-8, 10, 16, 12); }
    else { rr(c, -18, -6, 36, 26, 5); c.fillStyle = '#243a57'; c.fill(); c.strokeStyle = act ? COL.therm : '#4f6788'; c.lineWidth = 3; c.stroke(); c.fillStyle = act ? 'rgba(232,246,255,.8)' : 'rgba(159,179,207,.3)'; for (k = 0; k < 3; k++) { c.beginPath(); c.arc(-8 + k * 8, -14 - (act ? ((t * 14 + k * 8) % 14) : 0), 6 - (act ? ((t * 14 + k * 8) % 14) * 0.2 : 0), 0, TAU); c.fill(); } }
    c.restore();
  }
  E.etage5Final = {
    depart: { x: 40 }, fin: { x: 880 }, arret: 50,
    rail: function (x) { return 226; },
    dessiner: function (c, t, S) {
      var W = 960, Hh = 300, g = c.createLinearGradient(0, 0, 0, Hh), x, i, nf = 0; g.addColorStop(0, '#0b1830'); g.addColorStop(1, '#0a1220'); c.fillStyle = g; c.fillRect(0, 0, W, Hh);
      c.strokeStyle = 'rgba(53,224,255,.07)'; c.lineWidth = 1; c.beginPath(); for (x = 0; x <= W; x += 40) { c.moveTo(x, 0); c.lineTo(x, Hh); } for (var y = 0; y <= Hh; y += 40) { c.moveTo(0, y); c.lineTo(W, y); } c.stroke();
      for (i = 0; i < S.fait.length; i++) if (S.fait[i]) nf++;
      var allume = S.allume != null, ta = allume ? S.t - S.allume : 0;
      // rail d'énergie : s'allume jusqu'à la bille, puis en entier
      var xr = allume ? W : S.x; c.save(); c.lineCap = 'round'; c.strokeStyle = '#16294a'; c.lineWidth = 10; c.beginPath(); c.moveTo(0, 226); c.lineTo(W, 226); c.stroke();
      c.strokeStyle = allume ? '#ffe97a' : '#35e0ff'; c.shadowColor = c.strokeStyle; c.shadowBlur = 14; c.lineWidth = 5; c.beginPath(); c.moveTo(0, 226); c.lineTo(xr, 226); c.stroke(); c.restore();
      if (allume) flux(c, [[0, 226], [W, 226]], '#fff3b0', S.t, { n: 14, v: 0.35 });
      XS.forEach(function (sx, k) {
        var fait = !!S.fait[k], act = S.i === k && S.mode === 'question', an = S.anim[k] != null ? S.t - S.anim[k] : -1, pop = an >= 0 && an < 0.8 ? Math.sin(an / 0.8 * Math.PI) : 0;
        c.save(); if (act) { c.shadowColor = '#ffd23d'; c.shadowBlur = 24 + Math.sin(t * 8) * 8; } else if (fait) { c.shadowColor = ORB[k]; c.shadowBlur = 16; }
        rr(c, sx - 54, 58 - pop * 8, 108, 104, 14); c.fillStyle = fait ? '#0d3a2a' : '#0f1f36'; c.fill(); c.strokeStyle = fait ? '#3dff9a' : act ? '#ffd23d' : '#2b6ea6'; c.lineWidth = 3; c.stroke(); c.restore();
        icone(c, k, sx, 96 - pop * 8, 54 + pop * 16, S.t, fait);
        T(c, NOMS[k], sx, 142 - pop * 8, 12, fait ? '#3dff9a' : '#9fb3cf');
        c.strokeStyle = fait ? '#3dff9a' : '#2b6ea6'; c.lineWidth = 3; c.beginPath(); c.moveTo(sx, 162 - pop * 8); c.lineTo(sx, 205); c.stroke();
        if (act) T(c, '?', sx, 38, 30, '#ffd23d');
        if (fait) T(c, '✓', sx + 40, 72 - pop * 8, 22, '#3dff9a');
        if (pop > 0) { c.fillStyle = ORB[k]; for (var m = 0; m < 8; m++) { var a = m * 0.8 + an * 3, r = 36 + an * 70; c.fillRect(sx + Math.cos(a) * r, 100 + Math.sin(a) * r * .7, 4, 4); } }
      });
      // la bille d'énergie : sa couleur change à chaque station réussie
      if (!allume) {
        var oc = nf ? ORB[Math.min(nf - 1, 4)] : '#35e0ff', sh = S.t - S.erreur < 0.5 ? Math.sin((S.t - S.erreur) * 60) * 5 : 0;
        c.save(); c.shadowColor = oc; c.shadowBlur = 24; c.fillStyle = oc; c.beginPath(); c.arc(S.x + sh, 226, 13, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.globalAlpha = 0.7; c.beginPath(); c.arc(S.x + sh - 4, 222, 4, 0, TAU); c.fill(); c.restore();
        if (S.t - S.erreur < 0.5) { c.fillStyle = '#ff4d5e'; for (var e = 0; e < 6; e++) c.fillRect(S.x + Math.cos(e + S.t * 30) * 24, 210 + Math.sin(e * 2) * 14, 4, 4); }
      } else {
        // la ville est éclairée : maisons, fenêtres qui s'allument, feux d'artifice
        for (i = 0; i < 9; i++) { var hx = 560 + i * 40, hh = 40 + (i * 13 % 30), lit = ta > 0.2 + i * 0.12; c.fillStyle = '#16294a'; c.fillRect(hx, 226 - hh - 6, 30, hh); c.fillStyle = lit ? '#ffe97a' : '#243a57'; c.fillRect(hx + 6, 226 - hh + 2, 6, 8); c.fillRect(hx + 18, 226 - hh + 2, 6, 8); }
        for (i = 0; i < 22; i++) { var a2 = i * 2.4 + ta * 1.3, rad = (ta * 80 + i * 6) % 130, cx = 160 + (i % 4) * 190, cy = 60 + (i % 3) * 30; c.fillStyle = [COL.lum, COL.meca, COL.therm, COL.elec, '#3dff9a'][i % 5]; c.globalAlpha = Math.max(0, 1 - rad / 130); c.fillRect(cx + Math.cos(a2) * rad, cy + Math.sin(a2) * rad, 5, 5); c.globalAlpha = 1; }
        T(c, 'LA CENTRALE EST RALLUMÉE', 480, 28, 22, '#ffe97a');
      }
      if (S.mode === 'question') T(c, 'La bille d’énergie attend ta réponse', 480, 282, 14, '#9fb3cf', 'center', false);
    }
  };
})();
