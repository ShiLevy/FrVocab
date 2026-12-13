// fide B1 practice: listening and writing. Listening exercises are templates, so the details change every time.
// Optional feedback on writing comes from Chrome's built-in AI (the Prompt API), if this browser has it.
const FIDE_KEY = "mots.fide";

const rand = list => list[Math.floor(Math.random() * list.length)];
const shuffle = list => list.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
const others = (list, not, n = 3) => shuffle(list.filter(x => x !== not)).slice(0, n);
// A multiple-choice question: the right answer is mixed in with up to three wrong ones.
const mc = (q, answer, wrong) => ({ q, answer, options: shuffle([answer, ...others(wrong, answer)]) });

const F_DAYS = ["lundi", "mardi", "mercredi", "jeudi", "vendredi"];
const F_TIMES = [["8 h 30", "huit heures trente"], ["9 h 15", "neuf heures quinze"], ["10 h 45", "dix heures quarante-cinq"],
  ["14 h 00", "quatorze heures"], ["16 h 30", "seize heures trente"]];

// Each template returns { title, lines: [[speaker, text]], questions }.
const FIDE_LISTENING = [
  function doctor() {
    const day = rand(F_DAYS), [time, said] = rand(F_TIMES);
    const doc = rand(["Dr Morel", "Dr Favre", "Dr Dubois", "Dr Girard"]);
    const reasons = ["un mal de dos", "une forte toux", "un mal de tête", "une douleur au genou"];
    const reason = rand(reasons);
    const slots = F_DAYS.flatMap(d => F_TIMES.map(t => `${d} à ${t[0]}`));
    return {
      title: "Chez le médecin",
      lines: [
        ["Secrétaire", `Cabinet du ${doc}, bonjour.`],
        ["Patient", `Bonjour, je voudrais prendre un rendez-vous. J'ai ${reason}.`],
        ["Secrétaire", `Cette semaine, il n'y a presque plus de place. Je peux vous proposer ${day} à ${said}. Cela vous convient ?`],
        ["Patient", "Oui, c'est parfait, merci."],
        ["Secrétaire", "N'oubliez pas d'apporter votre carte d'assurance maladie."],
      ],
      questions: [
        mc("Pourquoi la personne appelle-t-elle le cabinet ?", reason, reasons),
        mc("Quand est le rendez-vous ?", `${day} à ${time}`, slots),
        mc("Que faut-il apporter ?", "sa carte d'assurance maladie", ["une ordonnance", "une pièce d'identité", "des radios"]),
      ],
    };
  },
  function station() {
    const cities = ["Lausanne", "Genève", "Berne", "Fribourg", "Neuchâtel", "Lucerne"];
    const city = rand(cities), delays = [5, 10, 15, 20, 25], delay = rand(delays);
    const platforms = [2, 3, 4, 5, 6, 7, 8], platform = rand(platforms);
    return {
      title: "À la gare",
      lines: [["Annonce", `Attention, mesdames et messieurs. Le train en direction de ${city} a un retard d'environ ${delay} minutes. `
        + `Il partira de la voie ${platform}. Nous vous prions de nous excuser pour ce retard.`]],
      questions: [
        mc("Où va le train ?", city, cities),
        mc("Quel est le retard ?", `${delay} minutes`, delays.map(d => `${d} minutes`)),
        mc("De quelle voie part le train ?", `voie ${platform}`, platforms.map(p => `voie ${p}`)),
      ],
    };
  },
  function flat() {
    const rooms = rand(["deux", "trois", "quatre"]);
    const floors = ["premier", "deuxième", "troisième", "quatrième"], floor = rand(floors);
    const rents = [1350, 1480, 1620, 1750, 1890], rent = rand(rents);
    const included = rand([true, false]);
    const fmt = n => `${String(n).replace(/(\d)(\d{3})$/, "$1 $2")} francs`;
    return {
      title: "Visite d'un appartement",
      lines: [
        ["Agent", `Voici l'appartement. Il y a ${rooms} pièces et il se trouve au ${floor} étage.`],
        ["Client", "Et le loyer, c'est combien par mois ?"],
        ["Agent", `${rent} francs par mois, ${included ? "charges comprises" : "sans les charges"}.`],
        ["Client", "Et quand est-ce que je pourrais emménager ?"],
        ["Agent", "Dès le premier du mois prochain, si le dossier est accepté."],
      ],
      questions: [
        mc("Combien de pièces y a-t-il ?", rooms, ["deux", "trois", "quatre", "cinq"]),
        mc("À quel étage est l'appartement ?", floor, floors),
        mc("Quel est le loyer ?", fmt(rent), rents.map(fmt)),
        mc("Les charges sont-elles comprises ?", included ? "oui" : "non", ["oui", "non"]),
      ],
    };
  },
  function work() {
    const day = rand(F_DAYS), [time, said] = rand(F_TIMES);
    const rooms = ["salle 12", "salle 24", "salle 31", "salle 40"], room = rand(rooms);
    const things = ["le rapport", "la liste des clients", "le planning", "les factures"], thing = rand(things);
    const slots = F_DAYS.flatMap(d => F_TIMES.map(t => `${d} à ${t[0]}`));
    return {
      title: "Message au travail",
      lines: [["Chef", `Bonjour, c'est votre chef. La réunion est déplacée à ${day}, à ${said}. `
        + `Elle aura lieu en ${room}. N'oubliez pas d'apporter ${thing}. Merci de me confirmer par message.`]],
      questions: [
        mc("Quand a lieu la réunion ?", `${day} à ${time}`, slots),
        mc("Où a lieu la réunion ?", room, rooms),
        mc("Que faut-il apporter ?", thing, things),
        mc("Que doit faire la personne ?", "confirmer par message", ["rappeler son chef", "annuler la réunion", "préparer la salle"]),
      ],
    };
  },
];

