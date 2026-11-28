# Audit C2 : exporte toutes les questions (dans le dossier temporaire) pour chercher les réponses écrites. Lancer avec :
# sh outils/un-test-a-la-fois.sh python3 reveil-de-la-machine/tests/c2-audit-reponses.py
import os, json
from playwright.sync_api import sync_playwright
ICI = os.path.dirname(os.path.abspath(__file__))
SORTIE = "/private/tmp/claude-501/captures-la-machine/audit-questions.json"
os.makedirs(os.path.dirname(SORTIE), exist_ok=True)
with sync_playwright() as p:
    nav = p.chromium.launch()
    try:
        page = nav.new_page(viewport={"width": 1366, "height": 768})
        page.goto("file://" + os.path.join(ICI, "c2-verif.html"))
        page.wait_for_selector(".sv-notion")
        data = page.evaluate("() => ({ q: LM.savoir.toutesLesQuestions, n: LM.savoir.notions.map(n => ({id:n.id, terme:n.terme, definition:n.definition})) })")
        json.dump(data, open(SORTIE, "w", encoding="utf-8"), ensure_ascii=False)
        print("questions exportées :", len(data["q"]))
    finally:
        nav.close()
