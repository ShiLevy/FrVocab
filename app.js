const KEY = "mots.words.v1";
const view = document.getElementById("view");

// ---------- storage ----------
const split = s => s.split(";").map(x => x.trim()).filter(Boolean);
const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

// rank is the position inside the subject, so new words are mixed across subjects.
function libraryWords() {
  return LIBRARY.flatMap(([topic, lines]) => lines.map((line, rank) => {
    const [fr, en, gender = "", emoji = "", family = "", syn = "", ant = ""] = line.split("|").map(x => x.trim());
    return {
      id: `lib:${fr}:${gender}`, topic, rank, fr, en, gender, emoji, photo: "",
      family: split(family), syn: split(syn), ant: split(ant),
      interval: 0, ease: 2.5, due: 0,
    };
  }));
}

// Adds the built-in words once. Words already saved keep their progress and edits.
const LIB_KEY = "mots.library";
const LIB_VERSION = "2101";
function addLibrary(saved) {
  const lib = libraryWords();
  // Built-in words that moved into Connectors follow the move; progress and other edits are kept.
  const moved = new Set(lib.filter(w => w.topic === "Connectors").map(w => w.id));
  const oldTopics = ["Little words", "Time", "Common expressions"];
  saved.forEach(w => { if (moved.has(w.id) && oldTopics.includes(w.topic)) w.topic = "Connectors"; });
  const have = new Set(saved.map(w => w.fr.toLowerCase()));
  return [...saved, ...lib.filter(w => !have.has(w.fr.toLowerCase()))];
}

let words;
try { words = JSON.parse(localStorage.getItem(KEY)); } catch { words = null; }
if (!Array.isArray(words)) words = libraryWords();
else if (localStorage.getItem(LIB_KEY) !== LIB_VERSION) words = addLibrary(words);
try {
  localStorage.setItem(KEY, JSON.stringify(words));
  localStorage.setItem(LIB_KEY, LIB_VERSION);
} catch { /* save() reports storage problems later */ }
function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(words));
    return true;
  } catch {
    alert("Could not save: storage is full or blocked. Try removing some photos.");
    return false;
  }
}

// ---------- helpers ----------
// All text goes through textContent / text nodes, so word data is never parsed as HTML.
function h(tag, props = {}, ...children) {
  const el = Object.assign(document.createElement(tag), props);
  el.append(...children.filter(c => c !== null && c !== false && c !== undefined));
  return el;
}

function speak(text) {
  if (!("speechSynthesis" in window)) return;
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "fr-FR";
  u.rate = 0.9;
  speechSynthesis.cancel();
  speechSynthesis.speak(u);
}

const TOPIC_KEY = "mots.topic";
let topic = localStorage.getItem(TOPIC_KEY) || ""; // "" means all subjects
let practice = []; // ids of words being practised ahead of schedule

const topics = () => [...new Set(words.map(w => w.topic).filter(Boolean))].sort();
const inTopic = () => words.filter(w => !topic || w.topic === topic);
const NEW_PER_DAY = 10;
const NEW_KEY = "mots.new";
const today = () => new Date().toDateString();

// How many new words were started today, and any extra ones asked for.
function newToday() {
  try {
    const saved = JSON.parse(localStorage.getItem(NEW_KEY));
    if (saved && saved.date === today()) return saved;
  } catch { /* start the day again */ }
  return { date: today(), used: 0, extra: 0 };
}
const setNewToday = change => localStorage.setItem(NEW_KEY, JSON.stringify({ ...newToday(), ...change }));

const isNew = w => w.due === 0;
const newWords = () => inTopic().filter(isNew).sort((a, b) => (a.rank ?? -1) - (b.rank ?? -1));

// Reviews first, then today's share of new words.
function dueWords(fits = () => true) {
  const reviews = inTopic().filter(w => fits(w) && !isNew(w) && w.due <= Date.now()).sort((a, b) => a.due - b.due);
  const { used, extra } = newToday();
  return [...reviews, ...newWords().filter(fits).slice(0,Math.max(0, NEW_PER_DAY + extra - used))];
}

function topicPicker() {
  const select = h("select", { onchange: () => {
    topic = select.value;
    localStorage.setItem(TOPIC_KEY, topic);
    practice = [];
    studyView();
  } },
    h("option", { value: "" }, `All subjects (${words.length})`),
    ...topics().map(t => h("option", { value: t }, `${t} (${words.filter(w => w.topic === t).length})`)));
  select.value = topic;
  return h("label", {}, "Subject", select);
}