// Writing tasks. Each check is a rough test of the text, not a grammar check.
const GREETING = /^\s*(bonjour|madame|monsieur|cher|chère)/i;
const CLOSING = /(cordialement|salutations|bien à vous|meilleures)/i;
const FIDE_WRITING = [
  {
    title: "Le chauffage est en panne", min: 60,
    prompt: "Le chauffage de votre appartement ne marche plus depuis trois jours. Écrivez un e-mail à votre propriétaire (60 à 80 mots). "
      + "Expliquez le problème, demandez une réparation rapide et proposez un jour pour une visite.",
    checks: [
      ["Salutation (Bonjour, Madame/Monsieur…)", t => GREETING.test(t)],
      ["Le problème est expliqué (chauffage, panne…)", t => /(chauffage|panne|froid)/i.test(t)],
      ["Une demande polie (pourriez-vous, je vous prie…)", t => /(pourriez-vous|pouvez-vous|je vous prie|je voudrais|je vous demande)/i.test(t)],
      ["Un jour proposé pour la visite", t => /(lundi|mardi|mercredi|jeudi|vendredi|samedi|demain)/i.test(t)],
      ["Formule de fin (Cordialement…)", t => CLOSING.test(t)],
    ],
    model: "Bonjour Madame Roux,\n\nJe vous écris car le chauffage de mon appartement est en panne depuis trois jours. Il fait très froid, surtout le soir, "
      + "et j'ai des enfants à la maison. Pourriez-vous faire réparer le chauffage le plus vite possible ?\n\nJe suis disponible jeudi après-midi si un technicien "
      + "peut passer. Vous pouvez aussi me téléphoner.\n\nJe vous remercie d'avance.\n\nCordialement,\nMarc Martin",
  },
  {
    title: "Annuler un rendez-vous", min: 50,
    prompt: "Vous avez un rendez-vous chez le médecin mardi à 10 h, mais vous ne pouvez pas venir. Écrivez un message au cabinet (50 à 70 mots). "
      + "Dites pourquoi vous annulez, demandez un autre rendez-vous et excusez-vous.",
    checks: [
      ["Salutation", t => GREETING.test(t)],
      ["Le rendez-vous à annuler est mentionné (mardi, 10 h)", t => /mardi/i.test(t) && /10/.test(t)],
      ["Une raison est donnée (parce que, car…)", t => /(parce que|car |malade|travail|voyage)/i.test(t)],
      ["Une excuse (désolé, excusez-moi…)", t => /(désolé|desolé|excus|pardon)/i.test(t)],
      ["Un nouveau rendez-vous est demandé", t => /(nouveau|autre|reporter|déplacer)/i.test(t)],
      ["Formule de fin", t => CLOSING.test(t)],
    ],
    model: "Bonjour,\n\nJ'ai un rendez-vous mardi à 10 h avec le docteur Favre, mais je dois annuler car je dois travailler ce jour-là. "
      + "Je suis vraiment désolé pour ce changement. Serait-il possible de prendre un autre rendez-vous la semaine prochaine, plutôt le matin ?\n\n"
      + "Merci beaucoup pour votre compréhension.\n\nCordialement,\nMarc Martin",
  },
  {
    title: "Absent du travail", min: 50,
    prompt: "Vous êtes malade et vous ne pouvez pas aller travailler demain. Écrivez un message à votre chef (50 à 70 mots). "
      + "Expliquez la situation, dites quand vous pensez revenir et proposez une solution pour votre travail.",
    checks: [
      ["Salutation", t => GREETING.test(t)],
      ["La maladie est expliquée (malade, fièvre, grippe…)", t => /(malade|fièvre|grippe|mal )/i.test(t)],
      ["Date de retour (je reviendrai, lundi…)", t => /(reviendrai|reprendrai|retour|lundi|mardi|mercredi|jeudi|vendredi)/i.test(t)],
      ["Une solution (collègue, travail à faire…)", t => /(collègue|remplac|dossier|travail|je peux)/i.test(t)],
      ["Formule de fin", t => CLOSING.test(t)],
    ],
    model: "Bonjour Monsieur Blanc,\n\nJe suis malade depuis hier soir et j'ai de la fièvre. Mon médecin m'a dit de rester à la maison. "
      + "Je ne pourrai donc pas venir travailler demain. Je pense revenir lundi prochain.\n\nMon collègue Paul peut s'occuper des appels des clients, "
      + "et je vous envoie le dossier urgent par e-mail ce soir.\n\nCordialement,\nMarc Martin",
  },
];

