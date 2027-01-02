"""Verify color scheme parity, settings and independent update check."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import json

url = "http://127.0.0.1:8123/"
manifest = json.loads(Path("docs/version.json").read_text())
assert manifest == {"version":38,"name":"0.36","androidVersion":38,"androidName":"0.36","apk":"Prosvjetar_0.36.apk"}

# See tests/modules.py for full module workflow test. Here use persisted fixture
# extracted as data, avoiding importing/executing the test module itself.
import ast
tree = ast.parse(Path("tests/modules.py").read_text())
fixture = None
for node in tree.body:
    if isinstance(node, ast.Assign) and any(isinstance(t,ast.Name) and t.id=="P" for t in node.targets):
        fixture = eval(compile(ast.Expression(node.value), "<test-fixture>", "eval"), {"__builtins__":{"range":range}})
        break
assert fixture is not None

def run(browser, engine, dark, android=False):
    context = browser.new_context(viewport={"width":390,"height":844}, color_scheme="dark" if dark else "light", service_workers="block")
    data = dict(manifest)
    if android:
        context.add_init_script("window.AndroidLocal = {read:()=>localStorage.prosvjetar3,store:(s)=>{localStorage.prosvjetar3=s;return true;}}")
    context.add_init_script("localStorage.setItem('prosvjetar3', " + json.dumps(json.dumps(fixture)) + ");")
    page = context.new_page()
    errors=[]
    page.on("pageerror",lambda e:errors.append(str(e)))
    def version_response(route):
        route.fulfill(status=200, content_type="application/json", body=json.dumps(data), headers={"access-control-allow-origin":"*","cache-control":"no-store"})
    page.route("**/version.json", version_response)
    page.goto(url)
    page.wait_for_selector(".grid10 button")
    assert page.url.endswith("/docs/")
    assert page.locator(".grid10 button").count()==15
    colors = page.evaluate("""() => ['html','body','header','.grid10 button'].map(s=>{const c=getComputedStyle(document.querySelector(s));return [c.colorScheme,c.backgroundColor,c.color]})""")
    assert "light" in colors[0][0] and "dark" not in colors[0][0]
    page.evaluate("edit(19)")
    page.locator(".version-label").wait_for()
    assert page.locator(".version-label").inner_text() == ("Verzija 0.36 · Android" if android else "Verzija 0.36 · Web / iOS")
    button=page.locator(".updbtn")
    page.wait_for_timeout(2700)
    button.click()
    page.locator("#upd").wait_for()
    assert "najnoviju" in page.locator("#upd p").inner_text()
    page.locator("#upd button").click()
    # A newer web release must not trigger Android and vice versa.
    data.update({"version":39,"name":"0.37"}) if android else data.update({"androidVersion":39,"androidName":"0.37","apk":"Prosvjetar_0.37.apk"})
    button.click()
    assert "najnoviju" in page.locator("#upd p").inner_text()
    page.locator("#upd button").click()
    data.update({"version":39,"name":"0.37","androidVersion":39,"androidName":"0.37","apk":"Prosvjetar_0.37.apk"})
    button.click()
    assert "nova verzija 0.37" in page.locator("#upd p").inner_text()
    page.locator("#upd").get_by_role("button",name="Kasnije").click()
    assert not errors, errors
    print(engine, "Android bridge" if android else "PWA", "dark" if dark else "light", "PASS")
    context.close()
    return colors

with sync_playwright() as p:
    for engine in ("chromium","webkit"):
        browser = getattr(p,engine).launch(headless=True)
        assert run(browser,engine,False)==run(browser,engine,True), engine+" theme changed"
        if engine=="chromium":
            assert run(browser,engine,False,True)==run(browser,engine,True,True)
        browser.close()
