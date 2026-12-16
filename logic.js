// Scheduling and answer checking. No DOM access here.
const DAY = 24 * 60 * 60 * 1000;

// Spaced repetition: returns the new schedule for a card.
// grade: "again" | "good" | "easy"
function schedule(card, grade, now = Date.now()) {
  let { interval = 0, ease = 2.5 } = card;
  if (grade === "again") {
    return { interval: 0, ease: Math.max(1.3, ease - 0.2), due: now + 60 * 1000 };
  }
  if (grade === "easy") {
    ease += 0.15;
    interval = interval ? Math.round(interval * ease * 1.3) : 4;
  } else {
    interval = interval === 0 ? 1 : interval === 1 ? 3 : Math.round(interval * ease);
  }
  return { interval, ease, due: now + interval * DAY };
}

// "l'arbre", "la pomme", "chaud"
function withArticle(word) {
  if (!word.gender) return word.fr;
  if (word.gender === "p") return "les " + word.fr;
  const elides = /^[aeiouàâéèêëîïôûœh]/i.test(word.fr) && !NO_ELISION.test(word.fr);
  if (elides) return "l’" + word.fr;
  return { m: "le ", f: "la ", b: "le/la " }[word.gender] + word.fr;
}

// Words that keep "le" / "la": aspirated h, and a few others.
const NO_ELISION = /^(héros|haricot|honte|haine|hauteur|hibou|hasard|hanche|hache|harpe|hamster|hausse|huit|onze)/i;

const ARTICLE = /^(le\/la |le |la |les |l'|un |une |des )/;
const clean = s => s.trim().toLowerCase().replace(/[’‘]/g, "'").replace(/\s+/g, " ");
const noAccents = s => s.normalize("NFD").replace(/[̀-ͯ]/g, "");

// Compares a typed French answer with the word. Returns { ok, message }.
function checkAnswer(typed, word) {
  const answer = clean(typed);
  const article = (answer.match(ARTICLE) || [""])[0].trim();
  const bare = answer.replace(ARTICLE, "");
  const target = clean(word.fr);

  if (bare !== target) {
    return noAccents(bare) === noAccents(target)
      ? { ok: false, message: "Almost: check the accents." }
      : { ok: false, message: "Not quite." };
  }
  if (word.gender) {
    const wrong = { m: ["la", "une", "les", "des"], f: ["le", "un", "les", "des"], b: ["les", "des"], p: ["le", "la", "un", "une"] }[word.gender];
    if (wrong.includes(article)) return { ok: false, message: "Right word, wrong gender." };
    if (!article) return { ok: true, message: "Correct! Try adding the article next time." };
  }
  return { ok: true, message: "Correct!" };
}

// Compares a typed answer with the words missing from a sentence, e.g. ["ni", "ni"].
function checkGap(typed, missing) {
  const simple = s => clean(s).replace(/…|[,.!?]/g, " ").replace(/\s+/g, " ").trim();
  const answer = simple(typed);
  const accepted = [simple(missing.join(" "))];
  // A word missing twice ("ni ... ni") may be typed once.
  if (missing.length > 1 && new Set(missing.map(simple)).size === 1) accepted.push(simple(missing[0]));
  if (accepted.includes(answer)) return { ok: true, message: "Correct!" };
  return accepted.map(noAccents).includes(noAccents(answer))
    ? { ok: false, message: "Almost: check the accents." }
    : { ok: false, message: "Not quite. If your answer also fits, tap Good." };
}

// Compares a typed English meaning with any of the word's meanings ("big, tall").
function checkMeaning(typed, word) {
  const simple = s => clean(s).replace(/\(.*?\)/g, "").replace(/^(to |the |a |an )/, "").replace(/[.!?]+$/, "").trim();
  const accepted = [word.en, ...word.en.split(/[,;\/]/)].map(simple);
  return accepted.includes(simple(typed))
    ? { ok: true, message: "" }
    : { ok: false, message: "If you meant the same thing, tap Good." };
}

// Finds a saved word with the same French spelling (ignoring case, article and apostrophe style).
// `skip` is the word being edited, so it does not clash with itself.
function findDuplicate(list, fr, skip) {
  const key = s => clean(s).replace(/^(le\/la |le |la |les |l'|un |une |des )/, "");
  const target = key(fr);
  return target ? list.find(w => w !== skip && key(w.fr) === target) : undefined;
}
