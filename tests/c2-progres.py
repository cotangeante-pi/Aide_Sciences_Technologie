# Test C2-3 : progrès + révision express. Lancer : sh outils/un-test-a-la-fois.sh python3 reveil-de-la-machine/tests/c2-progres.py
import os
from playwright.sync_api import sync_playwright

ICI = os.path.dirname(os.path.abspath(__file__))
URL = "file://" + os.path.join(os.path.dirname(ICI), "index.html")
CAP = "/private/tmp/claude-501/captures-la-machine"
os.makedirs(CAP, exist_ok=True)
erreurs, echecs = [], []

def verifier(cond, msg):
    print(("OK   " if cond else "ECHEC ") + msg)
    if not cond: echecs.append(msg)

def jouer(page, n, juste_attendu):
    """Répond à n questions : par le clavier (1-4) ou par clic ; fausses exprès sur les 2e et 5e."""
    for k in range(n):
        page.wait_for_selector(".pq-btn:not([disabled])", timeout=8000)
        bonne = page.evaluate("LM.savoir._derniere && 0")  # inutilisé
        # trouver la bonne réponse via le DOM n'est pas possible : on lit la question courante par l'énoncé
        enonce = page.locator(".pq-enonce").inner_text()
        idx = page.evaluate("""(e) => { const q = LM.savoir._toutes ? LM.savoir._toutes().find(x => x.enonce === e) : null; return q ? q.bonne : -1; }""", enonce)
        nb = page.locator(".pq-btn").count()
        faux = k in (1, 4)
        if idx >= 0:
            cible = (idx + 1) % nb if faux else idx
        else:
            cible = 0
        if k % 2 == 0:
            page.locator(".pq-btn").nth(cible).click()
        else:
            page.keyboard.press(str(cible + 1))
        page.wait_for_timeout(350)
        if k == 1:
            page.screenshot(path=CAP + "/c2-revision-3-erreur-%s.png" % TAG)
        if page.evaluate("(() => { const e = document.querySelector('.rv-suite'); return !!e && e.style.visibility === 'visible'; })()"):
            page.keyboard.press("Enter")
        else:
            page.wait_for_timeout(900)
        if k == 2:
            page.screenshot(path=CAP + "/c2-revision-2-question-%s.png" % TAG)

