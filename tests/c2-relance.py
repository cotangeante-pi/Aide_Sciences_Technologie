# Test C2 : la relance finale. Lancer : sh outils/un-test-a-la-fois.sh python3 reveil-de-la-machine/tests/c2-relance.py
import os, time
from playwright.sync_api import sync_playwright

ICI = os.path.dirname(os.path.abspath(__file__))
URL = "file://" + os.path.join(os.path.dirname(ICI), "index.html")
CAP = "/private/tmp/claude-501/captures-la-machine"
os.makedirs(CAP, exist_ok=True)
erreurs, echecs = [], []

def verifier(cond, msg):
    print(("OK   " if cond else "ECHEC ") + msg)
    if not cond: echecs.append(msg)

FPS = "new Promise(r => { let n = 0, t0 = performance.now(); function f() { n++; if (performance.now() - t0 > 1500) r(n / 1.5); else requestAnimationFrame(f); } requestAnimationFrame(f); })"

def cap(page, nom): page.screenshot(path=CAP + "/c2r-" + nom + ".png")

def preparer(page):
    page.evaluate("""() => {
      for (let i = 1; i <= 6; i++) LM.etat.ecrire('etages.etage' + i + '.termine', true);
      LM.etat.ecrire('profil.pseudo', 'Testeuse'); LM.etat.ecrire('profil.introVue', true);
    }""")