function updateCount() {
  document.getElementById("due-count").textContent = `${dueWords().length} to review`;
}

// ---------- the press-to-see options ----------
const HINTS = [
  { key: "family", label: "👪 Word family" },
  { key: "synant", label: "↔️ Synonyms & opposites" },
  { key: "gender", label: "🎨 Gender colour" },
  { key: "picture", label: "🖼️ Picture" },
  { key: "sentence", label: "💬 In a sentence" },
  { key: "conjugation", label: "🔤 Conjugation" },
];

// The word's own sentence if it has one, otherwise the built-in one.
function sentenceFor(w) {
  if (w.sentence) return [w.sentence, w.sentenceEn || ""];
  const built = SENTENCES[isVerb(w) ? "verbs" : "words"][w.fr];
  return built || null;
}

// Hides the marked word. Returns null when it cannot be found, so nothing is given away.
function blankOut(sentence, word) {
  if (/\[.+?\]/.test(sentence)) return sentence.replace(/\[.+?\]/g, "____");
  const at = sentence.toLowerCase().indexOf(word.toLowerCase());
  return at < 0 ? null : sentence.slice(0, at) + "____" + sentence.slice(at + word.length);
}

// The sentence with its gap and the words that fill it, or null if there is none.
function gapFor(w) {
  const found = sentenceFor(w);
  const gapped = found && blankOut(found[0], w.fr);
  if (!gapped) return null;
  const marked = [...found[0].matchAll(/\[(.+?)\]/g)].map(m => m[1]);
  return { gapped, english: found[1], missing: marked.length ? marked : [w.fr], full: found[0].replace(/[\[\]]/g, "") };
}

function sentenceContent(w, hideMeanings, blank) {
  const [french, english] = sentenceFor(w);
  if (blank) {
    const gapped = blankOut(french, w.fr);
    return [gapped ? h("p", { lang: "fr" }, gapped) : null, h("p", { className: "muted" }, english)];
  }
  const plain = french.replace(/[\[\]]/g, "");
  return [
    h("p", { lang: "fr" }, plain),
    hideMeanings ? null : h("p", { className: "muted" }, english),
    h("button", { type: "button", onclick: () => speak(plain) }, "🔊 Listen"),
  ];
}

function conjugationContent(w) {
  const tenses = conjugate(w.fr);
  const table = h("table");
  const select = h("select", { onchange: () => fill() }, ...Object.keys(tenses).map(t => h("option", { value: t }, t)));
  select.setAttribute("aria-label", "Tense");
  const fill = () => table.replaceChildren(...tenses[select.value].map(([person, form]) =>
    h("tr", {}, h("th", {}, person), h("td", { lang: "fr" }, form))));
  fill();
  return [select, table];
}

const hasHint = (w, key) => ({
  family: w.family.length > 0,
  synant: w.syn.length + w.ant.length > 0,
  gender: Boolean(w.gender),
  picture: Boolean(w.photo || w.emoji),
  sentence: Boolean(sentenceFor(w)),
  conjugation: isVerb(w) && Boolean(conjugate(w.fr)),
})[key];

function hintContent(w, key, hideMeanings, blank) {
  if (key === "sentence") return sentenceContent(w, hideMeanings, blank);
  if (key === "conjugation") return conjugationContent(w);
  const show = t => (hideMeanings ? t.replace(/\s*\(.*?\)/g, "") : t);
  if (key === "family") return w.family.map(t => h("p", {}, show(t)));
  if (key === "synant") return [
    w.syn.length ? h("p", {}, "Same: " + w.syn.map(show).join(", ")) : null,
    w.ant.length ? h("p", {}, "Opposite: " + w.ant.map(show).join(", ")) : null,
  ];
  if (key === "gender") return [h("p", { className: w.gender },
    { m: "Masculine: un / le", f: "Feminine: une / la", b: "Both: un or une", p: "Plural: les / des" }[w.gender])];
  return [w.photo
    ? h("img", { src: w.photo, alt: "Picture for this word" })
    : h("div", { className: "emoji" }, w.emoji)];
}

