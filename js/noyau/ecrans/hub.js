/* hub.js : la grande vue de La Machine (6 étages en canvas), HUD, infobulle riche, sommaire, zoom (C1-2) */
window.LM = window.LM || {};
(function () {
  'use strict';
  var el = LM.el;
  var D = LM.hubDessin;
  var FW = D.LARGEUR, FH = D.HAUTEUR, TOP = 110, SOLY = TOP + 6 * FH;
  var MX0 = -34, MX1 = FW + 34, MY0 = -56, MY1 = SOLY + 126;     // limites du monde
  var S_MAX = 1.25;

  function etageY(n) { return TOP + (6 - n) * FH; }
  function chapitresTexte(e) {
    var ch = LM.savoir && LM.savoir.chapitres ? LM.savoir.chapitres : {};
    return e.chapitres.map(function (n) { return { n: n, titre: ch[n] || ('Chapitre ' + n) }; });
  }
  function etoilesTexte(n, max) { var s = ''; for (var i = 0; i < max; i++) s += i < n ? '★' : '☆'; return s; }
  function minsec(s) { s = Math.round(s || 0); var m = Math.floor(s / 60), r = s % 60; return m + ' min ' + (r < 10 ? '0' : '') + r + ' s'; }

  function ouvrir(racine, params) {
    params = params || {};
    LM.ui.fond(racine);
    var reduit = LM.animReduites();
    var etats = [1, 2, 3, 4, 5, 6].map(function (n) { return LM.profil.etage(n); });
    var accent = LM.profil.accent();

    /* ---------- canvas ---------- */
    var cv = el('canvas', 'hb-canvas'); cv.setAttribute('role', 'img');
    cv.setAttribute('aria-label', 'La Machine : six étages empilés. Clique sur un étage pour y entrer.');
    racine.appendChild(cv);
    var c = cv.getContext('2d');
    var W = 0, H = 0, dpr = 1, vue = { g: 0, h: 64, d: 0, b: 0 };   // marges : gauche, haut, droite, bas
    var cam = { s: .4, x: (MX0 + MX1) / 2, y: (MY0 + MY1) / 2 }, cible = { s: .4, x: cam.x, y: cam.y };
    var sale = true, vivant = true, raf = 0, dernier = 0, temps = 0;

    function aireW() { return Math.max(100, W - vue.g - vue.d); }
    function aireH() { return Math.max(100, H - vue.h - vue.b); }
    function sFit() { return Math.min(aireW() / (MX1 - MX0), aireH() / (MY1 - MY0)); }
    function borner(k) {
      var smin = sFit();
      k.s = Math.max(smin, Math.min(S_MAX, k.s));
      var hw = aireW() / 2 / k.s, hh = aireH() / 2 / k.s;
      k.x = (MX1 - MX0) * k.s <= aireW() ? (MX0 + MX1) / 2 : Math.max(MX0 + hw, Math.min(MX1 - hw, k.x));
      k.y = (MY1 - MY0) * k.s <= aireH() ? (MY0 + MY1) / 2 : Math.max(MY0 + hh, Math.min(MY1 - hh, k.y));
    }
    function cx0() { return vue.g + aireW() / 2; }
    function cy0() { return vue.h + aireH() / 2; }
    function versMonde(px, py, k) { k = k || cam; return { x: (px - cx0()) / k.s + k.x, y: (py - cy0()) / k.s + k.y }; }

    function taille() {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      W = racine.clientWidth; H = racine.clientHeight;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px';
      vue.g = W >= 1000 ? Math.round(292 * (LM.ajuste || 1)) : 0; vue.d = 76; vue.h = 70; vue.b = H >= 600 ? 74 : 12;
      var ancien = cible.s <= sFitAncien * 1.01; // resté en vue d'ensemble : on y reste
      borner(cible); if (ancien) { cible.s = sFit(); borner(cible); }
      cam.s = cible.s; cam.x = cible.x; cam.y = cible.y; borner(cam);
      sFitAncien = sFit(); sale = true;
    }
    var sFitAncien = 0;
    taille();
    cible.s = sFit(); borner(cible); cam.s = cible.s; cam.x = cible.x; cam.y = cible.y;
    window.addEventListener('resize', taille);

    function vueEnsemble() { cible.s = sFit(); cible.x = (MX0 + MX1) / 2; cible.y = (MY0 + MY1) / 2; borner(cible); }
    function zoomer(f, px, py) {
      if (px == null) { px = cx0(); py = cy0(); }
      var w = versMonde(px, py, cible);
      cible.s *= f; borner(cible);
      cible.x = w.x - (px - cx0()) / cible.s; cible.y = w.y - (py - cy0()) / cible.s; borner(cible);
    }
    function focaliser(n) {
      cible.s = Math.min(S_MAX, Math.max(sFit(), (aireW() - 40) / (FW + 80)));
      cible.x = FW / 2; cible.y = etageY(n) + FH / 2; borner(cible);
    }

    /* ---------- état d'animation des étages ---------- */
    var deja = LM.etat.lire('profil.etagesAllumes', []) || [];
    var anim = etats.map(function (e, i) {
      var nouveau = e.repare && deja.indexOf(e.numero) < 0;
      return { lum: 0, ph: LM.alea(0, 20), delai: nouveau ? 1.3 : .25 + i * .12, nouveau: nouveau, survol: 0, ecl: 0 };
    });
    if (reduit) anim.forEach(function (a, i) { a.lum = etats[i].repare ? 1 : 0; a.delai = 0; });
    var etincelles = [], prochaine = [0, 0, 0, 0, 0, 0];
    var hover = 0;      // étage survolé (1..6) ou 0

    /* ---------- dessin ---------- */
    function dessinerTour() {
      var lw = Math.max(1.5, 1.6 / cam.s), t = temps;
      var tousRepares = etats.every(function (e) { return e.repare; });
      // vue : rect visible en coordonnées du monde
      var v0 = versMonde(0, 0), v1 = versMonde(W, H);
      // colonnes de la structure
      var i;
      c.fillStyle = '#0a1426'; c.fillRect(-30, TOP, 30, 6 * FH); c.fillRect(FW, TOP, 30, 6 * FH);
      c.strokeStyle = '#2f4a70'; c.lineWidth = lw; c.strokeRect(-30, TOP, 30, 6 * FH); c.strokeRect(FW, TOP, 30, 6 * FH);
      c.globalAlpha = .5; c.beginPath();
      for (var y = TOP; y < TOP + 6 * FH; y += 30) { c.moveTo(-30, y); c.lineTo(0, y + 30); c.moveTo(FW + 30, y); c.lineTo(FW, y + 30); } c.stroke(); c.globalAlpha = 1;
      // conduit vertical : s'allume jusqu'au dernier étage réparé d'affilée
      var haut = 0; for (i = 0; i < 6; i++) { if (etats[i].repare) haut = i + 1; else break; }
      if (haut) {
        var yy = etageY(haut), g = anim[0].lum;
        c.fillStyle = D.rgba(accent, .5 * g); c.fillRect(-18, yy + FH * .3, 6, SOLY - yy - FH * .3);
        c.fillStyle = '#fff'; for (i = 0; i < 14; i++) { var yd = SOLY - ((t * 120 + i * 90) % (SOLY - yy)); if (yd > yy + FH * .3) { c.globalAlpha = g; c.fillRect(-19, yd, 8, 8); } } c.globalAlpha = 1;
      }
      // toit
      var T = { lw: lw, tous: tousRepares, jours: LM.profil.jours() };
      c.save(); c.translate(0, 0); D.toit(c, T, W, t); c.restore();
      // sol
      c.save(); c.translate(0, SOLY); D.sol(c, T); c.restore();

      for (i = 1; i <= 6; i++) {
        var e = etats[i - 1], a = anim[i - 1], fy = etageY(i);
        if (fy + FH < v0.y - 4 || fy > v1.y + 4) continue;
        var base = e.couleur, lum = a.lum;
        var verr = !e.debloque;
        var S = {
          base: base, lw: lw, t: t, ph: a.ph, lum: lum, on: lum > .5,
          k: D.mix(verr ? '#3d4f6b' : '#6f87aa', base, lum), f: D.mix(verr ? '#0c1628' : '#101f36', '#12304f', lum * .8)
        };
        c.save(); c.translate(0, fy);
        c.beginPath(); c.rect(0, 0, FW, FH); c.clip();
        D.cadre(c, S, i, e.nom);
        c.strokeStyle = S.k; c.fillStyle = S.f;
        D.etages[i - 1](c, S);
        D.plaque(c, S, i, e.nom);
        // badge d'état
        c.save(); c.font = 'bold 22px "Segoe UI", system-ui, sans-serif'; c.textAlign = 'left'; c.textBaseline = 'middle';
        var txt = e.repare ? 'EN MARCHE' : verr ? 'VERROUILLÉ' : 'EN PANNE · ' + e.pannes + '/' + e.pannesTotal;
        var col = e.repare ? '#3dff9a' : verr ? '#7d8fae' : (Math.sin(t * 5) > -.2 ? '#ff8a3d' : '#a35a2a');
        var bw = c.measureText(txt).width + 46, bx = FW - bw - 20, by = 32;
        c.beginPath(); c.rect(bx, by, bw, 36); c.fillStyle = 'rgba(5,10,20,.85)'; c.fill(); c.strokeStyle = col; c.lineWidth = lw * 1.1; c.stroke();
        c.beginPath(); c.arc(bx + 20, by + 18, 7, 0, 7); c.fillStyle = col; c.fill();
        c.fillStyle = col; c.fillText(txt, bx + 36, by + 19); c.restore();
        // étage non réparé : l'éclat de l'étincelle
        if (!verr && !e.repare) {
          c.fillStyle = 'rgba(8,14,26,' + (.18 + .06 * Math.sin(t * 3 + i)) + ')'; c.fillRect(0, 0, FW, FH);
        }
        // verrouillé : voile, volet, cadenas
        if (verr) {
          c.fillStyle = 'rgba(4,8,16,.5)'; c.fillRect(0, 0, FW, FH);
          c.strokeStyle = 'rgba(80,100,135,.35)'; c.lineWidth = lw * 1.4; c.beginPath(); for (var yv = 80; yv < FH; yv += 22) { c.moveTo(0, yv); c.lineTo(FW, yv); } c.stroke();
          c.save(); c.translate(FW / 2, FH / 2 + 6);
          c.fillStyle = 'rgba(8,14,28,.92)'; c.beginPath(); c.rect(-190, -46, 380, 92); c.fill(); c.strokeStyle = '#51698f'; c.lineWidth = lw * 1.2; c.stroke();
          c.strokeStyle = '#93a8c8'; c.lineWidth = lw * 2.2; c.beginPath(); c.arc(-130, -12, 15, PI_, 0); c.stroke();
          c.fillStyle = '#93a8c8'; c.fillRect(-148, -12, 36, 28);
          c.fillStyle = '#c4d3ea'; c.font = 'bold 26px "Segoe UI", system-ui, sans-serif'; c.textAlign = 'left'; c.textBaseline = 'middle';
          c.fillText('Répare l\'étage ' + (i - 1), -92, -10); c.font = '19px "Segoe UI", system-ui, sans-serif'; c.fillStyle = '#8da2c2'; c.fillText('pour débloquer celui-ci', -92, 22);
          c.restore();
        }
        // survol
        if (a.survol > .01) {
          c.fillStyle = 'rgba(255,255,255,' + (.055 * a.survol) + ')'; c.fillRect(0, 0, FW, FH);
          c.strokeStyle = verr ? '#a8b8d4' : accent; c.lineWidth = lw * 3.2 * a.survol; c.strokeRect(lw * 1.6, lw * 1.6, FW - lw * 3.2, FH - lw * 3.2);
          c.save(); c.globalAlpha = a.survol; c.fillStyle = verr ? '#a8b8d4' : accent; c.font = 'bold 26px "Segoe UI", system-ui, sans-serif'; c.textAlign = 'right'; c.textBaseline = 'middle';
          c.fillText(verr ? '' : (e.repare ? 'REVISITER  ▶' : 'ENTRER  ▶'), FW - 28, FH - 30); c.restore();
        } else {
          c.strokeStyle = S.k; c.lineWidth = lw * 1.8; c.strokeRect(lw, lw, FW - lw * 2, FH - lw * 2);
        }
        c.restore();
      }

      // étincelles
      for (i = etincelles.length - 1; i >= 0; i--) {
        var p = etincelles[i], k = p.vie / p.max;
        c.strokeStyle = p.c; c.globalAlpha = Math.min(1, k * 1.6); c.lineWidth = lw * 1.5;
        c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(p.x - p.vx * .04, p.y - p.vy * .04); c.stroke();
      }
      c.globalAlpha = 1;
    }
    var PI_ = Math.PI;

    function maj(dt) {
      var i, a, e;
      for (i = 0; i < 6; i++) {
        a = anim[i]; e = etats[i];
        if (a.delai > 0) { a.delai -= dt; if (a.delai <= 0 && a.nouveau) { LM.audio.jouer('allume'); } continue; }
        var visee = e.repare ? 1 : 0;
        a.lum += (visee - a.lum) * Math.min(1, dt * 2.2); if (Math.abs(visee - a.lum) < .004) a.lum = visee;
        a.ph += dt * a.lum;
        a.survol += ((hover === i + 1 ? 1 : 0) - a.survol) * Math.min(1, dt * 12);
        // étincelles de panne
        if (!e.repare && e.debloque) {
          prochaine[i] -= dt;
          if (prochaine[i] <= 0) {
            prochaine[i] = LM.alea(.25, .9);
            var pts = D.pannes[i], pt = pts[Math.floor(Math.random() * pts.length)];
            for (var k = 0; k < 7; k++) { var an = LM.alea(-2.6, -.5), v = LM.alea(60, 220); etincelles.push({ x: pt[0] + LM.alea(-8, 8), y: etageY(i + 1) + pt[1], vx: Math.cos(an) * v, vy: Math.sin(an) * v, vie: LM.alea(.3, .8), max: .8, c: Math.random() < .3 ? '#fff' : '#ffd23d' }); }
          }
        }
      }
      for (i = etincelles.length - 1; i >= 0; i--) { var p = etincelles[i]; p.vie -= dt; p.vy += 520 * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.vie <= 0) etincelles.splice(i, 1); }
      if (etincelles.length > 160) etincelles.splice(0, etincelles.length - 160);
    }

    function boucle(ms) {
      if (!vivant) return;
      raf = requestAnimationFrame(boucle);
      var dt = dernier ? Math.min(.05, (ms - dernier) / 1000) : .016; dernier = ms;
      if (reduit) { if (!sale) return; dt = 0; }
      else temps += dt;
      // caméra : approche douce
      var k = reduit ? 1 : 1 - Math.exp(-dt * 9);
      var dx = cible.x - cam.x, dy = cible.y - cam.y, ds = cible.s - cam.s;
      if (Math.abs(dx) + Math.abs(dy) + Math.abs(ds) > 1e-4) { cam.x += dx * k; cam.y += dy * k; cam.s += ds * k; }
      if (!reduit) maj(dt);
      c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H);
      c.setTransform(dpr * cam.s, 0, 0, dpr * cam.s, dpr * (cx0() - cam.x * cam.s), dpr * (cy0() - cam.y * cam.s));
      dessinerTour();
      sale = false;
    }

    /* ---------- interactions du canvas ---------- */
    function etageAuPoint(px, py) {
      if (px < vue.g - 4 || py < vue.h - 8) return 0;
      var w = versMonde(px, py);
      if (w.x < 0 || w.x > FW || w.y < TOP || w.y >= SOLY) return 0;
      return 6 - Math.floor((w.y - TOP) / FH);
    }
    var tip = el('div', 'hb-tip'); tip.setAttribute('role', 'tooltip'); racine.appendChild(tip);
    var tipEtage = 0;
    function remplirTip(n) {
      tip.innerHTML = ''; var e = etats[n - 1];
      var h = el('div', 'hb-tip-tete'); h.style.setProperty('--c', e.couleur);
      h.appendChild(el('span', 'hb-tip-num', String(n)));
      var tt = el('div'); tt.appendChild(el('small', 'lm-etiquette', 'Étage ' + n)); tt.appendChild(el('strong', 'hb-tip-nom', e.nom)); h.appendChild(tt);
      tip.appendChild(h);
      var etat = e.repare ? ['EN MARCHE', 'hb-ok'] : !e.debloque ? ['VERROUILLÉ', 'hb-verr'] : ['EN PANNE', 'hb-panne'];
      tip.appendChild(el('span', 'hb-pill ' + etat[1], etat[0]));
      if (!e.debloque) { tip.appendChild(el('p', 'hb-tip-p', 'Répare d\'abord l\'étage ' + (n - 1) + ' (' + etats[n - 2].nom.toLowerCase() + ').')); }
      var ul = el('ul', 'hb-tip-ch');
      chapitresTexte(e).forEach(function (x) { var li = el('li'); li.appendChild(el('b', 'lm-mono', 'Ch. ' + x.n)); li.appendChild(el('span', null, ' ' + x.titre)); ul.appendChild(li); });
      tip.appendChild(ul);
      var lg = el('div', 'hb-tip-ligne'); lg.appendChild(el('span', null, 'Pannes réparées')); lg.appendChild(el('strong', 'lm-mono', e.pannes + ' / ' + e.pannesTotal)); tip.appendChild(lg);
      tip.appendChild(LM.ui.barre(e.pannesTotal ? e.pannes / e.pannesTotal : 0));
      var l2 = el('div', 'hb-tip-ligne'); l2.appendChild(el('span', null, 'Étoiles')); var st = el('strong', 'hb-etoiles', etoilesTexte(Math.min(5, Math.round(e.etoilesMax ? e.etoiles / e.etoilesMax * 5 : 0)), 5)); st.title = e.etoiles + ' / ' + e.etoilesMax; l2.appendChild(st); l2.appendChild(el('span', 'lm-mono hb-petit', e.etoiles + '/' + e.etoilesMax)); tip.appendChild(l2);
      var l3 = el('div', 'hb-tip-ligne'); l3.appendChild(el('span', null, e.meilleur != null ? 'Meilleur chrono (total)' : e.chronoPanne != null ? 'Record d\'une panne' : 'Temps de réparation'));
      var vch = e.meilleur != null ? e.meilleur : e.chronoPanne != null ? e.chronoPanne : e.temps; l3.appendChild(el('strong', 'lm-mono', vch ? minsec(vch) : '—')); tip.appendChild(l3);
      tip.appendChild(el('p', 'hb-tip-clic', e.debloque ? (e.repare ? 'Clic : revisiter l\'étage' : 'Clic : entrer et enquêter') : 'Clic : un conseil de BOULON'));
    }
    function placerTip(px, py) {
      var w = tip.offsetWidth, h = tip.offsetHeight;
      /* au-dessus du curseur (ne cache ni l'étage survolé ni son « REVISITER ») ; en dessous s'il n'y a pas la place */
      var x = px - w / 2, y = py - h - 20;
      if (y < vue.h + 4) y = py + 26;
      x = Math.max(8, Math.min(W - w - 8, x));
      y = Math.max(vue.h + 4, Math.min(H - h - 8, y));
      tip.style.transform = 'translate(' + Math.round(Math.max(8, x)) + 'px,' + Math.round(y) + 'px)';
    }
    function definirSurvol(n, px, py) {
      if (n !== hover) { hover = n; sale = true; majListe(); if (n) LM.audio.jouer('survol'); }
      if (n) { if (tipEtage !== n) { remplirTip(n); tipEtage = n; } tip.classList.add('hb-vis'); placerTip(px, py); }
      else { tip.classList.remove('hb-vis'); tipEtage = 0; }
      cv.style.cursor = n ? (etats[n - 1].debloque ? 'pointer' : 'not-allowed') : (appuye ? 'grabbing' : 'grab');
    }

    var appuye = false, depl = 0, dernierP = null;
    cv.addEventListener('pointerdown', function (e) { appuye = true; depl = 0; dernierP = { x: e.clientX, y: e.clientY }; try { cv.setPointerCapture(e.pointerId); } catch (x) {} });
    cv.addEventListener('pointermove', function (e) {
      var r = cv.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top;
      if (appuye && dernierP) {
        var dx = e.clientX - dernierP.x, dy = e.clientY - dernierP.y; depl += Math.abs(dx) + Math.abs(dy); dernierP = { x: e.clientX, y: e.clientY };
        if (depl > 6) { cible.x -= dx / cible.s; cible.y -= dy / cible.s; borner(cible); cv.style.cursor = 'grabbing'; definirSurvol(0); sale = true; return; }
      }
      definirSurvol(etageAuPoint(px, py), px, py);
    });
    cv.addEventListener('pointerup', function (e) {
      var r = cv.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top, clic = appuye && depl <= 6;
      appuye = false; dernierP = null;
      if (clic) { var n = etageAuPoint(px, py); if (n) entrer(n); else if (py > vue.h && py < versEcranY(TOP)) { LM.robot.dire('Là-haut, c\'est le toit : les fanions de la fête sont prêts. Il ne manque que la machine.', { humeur: 'malin', duree: 4500, position: 'droite' }); } }
    });
    cv.addEventListener('pointerleave', function () { if (!appuye) definirSurvol(0); });
    cv.addEventListener('wheel', function (e) {
      e.preventDefault();
      var r = cv.getBoundingClientRect();
      if (e.ctrlKey || e.shiftKey) zoomer(Math.exp(-e.deltaY * .0025), e.clientX - r.left, e.clientY - r.top);
      else { // défilement vertical doux ; zoom si on a la molette + Alt
        if (e.altKey) zoomer(Math.exp(-e.deltaY * .0025), e.clientX - r.left, e.clientY - r.top);
        else if (cible.s <= sFit() * 1.001) zoomer(Math.exp(-e.deltaY * .0016), e.clientX - r.left, e.clientY - r.top);
        else { cible.y += e.deltaY / cible.s * .9; cible.x += e.deltaX / cible.s; borner(cible); }
      }
      definirSurvol(0); sale = true;
    }, { passive: false });
    function versEcranY(wy) { return (wy - cam.y) * cam.s + cy0(); }

    function entrer(n) {
      var e = etats[n - 1];
      if (!e.debloque) {
        LM.audio.jouer('erreur'); LM.ui.secousse(cv);
        boulonDit('Étage verrouillé ! Il faut d\'abord réparer ' + etats[n - 2].nom.toLowerCase() + '. Un étage à la fois, comme les marches.', { humeur: 'ennuye', duree: 5000, position: 'droite' });
        return;
      }
      var def = LM.etages && LM.etages.obtenir ? LM.etages.obtenir(e.id) : null;
      if (LM.ecrans.existe('etage') && def) { LM.ecrans.aller('etage', { etage: e.id, numero: n }); return; }
      LM.ui.fenetre({
        titre: 'Étage ' + n + ' : ' + e.nom,
        contenu: (function () {
          var d = el('div', 'hb-bientot'); d.appendChild(LM.robot.svg('ennuye', 84));
          var t = el('div'); t.appendChild(el('p', null, 'Cet étage est encore en chantier : les ouvriers (et BOULON) finissent les dernières pannes.'));
          t.appendChild(el('p', 'lm-texte2', 'Au programme : ' + e.sujet + '.')); d.appendChild(t); return d;
        })(),
        boutons: [{ texte: 'D\'accord', style: 'principal' }]
      });
    }

    /* ---------- HUD ---------- */
    var hud = el('header', 'hb-hud'); racine.appendChild(hud);
    var gche = el('button', 'hb-joueur'); gche.type = 'button'; gche.setAttribute('aria-label', 'Ouvrir le profil');
    hud.appendChild(gche);
    var rang = LM.profil.rang(), stats = LM.profil.stats();
    function remplirJoueur() {
      gche.innerHTML = ''; gche.appendChild(LM.profil.avatar(40));
      var b = el('div', 'hb-joueur-t'); b.appendChild(el('strong', null, LM.profil.pseudo()));
      var l = el('div', 'hb-rang'); l.appendChild(LM.profil.insigne(rang.indice, 18)); l.appendChild(el('span', null, rang.nom)); b.appendChild(l);
      var br = LM.ui.barre(rang.progres); br.classList.add('hb-rang-barre'); b.appendChild(br);
      gche.appendChild(b);
    }
    remplirJoueur();
    gche.addEventListener('click', function () { LM.audio.jouer('clic'); LM.ecrans.aller('profil', { retour: 'hub' }); });
    LM.ui.infobulle(gche, function () { return 'Profil. ' + rang.besoin; });
    var titre = el('div', 'hb-titre'); titre.appendChild(el('span', 'lm-titre', 'La Machine')); titre.appendChild(el('span', 'hb-fete', 'Fête de la ville · J-' + LM.profil.jours())); hud.appendChild(titre);
    if (LM.profil.sansIndice()) { var si = el('span', 'hb-sansindice', 'SANS INDICE ×2'); LM.ui.infobulle(si, 'Mode sans indice : pas d\'indices, pièces d\'or doublées (Options pour le changer).'); hud.insertBefore(si, titre.nextSibling); }
    var droite = el('div', 'hb-droite'); hud.appendChild(droite);
    function pastille(icone, texte, info, action) {
      var b = el(action ? 'button' : 'div', 'lm-pastille hb-pastille'); if (action) { b.type = 'button'; b.addEventListener('click', action); }
      b.appendChild(LM.ui.icone(icone)); b.appendChild(el('span', 'lm-mono', texte)); LM.ui.infobulle(b, info); return b;
    }
    var pPieces = pastille('piece', String(stats.pieces), 'Pièces d\'or : tu en gagnes en réparant des pannes et en révisant. ×2 en mode sans indice.');
    pPieces.classList.add('hb-or'); pPieces.setAttribute('data-lm-or', '1');
    function majOr() { var t = pPieces.querySelector('.lm-mono'); if (t) t.textContent = String(LM.profil.or()); }
    LM.sur('or-arrive', majOr);
    var pFiches = pastille('livre', stats.fiches + '/' + stats.fichesTotal, 'Fiches du carnet trouvées', function () { LM.ecrans.aller('carnet', { retour: 'hub' }); });
    var pSucces = pastille('trophee', LM.succes ? LM.succes.nb() + '/' + LM.succes.total() : '0', 'Succès débloqués : ouvre la vitrine', function () { LM.ecrans.aller('succes', { retour: 'hub' }); });
    pSucces.classList.add('hb-succes');
    function majSucces() { var t = pSucces.querySelector('.lm-mono'); if (t && LM.succes) t.textContent = LM.succes.nb() + '/' + LM.succes.total(); }
    LM.sur('succes', majSucces);
    droite.appendChild(pPieces); droite.appendChild(pFiches); droite.appendChild(pSucces);
    droite.appendChild(LM.ui.bouton('Carnet', function () { LM.ecrans.aller('carnet', { retour: 'hub' }); }, { icone: 'livre', titre: 'Le carnet de l\'ingénieure (touche C)' }));
    droite.appendChild(LM.ui.bouton('Progrès', function () { LM.ecrans.aller('progres', { retour: 'hub' }); }, { icone: 'etoile', titre: 'Tes progrès, chapitre par chapitre' }));
    droite.appendChild(LM.ui.bouton('Aide', aide, { icone: 'aide', iconeSeule: true, titre: 'Comment jouer (touche ?)' }));
    droite.appendChild(LM.ui.bouton('Options', function () { LM.ecrans.aller('options', { retour: 'hub' }); }, { icone: 'reglages', iconeSeule: true, titre: 'Options' }));
    droite.appendChild(LM.ui.bouton('Accueil', function () { LM.ecrans.aller('accueil'); }, { icone: 'maison', iconeSeule: true, titre: 'Retour à l\'accueil' }));

    function aide() {
      if (LM.ecrans.existe('aide')) { LM.ecrans.aller('aide', { retour: 'hub' }); return; }
      var d = el('div', 'hb-aide');
      [['1', 'Choisis un étage', 'Clique sur un étage allumé de La Machine. Le premier est déjà ouvert.'],
       ['2', 'Enquête', 'Fouille la scène, trouve des indices, relie-les aux bonnes explications avec les mots du cours.'],
       ['3', 'Répare et teste', 'Choisis la bonne solution, teste-la au banc d\'essai, puis colle la fiche dans ton carnet.'],
       ['4', 'Monte d\'un étage', 'Un étage réparé s\'allume pour de bon et débloque le suivant. Six étages, puis la grande relance !']
      ].forEach(function (x) { var l = el('div', 'hb-aide-l'); l.appendChild(el('span', 'hb-aide-n lm-mono', x[0])); var t = el('div'); t.appendChild(el('strong', null, x[1])); t.appendChild(el('p', 'lm-texte2', x[2])); l.appendChild(t); d.appendChild(l); });
      d.appendChild(el('p', 'hb-aide-cmd', 'Molette : zoomer · Glisser : se déplacer · 1 à 6 : aller à un étage · 0 : vue d\'ensemble · C : carnet · M : son'));
      LM.ui.fenetre({ titre: 'Comment jouer', contenu: d, large: true, boutons: [
        { texte: 'Revoir l\'histoire', style: 'discret', action: function () { LM.ecrans.aller('intro'); } },
        { texte: 'Compris !', style: 'principal' }] });
    }

    /* contrôles de zoom */
    var zoom = el('div', 'hb-zoom'); racine.appendChild(zoom);
    zoom.appendChild(LM.ui.bouton('Zoom avant', function () { zoomer(1.35); }, { icone: 'plus', iconeSeule: true, titre: 'Zoom avant (+)' }));
    zoom.appendChild(LM.ui.bouton('Zoom arrière', function () { zoomer(1 / 1.35); }, { icone: 'moins', iconeSeule: true, titre: 'Zoom arrière (−)' }));
    zoom.appendChild(LM.ui.bouton('Vue d\'ensemble', vueEnsemble, { icone: 'ensemble', iconeSeule: true, titre: 'Voir toute La Machine (0)' }));

    /* bas : révision express */
    var bas = el('div', 'hb-bas'); racine.appendChild(bas);
    var bRev = LM.ui.bouton('Révision express', function () { LM.ecrans.aller('revision', { retour: 'hub' }); }, { style: 'vert', icone: 'continuer', titre: '10 minutes de questions sur les notions les moins sues' });
    var demo = LM.profil.demo();
    var bBac = LM.ui.bouton('Bac à sable', function () {
      if (!LM.profil.bacOuvert()) { LM.audio.jouer('erreur'); LM.ui.secousse(bBac); boulonDit('Le bac à sable s\'ouvre quand l\'étage 3 est réparé. Un peu de patience, ingénieur.', { humeur: 'malin', duree: 5000, position: 'droite' }); return; }
      allerOuBientot('bac-a-sable', 'Le bac à sable');
    }, { icone: LM.profil.bacOuvert() ? 'etabli' : 'cadenas', titre: LM.profil.bacOuvert() ? 'Poser et relier des mécanismes librement' : 'Se débloque quand l\'étage 3 est réparé' });
    if (!LM.profil.bacOuvert()) bBac.classList.add('hb-bac-verr');
    bas.appendChild(bRev); bas.appendChild(bBac);
    function allerOuBientot(ecran, nom) {
      if (LM.ecrans.existe(ecran)) { LM.ecrans.aller(ecran, { retour: 'hub' }); return; }
      LM.ui.fenetre({ titre: nom, contenu: 'Cette partie du jeu arrive bientôt. Reviens vite !', boutons: [{ texte: 'D\'accord', style: 'principal' }] });
    }
    if (LM.profil.relanceOuverte()) {
      var bRel = LM.ui.bouton('RELANCER LA MACHINE', function () { allerOuBientot('relance', 'La relance'); }, { style: 'principal', grand: true, icone: 'continuer', titre: demo ? 'Mode démo : la relance est ouverte sans avoir tout réparé' : 'Les six étages sont réparés : lance la grande relance !' });
      bRel.classList.add('hb-relance');
      bas.insertBefore(bRel, bas.firstChild);
    }
    if (demo) { var bd = el('span', 'hb-demo', 'MODE DÉMO'); LM.ui.infobulle(bd, 'Tout est ouvert pour la présentation. Ta vraie progression n\'est pas modifiée (Options pour l\'éteindre).'); hud.insertBefore(bd, titre.nextSibling); }

    /* BOULON parle au-dessus des boutons du bas (sinon la bulle les recouvre) */
    function boulonDit(texte, opt) {
      var r = LM.robot.dire(texte, opt);
      try { if (r && r.element) r.element.style.bottom = (bas.offsetHeight + 28) + 'px'; if (window.innerWidth > 600) r.element.style.maxWidth = '340px'; } catch (e) {}
      return r;
    }

    /* sommaire des étages (à gauche) */
    var liste = el('nav', 'hb-liste'); liste.setAttribute('aria-label', 'Les six étages'); racine.appendChild(liste);
    var lt = el('div', 'hb-liste-t'); lt.appendChild(el('span', 'lm-etiquette', 'Sommaire')); lt.appendChild(el('strong', 'lm-mono', stats.etagesRepares + ' / 6 étages')); liste.appendChild(lt);
    var items = [];
    for (var n = 6; n >= 1; n--) (function (n) {
      var e = etats[n - 1];
      var b = el('button', 'hb-item' + (e.repare ? ' hb-item-ok' : '') + (!e.debloque ? ' hb-item-verr' : '')); b.type = 'button'; b.style.setProperty('--c', e.couleur);
      b.appendChild(el('span', 'hb-item-num lm-mono', String(n)));
      var t = el('div', 'hb-item-t'); t.appendChild(el('strong', null, e.nom));
      var sous = el('small', null, e.repare ? 'En marche · ' + e.pannes + '/' + e.pannesTotal : !e.debloque ? 'Verrouillé' : 'En panne · ' + e.pannes + '/' + e.pannesTotal + ' réparées');
      t.appendChild(sous); t.appendChild(LM.ui.barre(e.pannesTotal ? e.pannes / e.pannesTotal : 0)); b.appendChild(t);
      b.appendChild(LM.ui.icone(e.repare ? 'ok' : !e.debloque ? 'cadenas' : 'continuer'));
      b.addEventListener('click', function () { entrer(n); });
      b.addEventListener('mouseenter', function () { hover = n; sale = true; majListe(); focaliserDoux(n); });
      b.addEventListener('mouseleave', function () { hover = 0; sale = true; majListe(); });
      b.addEventListener('focus', function () { hover = n; sale = true; majListe(); });
      b.addEventListener('blur', function () { hover = 0; sale = true; majListe(); });
      items[n] = b; liste.appendChild(b);
    })(n);
    function focaliserDoux(n) { /* au survol d'un élément du sommaire, si on est zoomé, on glisse vers l'étage */
      if (cible.s > sFit() * 1.05) { cible.y = etageY(n) + FH / 2; borner(cible); }
    }
    function majListe() { for (var n = 1; n <= 6; n++) items[n].classList.toggle('hb-item-survol', hover === n); }

    /* clavier */
    function touche(e) {
      if (LM.ui.fenetresOuvertes() > 0 || (e.target && /input|textarea|select/i.test(e.target.tagName))) return;
      var k = e.key;
      if (k >= '1' && k <= '6') { focaliser(+k); }
      else if (k === '0' || k === 'Home') { vueEnsemble(); }
      else if (k === '+' || k === '=') { zoomer(1.25); }
      else if (k === '-' || k === '_') { zoomer(.8); }
      else if (k === 'ArrowUp') { cible.y -= 90 / cible.s; borner(cible); e.preventDefault(); }
      else if (k === 'ArrowDown') { cible.y += 90 / cible.s; borner(cible); e.preventDefault(); }
      else if (k === 'ArrowLeft') { cible.x -= 90 / cible.s; borner(cible); }
      else if (k === 'ArrowRight') { cible.x += 90 / cible.s; borner(cible); }
      else if (k === '?' || k === 'h' || k === 'H') { aide(); }
      definirSurvol(0); sale = true;
    }
    document.addEventListener('keydown', touche);

    /* pour les tests : position à l'écran du centre d'un étage */
    LM.hubPoint = function (n) { return { x: Math.round((FW / 2 - cam.x) * cam.s + cx0()), y: Math.round((etageY(n) + FH / 2 - cam.y) * cam.s + cy0()) }; };
    racine._fin = function () { vivant = false; cancelAnimationFrame(raf); document.removeEventListener('keydown', touche); LM.hors('or-arrive', majOr); LM.hors('succes', majSucces); window.removeEventListener('resize', taille); tip.classList.remove('hb-vis'); };

    /* ---------- messages d'ouverture ---------- */
    var nouveaux = etats.filter(function (e, i) { return anim[i].nouveau; });
    var changeRang = rang.indice > LM.etat.lire('profil.rangVu', 0);
    var tousRepares = etats.every(function (e) { return e.repare; });
    if (nouveaux.length) LM.etat.ecrire('profil.etagesAllumes', etats.filter(function (e) { return e.repare; }).map(function (e) { return e.numero; }));
    else if (deja.length !== etats.filter(function (e) { return e.repare; }).length) LM.etat.ecrire('profil.etagesAllumes', etats.filter(function (e) { return e.repare; }).map(function (e) { return e.numero; }));
    setTimeout(function () {
      if (!vivant) return;
      var prochain = etats.filter(function (e) { return e.debloque && !e.repare; })[0];
      if (nouveaux.length) {
        var e = nouveaux[nouveaux.length - 1];
        LM.ui.toast('Étage ' + e.numero + ' allumé : ' + e.nom + ' !', 'succes', 4500);
        boulonDit('Regarde ça : ' + e.nom.toLowerCase() + ' tourne tout seul. Moi, je n\'ai rien fait. Enfin, presque rien.', { humeur: 'content', duree: 6000, position: 'droite' });
      } else if (tousRepares) {
        boulonDit('Les six étages sont allumés ! Il ne reste plus qu\'à relancer La Machine pour la fête.', { humeur: 'content', duree: 6500, position: 'droite' });
      } else if (params.premiere || !stats.pannes) {
        boulonDit('Six étages éteints, une fête dans six jours : le compte à rebours baisse à chaque étage réparé. Commence par le quai, tout en bas !', { humeur: 'neutre', duree: 7500, position: 'droite' });
      } else if (prochain) {
        boulonDit('Prochaine étape : ' + prochain.nom.toLowerCase() + '. ' + (prochain.pannes ? 'Il te reste ' + (prochain.pannesTotal - prochain.pannes) + ' panne(s).' : 'Les ouvriers t\'attendent.'), { humeur: 'malin', duree: 6000, position: 'droite' });
      }
      if (LM.succes) LM.succes.verifier();
      if (changeRang && rang.indice > 0) { LM.profil.verifierRang(); } else LM.etat.ecrire('profil.rangVu', rang.indice);
    }, 900);

    raf = requestAnimationFrame(boucle);
    if (reduit) { sale = true; boucle(16); }
    // premier plan : sur un étage déjà en cours, on cadre sur le prochain à réparer si l'écran est grand
    LM.audio.jouer('page');
  }

  LM.ecrans.enregistrer('hub', {
    ouvrir: ouvrir,
    fermer: function () { var r = LM.ecrans.racine(); if (r && r._fin) r._fin(); LM.robot.taire(); }
  });

  /* icônes supplémentaires (zoom) si le kit ne les a pas */
  var st = el('style');
  st.textContent =
    '.hb-canvas{position:absolute;inset:0;z-index:1;touch-action:none;cursor:grab}' +
    '.hb-hud{position:absolute;z-index:5;top:0;left:0;right:0;height:64px;display:flex;align-items:center;gap:1rem;padding:0 .9rem;background:linear-gradient(180deg,rgba(6,12,24,.96),rgba(6,12,24,.78));border-bottom:1px solid var(--ligne);box-shadow:0 4px 18px rgba(0,0,0,.45)}' +
    '.hb-joueur{display:flex;align-items:center;gap:.7rem;background:rgba(0,0,0,.28);border:1px solid var(--ligne);border-radius:12px;padding:.25rem .8rem .25rem .3rem;cursor:pointer;min-width:210px;text-align:left;transition:border-color .2s,transform .15s}.hb-joueur:hover{border-color:var(--cyan);transform:translateY(-1px)}' +
    '.hb-joueur-t{display:flex;flex-direction:column;gap:2px;flex:1;min-width:0}.hb-joueur-t strong{font-size:.95rem;line-height:1.1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:150px}' +
    '.hb-rang{display:flex;align-items:center;gap:.35rem;font-size:.78rem;color:var(--cyan);font-weight:700;letter-spacing:.04em}.hb-rang .pf-insigne{width:18px;height:18px}' +
    '.hb-rang-barre{height:5px!important}' +
    '.hb-titre{display:flex;flex-direction:column;line-height:1.15;flex:1;min-width:0}.hb-titre .lm-titre{font-size:1.15rem}.hb-fete{font-family:var(--mono);font-size:.78rem;color:var(--jaune);letter-spacing:.08em;text-transform:uppercase}' +
    '.hb-droite{display:flex;align-items:center;gap:.5rem}' +
    '.hb-pastille{height:40px;padding:0 .85rem;font-size:1rem;color:var(--texte);cursor:default}.hb-pastille svg{width:1.25em;height:1.25em}button.hb-pastille{cursor:pointer}button.hb-pastille:hover{border-color:var(--cyan)}' +
    '.hb-or{color:var(--jaune);border-color:rgba(255,210,61,.55)}.hb-succes{color:var(--orange)}.hb-sansindice{flex:none;padding:.15rem .6rem;border-radius:14px;border:1px solid var(--vert);color:var(--vert);font-size:.72rem;font-weight:800;letter-spacing:.08em;font-family:var(--mono)}' +
    '.hb-droite .lm-btn{min-height:40px}' +
    '.hb-bac-verr{opacity:.6}' +
    '.hb-demo{flex:none;padding:.15rem .6rem;border-radius:14px;border:1px solid var(--jaune);color:var(--jaune);font-family:var(--mono);font-size:.75rem;font-weight:700;letter-spacing:.06em;white-space:nowrap}' +
    '.hb-relance{font-size:1.1rem;letter-spacing:.12em;padding:.8rem 2rem;animation:hb-relance 1.6s ease-in-out infinite,lm-surgit .6s both}' +
    '@keyframes hb-relance{0%,100%{box-shadow:0 0 12px rgba(61,255,154,.5),0 0 0 0 rgba(255,138,61,.5)}50%{box-shadow:0 0 34px rgba(255,138,61,.95),0 0 0 10px rgba(255,138,61,0)}}' +
    '.hb-bas{flex-wrap:wrap;justify-content:center;max-width:calc(100vw - 340px)}' +
    '@media(max-width:1280px){.hb-bas{flex-wrap:nowrap;gap:.45rem;max-width:none}.hb-bas .lm-btn{padding-left:.7rem;padding-right:.7rem;font-size:.85rem;letter-spacing:.03em}.hb-relance{font-size:.9rem}}' +
    '.hb-zoom{position:absolute;z-index:4;right:.9rem;top:80px;display:flex;flex-direction:column;gap:.5rem}' +
    '.hb-bas{position:absolute;z-index:4;left:50%;bottom:.9rem;transform:translateX(calc(-50% + 140px));display:flex;gap:.8rem}' +
    '.hb-liste{position:absolute;z-index:4;left:.9rem;top:80px;bottom:.9rem;width:calc(268px * var(--ajuste,1));display:flex;flex-direction:column;gap:.5rem;padding:.8rem;border:1px solid var(--ligne);border-radius:12px;background:rgba(6,12,24,.82);backdrop-filter:blur(3px);overflow:auto;animation:lm-surgit .6s ease-out both}' +
    '@media(max-width:999px){.hb-liste{display:none}.hb-bas{transform:translateX(-50%)}.hb-joueur{min-width:0}.hb-joueur-t{display:none}.hb-fete{display:none}}' +
    '.hb-liste-t{white-space:nowrap;gap:.5rem}' +
    '.hb-fete{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '@media(max-width:760px){.hb-droite .lm-btn:not(.lm-btn-icone) span{display:none}.hb-titre{display:none}}' +
    '@media(max-width:600px){.hb-hud{height:auto;flex-wrap:wrap;row-gap:.3rem;column-gap:.4rem;padding:.4rem .6rem}.hb-droite{display:contents}.hb-joueur{order:0;padding:.2rem}.hb-pastille{order:1;padding:0 .55rem;font-size:.9rem;height:40px}.hb-hud::before{content:"";order:2;flex:1 0 100%;height:0}.hb-hud>.hb-demo,.hb-hud>.hb-sansindice{order:3}.hb-droite .lm-btn{order:3;min-width:44px;padding-left:.6rem;padding-right:.6rem}.hb-droite .lm-btn:not(.lm-btn-icone) span{display:none}.hb-zoom{top:104px}.hb-bas{max-width:96vw;gap:.35rem}.hb-bas .lm-btn{padding-left:.6rem;padding-right:.6rem;font-size:.8rem}.hb-relance{font-size:.8rem;letter-spacing:.06em;padding:.6rem 1rem}}' +
    '.hb-liste-t{display:flex;justify-content:space-between;align-items:baseline;padding:0 .2rem .3rem;border-bottom:1px dashed var(--ligne)}.hb-liste-t strong{color:var(--cyan);font-size:.85rem}' +
    '.hb-item{display:flex;align-items:center;gap:.6rem;padding:.5rem .6rem;border:1px solid rgba(43,110,166,.6);border-radius:9px;background:rgba(0,0,0,.28);cursor:pointer;text-align:left;transition:transform .15s,border-color .15s,background .15s;min-height:58px}' +
    '.hb-item:hover,.hb-item-survol{border-color:var(--c);background:color-mix(in srgb,var(--c) 14%,transparent);transform:translateX(3px)}' +
    '.hb-item-num{display:inline-flex;align-items:center;justify-content:center;width:30px;height:30px;border-radius:7px;background:var(--c);color:#07101e;font-weight:800;flex:none}' +
    '.hb-item-t{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}.hb-item-t strong{font-size:.9rem;line-height:1.15}.hb-item-t small{color:var(--texte2);font-size:.75rem}.hb-item-t .lm-barre{height:5px}' +
    '.hb-item>svg{width:1.2rem;height:1.2rem;color:var(--texte2);flex:none}.hb-item-ok>svg{color:var(--vert)}' +
    '.hb-item-verr{opacity:.55}.hb-item-verr .hb-item-num{background:#4b5d7b}' +
    '.hb-tip{position:absolute;z-index:8;left:0;top:0;width:290px;pointer-events:none;padding:.8rem .9rem;border-radius:11px;background:rgba(7,13,26,.96);border:1px solid var(--cyan);box-shadow:0 10px 34px rgba(0,0,0,.65),0 0 18px rgba(53,224,255,.18);opacity:0;transition:opacity .12s;display:flex;flex-direction:column;gap:.45rem}.hb-tip.hb-vis{opacity:1}' +
    '.hb-tip-tete{display:flex;align-items:center;gap:.65rem}.hb-tip-num{display:inline-flex;align-items:center;justify-content:center;width:36px;height:36px;border-radius:8px;background:var(--c);color:#07101e;font-weight:800;font-size:1.2rem;font-family:var(--mono)}.hb-tip-nom{display:block;font-size:1.05rem;line-height:1.15}' +
    '.hb-pill{align-self:flex-start;padding:.08rem .6rem;border-radius:20px;font-size:.72rem;font-weight:800;letter-spacing:.1em;border:1px solid}.hb-ok{color:var(--vert);border-color:var(--vert)}.hb-panne{color:var(--orange);border-color:var(--orange)}.hb-verr{color:#9fb3cf;border-color:#6b7f9f}' +
    '.hb-tip-p{margin:0;font-size:.88rem;color:var(--texte2)}' +
    '.hb-tip-ch{list-style:none;margin:0;padding:0;font-size:.86rem;display:flex;flex-direction:column;gap:.15rem}.hb-tip-ch b{color:var(--cyan);font-size:.8rem}' +
    '.hb-tip-ligne{display:flex;justify-content:space-between;align-items:center;gap:.5rem;font-size:.86rem;color:var(--texte2)}.hb-tip-ligne strong{color:var(--texte)}' +
    '.hb-etoiles{color:var(--jaune);letter-spacing:.12em;margin-left:auto}.hb-petit{font-size:.78rem}' +
    '.hb-tip-clic{margin:.1rem 0 0;font-size:.8rem;color:var(--cyan);font-weight:700;border-top:1px dashed var(--ligne);padding-top:.4rem}' +
    '.hb-bientot{display:flex;gap:1rem;align-items:center}.hb-bientot p{margin:.2rem 0}' +
    '.hb-aide{display:flex;flex-direction:column;gap:.75rem}.hb-aide-l{display:flex;gap:.9rem;align-items:flex-start}.hb-aide-l p{margin:.1rem 0 0}.hb-aide-n{flex:none;display:inline-flex;align-items:center;justify-content:center;width:34px;height:34px;border-radius:8px;background:var(--cyan);color:#07101e;font-weight:800}' +
    '.hb-aide-cmd{margin:.3rem 0 0;padding:.6rem .8rem;border:1px dashed var(--ligne);border-radius:8px;color:var(--texte2);font-size:.88rem}';
  document.head.appendChild(st);
})();
