/* Prosvjetar: web/PWA and APK use independent installed build numbers.
   Android publication metadata is advanced only after a compatible signed APK is available. */
(() => {
  const android = !!window.AndroidLocal;
  const installed = { build: 38, name: "0.36" };
  const remote = "https://raw.githubusercontent.com/kenancemo1977/Prosvjetar/main/docs/version.json";
  const stableAPK = "https://github.com/kenancemo1977/Prosvjetar/raw/main/android/Prosvjetar.apk";
  const versionName = /^\d+\.\d+(?:\.\d+)?$/;
  let busy = false, registration;
  function readVersion(j, platform) {
    if (!j || typeof j !== "object") return null;
    const build = platform ? j.androidVersion : j.version;
    const name = platform ? j.androidName : j.name;
    if (!Number.isSafeInteger(build) || build < 1 || typeof name !== "string" || !versionName.test(name)) return null;
    if (platform && j.apk !== "Prosvjetar_" + name + ".apk") return null;
    return { build, name };
  }
  async function requestVersion(url) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 7000);
    try {
      const response = await fetch(url, { cache: "no-store", signal: controller.signal });
      if (!response.ok) return null;
      return readVersion(await response.json(), android);
    } catch {
      return null;
    } finally {
      clearTimeout(timer);
    }
  }
  async function check(manual) {
    if (busy) {
      if (manual) msg("Provjera je već u toku.");
      return;
    }
    busy = true;
    try {
      // On PWA, check the deployed Pages manifest first. The remote repo is a
      // fallback only when the deployed manifest is unavailable.
      const urls = android ? [remote] : ["./version.json", remote];
      for (const url of urls) {
        const candidate = await requestVersion(url);
        if (!candidate) continue;
        if (candidate.build > installed.build) show(candidate);
        else if (manual) msg("Imate najnoviju dostupnu verziju (" + installed.name + ").");
        return;
      }
      if (manual) msg(navigator.onLine
        ? "Podaci o verziji trenutno nisu dostupni. Pokušajte ponovo kasnije."
        : "Nema internet veze. Povežite se i pokušajte ponovo.");
    } finally {
      busy = false;
    }
  }
  function box(text, buttons) {
    document.getElementById("upd")?.remove();
    const d = document.createElement("dialog");
    d.id = "upd";
    d.setAttribute("aria-label","Ažuriranje Prosvjetara");
    d.innerHTML = '<p role="status"></p><div class="tools"></div>';
    d.firstChild.textContent = text;
    buttons.forEach(([label, action]) => {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = label;
      if (label === "Ažuriraj") button.className = "primary";
      button.onclick = () => {
        d.close();
        d.remove();
        if (action) action();
      };
      d.lastChild.appendChild(button);
    });
    d.addEventListener("cancel", () => d.remove(), { once: true });
    document.body.appendChild(d);
    d.showModal();
  }
  const msg = text => box(text, [["U redu"]]);
  function waitForActivation(worker) {
    return new Promise((resolve, reject) => {
      let timer;
      const clean = () => {
        clearTimeout(timer);
        worker.removeEventListener("statechange", onChange);
      };
      const onChange = () => {
        if (worker.state === "activated" || worker.state === "redundant") {
          clean();
          worker.state === "activated" ? resolve() : reject(new Error("Service worker nije aktiviran."));
        }
      };
      timer = setTimeout(() => { clean(); reject(new Error("Isteklo vrijeme ažuriranja.")); }, 60000);
      worker.addEventListener("statechange", onChange);
      onChange();
    });
  }
  async function updateWeb() {
    try {
      const reg = await (registration || navigator.serviceWorker?.getRegistration());
      if (reg) {
        await reg.update();
        const worker = reg.installing || reg.waiting;
        if (worker) await waitForActivation(worker);
      }
      // The new cache is atomically installed. Never touch IndexedDB or
      // localStorage; user records and backups are independent of app cache.
      location.reload();
    } catch {
      msg("Ažuriranje nije završeno. Vaši podaci nisu obrisani. Pokušajte ponovo kada imate stabilnu vezu.");
    }
  }
  function show(candidate) {
    box("Dostupna je nova verzija " + candidate.name + ". Prije ažuriranja sačuvajte nezavršene unose i napravite sigurnosnu kopiju.", [
      ["Kasnije"],
      ["Ažuriraj", () => {
        if (android) location.href = stableAPK;
        else updateWeb();
      }]
    ]);
  }
  const attachSettings = () => {
    document.querySelectorAll("dialog:not(#upd) .heading h3").forEach(h => {
      if (h.textContent.trim() !== "Postavke") return;
      const f = h.closest("form") || h.closest("dialog");
      if (f.querySelector(".updbtn")) return;
      const label = document.createElement("p");
      label.className = "version-label";
      label.textContent = "Verzija " + installed.name + (android ? " · Android" : " · Web / iOS");
      const button = document.createElement("button");
      button.type = "button";
      button.className = "updbtn";
      button.textContent = "Provjeri dostupnost ažuriranja";
      button.onclick = () => check(true);
      f.append(label,button);
    });
  };
  new MutationObserver(attachSettings).observe(document.body, { childList: true, subtree: true });
  attachSettings();
  if (!android && "serviceWorker" in navigator) {
    registration = navigator.serviceWorker.register("sw.js", { updateViaCache: "none" }).catch(() => navigator.serviceWorker.getRegistration());
  }
  setTimeout(() => check(false), 2500);
})();
