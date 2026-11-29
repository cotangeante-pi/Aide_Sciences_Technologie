# Test C4 : joue la panne d'exemple de bout en bout (clics réels) + les 3 ateliers (ordre, relier, chaîne).
import os, sys
from playwright.sync_api import sync_playwright

ICI = os.path.dirname(os.path.abspath(__file__))
URL = "file://" + os.path.join(ICI, "c4-demo.html")
CAP = "/private/tmp/claude-501/captures-la-machine/"
os.makedirs(CAP, exist_ok=True)
erreurs = []

def main():
    with sync_playwright() as pw:
        nav = pw.chromium.launch()
        try:
            page = nav.new_page(viewport={"width": 1366, "height": 768})
            page.on("console", lambda m: erreurs.append("console: " + m.text) if m.type == "error" else None)
            page.on("pageerror", lambda e: erreurs.append("pageerror: " + str(e)))
            page.goto(URL + "#etage")
            page.wait_for_selector(".en-intro")
            page.screenshot(path=CAP + "c4-01-intro.png")
            page.get_by_role("button", name="Enquêter").click()
            page.wait_for_selector(".en-fouille canvas")
            page.wait_for_timeout(600)

            cv = page.locator(".en-canvas-cadre canvas").first
            def pt(x, y):
                b = cv.bounding_box()
                return b["x"] + x * b["width"] / 960, b["y"] + y * b["height"] / 540
            def clic_scene(x, y):
                px, py = pt(x, y); page.mouse.move(px, py); page.mouse.click(px, py)

            # survol de la tige
            page.mouse.move(*pt(800, 290)); page.wait_for_timeout(300)
            page.screenshot(path=CAP + "c4-02-fouille-survol.png")

            # faux ami : le bidon
            clic_scene(150, 360); page.wait_for_selector(".en-zoom"); page.wait_for_timeout(1300)
            page.screenshot(path=CAP + "c4-03-zoom-bidon.png")
            page.get_by_role("button", name="Ajouter au dossier").click()
            # carnet
            clic_scene(490, 360); page.wait_for_selector(".en-zoom"); page.wait_for_timeout(1300)
            page.screenshot(path=CAP + "c4-04-zoom-carnet.png")
            page.get_by_role("button", name="Ajouter au dossier").click()
            # caisse
            clic_scene(340, 360); page.wait_for_selector(".en-zoom"); page.wait_for_timeout(1300)
            page.get_by_role("button", name="Ajouter au dossier").click()
            # le tableau est déjà possible (3 indices) mais on cherche tout : tige
            clic_scene(810, 290); page.wait_for_selector(".en-zoom"); page.wait_for_timeout(1300)
            page.screenshot(path=CAP + "c4-05-zoom-tige.png")
            page.get_by_role("button", name="Ajouter au dossier").click()
            # scanner
            page.get_by_role("button", name="Scanner").click()
            page.mouse.move(*pt(660, 250)); page.wait_for_timeout(200)
            page.mouse.move(*pt(700, 275)); page.wait_for_timeout(500)
            page.screenshot(path=CAP + "c4-06-scanner.png")
            page.mouse.click(*pt(700, 262)); page.wait_for_selector(".en-zoom"); page.wait_for_timeout(1300)
            page.screenshot(path=CAP + "c4-07-zoom-scanner.png")
            page.get_by_role("button", name="Ajouter au dossier").click()
            page.get_by_role("button", name="Scanner").click()
            page.get_by_role("button", name="Un indice ?").click(); page.wait_for_timeout(300)
            page.mouse.move(*pt(500, 100)); page.wait_for_timeout(300)
            page.screenshot(path=CAP + "c4-08-fouille-complete.png")
            assert page.locator(".en-icarte").count() == 5, "5 cartes attendues"
            page.locator("button.en-btn", has_text="Ouvrir le tableau d").click()

            # tableau
            page.wait_for_selector(".en-planche"); page.wait_for_timeout(500)
            def lier(i, e):
                page.locator(".en-ci[data-id=%s]" % i).click(position={"x": 60, "y": 25})
                page.locator(".en-ce[data-id=%s]" % e).click(position={"x": 60, "y": 20}); page.wait_for_timeout(250)
            lier("i-bidon", "e-flexion"); lier("i-poids", "e-ecras")
            page.wait_for_timeout(700)
            page.screenshot(path=CAP + "c4-09-tableau-fils.png")
            page.locator("button.en-btn", has_text="Valider le diagnostic").click(); page.wait_for_timeout(500)
            page.screenshot(path=CAP + "c4-10-tableau-faux.png")
            page.wait_for_timeout(1500)
            assert page.locator("path.en-fil").count() == 0, "les faux fils doivent disparaître"
            lier("i-poids", "e-flexion"); lier("i-scan", "e-flexion"); lier("i-carnet", "e-perm")
            # glisser réel depuis la punaise
            pin = page.locator(".en-ci[data-id=i-courbe] .en-pin").bounding_box()
            cible = page.locator(".en-ce[data-id=e-perm]").bounding_box()
            page.mouse.move(pin["x"] + 13, pin["y"] + 13); page.mouse.down()
            page.mouse.move(pin["x"] + 150, pin["y"] + 60, steps=5)
            page.screenshot(path=CAP + "c4-11-tableau-glisser.png")
            page.mouse.move(cible["x"] + 80, cible["y"] + 30, steps=8); page.mouse.up(); page.wait_for_timeout(900)
            assert page.locator("path.en-fil").count() == 4, "4 fils attendus (bidon sans fil)"
            page.locator("button.en-btn", has_text="Valider le diagnostic").click(); page.wait_for_timeout(900)
            page.screenshot(path=CAP + "c4-12-tableau-valide.png")
            page.locator("button.en-btn", has_text="Direction l").click()

            # atelier
            page.wait_for_selector(".en-grille"); page.wait_for_timeout(900)
            page.locator(".en-opt", has_text="Carton ondulé").click(); page.get_by_role("button", name="Valider la réparation").click(); page.wait_for_timeout(500)
            page.screenshot(path=CAP + "c4-13-repar-faux.png")
            page.locator(".en-opt", has_text="Acier épais").click(); page.get_by_role("button", name="Valider la réparation").click(); page.wait_for_timeout(500)
            page.screenshot(path=CAP + "c4-14-repar-bon.png")

            # test au banc
            page.get_by_role("button", name="Lancer le test").wait_for(timeout=6000)
            page.screenshot(path=CAP + "c4-15-test-avant.png")
            page.get_by_role("button", name="Lancer le test").click(); page.wait_for_timeout(2600)
            page.screenshot(path=CAP + "c4-16-test-flexion.png")
            page.wait_for_selector(".en-verdict.ok", timeout=8000); page.wait_for_timeout(500)
            page.screenshot(path=CAP + "c4-17-test-ok.png")
            page.get_by_role("button", name="Continuer").click()
            page.wait_for_selector(".en-fiches", state="attached"); page.wait_for_timeout(1500)  # les nouvelles fiches passent par l animation du carnet (C2) : seul le conteneur est sûr
            page.screenshot(path=CAP + "c4-18-fiche.png")
            page.get_by_role("button", name="Continuer").click()
            page.wait_for_selector(".en-etoile"); page.wait_for_timeout(2200)
            page.screenshot(path=CAP + "c4-19-bilan.png")
            sauv = page.evaluate("LM.etat.lire('etages.demo.pannes.tige-pliee', null)")
            assert sauv and sauv["etoiles"] >= 1, "sauvegarde de la panne"
            print("sauvegarde :", sauv)
            page.locator("button.en-btn", has_text="Terminer l").click(); page.wait_for_timeout(900)
            page.screenshot(path=CAP + "c4-20-fin-etage.png")

            # ateliers
            for nom in ["ordre", "relier", "chaine"]:
                page.goto(URL + "#" + nom); page.reload(); page.wait_for_selector(".en-etabli"); page.wait_for_timeout(700)
                page.screenshot(path=CAP + "c4-30-%s-debut.png" % nom)
                if nom == "ordre":
                    # clic sur les tuiles dans l'ordre des cartes (mélangées) : on trie par texte
                    for t in ["Mesurage et traçage", "Usinage et formage", "Finition"][::-1]:
                        page.locator(".en-pile .en-tuile", has_text=t).first.click(); page.wait_for_timeout(150)
                    page.get_by_role("button", name="Valider la réparation").click(); page.wait_for_timeout(500)
                    page.screenshot(path=CAP + "c4-31-ordre-faux.png"); page.wait_for_timeout(1600)
                    for idx, t in enumerate(["Mesurage et traçage", "Usinage et formage", "Finition"]):
                        pool = page.locator(".en-pile .en-tuile", has_text=t)
                        if pool.count() == 0: continue
                        tu = pool.first.bounding_box(); z = page.locator(".en-slot .z").nth(idx).bounding_box()
                        page.mouse.move(tu["x"] + 40, tu["y"] + 15); page.mouse.down()
                        page.mouse.move(z["x"] + 100, z["y"] + 20, steps=6); page.mouse.up(); page.wait_for_timeout(200)
                    page.get_by_role("button", name="Valider la réparation").click(); page.wait_for_timeout(400)
                elif nom == "relier":
                    paires = [("Intrant", "Électricité"), ("Procédé", "Incandescence"), ("Extrant", "Lumière"), ("Commande", "Interrupteur")]
                    # d'abord une erreur
                    for g, d in [("Intrant", "Incandescence"), ("Procédé", "Électricité"), ("Extrant", "Lumière"), ("Commande", "Interrupteur")]:
                        page.locator(".en-c-g", has_text=g).click(); page.locator(".en-c-d", has_text=d).click(); page.wait_for_timeout(100)
                    page.get_by_role("button", name="Valider la réparation").click(); page.wait_for_timeout(500)
                    page.screenshot(path=CAP + "c4-32-relier-faux.png"); page.wait_for_timeout(1700)
                    for g, d in paires:
                        if page.locator(".en-lien").count() < 4 or True:
                            pass
                    # on relie les cases restantes (celles sans lien)
                    for g, d in paires:
                        page.locator(".en-c-g", has_text=g).click(); page.locator(".en-c-d", has_text=d).click(); page.wait_for_timeout(100)
                    page.screenshot(path=CAP + "c4-33-relier-liens.png")
                    page.get_by_role("button", name="Valider la réparation").click(); page.wait_for_timeout(400)
                else:
                    for idx, t in enumerate(["Eau qui tombe", "Turbine", "Alternateur"]):
                        tu = page.locator(".en-pile .en-tuile", has_text=t).first.bounding_box()
                        z = page.locator(".en-chaine .z").nth(idx).bounding_box()
                        page.mouse.move(tu["x"] + 40, tu["y"] + 15); page.mouse.down()
                        page.mouse.move(z["x"] + 60, z["y"] + 40, steps=6); page.mouse.up(); page.wait_for_timeout(200)
                    page.screenshot(path=CAP + "c4-34-chaine-remplie.png")
                    page.get_by_role("button", name="Valider la réparation").click(); page.wait_for_timeout(1000)
                page.wait_for_function("window.__fini === true", timeout=8000)
                page.screenshot(path=CAP + "c4-35-%s-fin.png" % nom)
        finally:
            nav.close()
    if erreurs:
        print("ERREURS :"); [print(" ", e) for e in erreurs]; sys.exit(1)
    print("OK : panne d'exemple jouée de bout en bout, 0 erreur console.")

main()
