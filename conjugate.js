// French conjugation. conjugate("se lever") returns { tense: [[pronoun, form], ...] } or null.
const words6 = s => s.split(" ");

// Irregular verbs that do not share their pattern with others.
// p: present, pp: past participle, f: future stem, i: imperfect stem, s: subjunctive
const SINGLE = {
  "être": { p: "suis es est sommes êtes sont", pp: "été", f: "ser", i: "ét", s: "sois sois soit soyons soyez soient" },
  "avoir": { p: "ai as a avons avez ont", pp: "eu", f: "aur", s: "aie aies ait ayons ayez aient" },
  "aller": { p: "vais vas va allons allez vont", pp: "allé", f: "ir", s: "aille ailles aille allions alliez aillent" },
  "pouvoir": { p: "peux peux peut pouvons pouvez peuvent", pp: "pu", f: "pourr", s: "puisse puisses puisse puissions puissiez puissent" },
  "vouloir": { p: "veux veux veut voulons voulez veulent", pp: "voulu", f: "voudr", s: "veuille veuilles veuille voulions vouliez veuillent" },
  "savoir": { p: "sais sais sait savons savez savent", pp: "su", f: "saur", s: "sache saches sache sachions sachiez sachent" },
  "devoir": { p: "dois dois doit devons devez doivent", pp: "dû", f: "devr" },
  "voir": { p: "vois vois voit voyons voyez voient", pp: "vu", f: "verr" },
  "revoir": { p: "revois revois revoit revoyons revoyez revoient", pp: "revu", f: "reverr" },
};

// Families: the ending is shared, whatever comes before it (prendre, comprendre...).
// Checked in order, so longer endings come before shorter ones.
const FAMILIES = [
  ["faire", "fais fais fait faisons faites font", "fait", "fer", "fasse fasses fasse fassions fassiez fassent"],
  ["prendre", "prends prends prend prenons prenez prennent", "pris"],
  ["mettre", "mets mets met mettons mettez mettent", "mis"],
  ["battre", "bats bats bat battons battez battent", "battu"],
  ["venir", "viens viens vient venons venez viennent", "venu", "viendr"],
  ["tenir", "tiens tiens tient tenons tenez tiennent", "tenu", "tiendr"],
  ["cevoir", "çois çois çoit cevons cevez çoivent", "çu", "cevr"],
  ["asseoir", "assieds assieds assied asseyons asseyez asseyent", "assis", "assiér"],
  ["dire", "dis dis dit disons dites disent", "dit"],
  ["crire", "cris cris crit crivons crivez crivent", "crit"],
  ["rire", "ris ris rit rions riez rient", "ri"],
  ["lire", "lis lis lit lisons lisez lisent", "lu"],
  ["suffire", "suffis suffis suffit suffisons suffisez suffisent", "suffi"],
  ["plaire", "plais plais plaît plaisons plaisez plaisent", "plu"],
  ["croire", "crois crois croit croyons croyez croient", "cru"],
  ["boire", "bois bois boit buvons buvez boivent", "bu"],
  ["uire", "uis uis uit uisons uisez uisent", "uit"],
  ["naître", "nais nais naît naissons naissez naissent", "né"],
  ["aître", "ais ais aît aissons aissez aissent", "u"],
  ["indre", "ins ins int ignons ignez ignent", "int"],
  ["vivre", "vis vis vit vivons vivez vivent", "vécu"],
  ["suivre", "suis suis suit suivons suivez suivent", "suivi"],
  ["coudre", "couds couds coud cousons cousez cousent", "cousu"],
  ["rompre", "romps romps rompt rompons rompez rompent", "rompu"],
  ["partir", "pars pars part partons partez partent", "parti"],
  ["sortir", "sors sors sort sortons sortez sortent", "sorti"],
  ["sentir", "sens sens sent sentons sentez sentent", "senti"],
  ["mentir", "mens mens ment mentons mentez mentent", "menti"],
  ["dormir", "dors dors dort dormons dormez dorment", "dormi"],
  ["servir", "sers sers sert servons servez servent", "servi"],
  ["ouvrir", "ouvre ouvres ouvre ouvrons ouvrez ouvrent", "ouvert"],
  ["offrir", "offre offres offre offrons offrez offrent", "offert"],
  ["souffrir", "souffre souffres souffre souffrons souffrez souffrent", "souffert"],
  ["cueillir", "cueille cueilles cueille cueillons cueillez cueillent", "cueilli", "cueiller"],
  ["courir", "cours cours court courons courez courent", "couru", "courr"],
  ["mourir", "meurs meurs meurt mourons mourez meurent", "mort", "mourr"],
];

const ER_DOUBLE = /^(appeler|rappeler|épeler|jeter|rejeter|projeter)$/;

