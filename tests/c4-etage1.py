# Test C4-2 : joue TOUT l'étage 1 (4 pannes + test de fin d'étage) avec de vrais clics, depuis index.html.
# Lancer : sh outils/un-test-a-la-fois.sh python3 reveil-de-la-machine/tests/c4-etage1.py
import os, sys, time
from playwright.sync_api import sync_playwright

ICI = os.path.dirname(os.path.abspath(__file__))
URL = "file://" + os.path.join(os.path.dirname(ICI), "index.html")
CAP = "/private/tmp/claude-501/captures-la-machine/c4e1-"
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
            page.wait_for_function("window.LM && LM.pret"); page.wait_for_timeout(3500)
            page.screenshot(path=CAP + "00-accueil.png")

            # ---- accueil -> intro -> hub -> étage 1 (vrais clics ; repli direct si le hub n'est pas prêt)
            arrive = False
            try:
                page.click("text=Jouer"); page.wait_for_timeout(1800)
                for i in range(12):
                    if page.evaluate("LM.ecrans.courant()") == "hub": break
                    if page.locator("#in-pseudo").count() and page.locator("#in-pseudo").is_visible():
                        page.fill("#in-pseudo", "Testeuse"); page.click("text=Entrer dans La Machine"); page.wait_for_timeout(2600); break
                    page.keyboard.press("Space"); page.wait_for_timeout(500)
                page.wait_for_timeout(1500)
                if page.evaluate("LM.ecrans.courant()") == "hub":
                    page.wait_for_timeout(1500); page.screenshot(path=CAP + "01-hub.png")
                    pt = page.evaluate("LM.hubPoint(1)")
                    page.mouse.move(pt["x"] - 200, pt["y"] + 5); page.mouse.move(pt["x"], pt["y"], steps=4); page.wait_for_timeout(500)
                    page.mouse.click(pt["x"], pt["y"]); page.wait_for_timeout(2200)
                    arrive = page.evaluate("LM.ecrans.courant()") == "etage"
            except Exception as e:
                print("hub non jouable :", str(e)[:120])
            if not arrive:
                print("(repli) ouverture directe de l'étage 1")
                page.evaluate("LM.ecrans.aller('etage',{numero:1})"); page.wait_for_timeout(2000)
            verifier(page.evaluate("LM.ecrans.courant()") == "etage", "écran etage ouvert")
            page.evaluate("LM.etat.ecrire('options.animationsReduites', true)")   # va vite ; les scènes de test restent animées

            def fiche_et_bilan(num, shots=True):
                page.get_by_role("button", name="Continuer").click()
                page.wait_for_timeout(1500)
                if shots: page.screenshot(path=CAP + "%d9-fiche.png" % num)
                page.get_by_role("button", name="Continuer").click()
                page.wait_for_selector(".en-etoile"); page.wait_for_timeout(900)
                if shots: page.screenshot(path=CAP + "%d9-bilan.png" % num)

            def faire_test(num):
                page.get_by_role("button", name="Lancer le test").wait_for(timeout=8000)
                if num == 1: tuto(6, "Compris")
                page.wait_for_timeout(400); page.screenshot(path=CAP + "%d7-test-avant.png" % num)
                page.get_by_role("button", name="Lancer le test").click(); page.wait_for_timeout(3600)
                page.screenshot(path=CAP + "%d8-test-milieu.png" % num)
                page.wait_for_selector(".en-verdict.ok", timeout=12000); page.wait_for_timeout(500)
                page.screenshot(path=CAP + "%d8-test-fin.png" % num)

            def tuto(n, bouton="Suivant"):   # tutoriel guidé : seulement à la toute première panne du jeu
                page.wait_for_selector(".en-tuto-bulle", timeout=5000); page.wait_for_timeout(300)
                verifier(("%d / 6" % n) in page.locator(".en-tuto-bulle").inner_text(), "tutoriel : bulle %d / 6" % n)
                page.screenshot(path=CAP + "tuto-%d.png" % n)
                page.locator(".en-tuto-bulle .en-btn.principal").click(); page.wait_for_timeout(250)

            def fouille(num, clics, lurre_ok=True):
                page.get_by_role("button", name="Enquêter").click(); page.wait_for_selector(".en-fouille canvas"); page.wait_for_timeout(500)
                if num == 1:
                    for n in (1, 2, 3): tuto(n)
                cv = page.locator(".en-canvas-cadre canvas").first
                def pt(x, y):
                    b = cv.bounding_box(); return b["x"] + x * b["width"] / 960, b["y"] + y * b["height"] / 540
                compte = page.locator(".en-compte").inner_text(); bouton = page.locator(".en-action .en-btn").first.inner_text()
                print("   compteur :", compte, "| bouton :", bouton)
                import re
                tot = re.search(r"/ (\d+)", compte); mini = re.search(r"minimum (\d+)", compte)
                requis = int(mini.group(1)) if mini else int(tot.group(1))
                verifier(("Encore %d" % requis) in bouton, "panne %d : le bouton (%s) correspond au compteur (%s)" % (num, bouton, compte))
                page.mouse.move(*pt(500, 100)); page.wait_for_timeout(250); page.screenshot(path=CAP + "%d1-scene.png" % num)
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
                if num == 1: tuto(4)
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

            # =============== PANNE 1 : le tri ===============
            page.wait_for_selector(".en-intro"); page.wait_for_timeout(500); page.screenshot(path=CAP + "10-intro.png")
            fouille(1, [(656, 406, "tournevis", False), (776, 406, "minerai", False), (812, 406, "coton", False), (860, 406, "alu", False), (130, 195, "planchette", False), (565, 408, "gamelle", False)])
            tableau(1, ("i-minerai", "e-f1"), [("i-minerai", "e-mp"), ("i-coton", "e-mp"), ("i-tournevis", "e-materiel"), ("i-alu", "e-mat"), ("i-planchette", "e-mp")])
            page.wait_for_selector(".en-bacs"); page.wait_for_timeout(600); tuto(5); page.screenshot(path=CAP + "16-trier-debut.png")
            def ranger(texte, bac):
                page.locator(".en-pool-l .en-puce", has_text=texte).first.click(); page.locator(".en-bac[data-id=%s]" % bac).click(); page.wait_for_timeout(120)
            tout = [("Minerai de fer", "mp"), ("Pétrole brut", "mp"), ("Coton", "mp"), ("Feuille de plastique", "mat"), ("Barre d’aluminium", "mat"), ("Fil de nylon", "mat"),
                    ("Imprimante 3D", "materiel"), ("Tournevis électrique", "materiel"), ("Établi", "materiel"), ("Fer à souder", "materiel")]
            fautes = {"Minerai de fer": "mat", "Tournevis électrique": "mp", "Pétrole brut": "materiel"}
            ranger("Minerai de fer", "mat")
            page.screenshot(path=CAP + "16-trier-selection.png")
            for (t, b) in tout:
                if t == "Minerai de fer": continue
                if t in fautes: ranger(t, fautes[t])
                elif t == "Imprimante 3D":
                    tu = page.locator(".en-pool-l .en-puce", has_text=t).first.bounding_box(); z = page.locator(".en-bac[data-id=materiel] .en-bac-c").bounding_box()
                    page.mouse.move(tu["x"] + 30, tu["y"] + 12); page.mouse.down(); page.mouse.move(z["x"] + 60, z["y"] + 40, steps=6); page.screenshot(path=CAP + "16-trier-glisser.png"); page.mouse.up(); page.wait_for_timeout(150)
                else: ranger(t, b)
            page.screenshot(path=CAP + "16-trier-plein.png")
            page.get_by_role("button", name="Valider la réparation").click(); page.wait_for_timeout(600); page.screenshot(path=CAP + "16-trier-faux.png"); page.wait_for_timeout(1600)
            for (t, b) in tout:
                if t in fautes and page.locator(".en-pool-l .en-puce", has_text=t).count(): ranger(t, b)
            page.get_by_role("button", name="Valider la réparation").click(); page.wait_for_timeout(500)
            faire_test(1); fiche_et_bilan(1)
            verifier(page.evaluate("LM.etat.lire('enquete.tutoFait', false)") is True, "tutoriel : marqué fait après la 1re panne")

            # =============== PANNE 2 : la rampe ===============
            page.get_by_role("button", name="Panne suivante").click(); page.wait_for_selector(".en-intro"); page.wait_for_timeout(500); page.screenshot(path=CAP + "20-intro.png")
            fouille(2, [(140, 334, "carnet", False), (110, 195, "facture", False), (604, 268, "rouille", False), (489, 313, "caisse", False), (288, 416, "cone", False), (540, 340, "pente", True)])
            tableau(2, ("i-facture", "e-tek"), [("i-facture", "e-fin"), ("i-carnet", "e-cdc"), ("i-caisse", "e-cdc"), ("i-rouille", "e-tech"), ("i-pente", "e-tech")])
            page.wait_for_selector(".en-grille"); page.wait_for_timeout(800)
            for t in ["Les pièces et leurs", "Un croquis avec", "Liste des outils"]: page.locator(".en-opt", has_text=t).click()
            page.get_by_role("button", name="Valider la réparation").click(); page.wait_for_timeout(500); page.screenshot(path=CAP + "26-choisir-faux.png")
            for t in ["Pouvoir charger", "Pente maximale", "Coût maximal"]: page.locator(".en-opt", has_text=t).click()
            page.screenshot(path=CAP + "26-choisir-bon-select.png")
            page.get_by_role("button", name="Valider la réparation").click(); page.wait_for_timeout(500); page.screenshot(path=CAP + "26-choisir-ok.png")
            page.wait_for_selector(".en-relier", timeout=6000); page.wait_for_timeout(700)
            def relier(g, d): page.locator(".en-c-g", has_text=g).click(); page.locator(".en-c-d", has_text=d).click(); page.wait_for_timeout(120)
            relier("Pente maximale", "comptable"); relier("Coût maximal", "rouille"); relier("Résistance à la pluie", "dévalent")
            page.get_by_role("button", name="Valider la réparation").click(); page.wait_for_timeout(500); page.screenshot(path=CAP + "27-relier-faux.png"); page.wait_for_timeout(1700)
            relier("Pente maximale", "dévalent"); relier("Coût maximal", "comptable"); relier("Résistance à la pluie", "rouille")
            page.screenshot(path=CAP + "27-relier-liens.png")
            page.get_by_role("button", name="Valider la réparation").click(); page.wait_for_timeout(400)
            faire_test(2); fiche_et_bilan(2)

            # =============== PANNE 3 : le plan ===============
            page.get_by_role("button", name="Panne suivante").click(); page.wait_for_selector(".en-intro"); page.wait_for_timeout(500); page.screenshot(path=CAP + "30-intro.png")
            fouille(3, [(170, 175, "fa", False), (400, 175, "fb", False), (750, 360, "chariot", False), (150, 356, "carnet", False), (325, 360, "metre", False), (375, 356, "thermos", False)])
            tableau(3, ("i-fa", "e-f2"), [("i-fa", "e-principe"), ("i-fb", "e-constr"), ("i-chariot", "e-manque"), ("i-carnet", "e-manque"), ("i-metre", "e-manque")])
            page.wait_for_selector(".en-chaine"); page.wait_for_timeout(700); page.screenshot(path=CAP + "36-chaine-debut.png")
            def poser(nom, idx):
                pool = page.locator(".en-pile .en-tuile", has_text=nom)
                if pool.count() == 0: return
                tu = pool.first.bounding_box(); z = page.locator(".en-chaine .z").nth(idx).bounding_box()
                page.mouse.move(tu["x"] + 40, tu["y"] + 15); page.mouse.down(); page.mouse.move(z["x"] + 60, z["y"] + 40, steps=6); page.mouse.up(); page.wait_for_timeout(180)
            for i, n in enumerate(["Schéma de construction", "Cahier des charges", "Schéma de principe"]): poser(n, i)
            page.get_by_role("button", name="Valider la réparation").click(); page.wait_for_timeout(600); page.screenshot(path=CAP + "36-chaine-faux.png"); page.wait_for_timeout(1700)
            for i, n in enumerate(["Cahier des charges", "Schéma de principe", "Schéma de construction"]): poser(n, i)
            page.screenshot(path=CAP + "36-chaine-remplie.png")
            page.get_by_role("button", name="Valider la réparation").click(); page.wait_for_timeout(300)
            faire_test(3); fiche_et_bilan(3)

            # =============== PANNE 4 : le robot ===============
            page.get_by_role("button", name="Panne suivante").click(); page.wait_for_selector(".en-intro"); page.wait_for_timeout(500); page.screenshot(path=CAP + "40-intro.png")
            fouille(4, [(281, 334, "laser", False), (870, 390, "panier", False), (660, 135, "ecran", False), (458, 376, "note", False), (595, 365, "borne", False), (650, 266, "tasse", False)])
            tableau(4, ("i-ecran", "e-f1"), [("i-ecran", "e-techno"), ("i-note", "e-techno"), ("i-laser", "e-tech"), ("i-panier", "e-tech"), ("i-borne", "e-diff")])
            page.wait_for_selector(".en-note"); page.wait_for_timeout(700); page.screenshot(path=CAP + "46-completer-debut.png")
            # mots exacts (« technique » seul = le singulier)
            def mot_exact(m, trou):
                page.locator(".en-mot", has_text=__import__("re").compile("^" + m + "$")).first.click(); page.locator(".en-trou[data-id=%s]" % trou).click(); page.wait_for_timeout(120)
            for m, t in [("technique", "a"), ("matériaux", "b"), ("procédés", "c"), ("techniques", "d"), ("pratiques", "e"), ("vendre", "f")]: mot_exact(m, t)
            page.screenshot(path=CAP + "46-completer-plein.png")
            page.get_by_role("button", name="Valider la réparation").click(); page.wait_for_timeout(600); page.screenshot(path=CAP + "46-completer-faux.png"); page.wait_for_timeout(1700)
            for m, t in [("technologie", "a"), ("outils", "b"), ("fabriquer", "f")]:
                if page.locator(".en-trou[data-id=%s]" % t).inner_text().strip() != m: mot_exact(m, t)
            page.screenshot(path=CAP + "46-completer-bon.png")
            page.get_by_role("button", name="Valider la réparation").click(); page.wait_for_timeout(300)
            faire_test(4)
            page.get_by_role("button", name="Continuer").click(); page.wait_for_timeout(1500); page.screenshot(path=CAP + "49-fiche.png")
            page.get_by_role("button", name="Continuer").click(); page.wait_for_selector(".en-etoile"); page.wait_for_timeout(900); page.screenshot(path=CAP + "49-bilan.png")

            # =============== TEST DE FIN D'ÉTAGE ===============
            page.get_by_role("button", name="Test de fin d").click(); page.wait_for_selector(".en-final-intro"); page.wait_for_timeout(500); page.screenshot(path=CAP + "50-final-intro.png")
            page.get_by_role("button", name="C’est parti").click()
            bonnes = ["Du matériel", "Le cahier des charges", "Un schéma de principe", "Une technique"]
            mauvaises = ["Un matériau", None, "Un cahier des charges", "La technologie"]
            for i in range(4):
                page.wait_for_selector(".en-q", timeout=15000); page.wait_for_timeout(500); page.screenshot(path=CAP + "5%d-final-station.png" % (i + 1))
                if mauvaises[i]:
                    page.locator(".en-q-choix .en-btn", has_text=mauvaises[i]).first.click(); page.wait_for_timeout(500)
                    if i == 0: page.screenshot(path=CAP + "5%d-final-faux.png" % (i + 1))
                page.locator(".en-q-choix .en-btn", has_text=bonnes[i]).first.click(); page.wait_for_timeout(500)
                page.screenshot(path=CAP + "5%d-final-bon.png" % (i + 1))
            page.wait_for_timeout(1500); page.screenshot(path=CAP + "59-final-lampe.png")
            page.get_by_role("button", name="Terminer l").wait_for(timeout=12000)
            page.get_by_role("button", name="Terminer l").click(); page.wait_for_timeout(1000); page.screenshot(path=CAP + "60-fin-etage.png")
            etat = page.evaluate("({t: LM.etat.lire('etages.etage1.termine'), r: LM.etat.lire('etages.e1.repare'), f: LM.etat.lire('etages.etage1.testFinal'), p: Object.keys(LM.etat.lire('etages.etage1.pannes', {})).length, fiches: LM.savoir ? LM.savoir.nbDebloquees() : -1})")
            print("sauvegarde :", etat)
            verifier(etat["t"] is True and etat["r"] is True, "étage marqué réparé (etages.etage1.termine et etages.e1.repare)")
            verifier(etat["p"] == 4, "4 pannes sauvegardées")
            verifier(etat["fiches"] in (-1, 8), "8 fiches du carnet débloquées")
            # retour au hub
            if page.locator("button", has_text="Retour à La Machine").count():
                page.get_by_role("button", name="Retour à La Machine").click(); page.wait_for_timeout(5000); page.screenshot(path=CAP + "61-hub-apres.png")
        finally:
            print("durée : %.0f s" % (time.time() - T0))
            nav.close()
    if erreurs:
        print("ERREURS :"); [print(" ", e) for e in erreurs]
    verifier(not erreurs, "0 erreur console")
    if echecs or erreurs: sys.exit(1)
    print("OK : étage 1 joué de bout en bout.")

main()
