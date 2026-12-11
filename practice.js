// Conjugation practice screen.
const VERB_SETUP_KEY = "mots.verbs";
const score = { right: 0, total: 0 };
let lastQuestion = "";

// "allé(e)(s)" -> which endings are right depends on the pronoun the learner typed.
function acceptedForms(form, pronoun) {
  const feminine = /^elles? $/.test(pronoun);
  const masculine = /^ils? $/.test(pronoun);
  let all = [form];
  if (form.includes("(e)")) all = all.flatMap(f =>
    (feminine ? ["e"] : masculine ? [""] : ["", "e"]).map(e => f.replace("(e)", e)));
  if (form.includes("(s)")) all = all.flatMap(f => ["", "s"].map(s => f.replace("(s)", s)));
  return all;
}

// The pronoun is optional: "parle", "je parle" and "que je parle" are all fine.
function checkConjugation(typed, person, form) {
  const spelled = s => clean(s).replace(/ay(?=e)/g, "ai"); // je paye = je paie
  const subject = person.replace(/^(que |qu')/, "");
  const pronouns = { "j'": ["j'"], "je": ["je ", "j'"], "il/elle": ["il ", "elle "], "ils/elles": ["ils ", "elles "] }[subject]
    || [subject + " "];
  const answers = ["", ...pronouns].flatMap(pronoun => acceptedForms(form, pronoun).flatMap(f => {
    const phrase = spelled(pronoun + f);
    return person === subject ? [phrase] : [phrase, spelled((/^[ie]/.test(pronoun || subject) ? "qu'" : "que ") + phrase)];
  }));
  const answer = spelled(typed);
  if (answers.includes(answer)) return { ok: true, message: "" };
  return answers.map(noAccents).includes(noAccents(answer))
    ? { ok: false, message: "Almost: check the accents." }
    : { ok: false, message: "" };
}

function verbSetup() {
  try {
    const saved = JSON.parse(localStorage.getItem(VERB_SETUP_KEY));
    if (saved) return saved;
  } catch { /* use the defaults */ }
  return { group: "Essential verbs", tense: "Present" };
}

function practiceView() {
  updateCount();
  const setup = verbSetup();
  const verbs = words.filter(w => isVerb(w) && conjugate(w.fr));
  if (!verbs.length) {
    view.replaceChildren(h("div", { className: "card" }, h("p", {}, "Add a verb first. Its meaning should start with “to”.")));
    return;
  }
  const groups = [...new Set(verbs.map(w => w.topic).filter(Boolean))].sort();
  if (setup.group && !groups.includes(setup.group)) setup.group = "";
  const pool = verbs.filter(w => !setup.group || w.topic === setup.group);

  const picker = (label, key, options) => {
    const select = h("select", { onchange: () => {
      localStorage.setItem(VERB_SETUP_KEY, JSON.stringify({ ...setup, [key]: select.value }));
      Object.assign(score, { right: 0, total: 0 });
      practiceView();
    } }, ...options.map(([value, text]) => h("option", { value }, text)));
    select.value = setup[key];
    return h("label", {}, label, select);
  };

  const tenseNames = Object.keys(conjugate("parler"));
  const random = list => list[Math.floor(Math.random() * list.length)];
  let word, tense, person, form, id;
  for (let tries = 0; tries < 10; tries++) {
    word = random(pool);
    tense = tenseNames.includes(setup.tense) ? setup.tense : random(tenseNames);
    [person, form] = random(conjugate(word.fr)[tense]);
    id = `${word.fr}|${tense}|${person}`;
    if (id !== lastQuestion) break;
  }
  lastQuestion = id;

  const input = h("input", { placeholder: "Type the verb form", autocomplete: "off", autocapitalize: "off", spellcheck: false, lang: "fr" });
  const result = h("div");
  const controls = h("div");
  const tally = h("p", { className: "muted" });
  const showScore = () => { tally.textContent = score.total ? `${score.right} right out of ${score.total}` : ""; };
  showScore();

  function reveal(ok, message) {
    score.total++;
    if (ok) score.right++;
    showScore();
    const shown = person + (person.endsWith("'") ? "" : " ") + form;
    result.replaceChildren(
      h("p", { className: "verdict " + (ok ? "right" : "wrong") }, ok ? "✅ Right!" : "❌ Wrong"),
      h("p", {}, message),
      h("p", { className: "answer", lang: "fr" }, shown));
    const next = h("button", { type: "button", className: "primary", onclick: practiceView }, "Next");
    const table = h("section", { className: "panel", hidden: true }, h("h3", {}, tense), h("table", {},
      ...conjugate(word.fr)[tense].map(([p, f]) => h("tr", {}, h("th", {}, p), h("td", { lang: "fr" }, f)))));
    controls.replaceChildren(h("div", { className: "row" },
      next,
      h("button", { type: "button", onclick: () => speak(shown.replace(/\/\w+|\(\w\)/g, "")) }, "🔊 Listen"),
      h("button", { type: "button", onclick: () => { table.hidden = !table.hidden; } }, "All forms")), table);
    next.focus();
  }

  controls.append(h("form", { onsubmit: e => {
    e.preventDefault();
    if (!input.value.trim()) return;
    const { ok, message } = checkConjugation(input.value, person, form);
    reveal(ok, message);
  } }, input, h("div", { className: "row" },
    h("button", { type: "submit", className: "primary" }, "Check"),
    h("button", { type: "button", onclick: () => reveal(false, "") }, "I don’t know"))));

  view.replaceChildren(
    picker("Verbs", "group", [["", `All verbs (${verbs.length})`], ...groups.map(g => [g, g])]),
    picker("Tense", "tense", [["", "All tenses (mixed)"], ...tenseNames.map(t => [t, t])]),
    h("div", { className: "card" },
      h("p", { className: "muted" }, tense),
      h("p", { className: "word", lang: "fr" }, word.fr),
      h("p", { className: "muted" }, word.en),
      h("p", { className: "answer", lang: "fr" }, person + " …"),
      result),
    controls, tally);
}
