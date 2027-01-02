(() => {
  const V = 37,
    android = !!window.AndroidLocal;
  const remote =
    "https://raw.githubusercontent.com/kenancemo1977/Prosvjetar/main/docs/version.json";
  let APK,
    busy = false;
  async function check(manual) {
    if (busy) {
      if (manual) msg("Provjera je u toku.");
      return;
    }
    busy = true;
    try {
      for (const url of android ? [remote] : ["./version.json", remote]) {
        const controller = new AbortController(),
          timer = setTimeout(() => controller.abort(), 7000);
        try {
          const r = await fetch(url, {
            cache: "no-store",
            signal: controller.signal,
          });
          if (!r.ok) continue;
          const j = await r.json(),
            v = android ? j.androidVersion : j.version;
          if (!Number.isSafeInteger(v) || v < 1) continue;
          if (v > V) {
            if (android && !/^Prosvjetar_[0-9.]+[.]apk$/.test(j.apk)) continue;
            APK =
              "https://github.com/kenancemo1977/Prosvjetar/raw/main/android/" +
              j.apk;
            show();
          } else if (manual) msg("Imate najnoviju verziju (0.35).");
          return;
        } catch {
        } finally {
          clearTimeout(timer);
        }
      }
      if (manual)
        msg(
          navigator.onLine
            ? "Podaci o verziji trenutno nisu dostupni. Pokušajte ponovo kasnije."
            : "Nema internet veze. Povežite se i pokušajte ponovo.",
        );
    } finally {
      busy = false;
    }
  }
  function box(text, buttons) {
    document.getElementById("upd")?.remove();
    const d = document.createElement("dialog");
    d.id = "upd";
    d.innerHTML = "<p></p><div></div>";
    d.firstChild.textContent = text;
    buttons.forEach(([t, f]) => {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = t;
      b.onclick = () => {
        d.close();
        d.remove();
        f && f();
      };
      d.lastChild.appendChild(b);
    });
    document.body.appendChild(d);
    d.showModal();
  }
  const msg = (t) => box(t, [["U redu"]]);
  function show() {
    box("Nova verzija je dostupna. Želite li ažurirati?", [
      ["Kasnije"],
      [
        "Ažuriraj",
        async () => {
          if (android) {
            location.href = APK;
            return;
          }
          try {
            const reg = await navigator.serviceWorker?.getRegistration();
            if (reg) {
              await reg.update();
              const worker = reg.installing || reg.waiting;
              if (worker)
                await new Promise((resolve, reject) => {
                  const timer = setTimeout(reject, 60000);
                  const done = () => {
                    if (["activated", "redundant"].includes(worker.state)) {
                      clearTimeout(timer);
                      worker.state === "activated" ? resolve() : reject();
                    }
                  };
                  worker.addEventListener("statechange", done);
                  done();
                });
            }
            location.reload();
          } catch {
            msg("Ažuriranje nije završeno. Pokušajte ponovo.");
          }
        },
      ],
    ]);
  }
  new MutationObserver(() => {
    document.querySelectorAll("dialog:not(#upd) .heading h3").forEach((h) => {
      if (h.textContent.trim() !== "Postavke") return;
      const f = h.closest("form") || h.closest("dialog");
      if (f.querySelector(".updbtn")) return;
      const b = document.createElement("button");
      b.type = "button";
      b.className = "updbtn";
      b.textContent = "Provjeri dostupnost ažuriranja";
      b.onclick = () => check(true);
      f.appendChild(b);
    });
  }).observe(document.body, { childList: true, subtree: true });
  if (!android && "serviceWorker" in navigator)
    navigator.serviceWorker.register("sw.js");
  setTimeout(() => check(false), 2500);
})();
