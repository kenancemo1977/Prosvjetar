const C = "prosvjetar-main-37",
  F = [
    "schools.js",
    "modules.js",
    "modules.css",
    "./",
    "manrope-latin-wght-normal.woff2",
    "laws/4123f2.pdf",
    "laws/ed74e3b662666cff.pdf",
    "laws/8157717c2959cac1.pdf",
    "laws/4aa31d.pdf",
    "laws/b2581f1a15d8a874.pdf",
    "pdf.js",
    "kurikulum.pdf",
    "192.png",
    "metode.pdf",
    "style.css",
    "ipp1.docx",
    "inkluzija.pdf",
    "plan.xlsx",
    "manrope-latin-ext-wght-normal.woff2",
    "index.html",
    "pdfmake.min.js",
    "kalendar.png",
    "prosvjetar.svg",
    "bundle.js",
    "pdf.worker.js",
    "ipp2.docx",
    "bos.traineddata.gz",
    "512.png",
    "pptxgen.bundle.js",
    "vfs_fonts.js",
    "profil.pdf",
    "horizont.svg",
    "emis.xlsx",
    "gp.docx",
    "tesseract.min.js",
    "mammoth.browser.min.js",
    "update.js",
    "tesseract-core-lstm.wasm.js",
    "kalendar.pdf",
    "manifest.webmanifest",
    "worker.min.js",
  ];
self.addEventListener("install", (e) =>
  e.waitUntil(
    caches
      .open(C)
      .then((c) => c.addAll(F.map((u) => new Request(u, { cache: "reload" }))))
      .then(() => self.skipWaiting()),
  ),
);
self.addEventListener("activate", (e) =>
  e.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k.startsWith("prosvjetar-main-") && k !== C)
            .map((k) => caches.delete(k)),
        ),
      )
      .then(() => self.clients.claim()),
  ),
);
self.addEventListener("fetch", (e) => {
  if (
    e.request.method !== "GET" ||
    new URL(e.request.url).origin !== location.origin ||
    e.request.url.includes("version.json")
  )
    return;
  e.respondWith(
    caches
      .open(C)
      .then((c) => c.match(e.request))
      .then((r) => r || fetch(e.request)),
  );
});