with sync_playwright() as p:
    nav = p.chromium.launch()
    try:
        for (w, h, TAG) in [(1366, 768, "1366"), (1920, 1080, "1920")]:
            ctx = nav.new_context(viewport={"width": w, "height": h})
            page = ctx.new_page()
            page.on("console", lambda m: erreurs.append("console: " + m.text) if m.type == "error" and "Failed to load resource" not in m.text else None)
            page.on("pageerror", lambda e: erreurs.append("pageerror: " + str(e)))
            page.goto(URL)
            page.evaluate("localStorage.clear()")
            page.reload()
            page.wait_for_function("window.LM && LM.pret")
            # progrès vide
            page.evaluate("LM.ecrans.aller('progres', {retour:'accueil'}, {sansTransition:true})"); page.wait_for_timeout(1800)
            page.screenshot(path=CAP + "/c2-progres-1-vide-%s.png" % TAG)
            # préparer des données variées
            page.evaluate("""() => {
              const ids = LM.savoir.notions.map(n => n.id);
              ids.forEach((id, i) => { const c = LM.savoir.notion(id).chapitre;
                if (c <= 2) { for (let k=0;k<5;k++) LM.savoir.reussi(id); }
                else if (c == 3 || c == 9) { LM.savoir.rate(id); LM.savoir.rate(id); LM.savoir.reussi(id); }
                else if (c == 4 || c == 8) { LM.savoir.reussi(id); LM.savoir.reussi(id); }
              });
              LM.etat.ecrire('savoir.or', 42);
              LM.etat.ecrire('savoir.sessions', [{t:Date.now()-86400000*3,duree:5,score:1200,precision:70,n:20,combo:5},{t:Date.now()-86400000,duree:3,score:1850,precision:82,n:22,combo:8},{t:Date.now()-3600000,duree:10,score:3100,precision:76,n:50,combo:9}]);
            }""")
            # exposer toutes les questions pour le test (lecture seule)
            page.evaluate("LM.savoir._toutes = () => LM.savoir.notions.flatMap(n => LM.savoir.questions(n.id))")
            page.evaluate("LM.ecrans.aller('progres', {retour:'accueil'}, {sansTransition:true})"); page.wait_for_timeout(2400)
            page.screenshot(path=CAP + "/c2-progres-2-donnees-%s.png" % TAG)
            verifier(page.locator(".pg-jauge").count() == 11, "11 jauges (%s)" % TAG)
            verifier(page.locator(".pg-faible").count() >= 1, "notions à revoir affichées (%s)" % TAG)
            verifier("%" in page.locator(".pg-anneau-pct").inner_text(), "anneau (%s)" % TAG)
            page.locator(".pg-faible").first.click(); page.wait_for_timeout(1500)
            verifier(page.evaluate("LM.ecrans.courant()") == "carnet", "À revoir ouvre le carnet (%s)" % TAG)
            page.keyboard.press("Escape") if False else page.click("text=Retour"); page.wait_for_timeout(1200)
            page.evaluate("LM.ecrans.aller('progres', {retour:'accueil'}, {sansTransition:true})"); page.wait_for_timeout(600)
            page.click("text=Révision express >> nth=0"); page.wait_for_timeout(1500)
            verifier(page.evaluate("LM.ecrans.courant()") == "revision", "bouton révision express (%s)" % TAG)
            page.screenshot(path=CAP + "/c2-revision-1-config-%s.png" % TAG)
            page.click(".rv-duree >> nth=0")
            page.click(".rv-chip >> nth=3")
            page.click(".rv-go"); page.wait_for_timeout(900)
            page.screenshot(path=CAP + "/c2-revision-1b-compte-%s.png" % TAG)
            page.wait_for_selector(".pq-btn", timeout=8000)
            jouer(page, 6, None)
            verifier(page.locator(".rv-score-val").inner_text() != "0", "le score a monté (%s)" % TAG)
            # finir vite : forcer la fin par le temps
            page.evaluate("document.querySelector('.rv-chrono-txt') && 0")
            page.keyboard.press("Escape"); page.wait_for_timeout(500)
            page.screenshot(path=CAP + "/c2-revision-4-quitter-%s.png" % TAG)
            page.click("text=Continuer >> nth=-1") if page.locator(".lm-fenetre").count() else None
            page.wait_for_timeout(300)
            # accélérer le chrono : le tic réduit se fait par l'état interne → on attend la pression via erreurs ? On simule en réduisant le temps.
            page.evaluate("""() => { /* pas d'accès à J : on joue jusqu'à la fin avec des erreurs */ }""")
            for i in range(60):
                if page.locator(".rv-res").count(): break
                if page.locator(".pq-btn:not([disabled])").count():
                    page.keyboard.press("4")  # 4 si dispo sinon rien
                    page.keyboard.press("2")
                    page.wait_for_timeout(120)
                if page.evaluate("(() => { const e = document.querySelector('.rv-suite'); return !!e && e.style.visibility === 'visible'; })()"):
                    page.keyboard.press("Enter")
                page.wait_for_timeout(100)
            page.wait_for_selector(".rv-res", timeout=60000)
            page.wait_for_timeout(1500)
            page.screenshot(path=CAP + "/c2-revision-5-resultats-%s.png" % TAG)
            verifier(page.evaluate("(LM.etat.lire('savoir.sessions', [])).length") == 4, "séance enregistrée (%s)" % TAG)
            verifier(page.evaluate("LM.savoir.orTotal()") > 42, "pièces d'or gagnées dans la caisse unique (%s)" % TAG)
            page.click("text=Mes progrès"); page.wait_for_timeout(2500)
            verifier(page.evaluate("LM.ecrans.courant()") == "progres", "résultats → progrès (%s)" % TAG)
            page.screenshot(path=CAP + "/c2-progres-3-apres-%s.png" % TAG)
            # composant seul
            page.evaluate("""() => { const d = document.createElement('div'); d.id='test-pq'; d.style.cssText='position:fixed;z-index:99999;top:0;left:0;width:600px;background:#000'; document.body.appendChild(d);
              window._rep = null; const q = LM.savoir.questions('c3-flexion')[0]; LM.savoir.poserQuestion(d, q, r => window._rep = r); }""")
            page.locator("#test-pq .pq-btn").first.click(); page.wait_for_timeout(200)
            verifier(page.evaluate("window._rep !== null && typeof window._rep.juste === 'boolean'"), "poserQuestion rappelle surReponse (%s)" % TAG)
            ctx.close()
    finally:
        nav.close()

for e in erreurs: print("ERREUR", e)
verifier(not erreurs, "0 erreur console")
print("RÉSULTAT:", "OK" if not echecs else "ÉCHECS %d" % len(echecs))
raise SystemExit(1 if echecs else 0)
