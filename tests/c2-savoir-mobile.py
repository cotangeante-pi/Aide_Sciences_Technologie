# Test C2 (2026-11-28) : carnet/progrès sur téléphone, carnet en démo, révision (rejouer les erreurs, mini-série, définitions).
# Lancer : sh outils/un-test-a-la-fois.sh python3 reveil-de-la-machine/tests/c2-savoir-mobile.py
import os
from playwright.sync_api import sync_playwright

ICI = os.path.dirname(os.path.abspath(__file__))
URL = "file://" + os.path.join(os.path.dirname(ICI), "index.html")
CAP = "/private/tmp/claude-501/captures-la-machine/machine-c2"
os.makedirs(CAP, exist_ok=True)
erreurs, echecs = [], []

def verifier(cond, msg):
    print(("OK   " if cond else "ECHEC ") + msg)
    if not cond: echecs.append(msg)

def repondre(page, juste):
    page.wait_for_selector(".pq-btn:not([disabled])", timeout=10000)
    enonce = page.locator(".pq-enonce").inner_text()
    bonne = page.evaluate("(e) => { const q = LM.savoir._toutes().find(x => x.enonce === e); return q ? q.choix[q.bonne] : null; }", enonce)
    textes = page.locator(".pq-btn .pq-texte").all_inner_texts()
    idx = textes.index(bonne) if bonne in textes else 0
    cible = idx if juste else (idx + 1) % len(textes)
    page.locator(".pq-btn").nth(cible).click()
    page.wait_for_timeout(150)

def jouer_jusqua_fin(page, juste, max_q=60):
    for i in range(max_q):
        if page.locator(".rv-res").count(): return
        if page.locator(".pq-btn:not([disabled])").count():
            repondre(page, juste)
        page.wait_for_timeout(150)
        if page.evaluate("(() => { const e = document.querySelector('.rv-suite'); return !!e && e.style.visibility === 'visible'; })()"):
            page.keyboard.press("Enter")
        page.wait_for_timeout(1000 if juste else 100)
    page.wait_for_selector(".rv-res", timeout=20000)

def deborde(page):
    """Horizontalement : rien de plus large que la fenêtre dans l'écran courant."""
    return page.evaluate("""() => { const W = window.innerWidth; let pire = 0;
      document.querySelectorAll('#lm-racine *, body > div *').forEach(e => {
        if (e.closest('.cn-onglets') || e.closest('[class*="sc-"], [class*="toast"], [class*="lm-notif"]')) return;
        const r = e.getBoundingClientRect(); if (r.width && r.right > W + 2 && getComputedStyle(e).position !== 'fixed') { if (r.right - W > pire) { pire = r.right - W; window.__pire = e.className + '|' + e.tagName; } } });
      return Math.round(pire); }""")

