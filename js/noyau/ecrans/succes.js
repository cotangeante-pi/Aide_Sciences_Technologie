/* succes.js : LM.succes (liste, déblocage, événements, notifications) + écran « succes » (C1) */
window.LM = window.LM || {};
(function () {
  'use strict';
  var el = LM.el, NS = 'http://www.w3.org/2000/svg';
  function lire(c, d) { return LM.etat.lire(c, d); }

  /* ---------- dessins des badges (viewBox 24, trait) ---------- */
  var G = {
    etincelle: 'M12 2l1.8 6.2L20 10l-6.2 1.8L12 18l-1.8-6.2L4 10l6.2-1.8zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z',
    etoile: 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z',
    engrenage: 'M12 8.5a3.5 3.5 0 100 7 3.5 3.5 0 000-7zM12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9L7 7M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1',
    piece: 'M12 3a9 9 0 100 18 9 9 0 000-18zM12 7v10M9.5 9.5h4a1.5 1.5 0 010 3h-3a1.5 1.5 0 000 3h4',
    livre: 'M4 5a2 2 0 012-2h13v16H6a2 2 0 00-2 2zM4 19V5M9 8h6M9 12h6',
    cadenas: 'M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 017 0v3M12 14.5v2.5',
    ok: 'M4 12l5 5L20 6', loupe: 'M10.5 4a6.5 6.5 0 100 13 6.5 6.5 0 000-13zM15.5 15.5L21 21M8 10.5l2 2 3.5-3.5',
    eclair: 'M13 2L4 14h7l-1 8 9-12h-7z', chrono: 'M12 6a8 8 0 100 16 8 8 0 000-16zM12 10v5l3 2M9 2h6',
    couronne: 'M3 18l2-10 5 5 2-8 2 8 5-5 2 10zM3 21h18', cible: 'M12 3a9 9 0 100 18 9 9 0 000-18zM12 7a5 5 0 100 10 5 5 0 000-10zM12 11a1 1 0 100 2 1 1 0 000-2z',
    ampoule: 'M9 18h6M10 21h4M12 3a6 6 0 00-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0012 3z',
    flamme: 'M12 2c1 4 5 6 5 11a5 5 0 01-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-4-1-6 1-10z',
    bouclier: 'M12 3l8 3v6c0 5-3.5 8-8 10-4.5-2-8-5-8-10V6zM9 12l2 2 4-4',
    fusee: 'M12 2c3 2 5 6 5 10l-2 3H9l-2-3c0-4 2-8 5-10zM9 15l-3 4 4-1M15 15l3 4-4-1M12 8a1.5 1.5 0 100 3 1.5 1.5 0 000-3z',
    trophee: 'M8 4h8v5a4 4 0 01-8 0zM8 6H4v1a3 3 0 003 3M16 6h4v1a3 3 0 01-3 3M12 13v4M8 20h8M9 17h6',
    palette: 'M12 3a9 9 0 100 18c1.5 0 2-1 1.5-2-.6-1.3.2-2.5 1.5-2.5H17a4 4 0 004-4c0-5-4-9.5-9-9.5zM7.5 11h.01M10 7h.01M15 7h.01',
    visage: 'M12 4a4 4 0 100 8 4 4 0 000-8zM4 21c0-4 4-6 8-6s8 2 8 6',
    oeil: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 100 6 3 3 0 000-6zM4 4l16 16',
    maison: 'M3 11l9-8 9 8M5 10v10h14V10M10 20v-6h4v6', cle: 'M14 7a4 4 0 11-1.5 3L4 18v3h3v-2h2v-2h2l1.7-1.7',
    coeur: 'M12 21s-8-5-8-11a4.5 4.5 0 018-2.8A4.5 4.5 0 0120 10c0 6-8 11-8 11z',
    cardan: 'M5 5l5 5M14 14l5 5M19 5l-5 5M10 14l-5 5M12 9l3 3-3 3-3-3z'
  };
  var CATEGORIES = [
    { id: 'enquete', nom: 'Enquête et réparation', couleur: '#35e0ff' },
    { id: 'etages', nom: 'Les étages', couleur: '#ff8a3d' },
    { id: 'cours', nom: 'Le cours', couleur: '#3dff9a' },
    { id: 'or', nom: 'Pièces d\'or', couleur: '#ffd23d' },
    { id: 'rangs', nom: 'Rangs', couleur: '#b48cff' },
    { id: 'divers', nom: 'Petites manies', couleur: '#ff5fc8' }
  ];
  function cat(id) { return CATEGORIES.filter(function (c) { return c.id === id; })[0] || CATEGORIES[0]; }

  /* ---------- contexte : tout ce qu'il faut savoir pour juger les succès « d'état » ---------- */
  function contexte() {
    var P = LM.profil, S = LM.savoir, c = { pannes: [], etagesRepares: 0, etagesSansErreur: 0, etagesEnOr: 0 };
    for (var n = 1; n <= 6; n++) {
      var ps = lire('etages.etage' + n + '.pannes', {}) || {}, ks = Object.keys(ps), e = P.etage(n);
      ks.forEach(function (k) { var x = ps[k] || {}; c.pannes.push({ etage: n, panne: k, etoiles: x.etoiles || 0, erreurs: x.erreurs || 0, temps: x.temps || 0 }); });
      if (e.repare) {
        c.etagesRepares++;
        if (ks.length && ks.every(function (k) { return !(ps[k] && ps[k].erreurs); })) c.etagesSansErreur++;
        if (ks.length && ks.every(function (k) { return ps[k] && ps[k].etoiles >= 3; })) c.etagesEnOr++;
      }
    }
    var st = P.stats(); c.etoiles = st.etoiles; c.temps = st.temps; c.nbPannes = c.pannes.length;
    c.orGagne = lire('profil.orGagne', 0) || 0; c.rang = P.rang().indice;
    c.fiches = st.fiches; c.fichesTotal = st.fichesTotal;
    c.maitrisees = 0; c.ch10 = [0, 0]; c.ch11 = [0, 0];
    if (S && S.notions) {
      S.notions.forEach(function (nn) {
        try { if (S.maitrise && S.maitrise(nn.id) >= 0.7) c.maitrisees++; } catch (e) {}
        var deb = !!(S.estDebloquee && S.estDebloquee(nn.id));
        if (nn.chapitre === 10) { c.ch10[1]++; if (deb) c.ch10[0]++; }
        if (nn.chapitre === 11) { c.ch11[1]++; if (deb) c.ch11[0]++; }
      });
    }
    var ses = lire('savoir.sessions', []) || []; if (!Array.isArray(ses)) ses = [];
    c.revisions = Math.max(lire('savoir.revisions', 0) || 0, ses.length);
    c.combo = ses.reduce(function (m, x) { return Math.max(m, (x && x.combo) || 0); }, 0);
    c.parfaite = ses.some(function (x) { return x && x.precision >= 100 && x.n >= 8; });
    return c;
  }
  function suivi(cur, max) { return [Math.min(cur, max), max]; }

  /* ---------- la liste des succès ---------- */
  /* ok(c) : jugé sur l'état ; suivi(c) : [courant, max] pour la barre ; sinon débloqué par signaler()/debloquer() */
  var DEFS = [
    { id: 'premiere-etincelle', nom: 'Première étincelle', desc: 'Répare ta toute première panne.', g: 'etincelle', c: 'enquete', niv: 1, ok: function (c) { return c.nbPannes >= 1; } },
    { id: 'premier-diagnostic', nom: 'Premier diagnostic sans erreur', desc: 'Termine une panne sans la moindre erreur. BOULON est vexé.', g: 'loupe', c: 'enquete', niv: 1, ok: function (c) { return c.pannes.some(function (p) { return p.erreurs === 0; }); } },
    { id: 'trois-etoiles', nom: 'Trois étoiles, zéro excuse', desc: 'Décroche 3 étoiles sur une panne.', g: 'etoile', c: 'enquete', niv: 1, ok: function (c) { return c.pannes.some(function (p) { return p.etoiles >= 3; }); } },
    { id: 'sans-filet', nom: 'Sans filet', desc: 'Répare une panne avec le mode sans indice allumé.', g: 'oeil', c: 'enquete', niv: 2 },
    { id: 'fouille-pure', nom: 'Fouille complète sans indice', desc: 'Répare une panne en mode sans indice avec 3 étoiles. Œil de lynx.', g: 'oeil', c: 'enquete', niv: 3 },
    { id: 'eclair-de-genie', nom: 'Éclair de génie', desc: 'Répare une panne en moins d\'une minute (avec au moins 2 étoiles).', g: 'eclair', c: 'enquete', niv: 2, ok: function (c) { return c.pannes.some(function (p) { return p.temps > 0 && p.temps < 60 && p.etoiles >= 2; }); } },
    { id: 'nouveau-record', nom: 'Nouveau record !', desc: 'Bats ton propre chrono sur une panne.', g: 'chrono', c: 'enquete', niv: 2 },
    { id: 'marathon', nom: 'Mécano endurant', desc: 'Cumule 30 minutes de réparation.', g: 'cle', c: 'enquete', niv: 2, ok: function (c) { return c.temps >= 1800; }, suivi: function (c) { return suivi(Math.round(c.temps / 60), 30); }, unite: 'min' },
    { id: 'un-etage', nom: 'Allume la lumière', desc: 'Répare ton premier étage.', g: 'ampoule', c: 'etages', niv: 1, ok: function (c) { return c.etagesRepares >= 1; }, suivi: function (c) { return suivi(c.etagesRepares, 1); } },
    { id: 'zero-rupture', nom: 'Zéro rupture sur un étage', desc: 'Répare un étage entier sans faire une seule erreur.', g: 'bouclier', c: 'etages', niv: 2, ok: function (c) { return c.etagesSansErreur >= 1; } },
    { id: 'etage-en-or', nom: 'Étage en or', desc: 'Obtiens 3 étoiles dans toutes les pannes d\'un même étage.', g: 'couronne', c: 'etages', niv: 3, ok: function (c) { return c.etagesEnOr >= 1; } },
    { id: 'trois-etages', nom: 'À mi-chemin', desc: 'Répare 3 étages. La moitié de La Machine ronronne.', g: 'engrenage', c: 'etages', niv: 2, ok: function (c) { return c.etagesRepares >= 3; }, suivi: function (c) { return suivi(c.etagesRepares, 3); } },
    { id: 'six-etages', nom: 'La Machine est réveillée', desc: 'Répare les six étages. La fête peut commencer !', g: 'fusee', c: 'etages', niv: 3, ok: function (c) { return c.etagesRepares >= 6; }, suivi: function (c) { return suivi(c.etagesRepares, 6); } },
    { id: 'etoiles-20', nom: 'Pluie d\'étoiles', desc: 'Récolte 20 étoiles en tout.', g: 'etoile', c: 'etages', niv: 1, ok: function (c) { return c.etoiles >= 20; }, suivi: function (c) { return suivi(c.etoiles, 20); } },
    { id: 'etoiles-50', nom: 'Voie lactée', desc: 'Récolte 50 étoiles en tout.', g: 'etoile', c: 'etages', niv: 3, ok: function (c) { return c.etoiles >= 50; }, suivi: function (c) { return suivi(c.etoiles, 50); } },
    { id: 'fiches-10', nom: 'Collectionneur de fiches', desc: 'Colle 10 fiches dans ton carnet.', g: 'livre', c: 'cours', niv: 1, ok: function (c) { return c.fiches >= 10; }, suivi: function (c) { return suivi(c.fiches, 10); } },
    { id: 'notions-10', nom: '10 notions maîtrisées', desc: 'Maîtrise 10 notions du cours (révision et enquêtes).', g: 'ampoule', c: 'cours', niv: 2, ok: function (c) { return c.maitrisees >= 10; }, suivi: function (c) { return suivi(c.maitrisees, 10); } },
    { id: 'notions-40', nom: 'Cerveau en surchauffe', desc: 'Maîtrise 40 notions. Pense à boire de l\'eau.', g: 'flamme', c: 'cours', niv: 3, ok: function (c) { return c.maitrisees >= 40; }, suivi: function (c) { return suivi(c.maitrisees, 40); } },
    { id: 'transmission', nom: 'Tous les mécanismes de transmission', desc: 'Colle toutes les fiches du chapitre 10 : engrenages, chaînes, courroies…', g: 'engrenage', c: 'cours', niv: 3, ok: function (c) { return c.ch10[1] > 0 && c.ch10[0] >= c.ch10[1]; }, suivi: function (c) { return c.ch10; } },
    { id: 'transformation', nom: 'Tous les mécanismes de transformation', desc: 'Colle toutes les fiches du chapitre 11 : came, bielle-manivelle, vis…', g: 'cardan', c: 'cours', niv: 3, ok: function (c) { return c.ch11[1] > 0 && c.ch11[0] >= c.ch11[1]; }, suivi: function (c) { return c.ch11; } },
    { id: 'carnet-complet', nom: 'Tu as lu tout le carnet', desc: 'Colle toutes les fiches du carnet de l\'ingénieure.', g: 'livre', c: 'cours', niv: 3, ok: function (c) { return c.fichesTotal > 0 && c.fiches >= c.fichesTotal; }, suivi: function (c) { return suivi(c.fiches, c.fichesTotal || 73); } },
    { id: 'revision-1', nom: 'Première révision express', desc: 'Termine une séance de révision express.', g: 'chrono', c: 'cours', niv: 1, ok: function (c) { return c.revisions >= 1; } },
    { id: 'combo-5', nom: 'Combo ×5 en révision', desc: 'Atteins le multiplicateur ×5 pendant une révision express.', g: 'flamme', c: 'cours', niv: 2, ok: function (c) { return c.combo >= 12; } },
    { id: 'revision-parfaite', nom: 'Sans faute !', desc: 'Termine une révision (8 questions ou plus) avec 100 % de réussite.', g: 'cible', c: 'cours', niv: 3, ok: function (c) { return c.parfaite; } },
    { id: 'or-100', nom: 'Tirelire', desc: 'Gagne 100 pièces d\'or.', g: 'piece', c: 'or', niv: 1, ok: function (c) { return c.orGagne >= 100; }, suivi: function (c) { return suivi(c.orGagne, 100); } },
    { id: 'or-500', nom: 'Coffre-fort', desc: 'Gagne 500 pièces d\'or.', g: 'piece', c: 'or', niv: 2, ok: function (c) { return c.orGagne >= 500; }, suivi: function (c) { return suivi(c.orGagne, 500); } },
    { id: 'or-1500', nom: 'Roi du lingot', desc: 'Gagne 1 500 pièces d\'or.', g: 'couronne', c: 'or', niv: 3, ok: function (c) { return c.orGagne >= 1500; }, suivi: function (c) { return suivi(c.orGagne, 1500); } },
    { id: 'rang-technicien', nom: 'Technicien !', desc: 'Atteins le rang de Technicien.', g: 'cle', c: 'rangs', niv: 1, ok: function (c) { return c.rang >= 1; } },
    { id: 'rang-ingenieur', nom: 'Ingénieur !', desc: 'Atteins le rang d\'Ingénieur.', g: 'bouclier', c: 'rangs', niv: 2, ok: function (c) { return c.rang >= 2; } },
    { id: 'rang-chef', nom: 'Ingénieur en chef !', desc: 'Atteins le plus haut rang. Plus personne ne te dit quoi faire.', g: 'couronne', c: 'rangs', niv: 3, ok: function (c) { return c.rang >= 3; } },
    { id: 'pseudo', nom: 'Ça sonne bien', desc: 'Choisis ton pseudo.', g: 'visage', c: 'divers', niv: 1, ok: function () { return LM.profil.pseudoDefini(); } },
    { id: 'coup-de-peinture', nom: 'Coup de peinture', desc: 'Change la couleur de ton établi.', g: 'palette', c: 'divers', niv: 1, ok: function () { return lire('profil.theme', 'cyan') !== 'cyan'; } },
    { id: 'lecteur-notice', nom: 'Lecteur de notice', desc: 'Lis toutes les pages de « Comment jouer ». Personne ne fait ça !', g: 'livre', c: 'divers', niv: 1 },
    { id: 'vitrine', nom: 'Salle des trophées', desc: 'Va admirer la vitrine des succès.', g: 'trophee', c: 'divers', niv: 1 },
    { id: 'collectionneur', nom: 'Chasseur de trophées', desc: 'Débloque 20 succès. Oui, celui-ci compte aussi.', g: 'trophee', c: 'divers', niv: 3, ok: function () { return nbDebloques() >= 19; }, suivi: function () { return suivi(nbDebloques(), 20); } }
  ];
  var PAR_ID = {}; DEFS.forEach(function (d) { PAR_ID[d.id] = d; });

  function nbDebloques() { var o = lire('profil.succes', {}) || {}; return Object.keys(o).filter(function (k) { return PAR_ID[k]; }).length; }

  /* ---------- le badge dessiné ---------- */
  function badge(d, debloque, taille) {
    var s = document.createElementNS(NS, 'svg'), col = cat(d.c).couleur;
    s.setAttribute('viewBox', '0 0 64 64'); s.setAttribute('class', 'sc-badge' + (debloque ? ' sc-badge-ok' : ' sc-badge-verr')); s.setAttribute('aria-hidden', 'true');
    if (taille) { s.style.width = s.style.height = taille + 'px'; }
    var f = debloque ? col : '#52627e';
    var pips = '';
    for (var i = 0; i < 3; i++) pips += '<circle cx="' + (32 + (i - 1) * 7) + '" cy="58" r="2.2" fill="' + (i < d.niv ? (debloque ? '#ffd23d' : '#6b7f9f') : 'rgba(255,255,255,.12)') + '"/>';
    s.innerHTML =
      '<polygon points="32,3 58,17.5 58,46.5 32,61 6,46.5 6,17.5" fill="' + (debloque ? 'rgba(6,14,28,.95)' : 'rgba(6,12,24,.9)') + '" stroke="' + f + '" stroke-width="3" stroke-linejoin="round"/>' +
      '<polygon points="32,9 53,21 53,43 32,55 11,43 11,21" fill="' + (debloque ? col : '#52627e') + '" fill-opacity="' + (debloque ? '.14' : '.08') + '" stroke="' + f + '" stroke-opacity=".5" stroke-width="1" stroke-dasharray="3 3"/>' +
      '<g transform="translate(17.5 16) scale(1.2)" fill="none" stroke="' + (debloque ? '#e8f1ff' : '#7b8da8') + '" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="' + (debloque ? (G[d.g] || G.etoile) : G.cadenas) + '"/></g>' +
      pips + (debloque ? '<path class="sc-etincelle" d="M54 8l1.4 3.6L59 13l-3.6 1.4L54 18l-1.4-3.6L49 13l3.6-1.4z" fill="#ffd23d"/>' : '');
    return s;
  }

  /* ---------- LM.succes ---------- */
  var file = [], enNotif = false, zone = null, planif = null, enVerif = false, sortirCourant = null;
  var nomsMois = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
  function dateTexte(t) { var d = new Date(t); return d.getDate() + ' ' + nomsMois[d.getMonth()] + ' ' + d.getFullYear() + ' · ' + (d.getHours() < 10 ? '0' : '') + d.getHours() + ':' + (d.getMinutes() < 10 ? '0' : '') + d.getMinutes(); }

  function pomper() {
    if (enNotif || !file.length) return;
    if (file.length > 3) {   /* beaucoup d'un coup (vieille sauvegarde) : une seule notification groupée */
      var nb = file.length; file = [];
      afficher({ resume: nb }); return;
    }
    afficher(file.shift());
  }
  function afficher(d) {
    enNotif = true;
    if (!zone) { zone = el('div', 'sc-notifs'); zone.setAttribute('role', 'status'); document.body.appendChild(zone); }
    var n = el('div', 'sc-notif'); n.style.setProperty('--c', d.resume ? '#ffd23d' : cat(d.c).couleur);
    if (d.resume) { var ic = el('div', 'sc-notif-b'); ic.appendChild(LM.ui.icone('trophee')); n.appendChild(ic); }
    else { var bw = el('div', 'sc-notif-b'); bw.appendChild(badge(d, true, 58)); n.appendChild(bw); }
    var t = el('div', 'sc-notif-t');
    t.appendChild(el('small', 'lm-mono', d.resume ? 'SUCCÈS RETROUVÉS' : 'SUCCÈS DÉBLOQUÉ'));
    t.appendChild(el('strong', null, d.resume ? d.resume + ' succès débloqués !' : d.nom));
    t.appendChild(el('span', null, d.resume ? 'Ouvre la vitrine pour les voir tous.' : d.desc));
    n.appendChild(t); n.appendChild(el('i', 'sc-brille'));
    zone.appendChild(n);
    LM.audio.jouer('dzing'); setTimeout(function () { LM.audio.jouer('ok'); }, 180);
    var fin = false;
    sortirCourant = function () { sortir(); };
    function sortir() {
      if (fin) return; fin = true; n.classList.add('sc-sort');
      setTimeout(function () { if (n.parentNode) n.parentNode.removeChild(n); enNotif = false; setTimeout(pomper, 150); }, LM.animReduites() ? 0 : 350);
    }
    n.addEventListener('click', function () { sortir(); });
    setTimeout(sortir, 4300);
  }

  /* au changement d'écran, la notification en cours se range (elle ne reste pas sur l'en-tête de l'écran suivant) ; les suivantes attendent */
  LM.sur('ecran', function () { if (sortirCourant && enNotif) sortirCourant(); });

  var Sc = LM.succes = {
    liste: function () { var o = lire('profil.succes', {}) || {}; return DEFS.map(function (d) { return { id: d.id, nom: d.nom, desc: d.desc, categorie: d.c, niveau: d.niv, debloque: !!o[d.id], date: o[d.id] || null }; }); },
    categories: CATEGORIES,
    nb: function () { return nbDebloques(); },
    total: function () { return DEFS.length; },
    debloque: function (id) { return !!lire('profil.succes.' + id, 0); },
    date: function (id) { return lire('profil.succes.' + id, null); },
    /* debloquer(id) : true si c'est NOUVEAU (notification + son) */
    debloquer: function (id) {
      var d = PAR_ID[id]; if (!d) { console.warn('Succès inconnu : ' + id); return false; }
      if (Sc.debloque(id)) return false;
      LM.etat.ecrire('profil.succes.' + id, Date.now());
      file.push(d); LM.emettre('succes', { id: id, nom: d.nom }); pomper();
      return true;
    },
    /* signaler('panne', {etoiles, erreurs, temps, sansIndice}) : les autres modules racontent ce qui se passe, C1 décide des succès */
    signaler: function (evenement, d) {
      d = d || {};
      var cle = 'profil.compteurs.' + String(evenement).replace(/[^\w-]/g, '');
      LM.etat.ecrire(cle, (lire(cle, 0) || 0) + 1);
      switch (evenement) {
        case 'panne':
          if (d.sansIndice) { Sc.debloquer('sans-filet'); if ((d.etoiles || 0) >= 3) Sc.debloquer('fouille-pure'); }
          break;
        case 'record': Sc.debloquer('nouveau-record'); break;
        case 'aide-complete': Sc.debloquer('lecteur-notice'); break;
        case 'revision': if ((d.combo || 0) >= 12) Sc.debloquer('combo-5'); break;
      }
      Sc.verifier();
    },
    /* verifier() : juge les succès « d'état » (déjà appelé tout seul à chaque changement de sauvegarde) */
    verifier: function () {
      if (enVerif) return; enVerif = true;
      try { var c = contexte(); DEFS.forEach(function (d) { if (d.ok && !Sc.debloque(d.id)) { var r = false; try { r = d.ok(c); } catch (e) {} if (r) Sc.debloquer(d.id); } }); }
      finally { enVerif = false; }
    },
    suivi: function (id) { var d = PAR_ID[id]; if (!d || !d.suivi) return null; try { return d.suivi(contexte()); } catch (e) { return null; } },
    badge: function (id, taille) { var d = PAR_ID[id]; return d ? badge(d, Sc.debloque(id), taille) : null; }
  };

  /* écoute de la sauvegarde : C4 écrit etages.<id>.pannes.<panne> à chaque panne réussie, etages.<id>.termine à la fin d'un étage */
  LM.etat.surChangement(function (chemin, valeur) {
    var m = /^etages\.(etage\d)\.pannes\.([^.]+)$/.exec(chemin);
    if (m && valeur && typeof valeur === 'object') {
      var ms = (valeur.temps || 0) * 1000, r = ms > 0 ? LM.profil.chrono(m[1], m[2], ms) : null;
      if (r && r.record) { LM.ui.toast('Nouveau record ! ' + LM.profil.formaterChrono(r.ms) + ' (avant : ' + LM.profil.formaterChrono(r.precedent) + ')', 'succes', 3500); Sc.signaler('record', { etage: m[1], panne: m[2], ms: r.ms }); }
      Sc.signaler('panne', { etage: m[1], panne: m[2], etoiles: valeur.etoiles || 0, erreurs: valeur.erreurs || 0, temps: valeur.temps || 0, sansIndice: LM.profil.sansIndice() });
      return;
    }
    if (/^etages\.etage\d\.termine$/.test(chemin) && valeur) { Sc.signaler('etage', { etage: chemin.split('.')[1] }); return; }
    if (/^profil\.(succes|compteurs|chronos)/.test(chemin) || chemin === 'profil.rangVu') return;
    clearTimeout(planif); planif = setTimeout(function () { Sc.verifier(); }, 300);
  });
  LM.sur('theme', function () { Sc.verifier(); });

  /* ---------- écran « succes » ---------- */
  function ouvrir(racine, params) {
    LM.ui.fond(racine);
    var retour = (params && params.retour) || 'hub';
    Sc.verifier(); Sc.signaler('vitrine'); Sc.debloquer('vitrine');
    var centre = el('div', 'sc-centre'); racine.appendChild(centre);
    var tete = el('div', 'sc-tete'); centre.appendChild(tete);
    tete.appendChild(LM.ui.bouton('Retour', function () { LM.ecrans.aller(retour); }, { icone: 'retour', style: 'discret' }));
    var tt = el('div', 'sc-titre'); tt.appendChild(el('h1', 'lm-titre', 'Succès')); tt.appendChild(el('span', 'lm-texte2', 'Chaque trophée raconte un bon coup, une grosse bêtise ou une patience d\'ange.')); tete.appendChild(tt);
    var total = Sc.total(), nb = Sc.nb();
    var anneau = el('div', 'sc-anneau');
    var circ = 2 * Math.PI * 26;
    anneau.innerHTML = '<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="26" fill="none" stroke="rgba(255,255,255,.12)" stroke-width="6"/><circle class="sc-arc" cx="32" cy="32" r="26" fill="none" stroke="var(--jaune)" stroke-width="6" stroke-linecap="round" stroke-dasharray="' + circ.toFixed(1) + '" stroke-dashoffset="' + circ.toFixed(1) + '" transform="rotate(-90 32 32)"/></svg>';
    var nombre = el('div', 'sc-nombre'); nombre.appendChild(el('b', 'lm-mono', String(nb))); nombre.appendChild(el('small', 'lm-mono', '/ ' + total)); anneau.appendChild(nombre);
    tete.appendChild(anneau);
    setTimeout(function () { var a = anneau.querySelector('.sc-arc'); if (a) { a.style.transition = LM.animReduites() ? 'none' : 'stroke-dashoffset 1.2s cubic-bezier(.3,.8,.3,1)'; a.style.strokeDashoffset = (circ * (1 - nb / total)).toFixed(1); } }, 120);

    var barre = el('div', 'sc-filtres'); centre.appendChild(barre);
    var filtre = 'tous', boutons = {};
    [['tous', 'Tous'], ['ok', 'Débloqués'], ['non', 'À débloquer']].forEach(function (f) {
      var b = el('button', 'sc-filtre', f[1]); b.type = 'button'; b.setAttribute('aria-pressed', f[0] === filtre ? 'true' : 'false');
      b.addEventListener('click', function () { filtre = f[0]; LM.audio.jouer('clic'); Object.keys(boutons).forEach(function (k) { boutons[k].setAttribute('aria-pressed', k === filtre ? 'true' : 'false'); }); dessiner(); });
      boutons[f[0]] = b; barre.appendChild(b);
    });
    var mode = el('span', 'sc-mode' + (LM.profil.sansIndice() ? ' sc-mode-on' : ''), LM.profil.sansIndice() ? 'MODE SANS INDICE : ACTIF · PIÈCES ×2' : 'Astuce : le mode sans indice (Options) double les pièces d\'or.');
    barre.appendChild(mode);

    var zoneG = el('div', 'sc-zone'); centre.appendChild(zoneG);
    var cx = contexte(), ids = Sc.liste();
    function dessiner() {
      zoneG.innerHTML = ''; var rien = true, delai = 0;
      CATEGORIES.forEach(function (ct) {
        var items = ids.filter(function (x) { return x.categorie === ct.id && (filtre === 'tous' || (filtre === 'ok') === x.debloque); });
        if (!items.length) return; rien = false;
        var sec = el('section', 'sc-sec'); sec.style.setProperty('--c', ct.couleur);
        var h = el('h2', 'sc-sec-t'); h.appendChild(el('span', null, ct.nom));
        var fait = ids.filter(function (x) { return x.categorie === ct.id && x.debloque; }).length, tot = ids.filter(function (x) { return x.categorie === ct.id; }).length;
        h.appendChild(el('small', 'lm-mono', fait + ' / ' + tot)); sec.appendChild(h);
        var grille = el('div', 'sc-grille'); sec.appendChild(grille);
        items.forEach(function (x) {
          var d = PAR_ID[x.id], carte = el('div', 'sc-carte' + (x.debloque ? ' sc-ok' : '')); carte.style.setProperty('--c', ct.couleur); carte.style.animationDelay = Math.min(delai, 700) + 'ms'; delai += 28;
          carte.appendChild(badge(d, x.debloque, 70));
          var t = el('div', 'sc-carte-t'); t.appendChild(el('strong', null, x.nom)); t.appendChild(el('span', null, x.desc));
          if (x.debloque) { var dt = el('small', 'lm-mono sc-date', 'Débloqué le ' + dateTexte(x.date)); t.appendChild(dt); }
          else if (d.suivi) {
            var sv = null; try { sv = d.suivi(cx); } catch (e) {}
            if (sv && sv[1]) { var w = el('div', 'sc-suivi'); w.appendChild(LM.ui.barre(sv[0] / sv[1])); w.appendChild(el('small', 'lm-mono', sv[0] + ' / ' + sv[1] + (d.unite ? ' ' + d.unite : ''))); t.appendChild(w); }
          }
          carte.appendChild(t); grille.appendChild(carte);
          LM.ui.infobulle(carte, x.nom + ' : ' + x.desc);
        });
        zoneG.appendChild(sec);
      });
      if (rien) zoneG.appendChild(el('p', 'lm-texte2 sc-vide', filtre === 'ok' ? 'Rien de débloqué pour l\'instant. Va réparer une panne !' : 'Tout est débloqué. Tu es un monstre.'));
    }
    dessiner();
    LM.audio.jouer('page');
    var touche = function (e) { if (e.key === 'Escape' && !LM.ui.fenetresOuvertes()) LM.ecrans.aller(retour); };
    document.addEventListener('keydown', touche); racine._touche = touche;
  }

  LM.ecrans.enregistrer('succes', {
    ouvrir: ouvrir,
    fermer: function () { var r = LM.ecrans.racine(); if (r && r._touche) document.removeEventListener('keydown', r._touche); }
  });

  var st = el('style');
  st.textContent =
    '.sc-notifs{position:fixed;z-index:9300;top:70px;left:50%;transform:translateX(-50%);display:flex;flex-direction:column;gap:8px;pointer-events:none;width:min(480px,94vw)}' +
    '.sc-notif{position:relative;overflow:hidden;pointer-events:auto;cursor:pointer;display:flex;align-items:center;gap:.9rem;padding:.65rem 1.1rem .65rem .7rem;border-radius:14px;background:linear-gradient(135deg,rgba(8,16,32,.97),rgba(18,30,52,.97));border:2px solid var(--c);box-shadow:0 0 0 1px rgba(0,0,0,.6),0 12px 36px rgba(0,0,0,.6),0 0 30px color-mix(in srgb,var(--c) 45%,transparent);animation:sc-entre .6s cubic-bezier(.2,1.3,.4,1) both}' +
    '.sc-notif.sc-sort{animation:sc-sort .35s ease-in both}' +
    '@keyframes sc-entre{0%{opacity:0;transform:translateY(-90px) scale(.8)}100%{opacity:1;transform:none}}@keyframes sc-sort{to{opacity:0;transform:translateY(-70px) scale(.9)}}' +
    '.sc-notif-b{flex:none;width:58px;height:58px;display:flex;align-items:center;justify-content:center;color:var(--jaune)}.sc-notif-b>svg{width:58px;height:58px}' +
    '.sc-notif-t{display:flex;flex-direction:column;gap:.1rem;min-width:0}.sc-notif-t small{color:var(--c);letter-spacing:.2em;font-size:.72rem;font-weight:800}.sc-notif-t strong{font-size:1.15rem;line-height:1.2}.sc-notif-t span{font-size:.88rem;color:var(--texte2)}' +
    '.sc-brille{position:absolute;top:0;bottom:0;left:-40%;width:30%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.35),transparent);transform:skewX(-20deg);animation:sc-brille 1.1s .45s ease-out both}' +
    '@keyframes sc-brille{to{left:130%}}' +
    '.sc-badge{display:block;flex:none;filter:drop-shadow(0 0 6px rgba(0,0,0,.5))}.sc-badge-ok{filter:drop-shadow(0 0 8px rgba(255,210,61,.35))}.sc-badge-verr{opacity:.8}' +
    '.sc-etincelle{transform-origin:54px 13px;animation:sc-scintille 2.4s ease-in-out infinite}@keyframes sc-scintille{0%,100%{transform:scale(.6) rotate(0);opacity:.5}50%{transform:scale(1.15) rotate(40deg);opacity:1}}' +
    '.sc-centre{position:absolute;z-index:2;inset:0;display:flex;flex-direction:column;gap:.8rem;padding:1.1rem 1.4rem 0;max-width:1180px;margin:0 auto}' +
    '.sc-tete{display:flex;align-items:center;gap:1.2rem;flex:none;animation:lm-surgit .45s ease-out both}.sc-titre{flex:1;display:flex;flex-direction:column;gap:.15rem}.sc-titre h1{margin:0}' +
    '.sc-anneau{position:relative;width:84px;height:84px;flex:none}.sc-anneau svg{width:100%;height:100%;filter:drop-shadow(0 0 8px rgba(255,210,61,.4))}' +
    '.sc-nombre{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1}.sc-nombre b{font-size:1.5rem;color:var(--jaune)}.sc-nombre small{font-size:.72rem;color:var(--texte2)}' +
    '.sc-filtres{display:flex;gap:.5rem;align-items:center;flex:none;flex-wrap:wrap}' +
    '.sc-filtre{min-height:40px;padding:.3rem 1rem;border-radius:20px;border:1px solid var(--ligne);background:rgba(0,0,0,.3);color:var(--texte);font-weight:700;cursor:pointer;transition:background .15s,border-color .15s}.sc-filtre:hover{border-color:var(--cyan)}.sc-filtre[aria-pressed=true]{background:var(--cyan);color:#07101e;border-color:var(--cyan)}' +
    '.sc-mode{margin-left:auto;font-size:.82rem;color:var(--texte2)}.sc-mode-on{color:var(--vert);font-weight:800;letter-spacing:.06em}' +
    '.sc-zone{flex:1;min-height:0;overflow:auto;padding:.2rem .4rem 1.6rem 0}' +
    '.sc-sec{margin-bottom:1.1rem}.sc-sec-t{display:flex;align-items:baseline;gap:.8rem;margin:.2rem 0 .55rem;padding-bottom:.3rem;border-bottom:1px solid var(--ligne);font-size:1rem;letter-spacing:.14em;text-transform:uppercase;color:var(--c)}.sc-sec-t small{color:var(--texte2);margin-left:auto}' +
    '.sc-grille{display:grid;grid-template-columns:repeat(auto-fill,minmax(330px,1fr));gap:.7rem}' +
    '.sc-carte{display:flex;gap:.85rem;align-items:center;padding:.65rem .8rem;border-radius:12px;border:1px solid rgba(43,110,166,.55);background:rgba(0,0,0,.28);animation:lm-surgit .5s ease-out both;transition:transform .15s,border-color .15s}' +
    '.sc-carte:hover{transform:translateY(-2px);border-color:var(--c)}.sc-ok{border-color:color-mix(in srgb,var(--c) 70%,transparent);background:linear-gradient(135deg,color-mix(in srgb,var(--c) 12%,rgba(0,0,0,.3)),rgba(0,0,0,.3))}' +
    '.sc-carte-t{display:flex;flex-direction:column;gap:.15rem;min-width:0;flex:1}.sc-carte-t strong{font-size:1.02rem;line-height:1.2}.sc-carte-t span{font-size:.86rem;color:var(--texte2);line-height:1.3}.sc-ok .sc-carte-t span{color:var(--texte)}' +
    '.sc-carte:not(.sc-ok) .sc-carte-t strong{color:var(--texte2)}' +
    '.sc-date{color:var(--vert);font-size:.74rem}.sc-suivi{display:flex;align-items:center;gap:.6rem;margin-top:.15rem}.sc-suivi .lm-barre{flex:1;height:6px}.sc-suivi small{color:var(--texte2);font-size:.74rem;white-space:nowrap}' +
    '.sc-vide{padding:2rem;text-align:center}' +
    '.lm-reduit .sc-brille,.lm-reduit .sc-etincelle{animation:none}';
  document.head.appendChild(st);

  /* au premier passage on juge l'état une fois que tout est chargé */
  LM.sur('pret', function () { setTimeout(function () { Sc.verifier(); }, 1200); });
})();
