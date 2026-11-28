/* intro.js : l'histoire en 5 cartes, au premier « Jouer » (écran « intro »). Passable. (C1) */
window.LM = window.LM || {};
(function () {
  'use strict';
  var el = LM.el;

  var CARTES = [
    { titre: 'Le hall', texte: 'Au fond de la vieille ville, il y a un hall que plus personne ne visite. Au milieu, une silhouette immense : La Machine. Six étages de rouages, de câbles et de poulies, construits par une ingénieure de génie.' },
    { titre: 'Panne !', texte: 'Aujourd\'hui, La Machine est en panne. Pas une panne dramatique : plutôt une grosse panne qui boude. Quelques étincelles, un petit « pfffft », et beaucoup de poussière.' },
    { titre: 'Dans 6 jours', texte: 'Le problème, c\'est que dans six jours, c\'est la fête de la ville. Tout le monde viendra voir La Machine se relancer. Pas de pression. Enfin, juste un petit peu.' },
    { titre: 'Le carnet', texte: 'L\'ingénieure, elle, a disparu. Rien d\'inquiétant : elle a laissé son carnet de bord, à moitié effacé, une tasse encore tiède et un mot : « Je reviens. Peut-être. » Un vrai mystère.' },
    { titre: 'BOULON', texte: 'Moi, c\'est BOULON, robot de maintenance. Toi, tu es le nouvel apprenti. Ensemble, on enquête, on répare étage par étage et on relance La Machine. Moi j\'apporte les blagues, toi les clés à molette.' }
  ];

  /* ---------- dessins de scène (canvas, en coordonnées de l'écran) ---------- */
  var COUL = ['#35e0ff', '#ff8a3d', '#3dff9a', '#ffd23d', '#ff5fc8', '#b48cff'];

  function tour(c, cx, by, tw, fh, allumes, t, secoue) {
    for (var i = 0; i < 6; i++) {
      var y = by - (i + 1) * fh, x = cx - tw / 2;
      var on = Math.max(0, Math.min(1, allumes - i));
      if (secoue && i > 0) x += Math.sin(t * 40 + i) * 1.2;
      c.fillStyle = on > 0 ? 'rgba(' + (on > .5 ? '14,42,71' : '16,32,54') + ',.95)' : 'rgba(20,32,52,.95)';
      c.fillRect(x, y, tw, fh - 3);
      c.strokeStyle = on > 0 ? COUL[i] : '#35507a'; c.lineWidth = 2; c.globalAlpha = on > 0 ? .5 + .5 * on : .9;
      c.strokeRect(x, y, tw, fh - 3);
      c.globalAlpha = 1;
      /* fenêtres */
      var n = 5, w = tw / (n * 1.6);
      for (var k = 0; k < n; k++) {
        var wx = x + tw * (k + .5) / n - w / 2, wy = y + fh * .3;
        var clign = on > 0 ? 1 : (secoue && Math.sin(t * 7 + i * 3 + k * 1.7) > .85 ? .8 : 0);
        c.fillStyle = clign ? (on > 0 ? COUL[i] : '#ff8a3d') : '#1b2d4a';
        c.globalAlpha = clign ? (on > 0 ? .85 : .7) : 1;
        c.fillRect(wx, wy, w, fh * .32); c.globalAlpha = 1;
      }
      if (on > 0) { c.globalAlpha = .12 * on; c.fillStyle = COUL[i]; c.fillRect(x - 6, y, tw + 12, fh - 3); c.globalAlpha = 1; }
    }
    /* toit + antenne */
    var top = by - 6 * fh;
    c.fillStyle = '#1d3052'; c.beginPath(); c.moveTo(cx - tw / 2 - 8, top); c.lineTo(cx, top - fh * .55); c.lineTo(cx + tw / 2 + 8, top); c.closePath(); c.fill();
    c.strokeStyle = '#35507a'; c.lineWidth = 2; c.stroke();
    c.beginPath(); c.moveTo(cx, top - fh * .55); c.lineTo(cx, top - fh * .95); c.stroke();
    c.fillStyle = Math.sin(t * 3) > 0 ? '#ff8a3d' : '#7a4a2a'; c.beginPath(); c.arc(cx, top - fh * .95, 4, 0, 7); c.fill();
  }
  function sol(c, W, H, y) {
    var g = c.createLinearGradient(0, y, 0, H); g.addColorStop(0, '#12233d'); g.addColorStop(1, '#0a1424');
    c.fillStyle = g; c.fillRect(0, y, W, H - y);
    c.strokeStyle = 'rgba(43,110,166,.35)'; c.lineWidth = 1;
    for (var i = -10; i <= 10; i++) { c.beginPath(); c.moveTo(W / 2 + i * 30, y); c.lineTo(W / 2 + i * W * .12, H); c.stroke(); }
    for (var j = 1; j < 6; j++) { var yy = y + (H - y) * j * j / 36; c.beginPath(); c.moveTo(0, yy); c.lineTo(W, yy); c.stroke(); }
  }
  function ciel(c, W, H) {
    var g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#070d1a'); g.addColorStop(1, '#13223c');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
  }
  function poussiere(c, W, H, t, n, couleur) {
    c.fillStyle = couleur || 'rgba(200,225,255,.5)';
    for (var i = 0; i < n; i++) {
      var x = (i * 173.3 + Math.sin(t * .3 + i) * 30) % W, y = (i * 97.7 + t * (6 + i % 5) * 2) % H;
      c.globalAlpha = .25 + .35 * Math.abs(Math.sin(t + i)); c.beginPath(); c.arc(x, y, 1 + i % 3 * .6, 0, 7); c.fill();
    }
    c.globalAlpha = 1;
  }

  var SCENES = [
    /* 1. le hall */
    function (c, W, H, t, g) {
      ciel(c, W, H);
      var y = g.sol;
      // piliers
      for (var s = -1; s <= 1; s += 2) for (var i = 0; i < 3; i++) {
        var x = W / 2 + s * (W * .26 + i * W * .1), h = y * (.78 - i * .12);
        c.fillStyle = 'rgba(20,38,66,' + (1 - i * .22) + ')'; c.fillRect(x - 16 + i * 3, y - h, 32 - i * 5, h);
        c.strokeStyle = 'rgba(53,110,166,.5)'; c.strokeRect(x - 16 + i * 3, y - h, 32 - i * 5, h);
      }
      // grandes fenêtres et rayons de lumière
      for (var k = -1; k <= 1; k += 2) {
        var wx = W / 2 + k * W * .22;
        c.fillStyle = 'rgba(255,230,160,.14)'; c.beginPath(); c.moveTo(wx - 24, 20); c.lineTo(wx + 24, 20); c.lineTo(wx + k * 160 + 80, y); c.lineTo(wx + k * 160 - 120, y); c.closePath(); c.fill();
        c.fillStyle = '#1d3052'; c.fillRect(wx - 26, 14, 52, 90); c.fillStyle = 'rgba(255,230,170,.65)'; c.fillRect(wx - 20, 20, 40, 78);
        c.fillStyle = '#1d3052'; c.fillRect(wx - 2, 20, 4, 78); c.fillRect(wx - 20, 56, 40, 4);
      }
      sol(c, W, H, y);
      tour(c, W / 2, y, g.tw, g.fh, 0, t, false);
      poussiere(c, W, H, t, 40);
    },
    /* 2. la panne */
    function (c, W, H, t, g) {
      ciel(c, W, H); var y = g.sol; sol(c, W, H, y);
      tour(c, W / 2, y, g.tw, g.fh, 0, t, true);
      var top = y - 6 * g.fh;
      // fumée
      for (var i = 0; i < 9; i++) {
        var p = ((t * .35 + i / 9) % 1), x = W / 2 + Math.sin(p * 6 + i) * 30 + (i % 3 - 1) * 14;
        c.fillStyle = 'rgba(170,190,215,' + (.28 * (1 - p)) + ')'; c.beginPath(); c.arc(x, top - g.fh * .3 - p * 150, 10 + p * 34, 0, 7); c.fill();
      }
      // étincelles
      for (var j = 0; j < 14; j++) {
        var ph = (t * 1.3 + j * .37) % 1, fl = Math.floor(t * 1.3 + j * .37), fi = (fl * 7 + j * 3) % 6;
        var sx = W / 2 + (((fl * 13 + j * 29) % 100) / 100 - .5) * g.tw, sy = y - fi * g.fh - g.fh * .5;
        c.strokeStyle = '#ffd23d'; c.globalAlpha = 1 - ph; c.lineWidth = 2;
        for (var r = 0; r < 4; r++) { var a = r * 1.7 + j + fl; c.beginPath(); c.moveTo(sx + Math.cos(a) * ph * 6, sy + Math.sin(a) * ph * 6); c.lineTo(sx + Math.cos(a) * (ph * 22 + 5), sy + Math.sin(a) * (ph * 22 + 5) + ph * ph * 14); c.stroke(); }
        c.globalAlpha = 1;
      }
      // panneau « EN PANNE » qui clignote
      var on = Math.sin(t * 4) > -.3;
      c.save(); c.translate(W / 2 + g.tw * .85, y - 40);
      c.fillStyle = '#1d3052'; c.fillRect(-4, -10, 8, 50);
      c.fillStyle = on ? '#ff4d5e' : '#7a2a33'; c.beginPath(); c.moveTo(0, -80); c.lineTo(46, -6); c.lineTo(-46, -6); c.closePath(); c.fill();
      c.fillStyle = '#0b1220'; c.font = 'bold 40px system-ui'; c.textAlign = 'center'; c.fillText('!', 0, -18);
      c.restore();
      poussiere(c, W, H, t, 24, 'rgba(255,200,120,.5)');
    },
    /* 3. la fête */
    function (c, W, H, t, g) {
      ciel(c, W, H); var y = g.sol;
      // feux d'artifice lointains
      for (var f = 0; f < 3; f++) {
        var ph = ((t * .35 + f / 3) % 1), cx = W * (.2 + f * .3 + (f % 2) * .08), cy = H * (.2 + (f % 2) * .08);
        if (ph < .75) for (var k = 0; k < 16; k++) {
          var a = k / 16 * 6.283, r = ph * 85; c.fillStyle = COUL[(f * 2 + k) % 6]; c.globalAlpha = 1 - ph / .75;
          c.beginPath(); c.arc(cx + Math.cos(a) * r, cy + Math.sin(a) * r + ph * ph * 30, 2.4, 0, 7); c.fill();
        }
        c.globalAlpha = 1;
      }
      sol(c, W, H, y);
      tour(c, W / 2, y, g.tw * .8, g.fh * .8, 0, t, false);
      // guirlandes de fanions
      for (var gi = 0; gi < 2; gi++) {
        var y0 = 36 + gi * 40;
        c.strokeStyle = '#9fb3cf'; c.lineWidth = 1.5; c.beginPath();
        for (var x = 0; x <= W; x += 20) { var yy = y0 + Math.sin(x / W * Math.PI * 3 + gi) * 14 + 26 * Math.sin(x / W * Math.PI); if (x) c.lineTo(x, yy); else c.moveTo(x, yy); }
        c.stroke();
        for (var x2 = 10; x2 < W; x2 += 36) {
          var y2 = y0 + Math.sin(x2 / W * Math.PI * 3 + gi) * 14 + 26 * Math.sin(x2 / W * Math.PI), sw = Math.sin(t * 2 + x2) * 2;
          c.fillStyle = COUL[(x2 / 36 + gi) % 6 | 0]; c.beginPath(); c.moveTo(x2 - 9, y2); c.lineTo(x2 + 9, y2); c.lineTo(x2 + sw, y2 + 22); c.closePath(); c.fill();
        }
      }
      // grand panneau J-6
      c.save(); c.translate(W / 2, H * .32);
      c.fillStyle = 'rgba(11,18,32,.85)'; c.strokeStyle = '#ffd23d'; c.lineWidth = 3;
      c.beginPath(); c.roundRect ? c.roundRect(-150, -52, 300, 104, 14) : c.rect(-150, -52, 300, 104); c.fill(); c.stroke();
      c.fillStyle = '#ffd23d'; c.font = 'bold 18px system-ui'; c.textAlign = 'center'; c.fillText('FÊTE DE LA VILLE', 0, -22);
      c.font = 'bold 54px ui-monospace, Menlo, monospace'; c.fillStyle = '#ff8a3d'; c.fillText('J-6', 0, 30 + Math.sin(t * 3) * 1.5);
      c.restore();
    },
    /* 4. le carnet */
    function (c, W, H, t, g) {
      var gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#0a1222'); gr.addColorStop(1, '#16223a'); c.fillStyle = gr; c.fillRect(0, 0, W, H);
      var y = g.sol - 20;
      // cône de la lampe
      var lx = W / 2 + 160;
      c.fillStyle = 'rgba(255,220,150,' + (.10 + .02 * Math.sin(t * 5)) + ')'; c.beginPath(); c.moveTo(lx - 12, y - 190); c.lineTo(lx + 12, y - 190); c.lineTo(lx + 260, y + 40); c.lineTo(lx - 280, y + 40); c.closePath(); c.fill();
      // manteau accroché
      c.fillStyle = '#243a5c'; c.fillRect(W * .12, y - 250, 6, 14); c.beginPath(); c.moveTo(W * .12 - 30, y - 236); c.lineTo(W * .12 + 36, y - 236); c.lineTo(W * .12 + 44, y - 120); c.lineTo(W * .12 - 38, y - 120); c.closePath(); c.fill(); c.strokeStyle = '#35507a'; c.lineWidth = 2; c.stroke();
      // chaise vide
      c.strokeStyle = '#35507a'; c.lineWidth = 6; c.beginPath(); c.moveTo(W / 2 - 250, y - 150); c.lineTo(W / 2 - 250, y - 20); c.lineTo(W / 2 - 170, y - 20); c.moveTo(W / 2 - 250, y - 70); c.lineTo(W / 2 - 170, y - 70); c.moveTo(W / 2 - 250, y - 20); c.lineTo(W / 2 - 250, y + 30); c.moveTo(W / 2 - 170, y - 20); c.lineTo(W / 2 - 170, y + 30); c.stroke();
      // établi
      c.fillStyle = '#1b2d4a'; c.fillRect(W / 2 - 300, y, 600, 22); c.fillStyle = '#12233d'; c.fillRect(W / 2 - 280, y + 22, 18, 120); c.fillRect(W / 2 + 262, y + 22, 18, 120);
      c.strokeStyle = '#35e0ff'; c.lineWidth = 2; c.strokeRect(W / 2 - 300, y, 600, 22);
      // carnet ouvert
      c.save(); c.translate(W / 2 - 20, y);
      c.fillStyle = '#e9e1c8'; c.beginPath(); c.moveTo(-110, -4); c.lineTo(-4, -16); c.lineTo(-4, -2); c.lineTo(-110, 10 - 6); c.closePath(); c.fill();
      c.fillStyle = '#f4edd6'; c.beginPath(); c.moveTo(4, -16); c.lineTo(110, -4); c.lineTo(110, 4); c.lineTo(4, -2); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(80,70,50,.5)'; c.lineWidth = 1;
      for (var i = 0; i < 4; i++) { c.beginPath(); c.moveTo(-98, -4 - i * 0 + 2 * i - 2); c.lineTo(-12, -13 + i * 2); c.stroke(); c.globalAlpha = i < 2 ? 1 : .35 - i * .05; c.beginPath(); c.moveTo(14, -13 + i * 2); c.lineTo(98, -2 + i * 2); c.stroke(); c.globalAlpha = 1; }
      c.restore();
      // tasse avec vapeur
      c.fillStyle = '#9fb3cf'; c.fillRect(W / 2 + 90, y - 28, 30, 28); c.strokeStyle = '#9fb3cf'; c.lineWidth = 4; c.beginPath(); c.arc(W / 2 + 122, y - 15, 8, -1.4, 1.4); c.stroke();
      for (var s = 0; s < 3; s++) { var p = (t * .5 + s / 3) % 1; c.strokeStyle = 'rgba(220,235,255,' + (.5 * (1 - p)) + ')'; c.lineWidth = 3; c.beginPath(); c.moveTo(W / 2 + 98 + s * 8, y - 32); c.bezierCurveTo(W / 2 + 90 + s * 8 + Math.sin(t * 2 + s) * 8, y - 50 - p * 20, W / 2 + 108 + s * 8, y - 60 - p * 30, W / 2 + 98 + s * 8 + Math.sin(t + s) * 10, y - 78 - p * 40); c.stroke(); }
      // mot laissé
      c.save(); c.translate(W / 2 - 170, y - 6); c.rotate(-.05); c.fillStyle = '#ffd23d'; c.fillRect(-26, -34, 52, 34); c.fillStyle = '#5a4a10'; c.font = '10px system-ui'; c.textAlign = 'center'; c.fillText('Je reviens.', 0, -20); c.fillText('Peut-être.', 0, -8); c.restore();
      // lampe
      c.strokeStyle = '#9fb3cf'; c.lineWidth = 4; c.beginPath(); c.moveTo(lx, y); c.lineTo(lx - 30, y - 100); c.lineTo(lx, y - 180); c.stroke();
      c.fillStyle = '#ffd23d'; c.beginPath(); c.moveTo(lx - 22, y - 190); c.lineTo(lx + 26, y - 190); c.lineTo(lx + 14, y - 166); c.lineTo(lx - 10, y - 166); c.closePath(); c.fill();
      poussiere(c, W, H, t, 26, 'rgba(255,230,170,.6)');
    },
    /* 5. BOULON */
    function (c, W, H, t, g) {
      ciel(c, W, H); var y = g.sol; sol(c, W, H, y);
      tour(c, W / 2 - W * .12, y, g.tw * .85, g.fh * .85, .9 + .2 * Math.sin(t * 2), t, false);
      // projecteur
      c.fillStyle = 'rgba(53,224,255,.08)'; c.beginPath(); c.moveTo(W * .72 - 20, 0); c.lineTo(W * .72 + 20, 0); c.lineTo(W * .72 + 190, y); c.lineTo(W * .72 - 190, y); c.closePath(); c.fill();
      c.fillStyle = 'rgba(53,224,255,.2)'; c.beginPath(); c.ellipse(W * .72, y + 6, 160, 18, 0, 0, 7); c.fill();
      poussiere(c, W, H, t, 22, 'rgba(120,230,255,.6)');
    }
  ];

  function ouvrir(racine, params) {
    LM.ui.fond(racine);
    var reduit = LM.animReduites();
    var cv = el('canvas', 'in-canvas'); cv.setAttribute('aria-hidden', 'true'); racine.appendChild(cv);
    var c = cv.getContext('2d'), W = 0, H = 0, dpr = 1;
    function taille() {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5); W = racine.clientWidth; H = racine.clientHeight;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px';
    }
    taille();

    var i = 0, fondu = 1, temps = 0, vivant = true, saisie = null, ecriture = null, texteFini = false, raf = 0, dernier = 0;
    var robot = null;

    /* interface */
    var haut = el('div', 'in-haut'); racine.appendChild(haut);
    var puces = el('div', 'in-puces'); haut.appendChild(puces);
    var pc = CARTES.map(function () { var p = el('span', 'in-puce'); puces.appendChild(p); return p; });
    haut.appendChild(LM.ui.bouton('Passer l\'intro', terminer, { style: 'discret', icone: 'continuer', titre: 'Aller directement à La Machine (Échap)' }));

    var boite = el('div', 'lm-panneau in-boite'); racine.appendChild(boite);
    var etiq = el('div', 'in-etiq'); boite.appendChild(etiq);
    var titre = el('h2', 'lm-titre in-titre'); boite.appendChild(titre);
    var texte = el('p', 'in-texte'); texte.setAttribute('aria-live', 'polite'); boite.appendChild(texte);
    var zoneSaisie = el('div', 'in-saisie lm-cache'); boite.appendChild(zoneSaisie);
    var lab = el('label', 'lm-etiquette', 'Et toi, comment tu t\'appelles ?'); lab.setAttribute('for', 'in-pseudo'); zoneSaisie.appendChild(lab);
    saisie = el('input', 'pf-pseudo'); saisie.id = 'in-pseudo'; saisie.maxLength = 16; saisie.placeholder = 'Ton pseudo (facultatif)'; saisie.autocomplete = 'off'; saisie.spellcheck = false;
    saisie.value = LM.profil.pseudoDefini() ? LM.profil.pseudo() : '';
    saisie.addEventListener('keydown', function (e) { e.stopPropagation(); if (e.key === 'Enter') terminer(); });
    zoneSaisie.appendChild(saisie);
    var pied = el('div', 'in-pied'); boite.appendChild(pied);
    var bPrec = LM.ui.bouton('Précédent', function () { aller(i - 1); }, { style: 'discret', icone: 'retour' });
    var bSuiv = LM.ui.bouton('Suivant', function () { if (i >= CARTES.length - 1) terminer(); else suivant(); },   /* clic sur « Entrer dans La Machine » : on entre tout de suite, même si le texte s'écrit encore */ { style: 'principal', grand: true, icone: 'continuer' });
    pied.appendChild(bPrec); pied.appendChild(el('span', 'in-aide lm-texte2', 'Espace ou Entrée : suivant')); pied.appendChild(bSuiv);
    boite.addEventListener('click', function (e) { if (!texteFini && ecriture && !e.target.closest('button,input')) { ecriture.terminer(); } });

    function geo() { var sol = Math.round(H * .5); var fh = Math.min(sol / 7.2, 92); return { sol: sol, fh: fh, tw: fh * 4.2 }; }

    function aller(n) {
      if (n < 0 || n >= CARTES.length) return;
      if (ecriture) { ecriture.terminer(); }
      i = n; fondu = reduit ? 1 : 0; texteFini = false;
      LM.audio.jouer('page');
      etiq.textContent = 'Carte ' + (i + 1) + ' sur ' + CARTES.length;
      titre.textContent = CARTES[i].titre;
      pc.forEach(function (p, k) { p.className = 'in-puce' + (k < i ? ' in-fait' : k === i ? ' in-actif' : ''); });
      bPrec.style.visibility = i ? 'visible' : 'hidden';
      var dernierE = i === CARTES.length - 1;
      bSuiv.querySelector('span').textContent = dernierE ? 'Entrer dans La Machine' : 'Suivant';
      zoneSaisie.classList.toggle('lm-cache', !dernierE);
      if (robot) { robot.remove(); robot = null; }
      if (dernierE) {
        robot = el('div', 'in-robot'); robot.appendChild(LM.robot.svg('content', Math.min(230, H * .3))); racine.appendChild(robot);
      }
      ecriture = LM.ui.ecrire(texte, CARTES[i].texte, { vitesse: 20, surFin: function () { texteFini = true; } });
      if (reduit) texteFini = true;
    }
    function suivant() {
      if (!texteFini && ecriture) { ecriture.terminer(); texteFini = true; return; }
      if (i >= CARTES.length - 1) terminer(); else aller(i + 1);
    }
    function terminer() {
      if (!vivant) return; vivant = false;
      if (saisie && saisie.value.trim()) LM.profil.definirPseudo(saisie.value);
      LM.etat.ecrire('profil.introVue', true);
      LM.ecrans.aller('hub', { premiere: true });
    }
    function touche(e) {
      if (e.target && /input|textarea/i.test(e.target.tagName)) return;
      if (e.key === ' ' || e.key === 'Enter' || e.key === 'ArrowRight') { e.preventDefault(); suivant(); }
      else if (e.key === 'ArrowLeft') { aller(i - 1); }
      else if (e.key === 'Escape') { terminer(); }
    }
    document.addEventListener('keydown', touche);
    function onResize() { taille(); }
    window.addEventListener('resize', onResize);

    function boucle(ms) {
      if (!vivant) return;
      raf = requestAnimationFrame(boucle);
      var dt = dernier ? Math.min(.05, (ms - dernier) / 1000) : .016; dernier = ms;
      temps += reduit ? 0 : dt;
      if (fondu < 1) fondu = Math.min(1, fondu + dt * 2.2);
      c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H);
      c.save();
      var g = geo();
      // l'illustration occupe le haut de l'écran
      SCENES[i](c, W, H, temps, g);
      c.restore();
      if (fondu < 1) { c.fillStyle = 'rgba(7,13,26,' + (1 - fondu) + ')'; c.fillRect(0, 0, W, H); }
    }
    aller(0);
    raf = requestAnimationFrame(boucle);
    if (reduit) { boucle(16); }

    racine._fin = function () { vivant = false; cancelAnimationFrame(raf); document.removeEventListener('keydown', touche); window.removeEventListener('resize', onResize); if (ecriture) ecriture.terminer(); };
  }

  LM.ecrans.enregistrer('intro', {
    ouvrir: ouvrir,
    fermer: function () { var r = LM.ecrans.racine(); if (r && r._fin) r._fin(); }
  });

  var st = el('style');
  st.textContent =
    '.in-canvas{position:absolute;inset:0;z-index:1}' +
    '.in-haut{position:absolute;z-index:3;top:0;left:0;right:0;display:flex;align-items:center;justify-content:space-between;padding:.9rem 1.2rem;gap:1rem}' +
    '.in-puces{display:flex;gap:.5rem}.in-puce{width:34px;height:6px;border-radius:3px;background:rgba(159,179,207,.3);transition:background .3s,box-shadow .3s}.in-puce.in-fait{background:var(--ligne)}.in-puce.in-actif{background:var(--cyan);box-shadow:0 0 10px var(--cyan)}' +
    '.in-boite{position:absolute;z-index:3;left:0;right:0;margin:0 auto;bottom:1.6rem;width:min(820px,calc(100% - 2rem));background:rgba(8,16,30,.88);backdrop-filter:blur(4px);animation:lm-surgit .6s ease-out both}' +
    '.in-etiq{font-family:var(--mono);font-size:.78rem;color:var(--orange);letter-spacing:.14em;text-transform:uppercase}' +
    '.in-titre{margin:.15rem 0 .5rem;font-size:1.6rem}' +
    '.in-texte{margin:0;font-size:1.15rem;line-height:1.6;min-height:5.2em}' +
    '.in-saisie{display:flex;flex-direction:column;gap:.35rem;margin-top:.6rem;max-width:360px}' +
    '.in-pied{display:flex;align-items:center;justify-content:space-between;gap:1rem;margin-top:.9rem}.in-aide{font-size:.82rem;flex:1;text-align:right}' +
    '.in-robot{position:absolute;z-index:2;right:max(2rem,8%);bottom:23rem;animation:lm-robot-entre .7s ease-out both}' +
    '.in-robot .lm-boulon{filter:drop-shadow(0 0 22px rgba(53,224,255,.55));animation:lm-flotte 3s ease-in-out infinite}';
  document.head.appendChild(st);
})();
