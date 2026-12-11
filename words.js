// Built-in word library. Each words-*.js file adds subjects with addWords().
// One word per line: french|english|gender|emoji|word family|synonyms|opposites
// Gender: m, f, b (le or la), p (plural), empty if not a noun. Lists use ";".
const LIBRARY = [];
const addWords = (topic, text) => LIBRARY.push([topic, text.trim().split("\n")]);
