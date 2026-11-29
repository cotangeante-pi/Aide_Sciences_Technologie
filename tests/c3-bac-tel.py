# Test C3 : le BAC À SABLE sur téléphone (390x844, 360x740) et rien de changé à 1366x768 / 1024x600.
# Lancer : sh outils/un-test-a-la-fois.sh python3 reveil-de-la-machine/tests/c3-bac-tel.py
import os
from playwright.sync_api import sync_playwright
ICI = os.path.dirname(os.path.abspath(__file__))
URL = "file://" + os.path.join(os.path.dirname(ICI), "index.html")
CAP = "/private/tmp/claude-501/captures-la-machine/machine-c3/bac-tel-"
os.makedirs(os.path.dirname(CAP), exist_ok=True)
erreurs, echecs = [], []
def verifier(c, m):
    print(("OK   " if c else "ECHEC ") + m)
    if not c: echecs.append(m)
HORS = """() => { const W = innerWidth, H = innerHeight, r = [];
  document.querySelectorAll('.bs button, .bs .bs-or, .bs input').forEach(b => { const q = b.getBoundingClientRect();
    if (!q.width) return; if (b.closest('.bs-pal') || b.closest('.bs-contenu')) return;
    if (q.left < -1 || q.right > W + 1 || q.top < -1 || q.bottom > H + 1) r.push((b.id || b.textContent || b.className).trim().slice(0, 20)); });
  return r; }"""
def main():
    with sync_playwright() as pw:
        nav = pw.chromium.launch()
        try:
            for (w, h, tel) in [(390, 844, True), (360, 740, True), (1366, 768, False), (1024, 600, False)]:
                ctx = nav.new_context(viewport={"width": w, "height": h}, has_touch=tel, is_mobile=tel)
                page = ctx.new_page()
                page.on("console", lambda m: erreurs.append(m.text) if m.type == "error" and "Failed to load resource" not in m.text else None)
                page.on("pageerror", lambda e: erreurs.append(str(e)))
                page.goto(URL); page.evaluate("localStorage.clear()"); page.reload()
                page.wait_for_function("window.LM && LM.pret"); page.wait_for_timeout(1500)
                page.evaluate("LM.etat.ecrire('options.animationsReduites', false)")
                page.evaluate("LM.ecrans.aller('bac-a-sable', {retour:'hub'})")
                page.wait_for_selector("#bs-plan"); page.wait_for_timeout(900)
                tag = "%dx%d" % (w, h)
                verifier(page.evaluate(HORS) == [], tag + " : aucun bouton hors fenêtre " + str(page.evaluate(HORS)))
                verifier(page.evaluate("document.documentElement.scrollWidth <= innerWidth + 1"), tag + " : pas de défilement horizontal de page")
                haut = page.evaluate("document.querySelector('.bs-haut').getBoundingClientRect().height")
                print("   hauteur barre", haut)
                if tel:
                    verifier(haut < 120, tag + " : barre du haut sur 2 lignes (%d px)" % haut)
                    aide = page.evaluate("document.querySelector('.bs-aide').getBoundingClientRect().width")
                    verifier(aide > w * 0.6, tag + " : message d'aide large (%d px)" % aide)
                    plan = page.evaluate("(()=>{const r=document.querySelector('#bs-plan').getBoundingClientRect();return [r.width,r.height]})()")
                    verifier(plan[0] >= w - 2 and plan[1] >= 220, tag + " : plan de travail utilisable %s" % plan)
                    # tap pour poser : palette (tap) puis plan (tap)
                    page.tap("[data-type=moteur]"); page.wait_for_timeout(100)
                    p = page.evaluate("LM.meca.bac.pointEcran(300,300)")
                    page.touchscreen.tap(p["x"], p["y"]); page.wait_for_timeout(200)
                    n = page.evaluate("LM.meca.bac.etat().pieces.length")
                    verifier(n == 1, tag + " : moteur posé au doigt (%d)" % n)
                    page.tap("[data-type=friction]"); p = page.evaluate("LM.meca.bac.pointEcran(520,300)")
                    page.touchscreen.tap(p["x"], p["y"]); page.wait_for_timeout(200)
                    verifier(page.evaluate("LM.meca.bac.etat().pieces.length") == 2, tag + " : 2e pièce posée")
                    # tap sur une pièce = sélection, barre de pièce visible et dans la fenêtre
                    p = page.evaluate("LM.meca.bac.pointEcran(300,300)"); page.touchscreen.tap(p["x"], p["y"]); page.wait_for_timeout(250)
                    verifier(page.evaluate("document.querySelector('.bs-barre').style.display") == "flex", tag + " : barre de la pièce affichée")
                    verifier(page.evaluate(HORS) == [], tag + " : rien hors fenêtre avec la barre de pièce")
                    page.tap("#bs-relier"); page.tap("#bs-lancer"); page.wait_for_timeout(700)
                    for o in ["defis", "sauve", "machine"]:
                        page.tap("[data-onglet=%s]" % o); page.wait_for_timeout(150)
                    verifier(page.evaluate("(()=>{const c=document.querySelector('.bs-droite').getBoundingClientRect();return c.height>=120&&c.bottom<=innerHeight+1})()"), tag + " : panneau de droite visible")
                    # la palette défile
                    verifier(page.evaluate("document.querySelector('.bs-pal').scrollWidth > document.querySelector('.bs-pal').clientWidth"), tag + " : palette défile")
                    page.wait_for_timeout(300)
                page.screenshot(path=CAP + tag + ".png")
                ctx.close()
        finally:
            nav.close()
    verifier(not erreurs, "0 erreur console " + str(erreurs[:3]))
    print("RESULTAT:", "VERT" if not echecs else "ROUGE (%d)" % len(echecs))
    raise SystemExit(1 if echecs else 0)
main()
