# Test C1-3 : pièces d'or, succès, chronos, rangs, aide, mode sans indice. Lancer via outils/un-test-a-la-fois.sh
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

def ev(page, js): return page.evaluate(js)
def ecran(page): return ev(page, "LM.ecrans.courant()")
def aller(page, nom, params="null", attente=1700):
    ev(page, "LM.ecrans.aller('%s', %s)" % (nom, params)); page.wait_for_timeout(attente)

with sync_playwright() as p:
    nav = p.chromium.launch()
    try:
        ctx = nav.new_context(viewport={"width": 1366, "height": 768})
        page = ctx.new_page()
        page.on("console", lambda m: erreurs.append("console: " + m.text) if m.type == "error" and "Failed to load resource" not in m.text else None)
        page.on("pageerror", lambda e: erreurs.append("pageerror: " + str(e)))
        page.goto(URL); ev(page, "localStorage.clear()"); page.reload()
        page.wait_for_function("window.LM && LM.pret"); page.wait_for_timeout(800)
        ev(page, "LM.profil.definirPseudo('Testeuse')")
        aller(page, "hub", "{premiere:true}", 2500)
        verifier(ev(page, "LM.profil.or()") == 0, "caisse d'or à 0 au départ")
        verifier(ev(page, "LM.etat.lire('profil.orMigre')") is True, "migration marquée faite")

        # --- pièces d'or : une seule caisse, « +n » qui vole
        ev(page, "LM.profil.ajouterOr(35, 'test')")
        page.wait_for_timeout(450); page.screenshot(path=CAP + "/c1-or-1-vol.png")
        page.wait_for_timeout(1500); page.screenshot(path=CAP + "/c1-or-2-arrivee.png")
        verifier(ev(page, "LM.etat.lire('profil.or')") == 35, "profil.or = 35")
        verifier(ev(page, "document.querySelector('[data-lm-or] .lm-mono').textContent") == "35", "compteur du HUD = 35")
        verifier(ev(page, "LM.profil.pieces()") == 35, "pieces() = or()")
        ev(page, "LM.profil.definirSansIndice(true)")
        verifier(ev(page, "LM.profil.ajouterOr(10, 'etage1:a')") == 20, "mode sans indice : x2 sur une panne d'étage")
        verifier(ev(page, "LM.profil.ajouterOr(10, 'revision')") == 10, "pas de x2 pour la révision")
        verifier(ev(page, "LM.profil.or()") == 65, "solde 65")
        verifier(ev(page, "LM.profil.depenser(5)") is True and ev(page, "LM.profil.or()") == 60, "depenser")
        page.wait_for_timeout(1800)
        # migration d'anciennes données
        ev(page, "localStorage.clear()"); 

        # --- chronos et succès par écriture comme C4
        page.reload(); page.wait_for_function("window.LM && LM.pret"); page.wait_for_timeout(800)
        ev(page, "LM.profil.definirPseudo('Testeuse'); LM.etat.ecrire('profil.introVue', true)")
        aller(page, "hub", "null", 2200)
        ev(page, "LM.etat.ecrire('etages.etage1.pannes.tige', {etoiles:3, temps:42, erreurs:0})")
        page.wait_for_timeout(900); page.screenshot(path=CAP + "/c1-succes-notif-1.png")
        verifier(ev(page, "LM.succes.debloque('premiere-etincelle')"), "succès Première étincelle")
        verifier(ev(page, "LM.succes.debloque('premier-diagnostic')"), "succès Premier diagnostic sans erreur")
        verifier(ev(page, "LM.succes.debloque('eclair-de-genie')"), "succès Éclair de génie (42 s)")
        verifier(ev(page, "LM.profil.chrono('etage1','tige')") == 42000, "chrono enregistré 42 s")
        page.wait_for_timeout(4800)
        ev(page, "LM.etat.ecrire('etages.etage1.pannes.tige', {etoiles:3, temps:35, erreurs:0})")
        page.wait_for_timeout(700); page.screenshot(path=CAP + "/c1-succes-notif-2-record.png")
        verifier(ev(page, "LM.profil.chrono('etage1','tige')") == 35000, "record battu : 35 s")
        verifier(ev(page, "LM.succes.debloque('nouveau-record')"), "succès Nouveau record")
        ev(page, "LM.succes.signaler('panne', {etoiles:3, erreurs:0, sansIndice:true})")
        verifier(ev(page, "LM.succes.debloque('fouille-pure')"), "succès Fouille complète sans indice")
        verifier(ev(page, "LM.succes.debloquer('sans-filet')") is False, "déjà débloqué : pas de doublon")
        verifier(ev(page, "LM.succes.debloquer('nimporte-quoi')") is False, "id inconnu : false")
        verifier(ev(page, "LM.succes.total()") >= 20, "au moins 20 succès")
        page.wait_for_timeout(5000)

        # --- écran succès
        ev(page, "LM.profil.ajouterOr(120, 'revision')"); page.wait_for_timeout(2000)
        aller(page, "succes", "{retour:'hub'}", 2400)
        verifier(ecran(page) == "succes", "écran succès ouvert")
        page.screenshot(path=CAP + "/c1-succes-1-grille.png")
        page.click("text=Débloqués"); page.wait_for_timeout(500); page.screenshot(path=CAP + "/c1-succes-2-debloques.png")
        page.click("text=À débloquer"); page.wait_for_timeout(500)
        ev(page, "document.querySelector('.sc-zone').scrollTop = 400"); page.wait_for_timeout(300)
        page.screenshot(path=CAP + "/c1-succes-3-adebloquer.png")
        page.click("text=Retour"); page.wait_for_timeout(1700)
        verifier(ecran(page) == "hub", "retour au hub")
        page.screenshot(path=CAP + "/c1-hub-hud.png")

        # --- montée de rang
        ev(page, """LM.etat.ecrire('etages.etage1.termine', true);
          LM.etat.ecrire('etages.etage1.pannes', {a:{etoiles:3,temps:95,erreurs:0},b:{etoiles:2,temps:140,erreurs:1},c:{etoiles:3,temps:80,erreurs:0}});""")
        verifier(ev(page, "LM.profil.rang().nom") == "Technicien", "rang Technicien")
        aller(page, "hub", "null", 3200)
        page.screenshot(path=CAP + "/c1-rang-1.png")
        page.wait_for_timeout(1500); page.screenshot(path=CAP + "/c1-rang-2.png")
        verifier(ev(page, "!!document.querySelector('.rc-rang')"), "écran de montée de rang affiché")
        page.keyboard.press("Enter"); page.wait_for_timeout(600)
        verifier(ev(page, "!document.querySelector('.rc-rang')"), "Entrée ferme l'écran de rang")
        verifier(ev(page, "LM.etat.lire('profil.rangVu')") == 1, "rang vu enregistré")

        # --- aide : écran depuis le hub (touche ?), pages, puis fenêtre depuis le profil (touche H)
        page.keyboard.press("?"); page.wait_for_timeout(1900)
        verifier(ecran(page) == "aide", "touche ? -> écran aide")
        for i in range(8):
            page.wait_for_timeout(700); page.screenshot(path=CAP + "/c1-aide-%d.png" % (i + 1))
            if i < 7: page.keyboard.press("ArrowRight")
        page.wait_for_timeout(300)
        page.click("text=Compris !"); page.wait_for_timeout(1900)
        verifier(ecran(page) == "hub", "fin de l'aide -> retour au hub")
        verifier(ev(page, "LM.succes.debloque('lecteur-notice')"), "succès Lecteur de notice")
        aller(page, "profil", "{retour:'hub'}", 1800)
        page.keyboard.press("h"); page.wait_for_timeout(900)
        verifier(ev(page, "LM.ui.fenetresOuvertes()") == 1 and ecran(page) == "profil", "touche H : fenêtre d'aide sur le profil")
        page.screenshot(path=CAP + "/c1-aide-fenetre.png")
        page.keyboard.press("Escape"); page.wait_for_timeout(500)
        verifier(ev(page, "LM.ui.fenetresOuvertes()") == 0, "Échap ferme la fenêtre d'aide")
        page.screenshot(path=CAP + "/c1-profil-records.png")

        # --- options : mode sans indice
        aller(page, "options", "{retour:'hub'}", 1800)
        page.click("[aria-label='Mode sans indice']"); page.wait_for_timeout(500)
        verifier(ev(page, "LM.etat.lire('options.sansIndice')") is True, "option sans indice sauvée")
        page.screenshot(path=CAP + "/c1-options.png")
        aller(page, "hub", "null", 2200); page.screenshot(path=CAP + "/c1-hub-sans-indice.png")
        ctx.close()
    finally:
        nav.close()

print("erreurs:", erreurs)
if erreurs or echecs:
    print("RÉSULTAT : ECHEC"); sys.exit(1)
print("RÉSULTAT : OK")