// ---------- progress ----------
function fideProgress() {
  try { return { listening: { right: 0, total: 0 }, writing: 0, ...JSON.parse(localStorage.getItem(FIDE_KEY)) }; }
  catch { return { listening: { right: 0, total: 0 }, writing: 0 }; }
}
const saveFide = change => localStorage.setItem(FIDE_KEY, JSON.stringify({ ...fideProgress(), ...change }));

// ---------- speech ----------
// Each speaker gets their own pitch, so a dialogue can be told apart.
function speakLines(lines) {
  if (!("speechSynthesis" in window)) return false;
  speechSynthesis.cancel();
  const speakers = [...new Set(lines.map(l => l[0]))];
  lines.forEach(([who, text]) => {
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "fr-FR";
    u.rate = 0.9;
    u.pitch = speakers.indexOf(who) % 2 ? 1.25 : 0.85;
    speechSynthesis.speak(u);
  });
  return true;
}

// ---------- Chrome's built-in AI ----------
const AI_LANGS = { expectedInputs: [{ type: "text", languages: ["en"] }], expectedOutputs: [{ type: "text", languages: ["en"] }] };

// "available", "downloadable", "downloading", "unavailable", or "unsupported" when the browser has no such AI.
async function aiStatus() {
  if (!("LanguageModel" in self)) return "unsupported";
  try { return await LanguageModel.availability(AI_LANGS); } catch { /* an older version takes no options */ }
  try { return await LanguageModel.availability(); } catch { return "unsupported"; }
}

