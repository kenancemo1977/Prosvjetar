"use strict";
window.chooseSchool = function (
  dialog,
  show,
  submit,
  directory,
  saved,
  custom,
) {
  const normalize = (value) =>
    value
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/đ/g, "dj")
      .replace(/[^a-z0-9]+/g, " ")
      .trim()
      .replace(/\b(osnovna skola|o s)\b/g, "os");
  function category(name) {
    const n = normalize(name);
    if (
      /muzick|glazben|balet|umjetni|\bo?ms\b|specijal|posebn|rehabilit|potesk|teskoc|slijep|slusn|sluh|czaoi|los rosales|medjunarod|international|deutsche|francusk|perzijsko|maarif|radno osposobljavanje|richmond|montessori|autiz|mjedenica|vladimir nazor|zavod za|centar za obrazovanje/.test(
        n,
      )
    )
      return 2;
    return /\bos\b|\bosnovn|\bprimary\b/.test(n) ? 0 : 1;
  }
  const areas = Object.keys(directory);
  const rs = [
    "Banja Luka",
    "Prijedor",
    "Doboj",
    "Semberija",
    "Birač",
    "Sarajevsko-romanijska regija",
    "Hercegovina",
  ];
  const brcko = "Brčko distrikt BiH";
  const federation = areas.filter((a) => !rs.includes(a) && a !== brcko);
  const entries = areas.flatMap((area) =>
    [
      ...new Set([
        ...directory[area],
        ...custom.filter((row) => row[0] === area).map((row) => row[1]),
      ]),
    ].map((name) => ({ name, area, type: category(name) })),
  );
  const suggestions = [
    ...new Set([...saved, ...entries.map((e) => e.name)]),
  ].map((name) => ({ name, key: normalize(name) }));
  function next(value) {
    const name = value.trim().replace(/\s+/g, " ");
    if (!name) return alert("Unesite naziv škole.");
    submit(suggestions.find((s) => s.key === normalize(name))?.name || name);
  }
  const get = (id) => dialog.querySelector("#" + id);
  function manual(value = "") {
    show(
      "Ručno unesi naziv škole",
      '<form id="manualSchool"><label>Naziv škole<input required id="school" autocomplete="off" placeholder="Npr. Kovačići"></label><div id="matches" aria-live="polite"></div><button class="primary">Dalje · Dodaj predmet</button></form>',
    );
    const input = get("school"),
      matches = get("matches");
    input.oninput = () => {
      const query = normalize(input.value);
      matches.replaceChildren();
      if (query.length < 2) return;
      const words = query.split(" ");
      const hits = suggestions
        .filter((s) => words.every((w) => s.key.includes(w)))
        .sort(
          (a, b) =>
            Number(b.key.startsWith(query)) - Number(a.key.startsWith(query)),
        );
      if (!hits.length)
        matches.textContent =
          "Nema podudaranja. Možete nastaviti s upisanim nazivom.";
      for (const { name } of hits.slice(0, 8)) {
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = name;
        button.onclick = () => {
          input.value = name;
          matches.replaceChildren();
        };
        matches.append(button);
      }
    };
    get("manualSchool").onsubmit = (e) => {
      e.preventDefault();
      next(input.value);
    };
    input.value = value;
    input.focus();
  }
  function list() {
    show("Izaberi školu sa spiska", '<form id="schoolList"></form>');
    const form = get("schoolList");
    function step(title, options, then) {
      const label = document.createElement("label"),
        select = document.createElement("select");
      label.textContent = title;
      select.add(new Option("Izaberi", ""));
      options.forEach((o) => select.add(new Option(o, o)));
      select.required = true;
      label.append(select);
      form.append(label);
      select.onchange = () => {
        while (label.nextSibling) label.nextSibling.remove();
        if (select.value) then(select.value);
      };
    }
    function types(area) {
      const kinds = ["Osnovne škole", "Srednje škole", "Posebne škole"];
      step("Vrsta škole", kinds, (kind) => {
        const names = entries
          .filter((e) => e.area === area && e.type === kinds.indexOf(kind))
          .map((e) => e.name)
          .sort((a, b) => a.localeCompare(b, "bs"));
        if (names.length)
          step("Škola", names, (name) => {
            const go = document.createElement("button");
            go.className = "primary";
            go.textContent = "Dalje · Dodaj predmet";
            go.type = "button";
            go.onclick = () => next(name);
            form.append(go);
          });
        else form.append("U ovoj kategoriji još nema škola na spisku.");
      });
    }
    step("Regija", ["Federacija", "RS", "Distrikt Brčko"], (region) => {
      if (region === "Distrikt Brčko") types(brcko);
      else if (region === "RS") step("Regija u RS", rs, types);
      else step("Kanton", federation, types);
    });
    const fallback = document.createElement("button");
    fallback.type = "button";
    fallback.textContent = "Škola nije na spisku? Unesi ručno";
    fallback.onclick = () => manual();
    form.after(fallback);
    form.onsubmit = (e) => e.preventDefault();
  }
  show(
    "Dodaj školu",
    '<div id="schoolChoices"><button type="button" id="manualChoice">Ručno unesi naziv škole</button><button type="button" id="listChoice">Izaberi školu sa spiska</button></div>',
  );
  get("manualChoice").onclick = () => manual();
  get("listChoice").onclick = list;
};