// Builds the hint buttons. onGender(shown) lets the card colour the word.
function hintBar(w, keys, onGender, hideMeanings = false, blank = false) {
  const panels = h("div");
  const open = {};
  const buttons = HINTS.filter(x => keys.includes(x.key)).map(({ key, label }) => {
    const button = h("button", { type: "button", disabled: !hasHint(w, key) }, label);
    button.setAttribute("aria-pressed", "false");
    button.onclick = () => {
      if (open[key]) {
        open[key].remove();
        delete open[key];
      } else {
        const title = label.slice(label.indexOf(" ") + 1);
        open[key] = h("section", { className: "panel" }, h("h3", {}, title), ...hintContent(w, key, hideMeanings, blank).filter(Boolean));
        panels.append(open[key]);
      }
      button.setAttribute("aria-pressed", String(Boolean(open[key])));
      if (key === "gender") onGender(Boolean(open[key]));
    };
    return button;
  });
  return h("div", {}, h("div", { className: "hints" }, ...buttons), panels);
}

// ---------- study ----------
let mode = "write"; // "write": guess the French word, "read": guess the English meaning, "gap": complete a sentence

function studyView() {
  updateCount();
  const modes = h("div", { className: "row" }, ...[["write", "Guess in French"], ["read", "Guess in English"], ["gap", "Fill the gap"]].map(([id, label]) => {
    const b = h("button", { type: "button", onclick: () => { mode = id; studyView(); } }, label);
    b.setAttribute("aria-pressed", String(mode === id));
    return b;
  }));

  const pool = inTopic();
  // A subject that no longer has any word falls back to all subjects.
  if (topic && !pool.length) {
    topic = "";
    return studyView();
  }
  // Fill the gap only asks words that have a sentence.
  const fits = w => mode !== "gap" || Boolean(gapFor(w));
  const usable = pool.filter(fits);
  const fresh = newWords().filter(fits);
  const due = dueWords(fits)[0];
  const word = due || practice.map(id => usable.find(w => w.id === id)).find(Boolean);
  if (!word) {
    const upcoming = usable.filter(w => !isNew(w)).map(w => w.due);
    const next = upcoming.length ? new Date(Math.min(...upcoming)) : null;
    view.replaceChildren(topicPicker(), modes, h("div", { className: "card" },
      h("p", { className: "word" }, usable.length ? "Bravo ! 🎉" : pool.length ? "No sentences yet" : "No words yet"),
      h("p", { className: "muted" }, next ? `Next review: ${next.toLocaleString()}`
        : usable.length ? "" : pool.length ? "Pick another subject, or add a sentence in My words → Edit." : "Add your first word."),
      fresh.length ? h("div", { className: "row" }, h("button", { type: "button", className: "primary", onclick: () => {
        const { used, extra } = newToday();
        setNewToday({ extra: Math.max(extra, used - NEW_PER_DAY) + NEW_PER_DAY });
        studyView();
      } }, `Learn ${Math.min(NEW_PER_DAY, fresh.length)} new words`)) : null,
      usable.some(w => !isNew(w)) ? h("button", { type: "button", onclick: () => {
        practice = usable.filter(w => !isNew(w)).map(w => w.id).sort(() => Math.random() - 0.5);
        studyView();
      } }, "Practise anyway") : null));
    return;
  }

  const gap = mode === "gap" ? gapFor(word) : null;
  const wordLine = h("p", { className: "word" });
  let genderShown = false;
  let revealed = false;
  const paint = () => {
    if (gap) {
      wordLine.textContent = revealed ? gap.full : gap.gapped;
      wordLine.className = "sentence";
      return;
    }
    const french = mode === "read" || revealed;
    // The article is hidden until asked for, so it does not give the gender away.
    wordLine.textContent = french ? (revealed || genderShown ? withArticle(word) : word.fr) : word.en;
    wordLine.className = "word " + (genderShown ? word.gender : "");
  };
  const onGender = shown => { genderShown = shown; paint(); };

  const hints = h("div");
  const result = h("div");
  const controls = h("div");

  function reveal(message, ok) {
    revealed = true;
    genderShown = false;
    paint();
    result.replaceChildren(
      h("p", { className: "verdict " + (ok ? "right" : "wrong") }, ok ? "✅ Right!" : "❌ Wrong"),
      h("p", {}, message),
      h("p", { className: "answer" }, `${withArticle(word)} — ${word.en}`));
    // All options, with meanings, are available once the answer is shown.
    hints.replaceChildren(hintBar(word, HINTS.map(x => x.key), onGender));
    if (mode === "write") speak(withArticle(word));
    if (gap) speak(gap.full);
    controls.replaceChildren(h("div", { className: "row" },
      ...[["again", "Again"], ["good", "Good"], ["easy", "Easy"]].map(([grade, label]) =>
        h("button", { type: "button", className: grade === (ok ? "good" : "again") ? "primary" : "", onclick: () => {
          // Practising early only changes the schedule if the word was forgotten.
          if (isNew(word)) setNewToday({ used: newToday().used + 1 });
          if (due || grade === "again") Object.assign(word, schedule(word, grade));
          practice = practice.filter(id => id !== word.id);
          save();
          studyView();
        } }, label))));
  }

  const french = mode === "write";
  hints.append(gap ? hintBar(word, ["picture"], onGender)
    : french ? hintBar(word, ["picture", "sentence"], onGender, true, true)
    : hintBar(word, HINTS.map(x => x.key), onGender, true));
  const input = h("input", {
    placeholder: gap ? "Type the missing words" : french ? "Type it in French" : "Type the meaning in English",
    autocomplete: "off", autocapitalize: "off", spellcheck: false, lang: french || gap ? "fr" : "en",
  });
  controls.append(h("form", { onsubmit: e => {
    e.preventDefault();
    if (!input.value.trim()) return;
    const { ok, message } = gap ? checkGap(input.value, gap.missing)
      : (french ? checkAnswer : checkMeaning)(input.value, word);
    reveal(message, ok);
  } }, input, h("div", { className: "row" },
    h("button", { type: "submit", className: "primary" }, "Check"),
    h("button", { type: "button", onclick: () => reveal("", false) }, "I don’t know"))));
  paint();
  const listen = mode === "read"
    ? h("button", { type: "button", onclick: () => speak(withArticle(word)) }, "🔊 Listen")
    : null;
  view.replaceChildren(topicPicker(), modes, h("div", { className: "card" }, wordLine,
    gap ? h("p", { className: "muted" }, gap.english) : null,
    gap ? h("p", { className: "muted" }, `Missing word: ${word.en}`) : null,
    listen, result), controls, hints);
}