async function aiFeedback(task, text, onProgress) {
  const session = await LanguageModel.create({
    ...AI_LANGS,
    initialPrompts: [{ role: "system", content: "You are a patient French teacher preparing a learner for the B1 fide exam in Switzerland. "
      + "Answer in simple English. Be accurate: only call something a mistake if you are sure." }],
    monitor(m) { m.addEventListener("downloadprogress", e => onProgress(e.loaded)); },
  });
  try {
    return await session.prompt(`Task given to the learner:\n${task.prompt}\n\nThe learner's French text:\n${text}\n\n`
      + "1. List the mistakes (spelling, grammar, wrong words) with a short explanation each.\n"
      + "2. Write a corrected version of the text in French.\n"
      + "3. Say in one sentence whether the task was fully done and whether the level looks like B1.");
  } finally { session.destroy?.(); }
}

// ---------- screens ----------
function fideView() {
  updateCount();
  const p = fideProgress();
  const l = p.listening;
  view.replaceChildren(
    h("div", { className: "card" },
      h("p", { className: "word" }, "fide B1"),
      h("p", { className: "muted" }, "Practice for the French test. The listening details change every time.")),
    h("div", { className: "row" }, h("button", { type: "button", className: "primary", onclick: fideListening }, "🎧 Listening")),
    h("p", { className: "muted" }, l.total ? `${l.right} right out of ${l.total} questions so far` : "No listening questions yet"),
    h("div", { className: "row" }, h("button", { type: "button", className: "primary", onclick: () => fideWriting() }, "✍️ Writing")),
    h("p", { className: "muted" }, p.writing ? `${p.writing} text${p.writing === 1 ? "" : "s"} checked so far` : "No writing tasks yet"));
}

let lastListening = "";
function fideListening() {
  updateCount();
  let ex;
  for (let tries = 0; tries < 10; tries++) {
    const template = rand(FIDE_LISTENING);
    ex = template();
    if (ex.title !== lastListening || FIDE_LISTENING.length === 1) break;
  }
  lastListening = ex.title;

  let plays = 2;
  const play = h("button", { type: "button", className: "primary" });
  const label = () => { play.textContent = `▶ Listen (${plays} left)`; play.disabled = plays <= 0; };
  play.onclick = () => {
    if (plays <= 0) return;
    if (!speakLines(ex.lines)) { alert("This browser cannot read French aloud."); return; }
    plays--;
    label();
  };
  label();

  const marks = ex.questions.map(() => h("p", { className: "muted" }));
  const form = h("form", {}, ...ex.questions.map((q, i) => h("div", { className: "panel" },
    h("h3", {}, `Question ${i + 1}`),
    h("p", { lang: "fr" }, q.q),
    ...q.options.map(o => h("label", { className: "opt" },
      h("input", { type: "radio", name: `q${i}`, value: o }), h("span", { lang: "fr" }, o))),
    marks[i])));

  const result = h("div");
  const check = h("button", { type: "submit", className: "primary" }, "Check my answers");
  form.append(h("div", { className: "row" }, check));
  form.onsubmit = e => {
    e.preventDefault();
    let right = 0;
    ex.questions.forEach((q, i) => {
      const picked = form.querySelector(`input[name="q${i}"]:checked`);
      const ok = picked && picked.value === q.answer;
      if (ok) right++;
      marks[i].className = "verdict " + (ok ? "right" : "wrong");
      marks[i].style.fontSize = "1rem";
      marks[i].textContent = ok ? "✅ Right" : `❌ ${q.answer}`;
    });
    form.querySelectorAll("input").forEach(i => { i.disabled = true; });
    check.disabled = true;
    const before = fideProgress().listening;
    saveFide({ listening: { right: before.right + right, total: before.total + ex.questions.length } });
    result.replaceChildren(
      h("p", { className: "verdict" }, `${right} / ${ex.questions.length}`),
      h("section", { className: "panel" }, h("h3", {}, "What was said"),
        ...ex.lines.map(([who, text]) => h("p", { lang: "fr" }, h("b", {}, who + ": "), text))),
      h("div", { className: "row" },
        h("button", { type: "button", className: "primary", onclick: fideListening }, "Next exercise"),
        h("button", { type: "button", onclick: fideView }, "Menu")));
  };

  view.replaceChildren(
    h("div", { className: "card" }, h("p", { className: "muted" }, "Listening"), h("p", { className: "word" }, ex.title),
      h("p", { className: "muted" }, "Listen up to two times, then answer."), play),
    form, result);
  window.scrollTo(0, 0);
}

