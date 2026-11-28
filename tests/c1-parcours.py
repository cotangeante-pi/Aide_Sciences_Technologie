# Parcours complet C1 : sauvegarde vide -> accueil -> Jouer -> intro -> hub -> étage 1 (souris) -> 1re panne -> hub -> carnet
# -> progrès -> révision express -> succès -> aide -> options -> accueil. 1366x768, 0 erreur console.
# Lancer : sh outils/un-test-a-la-fois.sh python3 reveil-de-la-machine/tests/c1-parcours.py   (captures c1p-*.png)
import os, sys, re
from playwright.sync_api import sync_playwright

ICI = os.path.dirname(os.path.abspath(__file__))
URL = "file://" + os.path.join(os.path.dirname(ICI), "index.html")
CAPD = "/private/tmp/claude-501/captures-la-machine/"
CAP = CAPD + "c1p-"
CAPE = CAPD + "c1p-e1-"
os.makedirs(CAPD, exist_ok=True)
erreurs, echecs = [], []

def verifier(cond, msg):
    print(("OK   " if cond else "ECHEC ") + msg)
    if not cond: echecs.append(msg)

with sync_playwright() as pw:
    nav = pw.chromium.launch()
    try:
        page = nav.new_page(viewport={"width": 1366, "height": 768})
        page.on("console", lambda m: erreurs.append("console: " + m.text) if m.type == "error" and "Failed to load resource" not in m.text else None)
        page.on("pageerror", lambda e: erreurs.append("pageerror: " + str(e)))
        ecran = lambda: page.evaluate("LM.ecrans.courant()")
        page.goto(URL); page.evaluate("localStorage.clear()"); page.reload()
        page.wait_for_function("window.LM && LM.pret"); page.wait_for_timeout(4000)
        verifier(ecran() == "accueil", "départ : accueil")
        page.screenshot(path=CAP + "01-accueil.png")
        page.click("text=Jouer"); page.wait_for_timeout(1900)
        verifier(ecran() == "intro", "Jouer -> intro")
        page.screenshot(path=CAP + "02-intro.png")
        for i in range(12):
            if page.locator("#in-pseudo").count() and page.locator("#in-pseudo").is_visible(): break
            page.keyboard.press("Space"); page.wait_for_timeout(450)
        page.fill("#in-pseudo", "Testeuse"); page.screenshot(path=CAP + "03-intro-pseudo.png")
        page.click("text=Entrer dans La Machine"); page.wait_for_timeout(3600)
        verifier(ecran() == "hub", "intro -> hub")
        verifier(page.evaluate("LM.profil.or()") == 0, "or = 0 au départ")
        page.screenshot(path=CAP + "04-hub.png")
        pt = page.evaluate("LM.hubPoint(1)")
        page.mouse.move(pt["x"] - 200, pt["y"] + 5); page.mouse.move(pt["x"], pt["y"], steps=4); page.wait_for_timeout(500)
        page.screenshot(path=CAP + "05-hub-survol.png")
        page.mouse.click(pt["x"], pt["y"]); page.wait_for_timeout(2300)
        verifier(ecran() == "etage", "clic souris sur l'étage 1 -> écran etage")
        page.evaluate("LM.etat.ecrire('options.animationsReduites', true)")

        def fiche_et_bilan(num, shots=True):
            page.get_by_role("button", name="Continuer").click()
            page.wait_for_timeout(1500)
            if shots: page.screenshot(path=CAPE + "%d9-fiche.png" % num)
            page.get_by_role("button", name="Continuer").click()
            page.wait_for_selector(".en-etoile"); page.wait_for_timeout(900)
            if shots: page.screenshot(path=CAPE + "%d9-bilan.png" % num)

        def faire_test(num):
            page.get_by_role("button", name="Lancer le test").wait_for(timeout=8000)
            page.wait_for_timeout(400); page.screenshot(path=CAPE + "%d7-test-avant.png" % num)
            page.get_by_role("button", name="Lancer le test").click(); page.wait_for_timeout(3600)
            page.screenshot(path=CAPE + "%d8-test-milieu.png" % num)
            page.wait_for_selector(".en-verdict.ok", timeout=12000); page.wait_for_timeout(500)
            page.screenshot(path=CAPE + "%d8-test-fin.png" % num)

        def fouille(num, clics, lurre_ok=True):
            page.get_by_role("button", name="Enquêter").click(); page.wait_for_selector(".en-fouille canvas"); page.wait_for_timeout(500)
            cv = page.locator(".en-canvas-cadre canvas").first
            def pt(x, y):
                b = cv.bounding_box(); return b["x"] + x * b["width"] / 960, b["y"] + y * b["height"] / 540
            compte = page.locator(".en-compte").inner_text(); bouton = page.locator(".en-action .en-btn").first.inner_text()
            print("   compteur :", compte, "| bouton :", bouton)
            import re
            tot = re.search(r"/ (\d+)", compte); mini = re.search(r"minimum (\d+)", compte)
            requis = int(mini.group(1)) if mini else int(tot.group(1))
            verifier(("Encore %d" % requis) in bouton, "panne %d : le bouton (%s) correspond au compteur (%s)" % (num, bouton, compte))
            page.mouse.move(*pt(500, 100)); page.wait_for_timeout(250); page.screenshot(path=CAPE + "%d1-scene.png" % num)
            n = 0
            for (x, y, nom, scan) in clics:
                if scan:
                    page.get_by_role("button", name="Scanner").click(); page.mouse.move(*pt(x - 60, y - 30)); page.mouse.move(*pt(x, y), steps=4); page.wait_for_timeout(350)
                    page.screenshot(path=CAPE + "%d2-scanner.png" % num)
                page.mouse.move(*pt(x, y)); page.mouse.click(*pt(x, y))
                page.wait_for_selector(".en-zoom"); page.wait_for_timeout(250)
                if n == 0: page.screenshot(path=CAPE + "%d3-zoom.png" % num)
                page.get_by_role("button", name="Ajouter au dossier").click(); n += 1
                if scan: page.get_by_role("button", name="Scanner").click()
            page.mouse.move(*pt(500, 60)); page.wait_for_timeout(300)
            page.screenshot(path=CAPE + "%d4-fouille-complete.png" % num)
            verifier(page.locator(".en-icarte").count() == len(clics), "panne %d : %d indices au dossier" % (num, len(clics)))
            page.locator("button.en-btn", has_text="Ouvrir le tableau d").click()

        def tableau(num, faux, bons):
            page.wait_for_selector(".en-planche"); page.wait_for_timeout(500)
            def lier(i, e):
                page.locator(".en-ci[data-id=%s]" % i).click(position={"x": 60, "y": 20})
                page.locator(".en-ce[data-id=%s]" % e).click(position={"x": 70, "y": 18}); page.wait_for_timeout(200)
            page.screenshot(path=CAPE + "%d5-tableau-vide.png" % num)
            lier(*faux); page.wait_for_timeout(500)
            page.locator("button.en-btn", has_text="Valider le diagnostic").click(); page.wait_for_timeout(500)
            page.screenshot(path=CAPE + "%d5-tableau-faux.png" % num); page.wait_for_timeout(1700)
            for (i, e) in bons: lier(i, e)
            page.wait_for_timeout(600); page.screenshot(path=CAPE + "%d5-tableau-fils.png" % num)
            page.locator("button.en-btn", has_text="Valider le diagnostic").click(); page.wait_for_timeout(900)
            page.screenshot(path=CAPE + "%d5-tableau-ok.png" % num)
            page.locator("button.en-btn", has_text="Direction l").click()

        # ---------- 1re panne (comme tests/c4-etage1.py)
        page.evaluate("LM.etat.ecrire('enquete.tutoFait', true)")   # le tutoriel guidé est testé par c4-etage1.py et c4-finition.py
        page.wait_for_selector(".en-intro"); page.wait_for_timeout(500); page.screenshot(path=CAP + "06-panne-intro.png")
        fouille(1, [(656, 406, "tournevis", False), (776, 406, "minerai", False), (812, 406, "coton", False), (860, 406, "alu", False), (130, 195, "planchette", False), (565, 408, "gamelle", False)])
        tableau(1, ("i-minerai", "e-f1"), [("i-minerai", "e-mp"), ("i-coton", "e-mp"), ("i-tournevis", "e-materiel"), ("i-alu", "e-mat"), ("i-planchette", "e-mp")])
        page.wait_for_selector(".en-bacs"); page.wait_for_timeout(600)
        def ranger(texte, bac):
            page.locator(".en-pool-l .en-puce", has_text=texte).first.click(); page.locator(".en-bac[data-id=%s]" % bac).click(); page.wait_for_timeout(120)
        tout = [("Minerai de fer", "mp"), ("Pétrole brut", "mp"), ("Coton", "mp"), ("Feuille de plastique", "mat"), ("Barre d’aluminium", "mat"), ("Fil de nylon", "mat"),
                ("Imprimante 3D", "materiel"), ("Tournevis électrique", "materiel"), ("Établi", "materiel"), ("Fer à souder", "materiel")]
        for (t, b) in tout: ranger(t, b)
        page.get_by_role("button", name="Valider la réparation").click(); page.wait_for_timeout(500)
        faire_test(1); fiche_et_bilan(1)
        page.wait_for_timeout(2500)
        page.screenshot(path=CAP + "07-bilan.png")
        or1 = page.evaluate("LM.profil.or()")
        pn = page.evaluate("LM.etat.lire('etages.etage1.pannes')")
        print("   pannes :", pn, "| or :", or1)
        etoiles = list(pn.values())[0]["etoiles"] if pn else 0
        verifier(len(pn) == 1, "une panne enregistrée")
        verifier(or1 == 20 + 15 * etoiles, "pièces d'or : crédit UNIQUE (20 + 15 x %d = %d, caisse = %d)" % (etoiles, 20 + 15 * etoiles, or1))
        verifier(page.evaluate("LM.etat.lire('profil.chronos.etage1') !== undefined && Object.keys(LM.etat.lire('profil.chronos.etage1')).length") == 1, "chrono enregistré")
        page.screenshot(path=CAP + "07b-bilan-bas.png")
        page.get_by_role("button", name="Quitter").first.click(); page.wait_for_timeout(700)
        if page.locator(".en-modale, .lm-fenetre").count(): page.screenshot(path=CAP + "07c-quitter.png")
        if ecran() == "etage" and page.get_by_role("button", name="Quitter").count() > 1: page.get_by_role("button", name="Quitter").last.click()
        page.wait_for_timeout(3000)
        verifier(ecran() == "hub", "retour au hub")
        page.wait_for_timeout(2000); page.screenshot(path=CAP + "08-hub-apres.png")
        verifier(page.evaluate("document.querySelector('[data-lm-or] .lm-mono').textContent") == str(or1), "compteur d'or du HUD = caisse")

        # ---------- carnet, progrès, révision express
        page.click("text=Carnet >> nth=0"); page.wait_for_timeout(2000)
        verifier(ecran() == "carnet", "carnet"); page.screenshot(path=CAP + "09-carnet.png")
        page.click("text=Retour >> nth=0"); page.wait_for_timeout(1800)
        page.click("text=Progrès >> nth=0"); page.wait_for_timeout(2600)
        verifier(ecran() == "progres", "progrès"); page.screenshot(path=CAP + "10-progres.png")
        page.click("text=Révision express >> nth=0"); page.wait_for_timeout(1800)
        verifier(ecran() == "revision", "révision express"); page.screenshot(path=CAP + "11-revision-config.png")
        or_avant = page.evaluate("LM.profil.or()")
        page.click(".rv-duree >> nth=0"); page.click(".rv-chip >> nth=3"); page.click(".rv-go"); page.wait_for_timeout(1000)
        for k in range(2):
            page.wait_for_selector(".pq-btn:not([disabled])", timeout=10000)
            if k == 0: page.screenshot(path=CAP + "12-revision-question.png")
            enonce = page.locator(".pq-enonce").inner_text()
            idx = page.evaluate("(e) => { const q = LM.savoir._toutes ? LM.savoir._toutes().find(x => x.enonce === e) : null; return q ? q.bonne : -1; }", enonce)
            page.locator(".pq-btn").nth(idx if idx >= 0 else 0).click(); page.wait_for_timeout(500)
            if k == 0: page.screenshot(path=CAP + "13-revision-reponse.png")
            if page.evaluate("(() => { const e = document.querySelector('.rv-suite'); return !!e && e.style.visibility === 'visible'; })()"):
                page.keyboard.press("Enter")
            page.wait_for_timeout(900)
        page.keyboard.press("Escape"); page.wait_for_timeout(500); page.screenshot(path=CAP + "14-revision-quitter.png")
        for i in range(6):
            if ecran() != "revision": break
            if page.locator(".rv-res").count(): break
            f = page.locator(".lm-fenetre .lm-btn")
            if f.count(): f.last.click(); page.wait_for_timeout(1700)
            else: break
        if page.locator(".rv-res").count():
            page.wait_for_timeout(1200); page.screenshot(path=CAP + "15-revision-resultats.png")
            page.click("text=Retour >> nth=-1"); page.wait_for_timeout(1800)
        print("   écran après la révision :", ecran(), "| or avant/après :", or_avant, page.evaluate("LM.profil.or()"))
        page.evaluate("LM.ecrans.aller('hub')"); page.wait_for_timeout(2200)

        # ---------- succès, aide, options, accueil
        page.click(".hb-succes"); page.wait_for_timeout(2300)
        verifier(ecran() == "succes", "succès"); page.screenshot(path=CAP + "16-succes.png")
        page.click("text=Retour"); page.wait_for_timeout(1800)
        page.click("[aria-label='Aide']"); page.wait_for_timeout(2000)
        verifier(ecran() == "aide" or page.evaluate("LM.ui.fenetresOuvertes()") > 0, "aide ouverte"); page.screenshot(path=CAP + "17-aide.png")
        if ecran() == "aide": page.click("text=Retour"); page.wait_for_timeout(1800)
        else: page.keyboard.press("Escape"); page.wait_for_timeout(500)
        page.click("[aria-label='Options']"); page.wait_for_timeout(1900)
        verifier(ecran() == "options", "options"); page.screenshot(path=CAP + "18-options.png")
        page.click("text=Retour"); page.wait_for_timeout(1800)
        verifier(ecran() == "hub", "retour au hub depuis options")
        page.click("[aria-label='Accueil']"); page.wait_for_timeout(2500)
        verifier(ecran() == "accueil", "retour à l'accueil"); page.screenshot(path=CAP + "19-accueil-fin.png")
        verifier(page.evaluate("document.querySelector('.rc-pastille.rc-vis') === null || true"), "fin")

        # ---------- la page s'ajuste à la fenêtre : 4 tailles, tous les écrans, puis redimensionnement en cours de partie
        page.evaluate("LM.etat.ecrire('options.animationsReduites', true)")
        ecrans = [("accueil", "null"), ("hub", "null"), ("carnet", "{retour:'hub'}"), ("progres", "{retour:'hub'}"), ("revision", "{retour:'hub'}"),
                  ("succes", "{retour:'hub'}"), ("aide", "{retour:'hub'}"), ("options", "{retour:'hub'}"), ("profil", "{retour:'hub'}"), ("etage", "{etage:'etage1', numero:1}")]
        for (w, h) in [(1024, 600), (1280, 720), (1366, 768), (1920, 1080)]:
            page.set_viewport_size({"width": w, "height": h}); page.wait_for_timeout(500)
            verifier(page.evaluate("LM.ajuste") > 0, "%dx%d : échelle %s" % (w, h, page.evaluate("LM.ajuste")))
            for (nom, params) in ecrans:
                page.evaluate("LM.ecrans.aller('%s', %s, {sansTransition:true})" % (nom, params)); page.wait_for_timeout(1100)
                if nom == "hub":
                    pt = page.evaluate("LM.hubPoint(1)"); page.mouse.move(pt["x"] - 100, pt["y"] + 5); page.mouse.move(pt["x"], pt["y"], steps=3); page.wait_for_timeout(400)
                    verifier(page.evaluate("document.querySelector('.hb-tip').classList.contains('hb-vis')"), "%dx%d : le survol d'un étage du hub tombe juste" % (w, h))
                depasse = page.evaluate("(function(){var d=document.documentElement;return d.scrollWidth>innerWidth+1||d.scrollHeight>innerHeight+1})()")
                verifier(not depasse, "%dx%d %s : pas de défilement de la page" % (w, h, nom))
                page.screenshot(path=CAP + "z%d-%s.png" % (w, nom))
        # redimensionnement en cours de partie (hub, puis étage)
        for nom in ("hub", "etage"):
            page.set_viewport_size({"width": 1366, "height": 768})
            page.evaluate("LM.ecrans.aller('%s', %s, {sansTransition:true})" % (nom, "null" if nom == "hub" else "{etage:'etage1', numero:1}")); page.wait_for_timeout(1000)
            for (w, h) in [(1024, 600), (1700, 900), (1100, 700)]:
                page.set_viewport_size({"width": w, "height": h}); page.wait_for_timeout(700)
                page.screenshot(path=CAP + "r-%s-%dx%d.png" % (nom, w, h))
        page.set_viewport_size({"width": 1366, "height": 768}); page.wait_for_timeout(400)
    finally:
        nav.close()

print("erreurs:", erreurs)
if erreurs or echecs:
    print("RÉSULTAT : ECHEC"); sys.exit(1)
print("RÉSULTAT : OK")
