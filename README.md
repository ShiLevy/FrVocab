# Mots

A French vocabulary app that can be installed on a phone (PWA) and works offline.

- Type your guess in French or English and see if it is right or wrong
- About 2,500 built-in everyday words, 10 new ones a day
- **Fill the gap**: complete a sentence with the missing word
- Spaced repetition, with a subject filter
- A Verbs screen to practise conjugation (code in `practice.js`)
- A fide tab for B1 test practice: listening and writing (code in `fide.js`). Writing feedback uses Chrome's built-in AI when the browser has it
- Press-to-see options: word family, synonyms and opposites, gender colour, picture,
  example sentence (most verb subjects, connectors, expressions and food) and verb conjugation in six tenses

Words you add are stored on your own device. Use **My words → Save backup** to keep a copy.

## Install on Android

Open the app's web address in Chrome, then choose **⋮ → Add to Home screen → Install**.

## Files

Plain HTML, CSS and JavaScript, with no build step. The built-in words are in `words-1.js` to `words-9.js`,
sentences in `sentences.js` to `sentences-3.js`, conjugation in `conjugate.js`,
scheduling and answer checking in `logic.js`, and the screens in `app.js`.