let lastWriting = -1;
function fideWriting() {
  updateCount();
  let index;
  do { index = Math.floor(Math.random() * FIDE_WRITING.length); } while (index === lastWriting && FIDE_WRITING.length > 1);
  lastWriting = index;
  const task = FIDE_WRITING[index];

  const box = h("textarea", { rows: 9, placeholder: "Écrivez ici…", lang: "fr", spellcheck: false, autocapitalize: "sentences" });
  const count = h("p", { className: "muted" });
  const count0 = () => (box.value.trim().match(/\S+/g) || []).length;
  const showCount = () => { count.textContent = `${count0()} words (aim for at least ${task.min})`; };
  box.oninput = showCount;
  showCount();

  const checklist = h("section", { className: "panel", hidden: true });
  const feedback = h("section", { className: "panel", hidden: true });
  const model = h("section", { className: "panel", hidden: true }, h("h3", {}, "Model answer"), h("p", { lang: "fr", style: "white-space: pre-wrap" }, task.model));

  const runChecks = () => {
    const text = box.value;
    const items = [[`At least ${task.min} words`, t => count0() >= task.min], ...task.checks];
    checklist.replaceChildren(h("h3", {}, "Checklist (a rough check, not grammar)"),
      ...items.map(([name, test]) => h("p", {}, (test(text) ? "✅ " : "⬜ ") + name)));
    checklist.hidden = false;
  };

  const aiBox = h("div");
  const aiButton = h("button", { type: "button", onclick: async () => {
    if (count0() < 5) { alert("Write your text first."); return; }
    aiButton.disabled = true;
    feedback.hidden = false;
    feedback.replaceChildren(h("h3", {}, "AI feedback"), h("p", { className: "muted" }, "Working… the first time, the browser may download the AI model."));
    try {
      const reply = await aiFeedback(task, box.value, f => {
        feedback.lastChild.textContent = `Downloading the AI model: ${Math.round(f * 100)}%`;
      });
      feedback.replaceChildren(h("h3", {}, "AI feedback (a small on-device model can be wrong)"),
        h("p", { style: "white-space: pre-wrap" }, reply));
    } catch (err) {
      feedback.replaceChildren(h("h3", {}, "AI feedback"), h("p", {}, "The AI could not answer: " + (err && err.message || err)));
    }
    aiButton.disabled = false;
  } }, "🤖 AI feedback");
  aiStatus().then(status => {
    if (status === "unsupported" || status === "unavailable") {
      aiBox.append(h("p", { className: "muted" }, status === "unsupported"
        ? "AI feedback needs Chrome's built-in AI, which this browser does not have. You can still use the checklist and the model answer."
        : "This device cannot run Chrome's built-in AI. You can still use the checklist and the model answer."));
    } else {
      aiBox.append(aiButton);
      if (status !== "available") aiBox.append(h("p", { className: "muted" }, "The AI model will be downloaded the first time you use it."));
    }
  });

  view.replaceChildren(
    h("div", { className: "card" }, h("p", { className: "muted" }, "Writing"), h("p", { className: "word" }, task.title),
      h("p", { lang: "fr" }, task.prompt)),
    box, count,
    h("div", { className: "row" },
      h("button", { type: "button", className: "primary", onclick: () => {
        runChecks();
        saveFide({ writing: fideProgress().writing + 1 });
      } }, "Check"),
      h("button", { type: "button", onclick: () => { model.hidden = !model.hidden; } }, "Model answer")),
    aiBox, checklist, feedback, model,
    h("div", { className: "row" },
      h("button", { type: "button", onclick: () => fideWriting() }, "Another task"),
      h("button", { type: "button", onclick: fideView }, "Menu")));
  window.scrollTo(0, 0);
}