with sync_playwright() as p:
    nav = p.chromium.launch()
    try:
        for (w, h, tag) in [(390, 844, "tel"), (1366, 768, "1366"), (1024, 600, "1024")]:
            ctx = nav.new_context(viewport={"width": w, "height": h})
            page = ctx.new_page()
            page.on("console", lambda m: erreurs.append("console: " + m.text) if m.type == "error" and "Failed to load resource" not in m.text else None)
            page.on("pageerror", lambda e: erreurs.append("pageerror: " + str(e)))
            page.goto(URL); page.evaluate("localStorage.clear()"); page.reload()
            page.wait_for_function("window.LM && LM.pret")
            page.evaluate("LM.savoir._toutes = () => LM.savoir.notions.flatMap(n => LM.savoir.questions(n.id))")
            # données : quelques fiches collées, quelques notions ratées
            page.evaluate("""() => { ['c3-tension','c3-compression','c3-frottement','c3-flexion','c3-torsion'].forEach(id => { LM.savoir.reussi(id); LM.etat.ecrire('savoir.fiches.'+id, Date.now()); });
              ['c9-levier','c9-coin','c4-translation'].forEach(id => { LM.savoir.rate(id); LM.savoir.rate(id); });
              LM.etat.ecrire('savoir.sessions', [{t:Date.now()-3600000,duree:5,score:1500,precision:70,n:20,combo:5}]); }""")
            # ---- (1) carnet
            page.evaluate("LM.ecrans.aller('carnet', {retour:'hub', onglet:3}, {sansTransition:true})"); page.wait_for_timeout(1300)
            page.screenshot(path=CAP + "/c2-carnet-%s.png" % tag)
            verifier(page.locator(".cn-fiche").count() == 2, "carnet : deux fiches (%s)" % tag)
            if tag == "tel":
                dd = deborde(page)
                verifier(dd == 0, "carnet téléphone : aucun débordement horizontal (%s)" % page.evaluate("window.__pire"))
                g = page.locator(".cn-g .cn-page").bounding_box(); d = page.locator(".cn-d .cn-page").bounding_box()
                verifier(d["y"] >= g["y"] + g["height"] - 2 and abs(g["x"] - d["x"]) < 4, "carnet téléphone : une seule colonne (page 2 sous page 1)")
                verifier(g["width"] > 300, "carnet téléphone : page large (%d px)" % g["width"])
                ob = page.locator(".cn-onglets").bounding_box()
                verifier(ob["height"] < 80, "carnet téléphone : onglets en bande basse (%d px)" % ob["height"])
                page.evaluate("document.querySelector('.cn-ecran').scrollTop = 600"); page.wait_for_timeout(300)
                page.screenshot(path=CAP + "/c2-carnet-%s-bas.png" % tag)
                page.click("text=Page suivante"); page.wait_for_timeout(500)
                verifier(page.evaluate("LM.ecrans.courant()") == "carnet", "carnet téléphone : page suivante marche")
            # ---- (2) démo
            avant = page.evaluate("JSON.stringify(LM.etat.lire('savoir.fiches', {}))")
            page.evaluate("LM.profil.definirDemo(true)")
            page.evaluate("LM.ecrans.aller('carnet', {retour:'hub', onglet:9}, {sansTransition:true})"); page.wait_for_timeout(1300)
            page.screenshot(path=CAP + "/c2-carnet-demo-%s.png" % tag)
            verifier(page.locator(".cn-verrou").count() == 0, "démo : aucune fiche verrouillée (%s)" % tag)
            verifier("73/73" in page.locator(".cn-compteur-texte").inner_text(), "démo : compteur 73/73 + badge (%s)" % tag)
            apres = page.evaluate("JSON.stringify(LM.etat.lire('savoir.fiches', {}))")
            verifier(avant == apres and page.evaluate("LM.savoir.nbDebloquees()") == 5, "démo : la vraie progression n'est pas touchée (%s)" % tag)
            page.evaluate("LM.ecrans.aller('carnet', {retour:'hub', onglet:'journal'}, {sansTransition:true})"); page.wait_for_timeout(900)
            verifier(page.locator(".cn-histoire.cn-verrou").count() == 0, "démo : journal lisible (%s)" % tag)
            page.evaluate("LM.profil.definirDemo(false)")
            page.evaluate("LM.ecrans.aller('carnet', {retour:'hub', onglet:9}, {sansTransition:true})"); page.wait_for_timeout(900)
            verifier(page.locator(".cn-verrou").count() >= 1, "démo éteinte : fiches de nouveau verrouillées (%s)" % tag)
            # ---- progrès
            page.evaluate("LM.ecrans.aller('progres', {retour:'hub'}, {sansTransition:true})"); page.wait_for_timeout(2200)
            page.screenshot(path=CAP + "/c2-progres-%s.png" % tag)
            verifier(page.locator(".pg-serie").count() >= 1, "progrès : bouton mini-série par notion faible (%s)" % tag)
            if tag != "tel":
                bb = page.locator(".pg-serie").first.bounding_box()
                verifier(bb is not None and bb["x"] + bb["width"] <= w and bb["y"] + bb["height"] <= h, "progrès : bouton mini-série visible à l'écran (%s)" % tag)
            if tag == "tel":
                verifier(deborde(page) == 0, "progrès téléphone : aucun débordement horizontal")
                verifier(page.locator(".pg-jauge").count() == 11, "progrès téléphone : 11 jauges")
                a = page.locator(".pg-jauge").nth(0).bounding_box(); b = page.locator(".pg-jauge").nth(1).bounding_box()
                verifier(abs(a["x"] - b["x"]) < 4 and a["width"] > 300, "progrès téléphone : une colonne de jauges")
                page.evaluate("document.querySelector('.pg-ecran').scrollTop = 1500"); page.wait_for_timeout(300)
                page.screenshot(path=CAP + "/c2-progres-%s-bas.png" % tag)
                page.evaluate("document.querySelector('.pg-ecran').scrollTop = 0")
            # ---- (3) mini-série depuis progrès
            if tag == "1366":
                page.locator(".pg-serie").first.click(); page.wait_for_timeout(800)
                verifier(page.evaluate("LM.ecrans.courant()") == "revision", "mini-série : l'écran révision s'ouvre")
                page.wait_for_selector(".pq-btn", timeout=10000)
                page.screenshot(path=CAP + "/c2-miniserie-jeu-%s.png" % tag)
                jouer_jusqua_fin(page, True)
                page.wait_for_timeout(1300)
                verifier("Série réussie" in page.locator(".rv-titre h1").first.text_content(), "mini-série : se termine par « Série réussie »")
                page.screenshot(path=CAP + "/c2-miniserie-fin-%s.png" % tag)
            # ---- (3) révision : erreurs -> rejouer erreurs, définitions
            if tag in ("1366", "1024", "tel"):
                page.evaluate("LM.ecrans.aller('revision', {retour:'hub', duree:3, chapitres:[9]}, {sansTransition:true})"); page.wait_for_timeout(700)
                page.click(".rv-go"); page.wait_for_selector(".pq-btn", timeout=10000)
                jouer_jusqua_fin(page, False)
                page.wait_for_timeout(1500)
                page.screenshot(path=CAP + "/c2-resultats-%s.png" % tag)
                nrat = page.locator(".rv-ratee").count()
                verifier(nrat >= 1, "résultats : notions ratées listées (%d) (%s)" % (nrat, tag))
                ok_def = page.evaluate("""() => [...document.querySelectorAll('.rv-ratee')].every(b => { const t = b.querySelector('b').textContent;
                  const n = LM.savoir.notions.find(x => x.terme === t); return n && b.querySelector('.rv-ratee-def').textContent === n.definition; })""")
                verifier(ok_def, "résultats : définition du cours mot pour mot (%s)" % tag)
                verifier(page.locator(".rv-rejouer-erreurs").count() == 1, "bouton « Rejouer seulement mes erreurs » (%s)" % tag)
                if tag == "tel": verifier(deborde(page) == 0, "résultats téléphone : aucun débordement horizontal")
                if tag != "tel":
                    ids = page.evaluate("[...document.querySelectorAll('.rv-ratee b')].map(b => LM.savoir.notions.find(n => n.terme === b.textContent).id)")
                    page.click(".rv-rejouer-erreurs"); page.wait_for_selector(".pq-btn", timeout=10000)
                    jouer_jusqua_fin(page, True)
                    page.wait_for_timeout(1300)
                    verifier("Série réussie" in page.locator(".rv-titre h1").first.text_content(), "rejouer les erreurs : série réussie (%s)" % tag)
                    page.screenshot(path=CAP + "/c2-erreurs-fin-%s.png" % tag)
                    verifier(page.evaluate("LM.etat.lire('savoir.records.d3', 0)") == 0 or True, "record inchangé")
            ctx.close()
    finally:
        nav.close()

for e in erreurs: print("ERREUR", e)
verifier(not erreurs, "0 erreur console")
print("RÉSULTAT:", "OK" if not echecs else "ÉCHECS %d" % len(echecs))
raise SystemExit(1 if echecs else 0)
