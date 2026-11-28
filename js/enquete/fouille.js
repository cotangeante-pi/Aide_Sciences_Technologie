/* fouille.js : outils communs de l'enquête (LM.enquete.u), dessins de scène, et la FOUILLE (scène 2D à indices). C4. */
window.LM = window.LM || {};
(function () {
  var E = LM.enquete = LM.enquete || {};
  var u = E.u = E.u || {};
  E.dessins = E.dessins || {};   // dessins d'objets : function(c, o, t, S)
  E.fonds = E.fonds || {};       // fonds de scène : function(c, W, H, t, scene)
  E.repli = E.repli || {};       // définitions de secours si LM.savoir n'est pas là : { id:{terme,definition,exemple} }
  var L = 960, H = 540;          // taille « logique » d'une scène
  E.L = L; E.H = H;

  /* ---------- petits outils ---------- */
  u.el = function (tag, cls, txt, parent) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt != null) e.textContent = txt;
    if (parent) parent.appendChild(e);
    return e;
  };
  u.h = function (tag, cls, html, parent) { var e = u.el(tag, cls, null, parent); e.innerHTML = html; return e; };
  u.son = function (n) { try { if (LM.audio && LM.audio.jouer) LM.audio.jouer(n); } catch (e) {} };
  u.lire = function (ch, d) { try { if (LM.etat && LM.etat.lire) return LM.etat.lire(ch, d); } catch (e) {} return d; };
  u.ecrire = function (ch, v) { try { if (LM.etat && LM.etat.ecrire) LM.etat.ecrire(ch, v); } catch (e) {} };
  u.reduit = function () { return !!u.lire('options.animationsReduites', false); };
  u.notion = function (id) {
    var n = null;
    try { n = LM.savoir && LM.savoir.notion && LM.savoir.notion(id); } catch (e) {}
    if (n && n.terme) return n;
    return E.repli[id] || { id: id, terme: String(id).replace(/^c\d+-/, '').replace(/-/g, ' '), definition: '', exemple: '' };
  };
  u.reussi = function (id) { try { if (LM.savoir && LM.savoir.reussi) LM.savoir.reussi(id); } catch (e) {} };
  u.rate = function (id) { try { if (LM.savoir && LM.savoir.rate) LM.savoir.rate(id); } catch (e) {} };
  u.melanger = function (a) {
    var b = a.slice(), i, j, t;
    for (i = b.length - 1; i > 0; i--) { j = Math.floor(Math.random() * (i + 1)); t = b[i]; b[i] = b[j]; b[j] = t; }
    return b;
  };
  u.attendre = function (ms, f) { return setTimeout(f, u.reduit() ? Math.min(ms, 60) : ms); };
  u.pause = function (ms) { return new Promise(function (r) { u.attendre(ms, r); }); };

  /* infobulle de mot du cours */
  var tipEl = null;
  u.tip = function (cible, ids) {
    cible.addEventListener('mouseenter', function (ev) {
      var n = u.notion(ids);
      if (!tipEl) { tipEl = u.el('div', 'en-tip'); document.body.appendChild(tipEl); }
      tipEl.innerHTML = '';
      u.el('b', '', n.terme, tipEl);
      u.el('span', '', ' : ' + (n.definition || ''), tipEl);
      tipEl.style.display = 'block';
      var r = cible.getBoundingClientRect();
      tipEl.style.left = Math.max(8, Math.min(window.innerWidth - 350, r.left)) + 'px';
      var top = r.bottom + 8; if (top + 130 > window.innerHeight) top = r.top - 120;
      tipEl.style.top = Math.max(8, top) + 'px';
    });
    cible.addEventListener('mouseleave', function () { if (tipEl) tipEl.style.display = 'none'; });
  };
  u.chips = function (parent, ids) {
    if (!ids || !ids.length) return null;
    var w = u.el('div', 'en-chips', null, parent);
    ids.forEach(function (id) { var c = u.el('span', 'en-chip', u.notion(id).terme, w); u.tip(c, id); });
    return w;
  };
  u.definition = function (id) { var n = u.notion(id); return n.definition ? '« ' + n.terme + ' » : ' + n.definition : ''; };

  /* glisser-déposer (pointeurs) : un clic simple appelle o.clic */
  u.glisser = function (elem, o) {
    elem.addEventListener('pointerdown', function (ev) {
      if (ev.button > 0) return;
      if (o.actif && !o.actif()) return;
      var x0 = ev.clientX, y0 = ev.clientY, bouge = false, ghost = null, r0 = elem.getBoundingClientRect();
      function mv(e) {
        if (!bouge && Math.abs(e.clientX - x0) + Math.abs(e.clientY - y0) > 6) {
          bouge = true;
          if (o.debut) { var g = o.debut(e, ghost); if (g === false) { bouge = false; return; } }
          if (o.fantome !== false) {
            ghost = elem.cloneNode(true); ghost.classList.add('glisse'); ghost.style.width = r0.width + 'px';
            document.body.appendChild(ghost); elem.classList.add('fant');
          }
        }
        if (bouge) {
          if (ghost) { ghost.style.left = (e.clientX - r0.width / 2) + 'px'; ghost.style.top = (e.clientY - 20) + 'px'; }
          if (o.bouge) o.bouge(e);
        }
      }
      function up(e) {
        document.removeEventListener('pointermove', mv); document.removeEventListener('pointerup', up);
        if (ghost) { ghost.remove(); elem.classList.remove('fant'); }
        if (bouge) { if (o.fin) { if (ghost) ghost.style.display = 'none'; o.fin(e, document.elementFromPoint(e.clientX, e.clientY)); } }
        else if (o.clic) o.clic(e);
      }
      document.addEventListener('pointermove', mv); document.addEventListener('pointerup', up);
      ev.preventDefault();
    });
  };

  /* chemin « fil » entre deux points (dans le repère de l'élément svg) */
  u.chemin = function (x1, y1, x2, y2, mou) {
    var dx = Math.max(60, Math.abs(x2 - x1) * 0.45), sag = (mou == null ? 30 : mou);
    return 'M' + x1 + ' ' + y1 + ' C' + (x1 + dx) + ' ' + (y1 + sag) + ',' + (x2 - dx) + ' ' + (y2 + sag) + ',' + x2 + ' ' + y2;
  };
  u.NS = 'http://www.w3.org/2000/svg';
  u.svg = function (tag, attrs, parent) {
    var e = document.createElementNS(u.NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e); return e;
  };
  u.dessinerFil = function (path) {   // animation de tracé
    if (u.reduit()) return;
    var l = path.getTotalLength ? path.getTotalLength() : 400;
    path.style.strokeDasharray = l; path.style.strokeDashoffset = l;
    path.getBoundingClientRect();
    path.style.transition = 'stroke-dashoffset .5s ease-out'; path.style.strokeDashoffset = 0;
    setTimeout(function () { path.style.strokeDasharray = ''; path.style.transition = ''; }, 600);
  };

  /* ---------- BOULON : le robot qui parle ---------- */
  u.creerBoulon = function (parent) {
    var racine = u.el('div', 'en-bas-boulon', null, parent);
    racine.style.display = 'contents';
    var svg = u.h('div', 'en-boulon',
      '<svg viewBox="0 0 80 80" width="70" height="70"><line x1="40" y1="6" x2="40" y2="16" stroke="#35e0ff" stroke-width="3"/><circle cx="40" cy="6" r="4" fill="#ff8a3d"/>' +
      '<rect x="12" y="16" width="56" height="44" rx="12" fill="#1b3555" stroke="#35e0ff" stroke-width="3"/>' +
      '<g class="yeux"><rect class="oeil" x="23" y="30" width="12" height="12" rx="3" fill="#3dff9a"/><rect class="oeil" x="45" y="30" width="12" height="12" rx="3" fill="#3dff9a"/></g>' +
      '<path class="bouche" d="M28 51 Q40 56 52 51" fill="none" stroke="#35e0ff" stroke-width="3" stroke-linecap="round"/>' +
      '<rect x="4" y="30" width="8" height="14" rx="3" fill="#ff8a3d"/><rect x="68" y="30" width="8" height="14" rx="3" fill="#ff8a3d"/>' +
      '<rect x="26" y="62" width="28" height="10" rx="3" fill="#10233f" stroke="#35e0ff" stroke-width="2"/></svg>', racine);
    var bulle = u.el('div', 'en-bulle', null, racine);
    u.el('span', 'en-nom', 'BOULON', bulle);
    var texte = u.el('span', 'en-texte', '', bulle);
    var timer = null, b = { el: racine, bulle: bulle };
    function humeur(h) {
      var yeux = svg.querySelectorAll('.oeil'), bo = svg.querySelector('.bouche');
      var col = h === 'triste' ? '#ff4d5e' : h === 'pense' ? '#ffd23d' : '#3dff9a';
      for (var i = 0; i < yeux.length; i++) { yeux[i].setAttribute('fill', col); yeux[i].setAttribute('height', h === 'content' ? 6 : 12); yeux[i].setAttribute('y', h === 'content' ? 36 : 30); }
      bo.setAttribute('d', h === 'triste' ? 'M28 55 Q40 48 52 55' : h === 'content' ? 'M26 49 Q40 62 54 49' : 'M28 51 Q40 56 52 51');
    }
    b.dire = function (txt, opt) {
      opt = opt || {};
      clearInterval(timer);
      humeur(opt.humeur || 'normal');
      bulle.className = 'en-bulle' + (opt.humeur === 'triste' ? ' erreur' : opt.humeur === 'content' ? ' ok' : '');
      texte.textContent = '';
      var n = txt.length, t0 = Date.now();
      svg.classList.add('parle');
      if (u.reduit()) { texte.textContent = txt; svg.classList.remove('parle'); return; }
      timer = setInterval(function () {
        var i = Math.min(n, Math.ceil((Date.now() - t0) / 14)); texte.textContent = txt.slice(0, i);
        if (i >= n) { clearInterval(timer); svg.classList.remove('parle'); }
      }, 30);
      if (opt.son !== false) u.son('clic');
    };
    b.detruire = function () { clearInterval(timer); };
    return b;
  };

  /* =========================================================
     DESSINS DES OBJETS (style plan technique)
     ========================================================= */
  function arrondi(c, x, y, w, h, r) {
    c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
  }
  E.arrondi = arrondi;
  var D = E.dessins;
  D.caisse = function (c, o, t) {
    var g = c.createLinearGradient(o.x, o.y, o.x, o.y + o.h); g.addColorStop(0, '#2a4a76'); g.addColorStop(1, '#16294a');
    c.fillStyle = g; c.strokeStyle = '#ff8a3d'; c.lineWidth = 3; arrondi(c, o.x, o.y, o.w, o.h, 4); c.fill(); c.stroke();
    c.lineWidth = 1.5; c.strokeStyle = '#ff8a3d99'; c.beginPath(); c.moveTo(o.x + 6, o.y + 6); c.lineTo(o.x + o.w - 6, o.y + o.h - 6); c.moveTo(o.x + o.w - 6, o.y + 6); c.lineTo(o.x + 6, o.y + o.h - 6); c.stroke();
    if (o.etiquette) {
      c.fillStyle = '#f2e6a8'; c.fillRect(o.x + o.w / 2 - 30, o.y + o.h / 2 - 13, 60, 26);
      c.fillStyle = '#3b2c0a'; c.font = 'bold 15px ui-monospace,monospace'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(o.etiquette, o.x + o.w / 2, o.y + o.h / 2 + 1);
    }
  };
  D.tige = function (c, o, t) {
    var x = o.x, y = o.y, w = o.w, dy = (o.pliure || 0) * (o.h || 100), ep = o.epaisseur || 12;
    // fixation au mur
    c.fillStyle = '#16294a'; c.strokeStyle = '#35e0ff'; c.lineWidth = 2; arrondi(c, x - 26, y - 34, 26, 68 + ep, 4); c.fill(); c.stroke();
    c.fillStyle = '#ff8a3d'; [-22, 22 + ep].forEach(function (d) { c.beginPath(); c.arc(x - 13, y + d, 4.5, 0, 6.3); c.fill(); });
    var osc = o.vibre ? Math.sin(t * 9) * 3 : 0;
    c.lineCap = 'round';
    c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x + w * 0.45, y, x + w * 0.8, y + dy * 0.3 + osc, x + w, y + dy + osc);
    c.strokeStyle = '#0a1426'; c.lineWidth = ep + 6; c.stroke();
    c.strokeStyle = o.couleur || '#8fa6c4'; c.lineWidth = ep; c.stroke();
    c.strokeStyle = '#ffffff55'; c.lineWidth = 3; c.stroke();
    c.lineCap = 'butt';
    if (o.etiquette) {
      var ex = x + w * 0.3, ey = y + dy * 0.05 + ep / 2 + 4;
      c.save(); c.translate(ex, ey); c.fillStyle = '#f2e6a8'; c.fillRect(-4, 0, 82, 22); c.fillStyle = '#3b2c0a'; c.font = 'bold 13px ui-monospace,monospace'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(o.etiquette, 1, 11); c.restore();
    }
  };
  D.tapis = function (c, o, t) {
    c.fillStyle = '#0d1b30'; c.strokeStyle = '#35e0ff'; c.lineWidth = 2; arrondi(c, o.x, o.y, o.w, o.h, o.h / 2); c.fill(); c.stroke();
    c.strokeStyle = '#2b6ea6'; c.lineWidth = 4; c.setLineDash([14, 12]); c.lineDashOffset = -t * 40; c.beginPath(); c.moveTo(o.x + o.h / 2, o.y + o.h / 2); c.lineTo(o.x + o.w - o.h / 2, o.y + o.h / 2); c.stroke(); c.setLineDash([]);
    [o.x + o.h / 2, o.x + o.w - o.h / 2].forEach(function (cx) {
      c.fillStyle = '#16294a'; c.strokeStyle = '#ff8a3d'; c.beginPath(); c.arc(cx, o.y + o.h / 2, o.h / 2 - 6, 0, 6.3); c.fill(); c.stroke();
      c.beginPath(); c.moveTo(cx, o.y + o.h / 2); c.lineTo(cx + Math.cos(t * 3) * (o.h / 2 - 8), o.y + o.h / 2 + Math.sin(t * 3) * (o.h / 2 - 8)); c.stroke();
    });
  };
  D.bidon = function (c, o) {
    var g = c.createLinearGradient(o.x, 0, o.x + o.w, 0); g.addColorStop(0, '#1f4a30'); g.addColorStop(.5, '#2f7a4d'); g.addColorStop(1, '#173a26');
    c.fillStyle = g; c.strokeStyle = '#3dff9a'; c.lineWidth = 2; arrondi(c, o.x, o.y, o.w, o.h, 8); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(o.x, o.y + o.h * .3); c.lineTo(o.x + o.w, o.y + o.h * .3); c.moveTo(o.x, o.y + o.h * .7); c.lineTo(o.x + o.w, o.y + o.h * .7); c.stroke();
    c.fillStyle = '#e8f1ff'; c.font = 'bold 12px system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(o.etiquette || 'HUILE', o.x + o.w / 2, o.y + o.h / 2);
  };
  D.etabli = function (c, o) {
    c.fillStyle = '#16294a'; c.strokeStyle = '#35e0ff'; c.lineWidth = 2;
    c.fillRect(o.x, o.y, o.w, 12); c.strokeRect(o.x, o.y, o.w, 12);
    [o.x + 10, o.x + o.w - 22].forEach(function (lx) { c.fillRect(lx, o.y + 12, 12, o.h - 12); c.strokeRect(lx, o.y + 12, 12, o.h - 12); });
    c.beginPath(); c.moveTo(o.x + 22, o.y + 24); c.lineTo(o.x + o.w - 22, o.y + o.h - 8); c.strokeStyle = '#35e0ff55'; c.stroke();
  };
  D.carnet = function (c, o, t) {
    c.save(); c.translate(o.x + o.w / 2, o.y + o.h / 2); c.rotate(-0.08);
    c.fillStyle = '#e9dcb8'; c.strokeStyle = '#6b5a33'; c.lineWidth = 2; c.fillRect(-o.w / 2, -o.h / 2, o.w, o.h); c.strokeRect(-o.w / 2, -o.h / 2, o.w, o.h);
    c.strokeStyle = '#6b5a33'; c.beginPath(); c.moveTo(0, -o.h / 2); c.lineTo(0, o.h / 2); c.stroke();
    c.strokeStyle = '#8a7a55'; c.lineWidth = 1;
    for (var i = 0; i < 5; i++) { var yy = -o.h / 2 + 10 + i * (o.h - 16) / 5; c.beginPath(); c.moveTo(-o.w / 2 + 6, yy); c.lineTo(-6, yy); c.moveTo(6, yy); c.lineTo(o.w / 2 - 6, yy); c.stroke(); }
    c.restore();
  };
  D.lampe = function (c, o, t) {
    var sw = Math.sin(t * 1.3) * 0.04;
    c.save(); c.translate(o.x + o.w / 2, o.y); c.rotate(sw);
    c.strokeStyle = '#35e0ff'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, -200); c.lineTo(0, 0); c.stroke();
    c.fillStyle = '#16294a'; c.beginPath(); c.moveTo(-o.w / 2, o.h); c.lineTo(-8, 0); c.lineTo(8, 0); c.lineTo(o.w / 2, o.h); c.closePath(); c.fill(); c.stroke();
    var g = c.createRadialGradient(0, o.h + 10, 4, 0, o.h + 60, 130); g.addColorStop(0, 'rgba(255,210,61,.45)'); g.addColorStop(1, 'rgba(255,210,61,0)');
    c.fillStyle = g; c.beginPath(); c.moveTo(-o.w / 2, o.h); c.lineTo(-130, o.h + 220); c.lineTo(130, o.h + 220); c.lineTo(o.w / 2, o.h); c.fill();
    c.fillStyle = '#ffd23d'; c.beginPath(); c.arc(0, o.h, 8, 0, 6.3); c.fill();
    c.restore();
  };
  D.engrenage = function (c, o, t) {
    var r = Math.min(o.w, o.h) / 2, n = o.dents || 10, cx = o.x + o.w / 2, cy = o.y + o.h / 2;
    c.save(); c.translate(cx, cy); c.rotate(t * (o.vitesse || .6) * (o.sens || 1));
    c.beginPath();
    for (var i = 0; i < n * 2; i++) { var a = i * Math.PI / n, rr = i % 2 ? r * .82 : r; c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
    c.closePath(); c.fillStyle = '#16294a'; c.strokeStyle = '#35e0ff'; c.lineWidth = 2; c.fill(); c.stroke();
    c.beginPath(); c.arc(0, 0, r * .3, 0, 6.3); c.stroke(); c.restore();
  };
  D.panneau = function (c, o) {
    c.fillStyle = '#1a1a10'; c.strokeStyle = '#ffd23d'; c.lineWidth = 3; arrondi(c, o.x, o.y, o.w, o.h, 6); c.fill(); c.stroke();
    c.fillStyle = '#ffd23d'; c.font = 'bold ' + (o.taille || 16) + 'px system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle';
    String(o.texte || '').split('\n').forEach(function (l, i, a) { c.fillText(l, o.x + o.w / 2, o.y + o.h / 2 + (i - (a.length - 1) / 2) * ((o.taille || 16) + 4)); });
  };
  D.poteau = function (c, o) {
    c.fillStyle = '#16294a'; c.strokeStyle = '#35e0ff'; c.lineWidth = 2; c.fillRect(o.x, o.y, o.w, o.h); c.strokeRect(o.x, o.y, o.w, o.h);
    c.fillStyle = '#ff8a3d'; for (var i = 0; i < o.h / 40; i++) c.fillRect(o.x, o.y + i * 40 + 10, o.w, 8);
  };
  D.ressort = function (c, o, t) {
    c.strokeStyle = '#35e0ff'; c.lineWidth = 3; c.beginPath();
    var n = o.spires || 8; c.moveTo(o.x, o.y + o.h / 2);
    for (var i = 0; i <= n * 2; i++) c.lineTo(o.x + (o.w * i) / (n * 2), o.y + (i % 2 ? 0 : o.h));
    c.stroke();
  };
  D.libre = function (c, o, t, S) { if (typeof o.dessiner === 'function') o.dessiner(c, o, t, S); };

  E.fonds.plan = function (c, W, Hh, t, sc) {
    var g = c.createLinearGradient(0, 0, 0, Hh); g.addColorStop(0, '#0b1830'); g.addColorStop(1, '#0a1220');
    c.fillStyle = g; c.fillRect(0, 0, W, Hh);
    c.strokeStyle = 'rgba(53,224,255,.07)'; c.lineWidth = 1; c.beginPath();
    for (var x = 0; x <= W; x += 40) { c.moveTo(x, 0); c.lineTo(x, Hh); }
    for (var y = 0; y <= Hh; y += 40) { c.moveTo(0, y); c.lineTo(W, y); }
    c.stroke();
    c.strokeStyle = 'rgba(53,224,255,.14)'; c.beginPath();
    for (x = 0; x <= W; x += 200) { c.moveTo(x, 0); c.lineTo(x, Hh); }
    for (y = 0; y <= Hh; y += 200) { c.moveTo(0, y); c.lineTo(W, y); }
    c.stroke();
  };
  E.fonds.quai = function (c, W, Hh, t, sc) {
    E.fonds.plan(c, W, Hh, t, sc);
    var sol = sc.sol || 430;
    // porte du quai
    c.fillStyle = '#0d1b30'; c.strokeStyle = '#2b6ea6'; c.lineWidth = 3; c.fillRect(40, 70, 260, sol - 70); c.strokeRect(40, 70, 260, sol - 70);
    c.strokeStyle = '#2b6ea655'; c.lineWidth = 2; for (var y = 90; y < sol - 10; y += 26) { c.beginPath(); c.moveTo(48, y); c.lineTo(292, y); c.stroke(); }
    // tuyaux
    c.strokeStyle = '#2b6ea6'; c.lineWidth = 8; c.beginPath(); c.moveTo(330, 60); c.lineTo(920, 60); c.moveTo(900, 60); c.lineTo(900, 200); c.stroke();
    c.strokeStyle = '#35e0ff44'; c.lineWidth = 2; c.beginPath(); c.moveTo(330, 57); c.lineTo(920, 57); c.stroke();
    // sol
    var gs = c.createLinearGradient(0, sol, 0, Hh); gs.addColorStop(0, '#13243e'); gs.addColorStop(1, '#070d18');
    c.fillStyle = gs; c.fillRect(0, sol, W, Hh - sol);
    c.strokeStyle = '#35e0ff'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, sol); c.lineTo(W, sol); c.stroke();
    c.save(); c.beginPath(); c.rect(0, sol + 4, W, 14); c.clip();
    c.fillStyle = '#ffb02e'; for (var x = -40; x < W + 40; x += 50) { c.beginPath(); c.moveTo(x, sol + 18); c.lineTo(x + 25, sol + 4); c.lineTo(x + 50, sol + 4); c.lineTo(x + 25, sol + 18); c.fill(); }
    c.restore();
    c.fillStyle = 'rgba(159,179,207,.12)'; c.font = 'bold 54px system-ui'; c.textAlign = 'right'; c.textBaseline = 'alphabetic'; c.fillText('QUAI DE CHARGEMENT', W - 30, Hh - 30);
  };

  /* ---------- rendu d'une scène ---------- */
  // S : { survol:objet|indice, trouves:{id:true}, scanner:{x,y}|null, indices:[…], hints:bool, camera:{cx,cy,k} }
  E.rendreScene = function (c, scene, t, S) {
    S = S || {};
    c.save();
    (E.fonds[scene.fond] || E.fonds.plan)(c, L, H, t, scene);
    (scene.objets || []).forEach(function (o) {
      c.save();
      if (S.survol && S.survol.obj === o) { c.shadowColor = '#35e0ff'; c.shadowBlur = 18; }
      var f = D[o.dessin || o.type]; if (f) f(c, o, t, S);
      c.restore();
    });
    // marqueurs des indices trouvés et indices (rappels)
    (S.indices || []).forEach(function (ind) {
      var z = E.centre(ind.zone); if (!z) return;
      var trouve = S.trouves && S.trouves[ind.id];
      if (trouve) {
        c.save(); c.fillStyle = '#3dff9a'; c.strokeStyle = '#06121f'; c.lineWidth = 2; c.beginPath(); c.arc(z.hx, z.hy, 11, 0, 6.3); c.fill(); c.stroke();
        c.strokeStyle = '#06121f'; c.lineWidth = 3; c.beginPath(); c.moveTo(z.hx - 5, z.hy); c.lineTo(z.hx - 1, z.hy + 4); c.lineTo(z.hx + 6, z.hy - 4); c.stroke(); c.restore();
      } else if (S.hints && (!ind.scanner || S.scanner)) {
        var p = (t * 1.6) % 1; c.save(); c.strokeStyle = 'rgba(255,210,61,' + (1 - p) + ')'; c.lineWidth = 3;
        c.beginPath(); c.arc(z.cx, z.cy, z.r * (0.6 + p * 0.9), 0, 6.3); c.stroke(); c.restore();
      }
    });
    // étiquette de survol
    if (S.survol && S.survol.nom && !S.camera && !S.scanner) {
      c.save(); c.font = 'bold 15px system-ui'; var w = c.measureText(S.survol.nom).width + 22, px = Math.min(L - w - 8, Math.max(8, S.survol.px - w / 2)), py = Math.max(8, S.survol.py - 36);
      c.fillStyle = '#06101cee'; c.strokeStyle = '#35e0ff'; c.lineWidth = 2; arrondi(c, px, py, w, 28, 8); c.fill(); c.stroke();
      c.fillStyle = '#e8f1ff'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(S.survol.nom, px + 11, py + 15); c.restore();
    }
    // scanner
    if (S.scanner && !S.camera) E.dessinerScanner(c, scene, t, S);
    c.restore();
  };
  // centre et rayon d'une zone {x,y,r} ou {x,y,w,h}
  E.centre = function (z) {
    if (!z) return null;
    if (z.r) return { cx: z.x, cy: z.y, r: z.r, hx: z.x + z.r * .7, hy: z.y - z.r * .7 };
    return { cx: z.x + z.w / 2, cy: z.y + z.h / 2, r: Math.max(z.w, z.h) / 2, hx: z.x + z.w - 4, hy: z.y + 4 };
  };
  E.dans = function (z, x, y) {
    if (!z) return false;
    if (z.r) { var dx = x - z.x, dy = y - z.y; return dx * dx + dy * dy <= z.r * z.r; }
    return x >= z.x && x <= z.x + z.w && y >= z.y && y <= z.y + z.h;
  };
  E.fleche = function (c, x1, y1, x2, y2, col, ep) {
    var a = Math.atan2(y2 - y1, x2 - x1), tete = 12 + (ep || 4);
    c.save(); c.strokeStyle = col; c.fillStyle = col; c.lineWidth = ep || 4; c.lineCap = 'round'; c.shadowColor = col; c.shadowBlur = 10;
    c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2 - Math.cos(a) * tete * .6, y2 - Math.sin(a) * tete * .6); c.stroke();
    c.beginPath(); c.moveTo(x2, y2); c.lineTo(x2 - Math.cos(a - .45) * tete, y2 - Math.sin(a - .45) * tete); c.lineTo(x2 - Math.cos(a + .45) * tete, y2 - Math.sin(a + .45) * tete); c.closePath(); c.fill();
    c.restore();
  };
  E.dessinerScanner = function (c, scene, t, S) {
    var sc = S.scanner;
    c.save(); c.fillStyle = 'rgba(2,10,22,.5)'; c.beginPath(); c.rect(0, 0, L, H); c.arc(sc.x, sc.y, 110, 0, 6.3, true); c.fill('evenodd');
    c.strokeStyle = '#35e0ff'; c.lineWidth = 3; c.shadowColor = '#35e0ff'; c.shadowBlur = 16; c.beginPath(); c.arc(sc.x, sc.y, 110, 0, 6.3); c.stroke();
    c.lineWidth = 1.5; c.beginPath(); c.moveTo(sc.x - 125, sc.y); c.lineTo(sc.x - 95, sc.y); c.moveTo(sc.x + 95, sc.y); c.lineTo(sc.x + 125, sc.y); c.moveTo(sc.x, sc.y - 125); c.lineTo(sc.x, sc.y - 95); c.moveTo(sc.x, sc.y + 95); c.lineTo(sc.x, sc.y + 125); c.stroke();
    c.save(); c.beginPath(); c.arc(sc.x, sc.y, 108, 0, 6.3); c.clip(); c.fillStyle = 'rgba(53,224,255,.1)'; c.fillRect(sc.x - 110, sc.y - 110 + ((t * 120) % 220), 220, 4); c.restore();
    c.restore();
    // flèches de forces des objets dans le cercle
    (scene.objets || []).forEach(function (o) {
      if (!o.forces) return;
      o.forces.forEach(function (f) {
        var fx = o.x + f.x, fy = o.y + f.y;
        var qx = Math.max(o.x, Math.min(sc.x, o.x + o.w)), qy = Math.max(o.y, Math.min(sc.y, o.y + (o.hit || o.h)));
        if (Math.hypot(qx - sc.x, qy - sc.y) > 105) return;
        var k = 1 + Math.sin(t * 5) * .06, col = f.couleur || '#ff4d5e';
        E.fleche(c, fx, fy, fx + f.dx * k, fy + f.dy * k, col, 5);
        c.save(); c.font = 'bold 14px system-ui'; c.fillStyle = col; c.textAlign = 'center'; c.fillText(f.nom || '', fx + f.dx * .5 + (f.dx ? 0 : 38), fy + f.dy * .5 + (f.dy ? 0 : -8)); c.restore();
      });
    });
  };

  /* =========================================================
     LA FOUILLE
     ========================================================= */
  E.fouille = {
    // conteneur : élément à remplir ; panne : données ; ctx : { boulon, surFin(trouves), sansIndice, surErreur }
    creer: function (conteneur, panne, ctx) {
      var sc = panne.scene, indices = panne.indices || [];
      var trouves = {}, ordre = [], survol = null, scan = false, scanPos = { x: -999, y: -999 }, hints = false, hintT = 0;
      var vue = u.el('div', 'en-vue en-fouille', null, conteneur);
      var col = u.el('div', 'en-scene-col', null, vue);
      var barre = u.el('div', 'en-barre', null, col);
      var bScan = u.el('button', 'en-btn', 'Scanner', barre); bScan.title = 'Le scanner montre les forces sur une pièce';
      var bHint = u.el('button', 'en-btn', 'Un indice ?', barre);
      if (ctx.sansIndice) {   // mode sans indice : le bouton reste visible mais éteint (pièces ×2)
        bHint.disabled = true; bHint.title = 'Mode sans indice : pas d’aide, pièces d’or ×2';
        var x2 = u.el('span', 'en-x2', '×2', barre); x2.title = 'Mode sans indice : pièces d’or ×2';
      }
      if (panne.sansScanner) bScan.style.display = 'none';
      var compte = u.el('div', 'en-compte', '', barre);
      var zone = u.el('div', 'en-scene-zone', null, col);
      var cadre = u.el('div', 'en-canvas-cadre', null, zone);
      var cv = u.el('canvas', '', null, cadre);
      var dpr = Math.min(2, window.devicePixelRatio || 1);
      cv.width = L * dpr; cv.height = H * dpr;
      var c = cv.getContext('2d');
      var inv = u.el('div', 'en-inv', null, vue);
      u.el('h3', '', 'Dossier d’indices', inv);
      var liste = u.el('div', 'en-inv-liste', null, inv);
      var vide = u.el('div', 'en-vide', 'Explore la scène : survole les objets et clique sur ce qui te semble louche.', liste);
      var total = indices.length, requis = panne.minimum != null ? panne.minimum : indices.filter(function (i) { return !i.leurre; }).length;

      function majCompte() { compte.textContent = 'INDICES ' + ordre.length + ' / ' + total + (requis < total ? ' · minimum ' + requis : ''); if (ctx.surCompte) ctx.surCompte(ordre.length, total, requis); }
      majCompte();

      function ajuster() {
        var r = zone.getBoundingClientRect(), w = r.width, h = r.height, k = Math.min(w / L, h / H);
        if (k > 0) { cadre.style.width = Math.floor(L * k) + 'px'; cadre.style.height = Math.floor(H * k) + 'px'; }
      }
      ajuster();
      var ro = window.ResizeObserver ? new ResizeObserver(ajuster) : null; if (ro) ro.observe(zone);
      window.addEventListener('resize', ajuster);

      function pos(ev) { var r = cv.getBoundingClientRect(); return { x: (ev.clientX - r.left) * L / r.width, y: (ev.clientY - r.top) * H / r.height }; }
      function chercher(p) {
        var i, ind;
        for (i = indices.length - 1; i >= 0; i--) {
          ind = indices[i];
          if (ind.scanner && !scan && !trouves[ind.id]) continue;
          if (E.dans(ind.zone, p.x, p.y)) return { ind: ind, nom: ind.nom, px: p.x, py: p.y };
        }
        var os = sc.objets || [];
        for (i = os.length - 1; i >= 0; i--) {
          var o = os[i]; if (!o.nom && !o.remarque) continue;
          if (p.x >= o.x - 4 && p.x <= o.x + o.w + 4 && p.y >= o.y - 4 && p.y <= o.y + (o.hit || o.h) + 4) return { obj: o, nom: o.nom, px: p.x, py: p.y };
        }
        return null;
      }
      cv.addEventListener('mousemove', function (ev) {
        var p = pos(ev); scanPos = p; survol = chercher(p);
        cv.style.cursor = scan ? 'none' : (survol && (survol.ind || survol.obj.remarque) ? 'pointer' : 'default');
      });
      cv.addEventListener('mouseleave', function () { survol = null; scanPos = { x: -999, y: -999 }; });
      cv.addEventListener('click', function (ev) {
        var p = pos(ev), s = chercher(p);
        if (s && s.ind) {
          if (s.ind.scanner && !scan && !trouves[s.ind.id]) return;
          ouvrirZoom(s.ind);
        } else if (s && s.obj && s.obj.remarque) {
          ctx.boulon.dire(s.obj.remarque);
        } else if (scan) {
          ctx.boulon.dire('Le scanner ne détecte rien d’intéressant ici. Essaie sur une pièce qui supporte un effort.', { humeur: 'pense' });
        }
      });

      bScan.addEventListener('click', function () {
        scan = !scan; bScan.classList.toggle('actif', scan); cadre.classList.toggle('scan', scan); u.son(scan ? 'vrrr' : 'clic');
        if (scan) ctx.boulon.dire('Scanner activé. Promène le cercle sur les pièces : les forces apparaissent en flèches. Clique quand quelque chose t’interpelle.');
        else ctx.boulon.dire('Scanner éteint.');
      });
      bHint.addEventListener('click', function () {
        if (ctx.sansIndice) return;
        hints = true; hintT = 4; if (ctx.surIndice) ctx.surIndice();
        u.son('dzing'); ctx.boulon.dire('Regarde les cercles jaunes. Certains indices ne se montrent qu’au scanner.', { humeur: 'pense' });
      });

      /* ----- zoom avec loupe ----- */
      var zoomOuvert = null;
      function ouvrirZoom(ind) {
        if (zoomOuvert) return;
        u.son('page');
        var voile = u.el('div', 'en-voile', null, vue), box = u.el('div', 'en-zoom', null, voile);
        zoomOuvert = voile;
        var ZW = 600, ZH = 337;
        var z = u.el('canvas', '', null, box); z.width = ZW; z.height = ZH;
        var zc = z.getContext('2d');
        var tx = u.el('div', 'en-zoom-txt', null, box);
        u.el('h2', '', ind.titre || ind.nom || 'Indice', tx);
        var corps = u.el('p', ind.type === 'carnet' ? 'en-page' : '', ind.texte || '', tx);
        if (ind.boulonZoom) u.el('p', '', '', tx).innerHTML = '';
        // (pas de puces de notions ici : règle §9, elles arrivent dans le tableau après la validation)
        var btns = u.el('div', 'en-btns', null, tx);
        var deja = !!trouves[ind.id];
        var bOk = u.el('button', 'en-btn principal', deja ? 'Fermer' : 'Ajouter au dossier', btns);
        var cz = E.centre(ind.zone), niv = (ind.zoom && ind.zoom.niveau) || 3.2, t0 = performance.now(), raf = 0, ferme = false;
        function boucle(now) {
          if (ferme) return;
          var d = u.reduit() ? 1 : Math.max(0, Math.min(1, (now - t0) / 900)), e = 1 - Math.pow(1 - d, 3), tt = now / 1000;
          var s = 1 + (niv - 1) * e, k = ZW / L;
          zc.setTransform(1, 0, 0, 1, 0, 0); zc.clearRect(0, 0, ZW, ZH);
          zc.save(); zc.translate(ZW / 2, ZH / 2); zc.scale(k * s, k * s);
          var ox = (L / 2) + (cz.cx - L / 2) * e, oy = (H / 2) + (cz.cy - H / 2) * e;
          zc.translate(-ox, -oy);
          E.rendreScene(zc, sc, tt, { trouves: {}, camera: true, indices: [], forcesToutes: true });
          zc.restore();
          // loupe : zone sombre autour d'un cercle qui grandit et se centre
          var R = 40 + (Math.min(ZW, ZH) * 0.46 - 40) * e, wob = d < 1 ? 0 : Math.sin(tt * 2) * 3;
          zc.save(); zc.fillStyle = 'rgba(2,8,16,' + (0.72 * e) + ')'; zc.beginPath(); zc.rect(0, 0, ZW, ZH); zc.arc(ZW / 2, ZH / 2 + wob, R, 0, 6.3, true); zc.fill('evenodd');
          zc.strokeStyle = '#35e0ff'; zc.lineWidth = 5; zc.shadowColor = '#35e0ff'; zc.shadowBlur = 18; zc.beginPath(); zc.arc(ZW / 2, ZH / 2 + wob, R, 0, 6.3); zc.stroke();
          zc.strokeStyle = '#ff8a3d'; zc.lineWidth = 12; zc.lineCap = 'round'; zc.beginPath(); zc.moveTo(ZW / 2 + R * .72, ZH / 2 + R * .72 + wob); zc.lineTo(ZW / 2 + R * .72 + 46 * e, ZH / 2 + R * .72 + 46 * e + wob); zc.stroke();
          zc.restore();
          // flèches de forces de l'objet visé si indice "scanner"
          if (ind.scanner && d >= 1) {
            zc.save(); zc.translate(ZW / 2, ZH / 2); zc.scale(k * niv, k * niv); zc.translate(-cz.cx, -cz.cy);
            (sc.objets || []).forEach(function (o) { (o.forces || []).forEach(function (f) { E.fleche(zc, o.x + f.x, o.y + f.y, o.x + f.x + f.dx, o.y + f.y + f.dy, f.couleur || '#ff4d5e', 3); }); });
            zc.restore();
          }
          raf = requestAnimationFrame(boucle);
        }
        raf = requestAnimationFrame(boucle);
        function fermer() { ferme = true; cancelAnimationFrame(raf); voile.remove(); zoomOuvert = null; }
        bOk.addEventListener('click', function () {
          var r = bOk.getBoundingClientRect(); fermer();
          if (!trouves[ind.id]) { trouver(ind); }
        });
        voile.addEventListener('mousedown', function (e) { if (e.target === voile) fermer(); });
      }

      function trouver(ind, muet) {
        trouves[ind.id] = true; ordre.push(ind.id); vide.style.display = 'none';
        if (!muet) u.son('dzing');
        var carte = u.el('div', 'en-icarte' + (ind.leurre ? '' : ''), null, liste);
        u.el('b', '', ind.titre || ind.nom, carte);
        u.el('span', '', ind.resume || ind.texte, carte);
        carte.addEventListener('click', function () { ouvrirZoom(ind); });
        liste.scrollTop = liste.scrollHeight;
        majCompte();
        if (muet) return;
        if (ind.boulon) ctx.boulon.dire(ind.boulon, { humeur: 'pense' });
        else ctx.boulon.dire('Indice noté : « ' + (ind.titre || ind.nom) + ' ».');
        if (ctx.surTrouve) ctx.surTrouve(ind, ordre.length, requis);
      }

      /* ----- boucle de rendu ----- */
      var raf = 0, ancien = performance.now(), actif = true;
      function dessiner(now) {
        if (!actif) return;
        var dt = (now - ancien) / 1000; ancien = now; if (hintT > 0) { hintT -= dt; if (hintT <= 0) hints = false; }
        c.setTransform(dpr, 0, 0, dpr, 0, 0);
        var S = { survol: survol, trouves: trouves, indices: indices, hints: hints, scanner: scan ? scanPos : null };
        E.rendreScene(c, sc, now / 1000, S);
        raf = requestAnimationFrame(dessiner);
      }
      raf = requestAnimationFrame(dessiner);

      (ctx.deja || []).forEach(function (id) { indices.forEach(function (i) { if (i.id === id) trouver(i, true); }); });
      ctx.boulon.dire(ctx.deja && ctx.deja.length ? 'Te revoilà. Il te manque encore des indices ? Cherche ce que tu n\u2019as pas regardé.' : panne.remarqueDebut || 'Ouvre l’œil. Survole les objets, clique sur ce qui est louche. Et il y a le scanner pour voir ce que l’œil ne voit pas.');

      var api = {
        trouves: function () { return ordre.slice(); },
        requis: requis, total: total,
        detruire: function () { actif = false; cancelAnimationFrame(raf); window.removeEventListener('resize', ajuster); if (ro) ro.disconnect(); vue.remove(); },
        el: vue
      };
      return api;
    }
  };
})();