with sync_playwright() as p:
    nav = p.chromium.launch()
    try:
        t0 = time.time()
        ctx = nav.new_context(viewport={"width": 1366, "height": 768})
        page = ctx.new_page()
        page.on("console", lambda m: erreurs.append("console: " + m.text) if m.type == "error" and "Failed to load resource" not in m.text else None)
        page.on("pageerror", lambda e: erreurs.append("pageerror: " + str(e)))
        page.goto(URL); page.evaluate("localStorage.clear()"); page.reload()
        page.wait_for_function("window.LM && LM.pret")
        preparer(page)
        page.evaluate("LM.ecrans.aller('relance', {}, {sansTransition:true})")
        page.wait_for_timeout(1800)
        verifier(page.evaluate("LM.ecrans.courant()") == "relance", "écran relance ouvert")
        cap(page, "1-intro-fete")
        page.wait_for_timeout(1500); cap(page, "2-intro-compte")
        page.click(".rl-passer")                       # passer l'intro
        page.wait_for_timeout(2500)
        verifier(page.evaluate("LM.relance.etat().phase") in ("run", "panne"), "la bille est partie")
        cap(page, "3-run-etage1")
        nb = page.evaluate("LM.relance.etat().pannes")
        verifier(4 <= nb <= 6, "4 à 6 pannes surprises prévues : %d" % nb)
        accel = False

        vues, erreur_faite, timeout_fait = 0, False, False
        limite = time.time() + 100
        while time.time() < limite:
            st = page.evaluate("LM.relance.etat ? LM.relance.etat() : null")
            if st and st["phase"] in ("final", "score"): break
            if st and st["phase"] == "run" and st["vitesse"] == 1 and page.locator(".rl-passer").is_visible():
                page.click(".rl-passer"); accel = True
                verifier(page.evaluate("LM.relance.etat().vitesse") == 4, "accélération x4")
            c = page.evaluate("LM.relance.courante ? LM.relance.courante() : null")
            if c and not c["repondu"] and page.locator(".pq-btn:not([disabled])").count() > 0:
                q = c["question"]; n = len(q["choix"]); b = q["bonne"]
                if c["essai"] == 1:
                    vues += 1
                    if vues == 1:
                        cap(page, "4-panne-question")
                        # §9 : pas de définition du cours avant la réponse
                        verifier(page.locator(".pq-expl").count() == 0, "pas d'explication avant la réponse")
                        verifier(page.locator(".rl-jauge").count() == 1, "jauge de temps affichée")
                    if vues == 2 and not erreur_faite:
                        erreur_faite = True
                        page.locator(".pq-btn").nth((b + 1) % n).click()
                        page.wait_for_timeout(500)
                        cap(page, "5-panne-erreur-explication")
                        verifier(page.locator(".pq-expl").count() == 1, "erreur : explication + définition du cours")
                        page.click(".rl-pn-pied button"); page.wait_for_timeout(500)
                        cap(page, "6-panne-deuxieme-question")
                        continue
                    if vues == nb and not timeout_fait:
                        timeout_fait = True      # on laisse le temps s'écouler (20 s)
                        page.wait_for_selector(".pq-expl", timeout=45000)
                        cap(page, "7-panne-temps-ecoule")
                        verifier(page.locator(".pq-expl").count() == 1, "temps écoulé : explication affichée")
                        page.click(".rl-pn-pied button"); page.wait_for_timeout(400)
                        c2 = page.evaluate("LM.relance.courante()")
                        verifier(c2 and c2["essai"] == 2, "temps écoulé : deuxième question sur la même notion")
                        continue
                    page.locator(".pq-btn").nth(b).click()
                else:
                    page.locator(".pq-btn").nth(b).click()
                page.wait_for_timeout(400)
            else:
                pied = page.locator(".rl-pn-pied button")
                if pied.count() > 0 and not (c and not c["repondu"]):
                    pied.first.click()
            page.wait_for_timeout(150)
        verifier(vues == nb, "toutes les pannes jouées (%d/%d)" % (vues, nb))
        # attendre le feu d'artifice
        page.wait_for_function("LM.relance.etat && LM.relance.etat().phase === 'final'", timeout=60000)
        page.wait_for_timeout(2500); cap(page, "8-feu-artifice")
        fps = page.evaluate(FPS); print("images/s pendant le feu d'artifice (navigateur sans carte graphique) :", round(fps))
        verifier(fps > 12, "fluidité du feu d'artifice")
        page.click(".rl-passer")
        page.wait_for_selector(".rl-score", timeout=5000)
        page.wait_for_timeout(2200); cap(page, "9-score")
        sc = page.evaluate("LM.relance._score")
        verifier(sc and sc["etoiles"] in (1, 2, 3) and sc["or"] > 0, "score : %s" % sc)
        verifier(page.evaluate("LM.etat.lire('relance.fini')") is True, "relance.fini sauvegardé")
        page.click("text=La fin de l'histoire"); page.wait_for_timeout(1500)
        verifier(page.locator(".rl-histoire").count() == 1, "l'histoire démarre")
        fps = page.evaluate(FPS); print("images/s pendant l'histoire :", round(fps)); verifier(fps > 12, "fluidité de l'histoire")
        print("erreurs jusqu'ici :", erreurs); cap(page, "10-histoire-debut")
        for k in range(8):
            page.wait_for_selector(".rl-suite button", timeout=30000)
            if k in (0, 3, 5): cap(page, "10-histoire-%d" % k)
            if k == 3: verifier(page.locator(".rl-diplome").count() == 1, "diplôme d'Ingénieur en chef affiché")
            page.click(".rl-suite button"); page.wait_for_timeout(500)
            if page.locator(".rl-credits").count() > 0: break
        page.wait_for_selector(".rl-credits", timeout=5000)
        page.wait_for_timeout(9000); cap(page, "11-credits")
        page.click(".rl-passer"); page.wait_for_timeout(800)
        cap(page, "12-fin")
        verifier(page.locator("text=Rejouer la relance").is_visible() and page.locator(".rl-fin >> text=Retour au hub").is_visible(), "boutons de fin visibles")
        page.click("text=Rejouer la relance"); page.wait_for_timeout(1500)
        verifier(page.evaluate("LM.relance.etat().phase") == "intro", "rejouer relance l'intro")
        page.evaluate("LM.ecrans.aller('hub', {}, {sansTransition:true})"); page.wait_for_timeout(800)
        # animations réduites
        page.evaluate("LM.etat.ecrire('options.animationsReduites', true); LM.appliquerOptions()")
        page.evaluate("LM.ecrans.aller('relance', {}, {sansTransition:true})"); page.wait_for_timeout(1000)
        cap(page, "13-reduit-intro")
        page.wait_for_function("LM.relance.etat().phase === 'run'", timeout=8000)
        page.wait_for_timeout(1500); cap(page, "14-reduit-run")
        page.evaluate("LM.ecrans.aller('hub', {}, {sansTransition:true})"); page.wait_for_timeout(500)
        print("durée : %.0f s" % (time.time() - t0))
    finally:
        nav.close()
print("ERREURS :", erreurs if erreurs else "aucune")
if erreurs: echecs.append("erreurs console")
print("RÉSULTAT :", "ÉCHEC %d" % len(echecs) if echecs else "VERT")
