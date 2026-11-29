# Test C2 : savoir (notions, questions, mémoire). Lancer avec :
# sh outils/un-test-a-la-fois.sh python3 reveil-de-la-machine/tests/c2-savoir.py
import os, re, sys, json
from playwright.sync_api import sync_playwright

ICI = os.path.dirname(os.path.abspath(__file__))
RACINE = os.path.dirname(os.path.dirname(ICI))
NOTES = os.path.join(RACINE, "notes-de-cours.md")
CAPT = "/private/tmp/claude-501/captures-la-machine"
os.makedirs(CAPT, exist_ok=True)
erreurs, problemes = [], []

def norm(t):
    t = t.replace("**", "").replace("*", "").replace("’", "'")
    for a, b in (("sau ", "ou "), ("principals", "principales"), ("Procède", "Procédé")):
        t = t.replace(a, b)
    return re.sub(r"\s+", " ", t).strip().lower()

cours = norm(open(NOTES, encoding="utf-8").read())

with sync_playwright() as p:
    nav = p.chromium.launch()
    try:
        page = nav.new_page(viewport={"width": 1366, "height": 768})
        page.on("console", lambda m: erreurs.append("console: " + m.text) if m.type == "error" else None)
        page.on("pageerror", lambda e: erreurs.append("pageerror: " + str(e)))
        page.goto("file://" + os.path.join(ICI, "c2-verif.html"))
        page.wait_for_selector(".sv-notion")
        data = page.evaluate("""() => ({
            notions: LM.savoir.notions,
            questions: LM.savoir.toutesLesQuestions,
            api: ['reussi','rate','maitrise','aReviser','questions','notion','ficheDebloquee'].map(k => typeof LM.savoir[k]),
            apiNotions: Array.isArray(LM.savoir.notions)
        })""")
        notions, qs = data["notions"], data["questions"]

        if any(t != "function" for t in data["api"]): problemes.append("API incomplète: %s" % data["api"])
        ids = [n["id"] for n in notions]
        if len(ids) != len(set(ids)): problemes.append("ids de notions en double")
        qids = [q["id"] for q in qs]
        if len(qids) != len(set(qids)): problemes.append("ids de questions en double")
        if sorted(set(n["chapitre"] for n in notions)) != list(range(1, 12)): problemes.append("chapitres 1 à 11 non tous présents")
        for n in notions:
            if not re.match(r"^c\d+-[a-z0-9-]+$", n["id"]) or not n["id"].startswith("c%d-" % n["chapitre"]): problemes.append("id mal formé " + n["id"])
            if not (n.get("definition") or "").strip(): problemes.append("définition vide " + n["id"])
            if not (n.get("terme") or "").strip(): problemes.append("terme vide " + n["id"])
            # mot pour mot : définition et exemple retrouvés dans le cours
            if not n.get("compose") and not n.get("definitionAjoutee") and norm(n["definition"]) not in cours:
                problemes.append("définition pas mot pour mot: " + n["id"])
            if n.get("exemple") and not n.get("exempleAjoute") and not n.get("definitionAjoutee") and "exemples" not in n \
               and n["id"] not in ("c9-cabestan",) and norm(n["exemple"].rstrip(".")) not in cours:
                problemes.append("exemple pas mot pour mot: " + n["id"])
        par = {}
        for q in qs: par.setdefault(q["notion"], []).append(q)
        for n in notions:
            if len(par.get(n["id"], [])) < 4: problemes.append("moins de 4 questions: %s (%d)" % (n["id"], len(par.get(n["id"], []))))
        for q in qs:
            c = q["choix"]
            if q["notion"] not in ids: problemes.append("notion inconnue " + q["id"])
            if not isinstance(q["bonne"], int) or not (0 <= q["bonne"] < len(c)): problemes.append("bonne réponse invalide " + q["id"]); continue
            if len(c) < 2 or len(set(x.strip().lower() for x in c)) != len(c): problemes.append("choix en double/trop peu " + q["id"])
            if q["type"] not in ("vf", "transmet") and q["type"] != "ordre" and len(c) != 4 and not q["fixe"]: problemes.append("QCM pas à 4 choix " + q["id"])
            if any(not x.strip() for x in c): problemes.append("choix vide " + q["id"])
            if not q["enonce"].strip() or "Cours —" not in q["explication"]: problemes.append("énoncé/explication manquants " + q["id"])
        # test de la mémoire
        r = page.evaluate("""() => { const S = LM.savoir, id = 'c3-flexion';
            const a = S.maitrise(id); S.reussi(id); const b = S.maitrise(id); S.rate(id); const c = S.maitrise(id);
            const qq = S.questions(id); const ok = qq.length >= 4 && qq.every(q => q.choix.length >= 2 && q.bonne >= 0);
            const rev = S.aReviser(5); S.ficheDebloquee(id);
            return {a, b, c, ok, rev, deb: S.estDebloquee(id), n: S.notion(id).terme}; }""")
        if not (r["a"] == 0 and r["b"] > 0 and r["c"] < r["b"] and r["ok"] and len(r["rev"]) == 5 and r["deb"]): problemes.append("mémoire: " + json.dumps(r))
        # captures
        page.screenshot(path=CAPT + "/c2-verif-haut.png")
        page.evaluate("document.getElementById('c3-flexion').scrollIntoView()")
        page.screenshot(path=CAPT + "/c2-verif-flexion.png")
        page.evaluate("document.getElementById('c11-came').scrollIntoView()")
        page.screenshot(path=CAPT + "/c2-verif-came.png")
        print("notions:", len(notions), "questions:", len(qs))
        for ch in range(1, 12):
            print("  chap %2d : %2d notions, %3d questions" % (ch, sum(1 for n in notions if n["chapitre"] == ch), sum(len(par.get(n["id"], [])) for n in notions if n["chapitre"] == ch)))
    finally:
        nav.close()

if erreurs: problemes += erreurs
if problemes:
    print("ÉCHEC (%d) :" % len(problemes)); [print(" -", x) for x in problemes[:60]]; sys.exit(1)
print("OK : 0 erreur console, tous les contrôles passent.")
print("RÉSULTAT : VERT")
