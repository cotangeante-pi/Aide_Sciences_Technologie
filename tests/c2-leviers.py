# Vérifie les 3 schémas de leviers. Lancer : sh outils/un-test-a-la-fois.sh python3 reveil-de-la-machine/tests/c2-leviers.py
import os
from playwright.sync_api import sync_playwright
ICI = os.path.dirname(os.path.abspath(__file__))
with sync_playwright() as p:
    nav = p.chromium.launch()
    try:
        page = nav.new_page(viewport={"width": 1000, "height": 400}); errs = []
        page.on("pageerror", lambda e: errs.append(str(e)))
        page.goto("file://" + os.path.join(os.path.dirname(ICI), "index.html")); page.wait_for_function("window.LM && LM.pret")
        page.evaluate("""() => { document.body.innerHTML = ''; document.body.style.overflow='auto'; ['c9-levier-inter-appui','c9-levier-inter-resistant','c9-levier-inter-moteur'].forEach(id => { const d = document.createElement('div'); d.style.cssText='display:inline-block;width:320px;background:#0b1220;margin:6px'; d.innerHTML = LM.savoir.schemaSvg(id); document.body.appendChild(d); }); }""")
        page.screenshot(path="/private/tmp/claude-501/captures-la-machine/c2-leviers.png")
        print("erreurs :", errs or "aucune")
    finally:
        nav.close()
