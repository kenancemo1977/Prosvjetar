from playwright.sync_api import sync_playwright
from pathlib import Path
import json
P={"spaces":[{"profile":["Test Nastavnik","Testna škola","Matematika","2026/2027","Vlastiti"],"rows":[{"id":1,"k":11,"v":["Dodatna nastava 7. razred","Dodatna nastava","","","","","2026/2027","7. razred"],"d":"2026-11-11","body":"Plan rada","subject":"Matematika","year":"2026/2027"},{"id":2,"k":15,"v":["Kantonalno takmičenje","Kantonalno","7. razred","","","2. mjesto","",""],"d":"2026-12-11","body":"","subject":"Matematika","year":"2026/2027"},{"id":3,"k":7,"v":["Šifra UČ-5","7","IPP"],"d":"2026-11-01","body":"NE SMIJE U AI","subject":"Matematika","year":"2026/2027"}],"weeks":[[[""]*6 for i in range(14)] for j in range(2)],"notes":{}},{"profile":["Test Nastavnik","Testna škola","Fizika","2026/2027","Vlastiti"],"rows":[{"id":4,"k":16,"v":["Seminar Fizika","Seminar","","","","Izvan škole","","","","Muzej"],"d":"2026-11-15","subject":"Fizika","year":"2026/2027"}],"weeks":[[[""]*6 for i in range(14)] for j in range(2)],"notes":{}}],"common":{"profile":["Nastavnik","","Matematika","2026/2027","Vlastiti"],"rows":[],"weeks":[[[""]*6 for i in range(14)] for j in range(2)],"notes":{}},"contacts":[],"last":0}
with sync_playwright() as p:
 browser=p.chromium.launch(headless=True,args=["--no-sandbox"])
 page=browser.new_page(viewport={"width":390,"height":844},accept_downloads=True)
 errors=[];page.on("pageerror",lambda err:errors.append(str(err)));page.on("dialog",lambda dlg:dlg.accept())
 page.goto("http://localhost:8123/docs/")
 page.evaluate("(d)=>localStorage.prosvjetar3=JSON.stringify(d)",P)
 page.reload();page.wait_for_selector(".grid10 button")
 print("tiles",page.locator(".grid10 button").all_text_contents())
 assert page.locator(".grid10 button").count()==15
 page.locator(".grid10").get_by_role("button",name="Saradnja sa roditeljima",exact=True).click()
 page.locator("#mod-new").click()
 page.locator("#mod-title").fill("Roditeljski sastanak")
 page.locator("#mod-date").fill("2026-12-03")
 page.locator("#mod-time").fill("15:00")
 page.locator("#mod-agenda").fill("Dnevni red test")
 page.locator("#mod-link").fill("https://teams.microsoft.com/l/meetup-join/test")
 with page.expect_download() as d:page.locator("#mod-ics").click()
 assert d.value.suggested_filename.endswith(".ics")
 page.get_by_role("button",name="Sačuvaj sastanak").click()
 assert page.get_by_text("Roditeljski sastanak").count()>0
 print("meeting saved")
 page.locator("#mod-create").click();page.locator("#mod-title").fill("Zapisnik");page.locator("#mod-body").fill("Tekst zapisnika")
 page.get_by_role("button",name="Sačuvaj",exact=True).click();assert page.get_by_text("Zapisnik").count()>0
 page.evaluate("document.querySelector('dialog').close()")
 page.locator(".grid10").get_by_role("button",name="Školske kamere",exact=True).click()
 page.locator("#mod-tab-1").click();assert page.locator("#mod-school-web").is_visible()
 page.locator("#mod-public-name").fill("Javni događaj");page.locator("#mod-public-url").fill("https://example.com/live");page.locator("#mod-authorized").check();page.locator("#mod-public-save").click()
 assert page.get_by_text("Javni događaj").count()>0
 page.evaluate("document.querySelector('dialog').close()")
 page.locator(".grid10").get_by_role("button",name="Izvještaji",exact=True).click()
 page.locator("#mod-tab-2").click()
 page.locator("#mod-scan").click()
 print("sources",page.locator("#mod-source-status").text_content())
 assert "Seminar Fizika" in page.locator("#mod-prompt").input_value()
 assert "NE SMIJE U AI" not in page.locator("#mod-prompt").input_value()
 page.locator("#mod-fill").click()
 assert "Dodatna nastava" in page.locator("#mod-section-0").inner_text()
 assert page.locator("#mod-section-0 textarea").first.input_value()=="Matematika"
 page.locator("#mod-section-0 textarea").nth(1).fill("7")
 page.locator("#mod-section-23 summary").click();page.locator("#mod-add-23").click();page.locator("#mod-section-23 textarea").first.fill("Izazov test")
 page.locator("#mod-report-text").fill("Zaključak testa")
 page.screenshot(path="module-report.png",full_page=True)
 with page.expect_download(timeout=65000) as d:page.locator("#mod-pdf").click()
 d.value.save_as("module-test.pdf")
 assert Path("module-test.pdf").read_bytes()[:4]==b"%PDF"
 page.locator("#mod-save").click()
 assert page.get_by_text("Aktivnosti nastavnika na kraju 1. polugodišta").count()>0
 page.evaluate("document.querySelector('dialog').close()")
 page.reload();page.wait_for_selector(".grid10 button")
 page.locator(".grid10").get_by_role("button",name="Izvještaji",exact=True).click()
 page.locator("#mod-tab-0").click()
 assert page.get_by_text("Aktivnosti nastavnika na kraju 1. polugodišta").count()>0
 print("persisted archive")
 print("PAGE ERRORS",errors)
 assert not errors,errors
 browser.close()
