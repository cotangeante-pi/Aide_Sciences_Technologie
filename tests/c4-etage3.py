# Test C4-3 : joue TOUT l'étage 3 « Le bras articulé » (4 pannes + test de fin d'étage) avec de vrais clics, depuis index.html.
# Lancer : sh outils/un-test-a-la-fois.sh python3 reveil-de-la-machine/tests/c4-etage3.py
import os, re, sys, time
from playwright.sync_api import sync_playwright

ICI = os.path.dirname(os.path.abspath(__file__))
URL = "file://" + os.path.join(os.path.dirname(ICI), "index.html")
CAP = "/private/tmp/claude-501/captures-la-machine/c4e3-"
os.makedirs(os.path.dirname(CAP), exist_ok=True)
erreurs, echecs = [], []
T0 = time.time()

def verifier(cond, msg):
    print(("OK   " if cond else "ECHEC ") + msg)
    if not cond: echecs.append(msg)

def main():
    with sync_playwright() as pw:
        nav = pw.chromium.launch()
        try:
            page = nav.new_page(viewport={"width": 1366, "height": 768})
            page.on("console", lambda m: erreurs.append("console: " + m.text) if m.type == "error" and "Failed to load resource" not in m.text else None)
            page.on("pageerror", lambda e: erreurs.append("pageerror: " + str(e)))
            page.goto(URL); page.evaluate("localStorage.clear()"); page.reload()
            page.wait_for_function("window.LM && LM.pret"); page.wait_for_timeout(2500)
            # étages 1 et 2 marqués réparés, pour que le 3 soit ouvert
            page.evaluate("for (var i = 1; i <= 2; i++) { LM.etat.ecrire('etages.etage' + i + '.termine', true); LM.etat.ecrire('etages.e' + i + '.repare', true); }")
            verifier(page.evaluate("!!LM.etages.obtenir('etage3')"), "étage 3 défini")
            page.evaluate("LM.ecrans.aller('etage', {etage:'etage3', numero:3})"); page.wait_for_timeout(2000)
            verifier(page.evaluate("LM.ecrans.courant()") == "etage", "écran etage ouvert")
            page.evaluate("LM.etat.ecrire('options.animationsReduites', true)")

            def valider(): page.get_by_role("button", name="Valider la réparation").click()

            def fiche_et_bilan(num):
                page.get_by_role("button", name="Continuer").click(); page.wait_for_timeout(1500)
                page.screenshot(path=CAP + "%d9-fiche.png" % num)
                page.get_by_role("button", name="Continuer").click()
                page.wait_for_selector(".en-etoile"); page.wait_for_timeout(900)
                page.screenshot(path=CAP + "%d9-bilan.png" % num)

            def test_perso(num, pauses):
                page.get_by_role("button", name="Lancer le test").wait_for(timeout=8000)
                page.wait_for_timeout(400); page.screenshot(path=CAP + "%d7-test-avant.png" % num)
                page.get_by_role("button", name="Lancer le test").click()
                for k, ms in enumerate(pauses):
                    page.wait_for_timeout(ms); page.screenshot(path=CAP + "%d8-test-%d.png" % (num, k + 1))
                page.wait_for_selector(".en-verdict.ok", timeout=14000); page.wait_for_timeout(500)
                page.screenshot(path=CAP + "%d8-test-fin.png" % num)

            def test_banc(num):
                page.wait_for_selector(".en-test canvas", timeout=8000); page.wait_for_timeout(1200)
                page.screenshot(path=CAP + "%d7-test-compte.png" % num)
                page.wait_for_timeout(3800); page.screenshot(path=CAP + "%d8-test-milieu.png" % num)
                page.wait_for_selector(".en-verdict.ok", timeout=20000); page.wait_for_timeout(600)
                page.screenshot(path=CAP + "%d8-test-fin.png" % num)

            def fouille(num, clics):
                page.get_by_role("button", name="Enquêter").click(); page.wait_for_selector(".en-fouille canvas"); page.wait_for_timeout(600)
                cv = page.locator(".en-canvas-cadre canvas").first
                def pt(x, y):
                    b = cv.bounding_box(); return b["x"] + x * b["width"] / 960, b["y"] + y * b["height"] / 540
                compte = page.locator(".en-compte").inner_text(); bouton = page.locator(".en-action .en-btn").first.inner_text()
                print("   compteur :", compte, "| bouton :", bouton)
                tot = re.search(r"/ (\d+)", compte); mini = re.search(r"minimum (\d+)", compte)
                requis = int(mini.group(1)) if mini else int(tot.group(1))
                verifier(("Encore %d" % requis) in bouton, "panne %d : le bouton (%s) correspond au compteur (%s)" % (num, bouton, compte))
                page.mouse.move(*pt(500, 30)); page.wait_for_timeout(250); page.screenshot(path=CAP + "%d1-scene.png" % num)
                n = 0
                for (x, y, nom, scan) in clics:
                    if scan:
                        page.get_by_role("button", name="Scanner").click(); page.mouse.move(*pt(x - 60, y - 30)); page.mouse.move(*pt(x, y), steps=4); page.wait_for_timeout(350)
                        page.screenshot(path=CAP + "%d2-scanner.png" % num)
                    page.mouse.move(*pt(x, y)); page.mouse.click(*pt(x, y))
                    page.wait_for_selector(".en-zoom"); page.wait_for_timeout(250)
                    if n == 0: page.screenshot(path=CAP + "%d3-zoom.png" % num)
                    page.get_by_role("button", name="Ajouter au dossier").click(); n += 1
                    if scan: page.get_by_role("button", name="Scanner").click()
                page.mouse.move(*pt(500, 60)); page.wait_for_timeout(300)
                page.screenshot(path=CAP + "%d4-fouille-complete.png" % num)
                verifier(page.locator(".en-icarte").count() == len(clics), "panne %d : %d indices au dossier" % (num, len(clics)))
                page.locator("button.en-btn", has_text="Ouvrir le tableau d").click()

            def tableau(num, faux, bons):
                page.wait_for_selector(".en-planche"); page.wait_for_timeout(500)
                def lier(i, e):
                    page.locator(".en-ci[data-id=%s]" % i).click(position={"x": 60, "y": 20})
                    page.locator(".en-ce[data-id=%s]" % e).click(position={"x": 70, "y": 18}); page.wait_for_timeout(200)
                page.screenshot(path=CAP + "%d5-tableau-vide.png" % num)
                lier(*faux); page.wait_for_timeout(500)
                page.locator("button.en-btn", has_text="Valider le diagnostic").click(); page.wait_for_timeout(500)
                page.screenshot(path=CAP + "%d5-tableau-faux.png" % num); page.wait_for_timeout(1700)
                for (i, e) in bons: lier(i, e)
                page.wait_for_timeout(600); page.screenshot(path=CAP + "%d5-tableau-fils.png" % num)
                page.locator("button.en-btn", has_text="Valider le diagnostic").click(); page.wait_for_timeout(900)
                page.screenshot(path=CAP + "%d5-tableau-ok.png" % num)
                page.locator("button.en-btn", has_text="Direction l").click()

            def ranger(texte, bac):
                page.locator(".en-pool-l .en-puce", has_text=texte).first.click(); page.locator(".en-bac[data-id=%s]" % bac).click(); page.wait_for_timeout(120)

            def relier(g, d): page.locator(".en-c-g", has_text=g).click(); page.locator(".en-c-d", has_text=re.compile("^" + d)).click(); page.wait_for_timeout(120)

            # =============== PANNE 1 : le bras de travers ===============
            page.wait_for_selector(".en-intro"); page.wait_for_timeout(500); page.screenshot(path=CAP + "10-intro.png")
            fouille(1, [(875, 362, "canard", False), (765, 357, "carnet", False), (560, 427, "rail", False), (352, 410, "chariot", False), (318, 366, "tourelle", False), (336, 316, "colonne", False), (340, 400, "scan", True)])
            tableau(1, ("i-chariot", "e-f1"), [("i-carnet", "e-trans"), ("i-carnet", "e-rot"), ("i-carnet", "e-helic"), ("i-rail", "e-trans"), ("i-chariot", "e-trans"), ("i-tourelle", "e-rot"), ("i-colonne", "e-helic"), ("i-scan", "e-trans"), ("i-scan", "e-rot")])
            page.wait_for_selector(".en-bacs"); page.wait_for_timeout(600); page.screenshot(path=CAP + "16-trier-debut.png")
            tri1 = [("Cabine d’ascenseur", "trans"), ("Tiroir", "trans"), ("Aiguilles", "rot"), ("Pales", "rot"), (re.compile("^Bouchon"), "helic"), ("Tire-bouchon", "helic")]
            for (t, b) in tri1: ranger(t, "rot" if t == "Tiroir" else b)
            page.screenshot(path=CAP + "16-trier-plein.png")
            valider(); page.wait_for_timeout(600); page.screenshot(path=CAP + "16-trier-faux.png"); page.wait_for_timeout(1700)
            ranger("Tiroir", "trans"); valider(); page.wait_for_timeout(500)
            page.wait_for_selector(".en-relier", timeout=6000); page.wait_for_timeout(700); page.screenshot(path=CAP + "17-relier-debut.png")
            relier("Le chariot,", "Un axe"); relier("La tourelle,", "Deux rainures"); relier("La colonne,", "Des filets")
            valider(); page.wait_for_timeout(500); page.screenshot(path=CAP + "17-relier-faux.png"); page.wait_for_timeout(1700)
            relier("Le chariot,", "Deux rainures"); relier("La tourelle,", "Un axe")
            page.screenshot(path=CAP + "17-relier-liens.png")
            valider(); page.wait_for_timeout(400)
            test_perso(1, [1800, 2400, 2400]); fiche_et_bilan(1)

            # =============== PANNE 2 : la pince ===============
            page.get_by_role("button", name="Panne suivante").click(); page.wait_for_selector(".en-intro"); page.wait_for_timeout(500); page.screenshot(path=CAP + "20-intro.png")
            fouille(2, [(475, 241, "sticker", False), (765, 357, "carnet", False), (363, 265, "pivot", False), (500, 285, "mors", False), (185, 265, "soudure", False), (800, 200, "devis", False), (470, 318, "scan", True)])
            tableau(2, ("i-soudure", "e-f2"), [("i-carnet", "e-besoin"), ("i-pivot", "e-fixe"), ("i-mors", "e-fixe"), ("i-soudure", "e-perm"), ("i-devis", "e-perm"), ("i-scan", "e-fixe")])
            page.wait_for_selector(".en-bacs"); page.wait_for_timeout(700); page.screenshot(path=CAP + "26-trier-debut.png")
            tri2 = [("Deux tôles", "fp"), ("Deux planches", "fp"), ("étagère", "fn"), ("plaque", "fn"), ("ciseaux", "mp"), ("charnière rivetée", "mp"), ("goupille", "mn"), ("porte, fixée", "mn")]
            for (t, b) in tri2: ranger(t, "mn" if t == "Deux tôles" else b)
            page.screenshot(path=CAP + "26-trier-plein.png")
            valider(); page.wait_for_timeout(600); page.screenshot(path=CAP + "26-trier-faux.png"); page.wait_for_timeout(1700)
            ranger("Deux tôles", "fp"); valider(); page.wait_for_timeout(500)
            page.wait_for_selector(".en-grille", timeout=6000); page.wait_for_timeout(800); page.screenshot(path=CAP + "27-choisir-debut.png")
            page.locator(".en-opt", has_text="Mors : liaison fixe (soudés) · Poignet : liaison non permanente").click(); valider(); page.wait_for_timeout(500); page.screenshot(path=CAP + "27-choisir-faux.png"); page.wait_for_timeout(1500)
            page.locator(".en-opt", has_text="Mors : liaison mobile (un axe) · Poignet : liaison non permanente").click(); page.screenshot(path=CAP + "27-choisir-bon-select.png")
            valider(); page.wait_for_timeout(500)
            test_perso(2, [1500, 2000, 2200]); fiche_et_bilan(2)

            # =============== PANNE 3 : le levier ===============
            page.get_by_role("button", name="Panne suivante").click(); page.wait_for_selector(".en-intro"); page.wait_for_timeout(500); page.screenshot(path=CAP + "30-intro.png")
            fouille(3, [(875, 358, "gamelle", False), (765, 357, "carnet", False), (90, 372, "pivot", False), (340, 435, "verin", False), (528, 375, "caisse", False), (790, 230, "maquette", False), (340, 380, "scan", True)])
            tableau(3, ("i-maquette", "e-f1"), [("i-carnet", "e-besoin"), ("i-pivot", "e-milieu"), ("i-verin", "e-milieu"), ("i-caisse", "e-milieu"), ("i-maquette", "e-effet"), ("i-scan", "e-milieu")])
            page.wait_for_selector(".en-placer"); page.wait_for_timeout(700); page.screenshot(path=CAP + "36-placer-debut.png")
            def poser(nom, i):
                page.locator(".en-pl-pool .en-puce", has_text=nom).first.click(); page.locator(".en-pl-slot[data-i='%d']" % i).click(); page.wait_for_timeout(150)
            poser("Point d’appui", 0); page.screenshot(path=CAP + "36-placer-un.png")
            poser("Force motrice", 1); poser("Force résistante", 2)
            page.screenshot(path=CAP + "36-placer-plein.png")
            valider(); page.wait_for_timeout(600); page.screenshot(path=CAP + "36-placer-faux.png"); page.wait_for_timeout(1700)
            # glisser-déposer pour la bonne réponse : force motrice à gauche, charge au milieu, appui à droite
            def glisser(nom, i):
                tu = page.locator(".en-pl-pool .en-puce", has_text=nom).first.bounding_box(); z = page.locator(".en-pl-slot[data-i='%d']" % i).bounding_box()
                page.mouse.move(tu["x"] + 30, tu["y"] + 15); page.mouse.down(); page.mouse.move(z["x"] + z["width"] / 2, z["y"] + 60, steps=6); page.mouse.up(); page.wait_for_timeout(180)
            glisser("Force motrice", 0); glisser("Force résistante", 1); poser("Point d’appui", 2)
            page.screenshot(path=CAP + "36-placer-bon.png")
            valider(); page.wait_for_timeout(500)
            page.wait_for_selector(".en-bacs", timeout=6000); page.wait_for_timeout(700); page.screenshot(path=CAP + "37-trier-debut.png")
            tri3 = [("ciseaux", "appui"), ("balançoire", "appui"), ("brouette", "resistant"), ("casse-noix", "resistant"), ("épiler", "moteur"), ("hockey", "moteur")]
            for (t, b) in tri3: ranger(t, "appui" if t == "hockey" else b)
            page.screenshot(path=CAP + "37-trier-plein.png")
            valider(); page.wait_for_timeout(600); page.screenshot(path=CAP + "37-trier-faux.png"); page.wait_for_timeout(1700)
            ranger("hockey", "moteur"); valider(); page.wait_for_timeout(500)
            test_banc(3); fiche_et_bilan(3)

            # =============== PANNE 4 : la charge au 3e étage ===============
            page.get_by_role("button", name="Panne suivante").click(); page.wait_for_selector(".en-intro"); page.wait_for_timeout(500); page.screenshot(path=CAP + "40-intro.png")
            fouille(4, [(656, 410, "hache", False), (800, 357, "carnet", False), (470, 430, "caisse", False), (480, 85, "poutre", False), (287, 284, "vide", False), (790, 186, "palier", False), (580, 420, "rampe", False), (500, 395, "scan", True)])
            tableau(4, ("i-caisse", "e-f3"), [("i-carnet", "e-rien"), ("i-carnet", "e-direction"), ("i-caisse", "e-rien"), ("i-scan", "e-rien"), ("i-poutre", "e-direction"), ("i-vide", "e-direction"), ("i-palier", "e-espace"), ("i-rampe", "e-espace")])
            page.wait_for_selector(".en-grille"); page.wait_for_timeout(800); page.screenshot(path=CAP + "46-choisir-debut.png")
            page.locator(".en-opt", has_text="Un plan incliné").click(); valider(); page.wait_for_timeout(500); page.screenshot(path=CAP + "46-choisir-faux.png"); page.wait_for_timeout(1500)
            page.locator(".en-opt", has_text="Une poulie").click(); page.screenshot(path=CAP + "46-choisir-bon-select.png")
            valider(); page.wait_for_timeout(500)
            page.wait_for_selector(".en-relier", timeout=6000); page.wait_for_timeout(700); page.screenshot(path=CAP + "47-relier-debut.png")
            relier("rampe", "Coin"); relier("hache", "Plan incliné"); relier("tire-bouchon", "Vis"); relier("pied-de-biche", "Levier"); relier("volant", "Roue"); relier("contour de la roue", "Cabestan")
            valider(); page.wait_for_timeout(500); page.screenshot(path=CAP + "47-relier-faux.png"); page.wait_for_timeout(1700)
            relier("rampe", "Plan incliné"); relier("hache", "Coin")
            page.screenshot(path=CAP + "47-relier-liens.png")
            valider(); page.wait_for_timeout(400)
            test_banc(4)
            page.get_by_role("button", name="Continuer").click(); page.wait_for_timeout(1500); page.screenshot(path=CAP + "49-fiche.png")
            page.get_by_role("button", name="Continuer").click(); page.wait_for_selector(".en-etoile"); page.wait_for_timeout(900); page.screenshot(path=CAP + "49-bilan.png")

            # =============== TEST DE FIN D'ÉTAGE ===============
            page.get_by_role("button", name="Test de fin d").click(); page.wait_for_selector(".en-final-intro"); page.wait_for_timeout(500); page.screenshot(path=CAP + "50-final-intro.png")
            page.get_by_role("button", name="C’est parti").click()
            bonnes = ["Une translation", "Une liaison permanente", "Un levier inter-résistant", "La roue", "Le cabestan"]
            mauvaises = ["Une rotation", None, "Un levier inter-appui", None, None]
            for i in range(5):
                page.wait_for_selector(".en-q", timeout=15000); page.wait_for_timeout(500); page.screenshot(path=CAP + "5%d-final-station.png" % (i + 1))
                if mauvaises[i]:
                    page.locator(".en-q-choix .en-btn", has_text=mauvaises[i]).first.click(); page.wait_for_timeout(500)
                    if i == 0: page.screenshot(path=CAP + "5%d-final-faux.png" % (i + 1))
                page.locator(".en-q-choix .en-btn", has_text=bonnes[i]).first.click(); page.wait_for_timeout(500)
                page.screenshot(path=CAP + "5%d-final-bon.png" % (i + 1))
            page.wait_for_timeout(1500); page.screenshot(path=CAP + "59-final-lampe.png")
            page.get_by_role("button", name="Terminer l").wait_for(timeout=12000)
            page.get_by_role("button", name="Terminer l").click(); page.wait_for_timeout(1000); page.screenshot(path=CAP + "60-fin-etage.png")
            etat = page.evaluate("({t: LM.etat.lire('etages.etage3.termine'), r: LM.etat.lire('etages.e3.repare'), f: LM.etat.lire('etages.etage3.testFinal'), p: Object.keys(LM.etat.lire('etages.etage3.pannes', {})).length, fiches: LM.savoir ? LM.savoir.nbDebloquees() : -1, or: LM.profil && LM.profil.or ? LM.profil.or() : -1})")
            print("sauvegarde :", etat)
            verifier(etat["t"] is True and etat["r"] is True, "étage 3 marqué réparé (etages.etage3.termine et etages.e3.repare)")
            verifier(etat["p"] == 4, "4 pannes sauvegardées")
            verifier(etat["fiches"] in (-1, 20), "20 fiches du carnet débloquées (%s)" % etat["fiches"])
            # retour à l'étage 1 : la scène de la panne 1 (haut du décor)
            page.evaluate("LM.ecrans.aller('etage', {etage:'etage1', panne:0})"); page.wait_for_timeout(1500)
            page.get_by_role("button", name="Enquêter").click(); page.wait_for_selector(".en-fouille canvas"); page.wait_for_timeout(800); page.screenshot(path=CAP + "90-etage1-scene.png")
        finally:
            print("durée : %.0f s" % (time.time() - T0))
            nav.close()
    if erreurs:
        print("ERREURS :"); [print(" ", e) for e in erreurs]
    verifier(not erreurs, "0 erreur console")
    if echecs or erreurs: sys.exit(1)
    print("OK : étage 3 joué de bout en bout.")

main()
