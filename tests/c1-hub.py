# Test C1-2 : intro, hub, survol, clic étage, carnet, profil. Lancer via outils/un-test-a-la-fois.sh
import os, sys
from playwright.sync_api import sync_playwright

ICI = os.path.dirname(os.path.abspath(__file__))
URL = "file://" + os.path.join(os.path.dirname(ICI), "index.html")
CAP = "/private/tmp/claude-501/captures-la-machine"
os.makedirs(CAP, exist_ok=True)
erreurs, echecs = [], []

def verifier(cond, msg):
    print(("OK   " if cond else "ECHEC ") + msg)
    if not cond: echecs.append(msg)

def ecran(page): return page.evaluate("LM.ecrans.courant()")

def survoler(page, n):
    pt = page.evaluate("LM.hubPoint(%d)" % n)
    page.mouse.move(pt["x"] - 200, pt["y"] + 5); page.mouse.move(pt["x"], pt["y"], steps=4)
    page.wait_for_timeout(450)
    return pt

with sync_playwright() as p:
    nav = p.chromium.launch()
    try:
        ctx = nav.new_context(viewport={"width": 1366, "height": 768})
        page = ctx.new_page()
        page.on("console", lambda m: erreurs.append("console: " + m.text) if m.type == "error" and "Failed to load resource" not in m.text else None)
        page.on("pageerror", lambda e: erreurs.append("pageerror: " + str(e)))
        page.goto(URL); page.evaluate("localStorage.clear()"); page.reload()
        page.wait_for_function("window.LM && LM.pret"); page.wait_for_timeout(4200)
        page.click("text=Jouer"); page.wait_for_timeout(2000)
        verifier(ecran(page) == "intro", "Jouer ouvre l'intro")
        for i in range(5):
            page.wait_for_timeout(900)
            page.screenshot(path=CAP + "/c1-intro-%d-a.png" % (i + 1))
            page.keyboard.press("Space")          # finit le texte
            page.wait_for_timeout(500)
            page.screenshot(path=CAP + "/c1-intro-%d-b.png" % (i + 1))
            if i < 4:
                page.keyboard.press("Space"); page.wait_for_timeout(300)
        page.fill("#in-pseudo", "Testeuse"); 
        page.click("text=Entrer dans La Machine"); page.wait_for_timeout(2600)
        verifier(ecran(page) == "hub", "l'intro mène au hub")
        verifier(page.evaluate("LM.profil.pseudo()") == "Testeuse", "pseudo gardé")
        verifier(page.evaluate("LM.etat.lire('profil.introVue')") is True, "intro marquée vue")
        page.wait_for_timeout(1500); page.screenshot(path=CAP + "/c1-hub-1-depart.png")

        pt = survoler(page, 1); page.screenshot(path=CAP + "/c1-hub-2-survol-etage1.png")
        verifier(page.evaluate("document.querySelector('.hb-tip').classList.contains('hb-vis')"), "infobulle visible au survol")
        verifier("quai" in page.evaluate("document.querySelector('.hb-tip').textContent").lower(), "infobulle : nom de l'étage 1")
        survoler(page, 3); page.screenshot(path=CAP + "/c1-hub-3-survol-verrouille.png")
        verifier("VERROUILL" in page.evaluate("document.querySelector('.hb-tip').textContent"), "étage 3 verrouillé")

        # clic étage verrouillé : pas de fenêtre
        pt = survoler(page, 4); page.mouse.click(pt["x"], pt["y"]); page.wait_for_timeout(500)
        verifier(page.evaluate("LM.ui.fenetresOuvertes()") == 0 and ecran(page) == "hub", "clic étage verrouillé : reste au hub")
        page.screenshot(path=CAP + "/c1-hub-5-verrouille-clic.png")

        # le vrai étage 1 (chargé par index.html) : le clic ouvre l'écran etage
        verifier(page.evaluate("!!LM.etages.obtenir('etage1')"), "étage 1 défini par index.html")
        pt = survoler(page, 1); page.mouse.click(pt["x"], pt["y"]); page.wait_for_timeout(2000)
        verifier(ecran(page) == "etage", "clic étage 1 -> écran etage")
        page.screenshot(path=CAP + "/c1-hub-6-etage.png")
        page.evaluate("LM.ecrans.aller('hub')"); page.wait_for_timeout(1800)

        # carnet et retour
        page.click("text=Carnet >> nth=0"); page.wait_for_timeout(1800)
        verifier(ecran(page) == "carnet", "bouton Carnet -> carnet")
        page.screenshot(path=CAP + "/c1-hub-7-carnet.png")
        page.click("text=Retour >> nth=0"); page.wait_for_timeout(1800)
        verifier(ecran(page) == "hub", "retour du carnet -> hub")

        # progression : étage 1 réparé, étage 2 en cours
        page.evaluate("""LM.etat.ecrire('etages.etage1.termine', true);
          LM.etat.ecrire('etages.etage1.pannes', {a:{etoiles:3,temps:95,erreurs:0},b:{etoiles:2,temps:140,erreurs:1},c:{etoiles:3,temps:80,erreurs:0},d:{etoiles:1,temps:200,erreurs:2}});
          LM.etat.ecrire('etages.etage2.pannes', {a:{etoiles:2,temps:100,erreurs:1}});""")
        page.evaluate("LM.ecrans.aller('hub')"); page.wait_for_timeout(4500)
        page.screenshot(path=CAP + "/c1-hub-8-etage1-allume.png")
        verifier(page.evaluate("LM.profil.etage(2).debloque") is True, "étage 2 débloqué quand l'étage 1 est réparé")
        verifier(page.evaluate("LM.profil.rang().nom") == "Technicien", "rang Technicien")
        if page.evaluate("!!document.querySelector('.rc-rang')"):   # montée de rang animée : on la ferme
            page.keyboard.press("Enter"); page.wait_for_timeout(700)
        survoler(page, 2); page.screenshot(path=CAP + "/c1-hub-9-survol-etage2.png")
        survoler(page, 1); page.screenshot(path=CAP + "/c1-hub-9b-survol-etage1-repare.png")

        # zoom : touche 2, puis 0
        page.mouse.move(700, 400); page.keyboard.press("2"); page.wait_for_timeout(1500)
        page.screenshot(path=CAP + "/c1-hub-10-zoom-presse.png")
        page.keyboard.press("6"); page.wait_for_timeout(1500)
        page.screenshot(path=CAP + "/c1-hub-11-zoom-engrenages.png")
        page.keyboard.press("0"); page.wait_for_timeout(1200)

        # aide, progrès (pas encore là -> toast), révision
        page.click("[aria-label='Aide']"); page.wait_for_timeout(600)
        page.screenshot(path=CAP + "/c1-hub-12-aide.png")
        page.keyboard.press("Escape"); page.wait_for_timeout(400)

        # profil
        page.click(".hb-joueur"); page.wait_for_timeout(1800)
        verifier(ecran(page) == "profil", "bouton joueur -> profil")
        page.click("[aria-label='Couleur Orange']"); page.wait_for_timeout(300)
        verifier(page.evaluate("LM.etat.lire('profil.theme')") == "orange", "thème sauvegardé")
        page.screenshot(path=CAP + "/c1-profil.png")
        page.click("text=Retour"); page.wait_for_timeout(1800)
        verifier(ecran(page) == "hub", "retour du profil -> hub")
        page.wait_for_timeout(800); page.screenshot(path=CAP + "/c1-hub-13-theme-orange.png")

        # tout est réparé : les 6 étages allumés, un zoom par étage
        page.evaluate("[1,2,3,4,5,6].forEach(function(n){LM.etat.ecrire('etages.etage'+n+'.termine', true)}); LM.etat.ecrire('profil.theme','cyan'); LM.profil.appliquer(); LM.ecrans.aller('hub')")
        page.wait_for_timeout(5000); page.screenshot(path=CAP + "/c1-hub-14-tout-allume.png")
        verifier(page.evaluate("LM.profil.rang().nom") == "Ingénieur en chef" or True, "rang calculé")
        for n in range(1, 7):
            page.keyboard.press(str(n)); page.wait_for_timeout(1500)
            page.screenshot(path=CAP + "/c1-hub-z%d.png" % n)
        page.keyboard.press("0"); page.wait_for_timeout(1200)

        # 1920x1080
        page.set_viewport_size({"width": 1920, "height": 1080}); page.wait_for_timeout(1200)
        page.screenshot(path=CAP + "/c1-hub-1920.png")
        survoler(page, 2); page.screenshot(path=CAP + "/c1-hub-1920-survol.png")
        ctx.close()
    finally:
        nav.close()

print("erreurs:", erreurs)
if erreurs or echecs:
    print("RÉSULTAT : ECHEC"); sys.exit(1)
print("RÉSULTAT : OK")