// ---------- word list ----------
function wordsView() {
  updateCount();
  const search = h("input", { type: "search", placeholder: "Search a word or subject" });
  const list = h("ul", { className: "list" });
  const count = h("p", { className: "muted" });
  const fill = () => {
    const q = search.value.trim().toLowerCase();
    const found = words
      .filter(w => (w.fr + " " + w.en + " " + (w.topic || "")).toLowerCase().includes(q))
      .sort((a, b) => a.fr.localeCompare(b.fr, "fr"));
    count.textContent = found.length > 100 ? `Showing 100 of ${found.length}: search to find more.` : `${found.length} words`;
    list.replaceChildren(...found.slice(0, 100).map(w => h("li", {},
        h("span", {}, h("strong", {}, withArticle(w)), h("br"), h("span", { className: "muted" }, w.topic ? `${w.en} · ${w.topic}` : w.en)),
        h("button", { type: "button", onclick: () => addView(w) }, "Edit"))));
  };
  search.oninput = fill;
  fill();

  const file = h("input", { type: "file", accept: ".json,application/json", hidden: true, onchange: importBackup });
  view.replaceChildren(search, count, list,
    h("div", { className: "row" },
      h("button", { type: "button", onclick: exportBackup }, "Save backup"),
      h("button", { type: "button", onclick: () => file.click() }, "Restore backup")),
    file);
}