// Returns the present forms, past participle and future stem of one infinitive.
function forms(verb) {
  const one = SINGLE[verb];
  if (one) return { ...one, p: words6(one.p), s: one.s && words6(one.s) };

  for (const [ending, p, pp, f, s] of FAMILIES) {
    if (!verb.endsWith(ending)) continue;
    if (ending === "naître" && !/^(re)?naître$/.test(verb)) continue; // connaître is not naître
    const pre = verb.slice(0, -ending.length);
    const present = words6(p).map(x => pre + x);
    if (ending === "dire" && !/^(re)?dire$/.test(verb)) present[4] = pre + "disez"; // vous interdisez
    return { p: present, pp: pre + pp, f: pre + (f || ending.slice(0, -1)), s: s && words6(s).map(x => pre + x) };
  }

  if (verb.endsWith("er")) {
    const stem = verb.slice(0, -2);
    let mute = stem; // stem used before a silent ending
    let future = null;
    if (ER_DOUBLE.test(verb)) mute = stem + stem.slice(-1);
    else if (verb.endsWith("yer")) mute = stem.slice(0, -1) + "i";
    else if (/e[cdfglmnprstv]er$/.test(verb)) mute = stem.replace(/e([^e])$/, "è$1");
    else if (/é([bcdfglmnprstv]|ch|gl|br|gr|gn|qu|gu)er$/.test(verb)) {
      mute = stem.replace(/é([^é]*)$/, "è$1");
      future = verb; // préférer -> je préférerai
    }
    const soft = verb.endsWith("cer") ? stem.slice(0, -1) + "ç" : verb.endsWith("ger") ? stem + "e" : stem;
    return {
      p: [mute + "e", mute + "es", mute + "e", soft + "ons", stem + "ez", mute + "ent"],
      pp: stem + "é",
      f: verb === "envoyer" || verb === "renvoyer" ? verb.slice(0, -5) + "verr" : future || mute + "er",
    };
  }

  if (verb.endsWith("dre")) {
    const stem = verb.slice(0, -2);
    return { p: [stem + "s", stem + "s", stem, stem + "ons", stem + "ez", stem + "ent"], pp: stem + "u", f: verb.slice(0, -1) };
  }

  if (verb.endsWith("ir") && !verb.endsWith("oir")) {
    const s = verb.slice(0, -2);
    return { p: [s + "is", s + "is", s + "it", s + "issons", s + "issez", s + "issent"], pp: s + "i", f: verb };
  }
  return null;
}

const WITH_ETRE = /^(aller|venir|arriver|partir|repartir|entrer|rentrer|sortir|monter|descendre|naître|mourir|rester|tomber|retourner|devenir|revenir)$/;
const PERSONS = ["je", "tu", "il/elle", "nous", "vous", "ils/elles"];
const REFLEXIVE = ["me", "te", "se", "nous", "vous", "se"];
const startsWithVowel = s => /^[aeiouyàâéèêëîïôûh]/i.test(s);

function conjugate(entry) {
  const text = entry.replace(/\(.*?\)/g, "").replace(/[’]/g, "'").trim().toLowerCase();
  const reflexive = /^(se |s')/.test(text);
  const [verb, ...rest] = text.replace(/^(se |s')/, "").split(" ");
  const tail = rest.length ? " " + rest.join(" ") : "";
  const endings = e => words6(e);

  let parts;
  const impersonal = verb === "falloir";
  if (impersonal) {
    parts = { present: ["faut"], imperfect: ["fallait"], future: ["faudra"], conditional: ["faudrait"], subjunctive: ["faille"], pp: "fallu" };
  } else {
    const f = forms(verb);
    if (!f) return null;
    const nous = f.i || f.p[3].replace(/ons$/, "");
    const imperfect = endings("ais ais ait ions iez aient").map(e =>
      (e.startsWith("i") ? nous.replace(/ç$/, "c").replace(/ge$/, "g") : nous) + e);
    const ils = f.p[5].replace(/ent$/, "");
    parts = {
      present: f.p,
      imperfect,
      future: endings("ai as a ons ez ont").map(e => f.f + e),
      conditional: endings("ais ais ait ions iez aient").map(e => f.f + e),
      subjunctive: f.s || [ils + "e", ils + "es", ils + "e", imperfect[3], imperfect[4], ils + "ent"],
      pp: f.pp,
    };
  }

  const etre = reflexive || WITH_ETRE.test(verb);
  // "se brosser les dents": the participle does not agree when an object follows.
  const agrees = etre && !/^ (le|la|les|des) /.test(tail);
  const aux = words6(etre ? "suis es est sommes êtes sont" : "ai as a avons avez ont");
  const agreement = ["(e)", "(e)", "(e)", "(e)s", "(e)(s)", "(e)s"];

  function line(form, i, tense) {
    let person = impersonal ? "il" : PERSONS[i];
    let before = "";
    if (reflexive) {
      before = REFLEXIVE[i] + " ";
      if (startsWithVowel(form) && /^(me|te|se)$/.test(REFLEXIVE[i])) before = REFLEXIVE[i][0] + "'";
    }
    const phrase = before + form + tail;
    if (person === "je" && startsWithVowel(phrase)) person = "j'";
    if (tense === "subjunctive") {
      person = startsWithVowel(person) ? "qu'" + person : "que " + (person === "j'" ? "j'" : person);
    }
    return [person, phrase];
  }

  const result = {};
  const people = impersonal ? [0] : [0, 1, 2, 3, 4, 5];
  const build = (key, list) => people.map(i => line(list[i], i, key));
  result["Present"] = build("present", parts.present);
  result["Passé composé"] = people.map(i => {
    const a = impersonal ? "a" : aux[i];
    const [person, phrase] = line(a, i, "past");
    const participle = parts.pp + (agrees ? agreement[i] : "");
    return [person, phrase.slice(0, phrase.length - tail.length) + " " + participle + tail];
  });
  result["Imperfect"] = build("imperfect", parts.imperfect);
  result["Future"] = build("future", parts.future);
  result["Conditional"] = build("conditional", parts.conditional);
  result["Subjunctive"] = build("subjunctive", parts.subjunctive);
  return result;
}

// A word is treated as a verb when its meaning starts with "to".
const isVerb = w => /^to /.test(w.en) && /(er|ir|re)$/.test(w.fr.replace(/\(.*?\)/g, "").replace(/^(se |s'|s’)/, "").trim().split(" ")[0]);
