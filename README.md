# N5 Dojo 道場 - Japanese N5 Practice

A plain HTML/CSS/JS study site for JLPT N5. No build step, no external downloads.
All content comes from `assets/data.js` (words, verbs, kanji, kana, grammar lessons and questions).

## Features
Flip flashcards with spaced repetition, 6 quiz modes (choice, reverse, listening, typing, matching, speed round), hiragana/katakana chart and drills, kanji browser with draw-on animation, 25 grammar lessons with practice, search across all words, daily goal, streak, XP, levels, badges, dark/light theme, ja-JP speech, Web Audio SFX and optional ambient music, keyboard access and reduced-motion support. Progress is saved in your browser (localStorage).

## Run locally
Open a static server in the repo root, for example `python3 -m http.server`, then visit http://localhost:8000.

## Deploy
The workflow `.github/workflows/pages.yml` publishes the repo root to GitHub Pages. In Settings > Pages set the source to GitHub Actions.

## Keys
Space = flip, 1/2/3 = grade a card or pick option 1-4, S = speak, Esc = close dialogs.
