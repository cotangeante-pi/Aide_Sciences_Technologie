/* base.js (C3) : registre des mécanismes, LM.meca.creer(type, options), casse / réparation.
   Chaque fichier de mécanisme appelle LM.meca.definir(type, définition). Voir API.md. */
window.LM = window.LM || {};
LM.meca = LM.meca || {};
(function () {
  var D = LM.meca.dessin, C = D.C;
  var defs = {}, ordre = [];
  var NOM_CONTRAINTE = { traction: 'Traction', compression: 'Compression', flexion: 'Flexion', torsion: 'Torsion', cisaillement: 'Cisaillement' };

  LM.meca.definir = function (type, def) {
    if (!defs[type]) ordre.push(type);
    defs[type] = def;
  };
  LM.meca.types = function () { return ordre.slice(); };
  LM.meca.definition = function (type) { return defs[type]; };
  LM.meca.contraintes = function () { return Object.keys(NOM_CONTRAINTE); };

  function val(v, opts) { return typeof v === 'function' ? v(opts) : v; }

  LM.meca.creer = function (type, options) {
    var def = defs[type];
    if (!def) throw new Error('Mécanisme inconnu : ' + type);
    var opts = {};
    var k;
    for (k in (def.defauts || {})) opts[k] = def.defauts[k];
    for (k in (options || {})) opts[k] = options[k];
    var b = { opts: opts, t: 0, temps: 0, casse: null, repare: 0, etat: {}, W: 400, H: 300, pause: false };
    var vitesse = opts.vitesse === undefined ? 1 : opts.vitesse;

    var o = {
      type: type,
      nom: val(def.nom, opts),
      nature: val(def.nature, opts),              // 'transmet' | 'transforme' | 'simple' | 'piece'
      transmet: val(def.nature, opts) === 'transmet',
      transforme: val(def.nature, opts) === 'transforme',
      entree: val(def.entree, opts),               // { mouvement, sens, texte }
      sortie: val(def.sortie, opts),
      reversible: val(def.reversible, opts),       // true | false | null
      resume: val(def.resume, opts),
      largeur: 400, hauteur: 300,
      maj: function (dt) {
        dt = Math.min(dt, 0.1);
        b.temps += dt;
        if (b.casse) { b.casse.age += dt; return; }
        if (b.repare > 0) b.repare = Math.max(0, b.repare - dt);
        if (b.pause) return;
        b.t += dt * vitesse;
        if (def.maj) def.maj(b, dt * vitesse);
      },
      dessiner: function (ctx) {
        ctx.save();
        ctx.beginPath(); ctx.rect(0, 0, 400, 300); ctx.clip();
        if (opts.fond !== false) D.fond(ctx, 400, 300, b.temps);
        if (b.casse && b.casse.age < 0.45) { // secousse à la casse
          var s = (0.45 - b.casse.age) * 14; ctx.translate(Math.sin(b.temps * 90) * s, Math.cos(b.temps * 77) * s);
        }
        if (b.casse && def.dessinerCasse) def.dessinerCasse(ctx, b);
        else def.dessiner(ctx, b);
        if (b.casse) surcouche(ctx, b, def);
        else if (b.repare > 0) { ctx.globalAlpha = b.repare / 0.8 * 0.35; ctx.fillStyle = C.vert; ctx.fillRect(0, 0, 400, 300); }
        ctx.restore();
      },
      casser: function (contrainte) {
        if (b.casse) return;
        if (!NOM_CONTRAINTE[contrainte]) contrainte = (def.contrainte || 'flexion');
        b.casse = { contrainte: contrainte, age: 0 };
      },
      reparer: function () { if (b.casse) { b.casse = null; b.repare = 0.8; } },
      estCasse: function () { return !!b.casse; },
      contrainte: function () { return b.casse ? b.casse.contrainte : null; },
      pause: function (v) { b.pause = (v === undefined) ? true : !!v; },
      regler: function (nouv) { for (var kk in nouv) { opts[kk] = nouv[kk]; } if (nouv.vitesse !== undefined) vitesse = nouv.vitesse; if (def.init) def.init(b); },
      mesure: function () { return def.mesure(b); },
      info: function () {
        return { type: type, nom: o.nom, nature: o.nature, entree: o.entree, sortie: o.sortie, reversible: o.reversible, resume: o.resume };
      },
      _b: b
    };
    if (def.init) def.init(b);
    return o;
  };

  function surcouche(ctx, b, def) {
    var c = b.casse, a = c.age, p = def.pointFaible ? def.pointFaible(b) : { x: 200, y: 150 };
    // voile rouge qui clignote
    ctx.globalAlpha = 0.10 + 0.07 * Math.sin(b.temps * 8); ctx.fillStyle = C.rouge; ctx.fillRect(0, 0, 400, 300);
    ctx.globalAlpha = 1;
    // fissure en zigzag
    var pts = [[p.x - 26, p.y - 18]], i;
    for (i = 1; i < 7; i++) pts.push([p.x - 26 + i * 9 + (i % 2 ? 5 : -5), p.y - 18 + i * 6 + (i % 2 ? -4 : 5)]);
    D.chemin(ctx, pts, false, C.rouge, 3);
    D.etincelles(ctx, p.x, p.y, a, C.jaune, 9);
    D.halo(ctx, p.x, p.y, 40, 'rgba(255,77,94,0.4)');
    // bandeau de panne
    var txt = 'PANNE : ' + (NOM_CONTRAINTE[c.contrainte] || c.contrainte).toUpperCase();
    ctx.font = 'bold 15px ' + D.POLICE; var w = ctx.measureText(txt).width + 24;
    ctx.fillStyle = 'rgba(40,6,12,0.9)'; ctx.fillRect(200 - w / 2, 262, w, 28);
    ctx.strokeStyle = C.rouge; ctx.lineWidth = 2; ctx.strokeRect(200 - w / 2, 262, w, 28);
    ctx.fillStyle = C.texte; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(txt, 200, 276);
  }
})();
