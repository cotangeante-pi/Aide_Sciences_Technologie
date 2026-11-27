/* robot.js : BOULON, le robot de maintenance (dessin SVG + bulle qui s'écrit) (C1) */
window.LM = window.LM || {};
(function () {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg';
  var HUMEURS = ['neutre', 'content', 'surpris', 'ennuye', 'triste', 'malin'];

  function yeux(h) {
    var c = '#35e0ff', s = '';
    var arc = function (x, d) { return '<path d="M' + (x - 6) + ' ' + (47 + d) + ' Q' + x + ' ' + (38 - d) + ' ' + (x + 6) + ' ' + (47 + d) + '" stroke="' + c + '" stroke-width="3.5" fill="none" stroke-linecap="round"/>'; };
    if (h === 'content') s = arc(40, 0) + arc(60, 0);
    else if (h === 'surpris') s = '<circle cx="40" cy="44" r="7" fill="' + c + '"/><circle cx="60" cy="44" r="7" fill="' + c + '"/><circle cx="40" cy="44" r="2.5" fill="#07101e"/><circle cx="60" cy="44" r="2.5" fill="#07101e"/>';
    else if (h === 'ennuye') s = '<rect x="34" y="43" width="12" height="5" rx="2" fill="' + c + '"/><rect x="54" y="43" width="12" height="5" rx="2" fill="' + c + '"/><path d="M33 42h14M53 42h14" stroke="#35e0ff" stroke-width="1.5" opacity=".6"/>';
    else if (h === 'triste') s = '<rect x="35" y="41" width="10" height="9" rx="3" fill="' + c + '"/><rect x="55" y="41" width="10" height="9" rx="3" fill="' + c + '"/><path d="M33 37l14 4M67 37l-14 4" stroke="' + c + '" stroke-width="2.5" stroke-linecap="round"/>';
    else if (h === 'malin') s = '<rect x="35" y="39" width="10" height="11" rx="3" fill="' + c + '"/>' + arc(60, 0) + '<path d="M33 36l14-1" stroke="' + c + '" stroke-width="2.5" stroke-linecap="round"/>';
    else s = '<rect x="35" y="39" width="10" height="11" rx="3" fill="' + c + '"/><rect x="55" y="39" width="10" height="11" rx="3" fill="' + c + '"/>';
    return '<g class="bl-yeux">' + s + '</g>';
  }

  /* LM.robot.svg('content', 120) → élément <svg> de BOULON (taille = largeur en px, facultatif) */
  function svg(humeur, taille) {
    var h = HUMEURS.indexOf(humeur) >= 0 ? humeur : 'neutre';
    var s = document.createElementNS(NS, 'svg');
    s.setAttribute('viewBox', '0 0 100 124'); s.setAttribute('class', 'lm-boulon'); s.setAttribute('role', 'img');
    s.setAttribute('aria-label', 'BOULON, le robot de maintenance');
    if (taille) s.style.width = taille + 'px';
    s.innerHTML =
      '<ellipse cx="50" cy="118" rx="34" ry="4" fill="#000" opacity=".4"/>' +
      '<line x1="50" y1="9" x2="50" y2="22" stroke="#9fb3cf" stroke-width="3"/>' +
      '<circle class="bl-led" cx="50" cy="8" r="5" fill="#ff8a3d"/>' +
      '<rect x="19" y="22" width="62" height="48" rx="13" fill="#17304d" stroke="#35e0ff" stroke-width="2.5"/>' +
      '<rect x="27" y="30" width="46" height="30" rx="9" fill="#06101d" stroke="#2b6ea6" stroke-width="1.5"/>' +
      yeux(h) +
      '<path d="M45 55q5 3 10 0" stroke="#2b6ea6" stroke-width="1.5" fill="none" stroke-linecap="round"/>' +
      '<rect x="13" y="38" width="6" height="14" rx="3" fill="#2b6ea6"/><rect x="81" y="38" width="6" height="14" rx="3" fill="#2b6ea6"/>' +
      '<rect x="30" y="73" width="40" height="24" rx="6" fill="#12263f" stroke="#2b6ea6" stroke-width="2"/>' +
      '<polygon points="50,77 56,80.5 56,87.5 50,91 44,87.5 44,80.5" fill="#ff8a3d" stroke="#ffd23d" stroke-width="1"/><circle cx="50" cy="84" r="2.5" fill="#12263f"/>' +
      '<path d="M30 80q-12 4-13 16" stroke="#9fb3cf" stroke-width="4.5" fill="none" stroke-linecap="round"/>' +
      '<path d="M70 80q12 4 13 16" stroke="#9fb3cf" stroke-width="4.5" fill="none" stroke-linecap="round"/>' +
      '<circle cx="17" cy="98" r="4" fill="#ff8a3d"/><circle cx="83" cy="98" r="4" fill="#ff8a3d"/>' +
      '<rect x="22" y="100" width="56" height="15" rx="7.5" fill="#0e2a47" stroke="#35e0ff" stroke-width="2"/>' +
      '<circle cx="34" cy="107.5" r="4" fill="none" stroke="#9fb3cf" stroke-width="1.5"/><circle cx="50" cy="107.5" r="4" fill="none" stroke="#9fb3cf" stroke-width="1.5"/><circle cx="66" cy="107.5" r="4" fill="none" stroke="#9fb3cf" stroke-width="1.5"/>';
    return s;
  }

  var zone = null, minuteurFin = null, ecriture = null;

  function vider() {
    clearTimeout(minuteurFin);
    if (ecriture) { ecriture.terminer = function () {}; ecriture = null; }
    if (zone && zone.parentNode) zone.parentNode.removeChild(zone);
    zone = null;
  }

  /* LM.robot.dire('texte', { humeur, duree (ms, 0 = reste jusqu'au clic), position:'gauche'|'droite'|'haut', surFin }) */
  function dire(texte, opt) {
    opt = opt || {};
    vider();
    var z = LM.el('div', 'lm-robot' + (opt.position === 'droite' ? ' lm-droite' : '') + (opt.position === 'haut' ? ' lm-haut lm-droite' : ''));
    z.setAttribute('role', 'status');
    var corps = LM.el('div', 'lm-robot-corps');
    corps.appendChild(svg(opt.humeur));
    var bulle = LM.el('div', 'lm-bulle');
    bulle.appendChild(LM.el('span', 'lm-nom', 'BOULON'));
    var t = LM.el('span', 'lm-texte-bulle'); bulle.appendChild(t);
    var curs = LM.el('span', 'lm-curs'); bulle.appendChild(curs);
    z.appendChild(corps); z.appendChild(bulle);
    document.body.appendChild(z);
    zone = z;
    var fini = false;
    var e = LM.ui.ecrire(t, texte, {
      vitesse: 24,
      surFin: function () {
        fini = true; if (curs.parentNode) curs.parentNode.removeChild(curs);
        if (opt.surFin) opt.surFin();
        var d = opt.duree === undefined ? 2800 + texte.length * 55 : opt.duree;
        if (d > 0) minuteurFin = setTimeout(function () { if (zone === z) taire(); }, d);
      }
    });
    ecriture = e;
    bulle.addEventListener('click', function () { if (!fini) e.terminer(); else taire(); });
    return { fermer: function () { if (zone === z) taire(); }, element: z };
  }

  function taire() {
    if (!zone) return;
    var z = zone; zone = null; clearTimeout(minuteurFin); ecriture = null;
    z.classList.add('lm-parti');
    setTimeout(function () { if (z.parentNode) z.parentNode.removeChild(z); }, LM.animReduites() ? 0 : 320);
  }

  LM.robot = { svg: svg, dire: dire, taire: taire, humeurs: HUMEURS, actif: function () { return !!zone; } };
})();
