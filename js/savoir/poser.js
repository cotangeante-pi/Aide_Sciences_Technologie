/* C2 — Composant réutilisable : LM.savoir.poserQuestion(conteneur, question, surReponse, options)
   Affiche UNE question (QCM, vrai/faux, compléter, associer, intrus…) avec ses boutons de réponse.
   Voir js/savoir/API.md. */
window.LM = window.LM || {};
(function () {
  "use strict";
  var S = (LM.savoir = LM.savoir || {});
  var el = function (t, c, x) { return LM.el(t, c, x); };
  var TYPES = { qcm: "Question", vf: "Vrai ou faux", completer: "Complète", associer: "Associe", intrus: "Trouve l'intrus", transmet: "Transmet ou transforme ?", mouvement: "Mouvement" };
  var LETTRES = ["A", "B", "C", "D", "E", "F"];

  function son(n) { try { LM.audio.jouer(n); } catch (e) {} }

  /* separe l'explication de la définition du cours (« … Cours — Terme : définition ») */
  S.separerExplication = function (texte) {
    var i = String(texte || "").indexOf(" Cours — ");
    if (i < 0) return { court: texte || "", cours: "" };
    return { court: texte.slice(0, i).trim(), cours: texte.slice(i + 9).trim() };
  };

  /* options : { memoriser:true (appelle reussi/rate), explication:true (montre l'explication après une erreur),
                 touches:false (1-4 au clavier, géré par l'appelant sinon), cacherTitre:false, delai:0 } */
  S.poserQuestion = function (conteneur, q, surReponse, options) {
    var o = options || {};
    var memoriser = o.memoriser !== false, avecExpl = o.explication !== false;
    var racine = el("div", "pq pq-" + q.type);
    var tete = el("div", "pq-tete");
    if (!o.cacherTitre) {
      tete.appendChild(el("span", "pq-type", TYPES[q.type] || "Question"));
      var n = S.notion && S.notion(q.notion);
      if (n) tete.appendChild(el("span", "pq-chap lm-mono", "Chap. " + n.chapitre));
      racine.appendChild(tete);
    }
    racine.appendChild(el("p", "pq-enonce", q.enonce));
    var liste = el("div", "pq-choix pq-n" + q.choix.length + (q.type === "vf" ? " pq-vf" : ""));
    var boutons = [];
    var fait = false;

    function repondre(i) {
      if (fait || i < 0 || i >= q.choix.length) return false;
      fait = true;
      var juste = i === q.bonne;
      boutons.forEach(function (b, k) {
        b.disabled = true;
        if (k === q.bonne) b.classList.add("pq-bon");
        else if (k === i) b.classList.add("pq-mauvais");
        else b.classList.add("pq-estompe");
      });
      racine.classList.add(juste ? "pq-ok" : "pq-ko");
      if (!juste) { try { LM.ui.secousse(boutons[i]); } catch (e) {} }
      if (memoriser && q.notion) { try { juste ? S.reussi(q.notion) : S.rate(q.notion); } catch (e) {} }
      son(juste ? "ok" : "erreur");
      if (avecExpl && !juste) racine.appendChild(S.blocExplication(q));
      if (surReponse) { try { surReponse({ juste: juste, choix: i, question: q, notion: q.notion }); } catch (e) { if (window.console) console.error(e); } }
      return true;
    }
    q.choix.forEach(function (texte, i) {
      var b = el("button", "pq-btn"); b.type = "button";
      b.appendChild(el("span", "pq-lettre lm-mono", q.type === "vf" ? String(i + 1) : String(i + 1)));
      b.appendChild(el("span", "pq-texte", texte));
      b.addEventListener("click", function () { repondre(i); });
      boutons.push(b); liste.appendChild(b);
    });
    racine.appendChild(liste);
    conteneur.appendChild(racine);
    return {
      element: racine, boutons: boutons,
      repondre: repondre,
      termine: function () { return fait; },
      desactiver: function () { fait = true; boutons.forEach(function (b) { b.disabled = true; }); },
      retirer: function () { if (racine.parentNode) racine.parentNode.removeChild(racine); }
    };
  };

  /* bloc « Pourquoi ? » + définition du cours */
  S.blocExplication = function (q) {
    var ex = S.separerExplication(q.explication);
    var b = el("div", "pq-expl");
    b.appendChild(el("div", "pq-expl-titre", "La bonne réponse : " + q.choix[q.bonne]));
    if (ex.court) b.appendChild(el("p", "pq-expl-court", ex.court));
    if (ex.cours) {
      var c = el("div", "pq-expl-cours");
      c.appendChild(el("b", null, "Dans le cours"));
      c.appendChild(el("span", null, ex.cours));
      b.appendChild(c);
    }
    return b;
  };
})();
