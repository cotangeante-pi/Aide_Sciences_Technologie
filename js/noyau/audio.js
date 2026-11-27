/* audio.js : sons générés par Web Audio, aucun fichier (C1) */
window.LM = window.LM || {};
(function () {
  'use strict';
  var ctx = null, maitre = null, bruit = null, dernierTic = 0;

  function contexte() {
    if (ctx) return ctx;
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      maitre = ctx.createGain();
      maitre.gain.value = 1;
      var comp = ctx.createDynamicsCompressor();
      maitre.connect(comp); comp.connect(ctx.destination);
      var n = ctx.sampleRate * 1;
      bruit = ctx.createBuffer(1, n, ctx.sampleRate);
      var d = bruit.getChannelData(0);
      for (var i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    } catch (e) { ctx = null; }
    return ctx;
  }
  function actif() { return LM.etat ? LM.etat.lire('options.sons', true) : true; }
  function vol() { var v = LM.etat ? LM.etat.lire('options.volume', 0.6) : 0.6; return Math.max(0, Math.min(1, v)); }

  /* une note : type d'onde, fréquence (peut glisser vers f2), durée, volume, retard */
  function note(c, type, f, f2, dur, v, ret, sortie) {
    var t = c.currentTime + (ret || 0);
    var o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(v, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(sortie || maitre);
    o.start(t); o.stop(t + dur + 0.05);
  }
  function souffle(c, dur, v, f1, f2, ret, type) {
    var t = c.currentTime + (ret || 0);
    var s = c.createBufferSource(), fl = c.createBiquadFilter(), g = c.createGain();
    s.buffer = bruit; fl.type = type || 'bandpass';
    fl.frequency.setValueAtTime(f1, t);
    if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(v, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(fl); fl.connect(g); g.connect(maitre);
    s.start(t); s.stop(t + dur + 0.05);
  }

  var sons = {
    clic: function (c) { note(c, 'square', 900, 420, 0.06, 0.12); note(c, 'sine', 200, 120, 0.08, 0.2); },
    survol: function (c) { note(c, 'sine', 1300, 1500, 0.04, 0.05); },
    tic: function (c) { note(c, 'square', 1800 + Math.random() * 300, null, 0.02, 0.035); },
    ok: function (c) { note(c, 'triangle', 660, null, 0.12, 0.25); note(c, 'triangle', 990, null, 0.2, 0.25, 0.09); },
    erreur: function (c) { note(c, 'sawtooth', 170, 105, 0.22, 0.2); note(c, 'square', 120, 80, 0.22, 0.12, 0.05); },
    casse: function (c) { souffle(c, 0.35, 0.6, 3500, 300, 0, 'lowpass'); note(c, 'sine', 140, 40, 0.3, 0.6); note(c, 'square', 600, 90, 0.08, 0.2); },
    vrrr: function (c) {
      var t = c.currentTime, o = c.createOscillator(), g = c.createGain(), l = c.createOscillator(), lg = c.createGain();
      o.type = 'sawtooth'; o.frequency.setValueAtTime(70, t); o.frequency.exponentialRampToValueAtTime(220, t + 0.45);
      l.frequency.value = 38; lg.gain.value = 0.12; l.connect(lg); lg.connect(g.gain);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.16, t + 0.06); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.5);
      o.connect(g); g.connect(maitre); o.start(t); l.start(t); o.stop(t + 0.55); l.stop(t + 0.55);
    },
    dzing: function (c) { note(c, 'sine', 1760, null, 0.7, 0.22); note(c, 'sine', 2637, null, 0.45, 0.1); note(c, 'sine', 3520, null, 0.25, 0.05); },
    victoire: function (c) {
      [523, 659, 784, 1047].forEach(function (f, i) { note(c, 'triangle', f, null, 0.28, 0.25, i * 0.11); note(c, 'sine', f * 2, null, 0.3, 0.06, i * 0.11); });
      note(c, 'triangle', 1047, null, 0.7, 0.28, 0.5); note(c, 'triangle', 784, null, 0.7, 0.2, 0.5); note(c, 'triangle', 659, null, 0.7, 0.2, 0.5);
    },
    page: function (c) { souffle(c, 0.28, 0.22, 500, 3000); },
    allume: function (c) { note(c, 'sawtooth', 55, 330, 0.9, 0.12); souffle(c, 0.9, 0.12, 200, 4000); note(c, 'sine', 1200, null, 0.15, 0.1, 0.85); },
    zap: function (c) { souffle(c, 0.08, 0.2, 5000, 2000, 0, 'highpass'); note(c, 'square', 2200, 700, 0.07, 0.07); }
  };

  LM.audio = {
    noms: Object.keys(sons),
    /* jouer('clic') ; renvoie false si le son est coupé ou impossible */
    jouer: function (nom) {
      try {
        if (!actif() || vol() <= 0) return false;
        var f = sons[nom]; if (!f) return false;
        var c = contexte(); if (!c) return false;
        if (c.state === 'suspended') c.resume();
        if (nom === 'tic' || nom === 'survol') { var m = Date.now(); if (m - dernierTic < 45) return false; dernierTic = m; }
        maitre.gain.value = Math.pow(vol(), 1.6);
        f(c);
        return true;
      } catch (e) { return false; }
    },
    /* à appeler après un geste du joueur (le navigateur bloque le son avant) */
    reveiller: function () { var c = contexte(); if (c && c.state === 'suspended') c.resume(); },
    volume: function (v) { if (v === undefined) return vol(); LM.etat.ecrire('options.volume', Math.max(0, Math.min(1, v))); },
    actif: function (b) { if (b === undefined) return actif(); LM.etat.ecrire('options.sons', !!b); }
  };

  ['pointerdown', 'keydown'].forEach(function (ev) {
    window.addEventListener(ev, function () { LM.audio.reveiller(); }, { passive: true });
  });
})();
