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
  if (/^[aeiouyàâéèêëîïôûh]/i.test(word.fr)) return "l’" + word.fr; // wrong for aspirated h (le héros)
  return (word.gender === "m" ? "le " : "la ") + word.fr;
}

const ARTICLE = /^(le |la |l'|un |une )/;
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
    const wrong = word.gender === "m" ? ["la", "une"] : ["le", "un"];
    if (wrong.includes(article)) return { ok: false, message: "Right word, wrong gender." };
    if (!article) return { ok: true, message: "Correct! Try adding the article next time." };
  }
  return { ok: true, message: "Correct!" };
}

// Compares a typed English meaning with any of the word's meanings ("big, tall").
function checkMeaning(typed, word) {
  const simple = s => clean(s).replace(/\(.*?\)/g, "").replace(/^(to |the |a |an )/, "").replace(/[.!?]+$/, "").trim();
  const accepted = [word.en, ...word.en.split(/[,;\/]/)].map(simple);
  return accepted.includes(simple(typed))
    ? { ok: true, message: "" }
    : { ok: false, message: "If you meant the same thing, tap Good." };
}