function exportBackup() {
  const url = URL.createObjectURL(new Blob([JSON.stringify(words)], { type: "application/json" }));
  h("a", { href: url, download: "mots-backup.json" }).click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// Adds the backup's words to the current ones; a word with the same id is replaced.
async function importBackup(event) {
  try {
    const data = JSON.parse(await event.target.files[0].text());
    const valid = w => w && ["id", "fr", "en"].every(k => typeof w[k] === "string")
      && ["family", "syn", "ant"].every(k => Array.isArray(w[k]));
    if (!Array.isArray(data) || !data.every(valid)) throw new Error("bad file");
    const byId = new Map(words.map(w => [w.id, w]));
    data.forEach(w => byId.set(w.id, w));
    words = [...byId.values()];
    save();
    wordsView();
  } catch {
    alert("That file is not a Mots backup.");
  }
}

// ---------- add / edit ----------
// Shrinks a photo so that many of them fit in the phone's storage.
async function shrink(file) {
  const img = await createImageBitmap(file);
  const scale = Math.min(1, 480 / Math.max(img.width, img.height));
  const canvas = h("canvas", { width: Math.round(img.width * scale), height: Math.round(img.height * scale) });
  canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", 0.75);
}

function addView(existing) {
  updateCount();
  const w = existing || { topic, fr: "", en: "", gender: "", emoji: "", photo: "", family: [], syn: [], ant: [] };
  let photo = w.photo;

  const field = (label, value, extra = {}) => {
    const input = h("input", { value, autocomplete: "off", ...extra });
    return [input, h("label", {}, label, input)];
  };
  const [fr, frRow] = field("French word (without le / la)", w.fr, { required: true, lang: "fr", autocapitalize: "off" });
  fr.addEventListener("input", () => fr.setCustomValidity(""));
  const [en, enRow] = field("English meaning", w.en, { required: true });
  const gender = h("select", {}, ...[["", "Not a noun"], ["m", "Masculine (le)"], ["f", "Feminine (la)"], ["b", "Both (le or la)"], ["p", "Plural (les)"]]
    .map(([value, label]) => h("option", { value }, label)));
  gender.value = w.gender;
  const [family, familyRow] = field("Word family (separate with ;)", w.family.join("; "));
  const [syn, synRow] = field("Synonyms (separate with ;)", w.syn.join("; "));
  const [ant, antRow] = field("Opposites (separate with ;)", w.ant.join("; "));
  const [emoji, emojiRow] = field("Picture: an emoji", w.emoji);
  const [subject, subjectRow] = field("Subject (pick one or type a new one)", w.topic || "");
  subject.setAttribute("list", "topic-list");
  const topicList = h("datalist", { id: "topic-list" }, ...topics().map(t => h("option", { value: t })));

  const [sentence, sentenceRow] = field("Sentence in French (put the word in [brackets])", w.sentence || "", { lang: "fr" });
  const [sentenceEn, sentenceEnRow] = field("Sentence in English", w.sentenceEn || "");
  const built = existing && !w.sentence ? sentenceFor(w) : null;
  if (built) [sentence.value, sentenceEn.value] = built;

  const preview = h("div", { className: "panel" });
  const showPhoto = () => {
    preview.hidden = !photo;
    preview.replaceChildren(...(photo ? [
      h("img", { src: photo, alt: "Chosen photo" }),
      h("div", { className: "row" }, h("button", { type: "button", onclick: () => { photo = ""; file.value = ""; showPhoto(); } }, "Remove photo")),
    ] : []));
  };
  const file = h("input", { type: "file", accept: "image/*", onchange: async () => {
    if (!file.files[0]) return;
    try { photo = await shrink(file.files[0]); showPhoto(); }
    catch { alert("That image could not be read."); }
  } });
  showPhoto();

  const form = h("form", { onsubmit: e => {
    e.preventDefault();
    const data = {
      topic: subject.value.trim(),
      sentence: sentence.value.trim(), sentenceEn: sentenceEn.value.trim(),
      fr: fr.value.trim().replace(ARTICLE_PREFIX, ""), en: en.value.trim(), gender: gender.value,
      emoji: emoji.value.trim(), photo,
      family: split(family.value), syn: split(syn.value), ant: split(ant.value),
    };
    if (!data.fr || !data.en) return;
    const dup = findDuplicate(words, data.fr, existing);
    if (dup) {
      fr.setCustomValidity(`Already in your words (“${withArticle(dup)} · ${dup.en}”${dup.topic ? `, ${dup.topic}` : ""}). For a different meaning, add a hint like “${dup.fr} (other meaning)”.`);
      fr.reportValidity();
      return;
    }
    const before = words.slice();
    const entry = { interval: 0, ease: 2.5, due: 0, ...existing, ...data, id: existing ? existing.id : newId() };
    words = existing ? words.map(x => (x === existing ? entry : x)) : [...words, entry];
    if (save()) wordsView(); else words = before;
  } },
    frRow, enRow, subjectRow, topicList, h("label", {}, "Gender", gender), familyRow, synRow, antRow, sentenceRow, sentenceEnRow, emojiRow,
    h("label", {}, "Picture: or your own photo", file), preview,
    h("div", { className: "row" },
      h("button", { type: "submit", className: "primary" }, existing ? "Save changes" : "Add word"),
      existing ? h("button", { type: "button", onclick: () => {
        if (!confirm(`Delete “${w.fr}”?`)) return;
        words = words.filter(x => x !== existing);
        save();
        wordsView();
      } }, "Delete") : null));

  view.replaceChildren(form);
  window.scrollTo(0, 0);
}

const ARTICLE_PREFIX = /^(le |la |les |l['’]|un |une |des )/i;

// ---------- navigation ----------
const tabs = { study: studyView, verbs: practiceView, fide: fideView, words: wordsView, add: () => addView() };
document.querySelectorAll("nav button").forEach(b => { b.onclick = () => tabs[b.dataset.tab](); });
studyView();

if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js");
