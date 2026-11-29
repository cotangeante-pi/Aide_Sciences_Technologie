/* ui.js : kit d'interface (C1) */
window.LM = window.LM || {};
(function () {
  'use strict';
  var el = LM.el;

  /* ---------- icônes SVG (viewBox 24, trait) ---------- */
  var ICONES = {
    jouer: 'M7 4l13 8-13 8z', continuer: 'M5 5l7 7-7 7M12 5l7 7-7 7',
    etabli: 'M2 10h20v3H2zM4.5 13v8M19.5 13v8M7 10V6h6v4M16 10V4M14 4h4',
    reglages: 'M12 8.5a3.5 3.5 0 100 7 3.5 3.5 0 000-7zM12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9L7 7M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1',
    info: 'M12 3a9 9 0 100 18 9 9 0 000-18zM12 11v6M12 7.5v.5', retour: 'M15 5l-7 7 7 7',
    corbeille: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6',
    son: 'M4 9v6h4l5 4V5L8 9zM16 9a4 4 0 010 6M18.5 6.5a8 8 0 010 11', muet: 'M4 9v6h4l5 4V5L8 9zM17 9l5 6M22 9l-5 6',
    ok: 'M4 12l5 5L20 6', livre: 'M4 5a2 2 0 012-2h13v16H6a2 2 0 00-2 2zM4 19V5',
    etoile: 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z',
    piece: 'M12 3a9 9 0 100 18 9 9 0 000-18zM12 7v10M9.5 9.5h4a1.5 1.5 0 010 3h-3a1.5 1.5 0 000 3h4',
    aide: 'M12 3a9 9 0 100 18 9 9 0 000-18zM9.5 9.5a2.5 2.5 0 115 0c0 2-2.5 2-2.5 4M12 17v.5',
    fermer: 'M5 5l14 14M19 5L5 19', cadenas: 'M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 017 0v3',
    alerte: 'M12 3L2 20h20zM12 10v5M12 17.5v.5', engrenage: 'M12 9a3 3 0 100 6 3 3 0 000-6zM10 2h4l.6 3 2 .9 2.6-1.7 2.8 2.8-1.7 2.6.9 2 3 .6v4l-3 .6-.9 2 1.7 2.6-2.8 2.8-2.6-1.7-2 .9-.6 3h-4l-.6-3-2-.9-2.6 1.7-2.8-2.8 1.7-2.6-.9-2-3-.6v-4l3-.6.9-2-1.7-2.6 2.8-2.8 2.6 1.7 2-.9z',
    plus: 'M12 5v14M5 12h14', moins: 'M5 12h14', ensemble: 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5',
    trophee: 'M8 4h8v5a4 4 0 01-8 0zM8 6H4v1a3 3 0 003 3M16 6h4v1a3 3 0 01-3 3M12 13v4M8 20h8M9 17h6', eclair: 'M13 2L4 14h7l-1 8 9-12h-7z', chrono: 'M12 6a8 8 0 100 16 8 8 0 000-16zM12 10v5l3 2M9 2h6',
    maison: 'M3 11l9-8 9 8M5 10v10h14V10M10 20v-6h4v6', accueil: 'M3 11l9-8 9 8M5 10v10h14V10M10 20v-6h4v6'
  };
  var PLEINES = { jouer: 1 };
  /* LM.ui.icone('jouer') → élément <svg> (couleur = currentColor) */
  function icone(nom) {
    var ns = 'http://www.w3.org/2000/svg';
    var s = document.createElementNS(ns, 'svg');
    s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true');
    s.setAttribute('fill', PLEINES[nom] ? 'currentColor' : 'none');
    s.setAttribute('stroke', 'currentColor'); s.setAttribute('stroke-width', '2');
    s.setAttribute('stroke-linecap', 'round'); s.setAttribute('stroke-linejoin', 'round');
    var p = document.createElementNS(ns, 'path'); p.setAttribute('d', ICONES[nom] || ICONES.info);
    s.appendChild(p); return s;
  }

  function son(nom) { if (LM.audio) LM.audio.jouer(nom); }

  /* ---------- bouton ---------- */
  /* LM.ui.bouton('Jouer', fn, { style:'principal'|'danger'|'vert'|'discret', grand:true, icone:'jouer',
       iconeSeule:true, titre:'infobulle', son:'clic', desactive:true }) → <button> */
  function bouton(texte, action, opt) {
    opt = opt || {};
    var b = el('button', 'lm-btn'); b.type = 'button';
    if (opt.style) b.classList.add('lm-btn-' + opt.style);
    if (opt.grand) b.classList.add('lm-btn-grand');
    if (opt.icone) b.appendChild(icone(opt.icone));
    if (opt.iconeSeule) { b.classList.add('lm-btn-icone'); b.setAttribute('aria-label', texte); }
    else if (texte != null) b.appendChild(el('span', null, String(texte)));
    if (opt.desactive) b.disabled = true;
    if (opt.titre) infobulle(b, opt.titre);
    b.addEventListener('mouseenter', function () { if (!b.disabled) son('survol'); });
    b.addEventListener('click', function (e) {
      if (b.disabled) return;
      son(opt.son || (opt.style === 'danger' ? 'clic' : 'clic'));
      if (action) action(e);
    });
    return b;
  }

  /* ---------- fenêtre modale ---------- */
  var fenetresOuvertes = [];
  /* LM.ui.fenetre({ titre, contenu:(texte|Node), boutons:[{texte, action, style, icone, garder}], large, danger,
       fermable:true, surFermer }) → { element, corps, fermer() } ; un bouton ferme la fenêtre sauf garder:true */
  function fenetre(o) {
    o = o || {};
    var voile = el('div', 'lm-voile');
    var f = el('div', 'lm-fenetre' + (o.large ? ' lm-large' : '') + (o.danger ? ' lm-danger' : ''));
    f.setAttribute('role', 'dialog'); f.setAttribute('aria-modal', 'true');
    var tete = el('div', 'lm-fenetre-tete');
    tete.appendChild(el('h2', 'lm-titre', o.titre || ''));
    var corps = el('div', 'lm-fenetre-corps');
    var ferme = false;
    var api = { element: f, corps: corps, voile: voile };
    api.fermer = function () {
      if (ferme) return; ferme = true;
      fenetresOuvertes = fenetresOuvertes.filter(function (x) { return x !== api; });
      document.removeEventListener('keydown', clavier, true);
      voile.classList.add('lm-ferme');
      setTimeout(function () { if (voile.parentNode) voile.parentNode.removeChild(voile); }, LM.animReduites() ? 0 : 180);
      if (o.surFermer) o.surFermer();
      if (precedentFocus && precedentFocus.focus) { try { precedentFocus.focus(); } catch (e) {} }
    };
    if (o.fermable !== false) tete.appendChild(bouton('Fermer', api.fermer, { iconeSeule: true, icone: 'fermer', style: 'discret' }));
    f.appendChild(tete);
    if (typeof o.contenu === 'string') { var p = el('p', null, o.contenu); p.style.margin = '0'; corps.appendChild(p); }
    else if (o.contenu) corps.appendChild(o.contenu);
    f.appendChild(corps);
    if (o.boutons && o.boutons.length) {
      var pied = el('div', 'lm-fenetre-pied');
      o.boutons.forEach(function (d) {
        pied.appendChild(bouton(d.texte, function (e) { if (d.action) d.action(e); if (!d.garder) api.fermer(); }, { style: d.style, icone: d.icone }));
      });
      f.appendChild(pied);
    }
    voile.appendChild(f);
    var precedentFocus = document.activeElement;
    function clavier(e) {
      if (fenetresOuvertes[fenetresOuvertes.length - 1] !== api) return;
      if (e.key === 'Escape' && o.fermable !== false) { e.stopPropagation(); e.preventDefault(); api.fermer(); }
      if (e.key === 'Tab') { // garde le focus dans la fenêtre
        var cibles = f.querySelectorAll('button:not(:disabled), input, [tabindex="0"]');
        if (!cibles.length) return;
        var p0 = cibles[0], d0 = cibles[cibles.length - 1];
        if (e.shiftKey && document.activeElement === p0) { d0.focus(); e.preventDefault(); }
        else if (!e.shiftKey && document.activeElement === d0) { p0.focus(); e.preventDefault(); }
      }
    }
    document.addEventListener('keydown', clavier, true);
    if (o.fermable !== false) voile.addEventListener('mousedown', function (e) { if (e.target === voile) api.fermer(); });
    document.body.appendChild(voile);
    fenetresOuvertes.push(api);
    son('page');
    var premier = f.querySelector('.lm-fenetre-pied .lm-btn:last-child') || f.querySelector('.lm-btn');
    if (premier) setTimeout(function () { try { premier.focus({ preventScroll: true }); } catch (e) {} }, 30);
    return api;
  }

  /* LM.ui.confirmer({ titre, texte, oui:'Effacer', non:'Annuler', danger:true }, surOui, surNon) */
  function confirmer(o, surOui, surNon) {
    o = o || {};
    return fenetre({
      titre: o.titre || 'Confirmation', contenu: o.texte || '', danger: !!o.danger,
      boutons: [
        { texte: o.non || 'Annuler', style: 'discret', action: function () { if (surNon) surNon(); } },
        { texte: o.oui || 'Oui', style: o.danger ? 'danger' : 'principal', action: function () { if (surOui) surOui(); } }
      ]
    });
  }

  /* ---------- toast ---------- */
  var zoneToasts = null;
  /* LM.ui.toast('Pièce gagnée !', 'ok'|'erreur'|'succes'|'info', duréeMs) */
  function toast(texte, type, duree) {
    type = type || 'info';
    if (!zoneToasts) { zoneToasts = el('div', 'lm-toasts'); zoneToasts.setAttribute('role', 'status'); document.body.appendChild(zoneToasts); }
    var t = el('div', 'lm-toast lm-' + type);
    t.appendChild(icone(type === 'ok' ? 'ok' : type === 'erreur' ? 'alerte' : type === 'succes' ? 'etoile' : 'info'));
    t.appendChild(el('span', null, texte));
    zoneToasts.appendChild(t);
    while (zoneToasts.children.length > 4) zoneToasts.removeChild(zoneToasts.firstChild);
    son(type === 'erreur' ? 'erreur' : type === 'succes' ? 'dzing' : type === 'ok' ? 'ok' : 'tic');
    setTimeout(function () {
      t.classList.add('lm-sort');
      setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, 300);
    }, duree || 3200);
    return t;
  }

  /* ---------- infobulle ---------- */
  var bulleInfo = null;
  /* LM.ui.infobulle(element, 'texte' ou fonction→texte) */
  function infobulle(cible, texte) {
    function montrer(e) {
      var t = typeof texte === 'function' ? texte() : texte;
      if (!t) return;
      if (!bulleInfo) { bulleInfo = el('div', 'lm-infobulle'); bulleInfo.setAttribute('role', 'tooltip'); document.body.appendChild(bulleInfo); }
      bulleInfo.textContent = t; bulleInfo._cible = cible; bulleInfo.classList.add('lm-visible'); placer(e);
    }
    function placer(e) {
      if (!bulleInfo) return;
      var r = cible.getBoundingClientRect();
      var x = e && e.clientX != null && e.type === 'mousemove' ? e.clientX + 14 : r.left + r.width / 2 - bulleInfo.offsetWidth / 2;
      var y = e && e.clientX != null && e.type === 'mousemove' ? e.clientY + 18 : r.bottom + 8;
      x = Math.max(8, Math.min(x, window.innerWidth - bulleInfo.offsetWidth - 8));
      if (y + bulleInfo.offsetHeight > window.innerHeight - 8) y = (e && e.type === 'mousemove' ? e.clientY : r.top) - bulleInfo.offsetHeight - 10;
      bulleInfo.style.left = x + 'px'; bulleInfo.style.top = y + 'px';
    }
    function cacher() { if (bulleInfo) bulleInfo.classList.remove('lm-visible'); }
    cible.addEventListener('mouseenter', montrer);
    cible.addEventListener('mousemove', placer);
    cible.addEventListener('mouseleave', cacher);
    cible.addEventListener('focus', montrer);
    cible.addEventListener('blur', cacher);
    cible.addEventListener('click', cacher);
    return cible;
  }

  /* une infobulle ne doit jamais rester collée quand son élément disparaît (changement d'écran, fenêtre fermée) */
  function cacherInfobulle() { if (bulleInfo) bulleInfo.classList.remove('lm-visible'); }
  document.addEventListener('mousemove', function () { if (bulleInfo && bulleInfo.classList.contains('lm-visible') && bulleInfo._cible && !bulleInfo._cible.isConnected) cacherInfobulle(); }, true);
  if (LM.sur) LM.sur('ecran', cacherInfobulle);

  /* ---------- réglages ---------- */
  /* LM.ui.interrupteur(valeur, surChangement(bool)) → <button role=switch> */
  function interrupteur(valeur, surChangement, nom) {
    var b = el('button', 'lm-interrupteur'); b.type = 'button'; b.setAttribute('role', 'switch');
    if (nom) b.setAttribute('aria-label', nom);
    b.setAttribute('aria-checked', valeur ? 'true' : 'false');
    b.addEventListener('click', function () {
      var v = b.getAttribute('aria-checked') !== 'true';
      b.setAttribute('aria-checked', v ? 'true' : 'false');
      if (v) son('clic');
      if (surChangement) surChangement(v);
    });
    return b;
  }
  /* LM.ui.curseur(valeur0à1, surChangement(v), surRelache) → <input type=range> */
  function curseur(valeur, surChangement, surRelache, nom) {
    var i = el('input', 'lm-curseur'); i.type = 'range'; i.min = 0; i.max = 100; i.step = 1; i.value = Math.round(valeur * 100);
    if (nom) i.setAttribute('aria-label', nom);
    function maj() { i.style.setProperty('--p', i.value + '%'); }
    maj();
    i.addEventListener('input', function () { maj(); if (surChangement) surChangement(i.value / 100); });
    i.addEventListener('change', function () { if (surRelache) surRelache(i.value / 100); });
    return i;
  }
  /* LM.ui.choix([{valeur, texte}], valeurActuelle, surChangement(valeur)) → groupe de boutons exclusifs */
  function choix(options, actuel, surChangement) {
    var g = el('div', 'lm-choix'); g.setAttribute('role', 'group');
    options.forEach(function (o) {
      var b = el('button', null, o.texte); b.type = 'button';
      b.setAttribute('aria-pressed', o.valeur === actuel ? 'true' : 'false');
      b.addEventListener('click', function () {
        Array.prototype.forEach.call(g.children, function (x) { x.setAttribute('aria-pressed', 'false'); });
        b.setAttribute('aria-pressed', 'true'); son('clic');
        if (surChangement) surChangement(o.valeur);
      });
      g.appendChild(b);
    });
    return g;
  }
  /* LM.ui.ligneReglage('Titre', 'aide', controle) */
  function ligneReglage(titre, aide, controle) {
    var l = el('div', 'lm-ligne-reglage'), g = el('div');
    g.appendChild(el('div', 'lm-lib', titre));
    if (aide) g.appendChild(el('div', 'lm-aide', aide));
    l.appendChild(g); l.appendChild(controle);
    return l;
  }

  /* ---------- barre, panneau, carte ---------- */
  /* LM.ui.barre(0.4, {orange:true}) → <div class=lm-barre> ; barre.regler(0.7) pour animer */
  function barre(v, opt) {
    var b = el('div', 'lm-barre' + (opt && opt.orange ? ' lm-orange' : '')), s = el('span');
    b.appendChild(s);
    b.regler = function (x) { s.style.width = Math.round(Math.max(0, Math.min(1, x)) * 100) + '%'; b.setAttribute('aria-valuenow', Math.round(x * 100)); };
    b.setAttribute('role', 'progressbar');
    requestAnimationFrame(function () { b.regler(v || 0); });
    return b;
  }
  function panneau(titre, contenu) {
    var p = el('section', 'lm-panneau');
    if (titre) p.appendChild(el('h2', 'lm-titre', titre));
    if (contenu) { if (typeof contenu === 'string') p.appendChild(el('p', null, contenu)); else p.appendChild(contenu); }
    return p;
  }

  /* ---------- texte qui s'écrit ---------- */
  /* LM.ui.ecrire(element, 'texte', { vitesse:28 (ms/lettre), surFin }) → { terminer() } */
  function ecrire(cible, texte, opt) {
    opt = opt || {};
    var i = 0, vitesse = opt.vitesse || 26, fini = false, id = null;
    if (LM.animReduites()) { cible.textContent = texte; if (opt.surFin) opt.surFin(); return { terminer: function () {}, fini: true }; }
    cible.textContent = '';
    function pas() {
      if (fini) return;
      i++; cible.textContent = texte.slice(0, i);
      var c = texte.charAt(i - 1);
      if (c !== ' ' && i % 2 === 0) son('tic');
      if (i >= texte.length) { fini = true; if (opt.surFin) opt.surFin(); return; }
      id = setTimeout(pas, /[.!?…]/.test(c) ? vitesse * 7 : /[,;:]/.test(c) ? vitesse * 3 : vitesse);
    }
    pas();
    return { terminer: function () { if (fini) return; fini = true; clearTimeout(id); cible.textContent = texte; if (opt.surFin) opt.surFin(); } };
  }

  function secousse(cible) { cible.classList.remove('lm-secousse'); void cible.offsetWidth; cible.classList.add('lm-secousse'); }

  /* LM.ui.fond(racine) : ajoute le quadrillage de plan technique animé en arrière-plan d'un écran */
  function fond(racine) {
    var f = el('div', 'lm-fond'); racine.insertBefore(f, racine.firstChild);
    var b = el('div', 'lm-fond-balayage'); racine.insertBefore(b, f.nextSibling);
    return f;
  }

  LM.ui = {
    icone: icone, bouton: bouton, fenetre: fenetre, confirmer: confirmer, toast: toast, infobulle: infobulle,
    interrupteur: interrupteur, curseur: curseur, choix: choix, ligneReglage: ligneReglage,
    barre: barre, panneau: panneau, ecrire: ecrire, secousse: secousse, fond: fond,
    /* le robot est défini dans robot.js (chargé après) */
    robot: function (texte, opt) { return LM.robot ? LM.robot.dire(texte, opt) : null; },
    fenetresOuvertes: function () { return fenetresOuvertes.length; }
  };
})();
