# Kotoba — Japanese N5 Studio

A fresh responsive Japanese-learning app using the preserved learning datasets.

- `index.html`: clean app shell.
- `assets/data.js`: original learning data exposed through `window.JP_DATA`.
- `assets/app.js`: new dashboard, vocabulary search, flashcards, grammar guide, kanji/kana explorers, verb dictionary, quizzes, speech and local progress.
- `assets/modern.css`: new animated responsive design.
- `src/main.rs`: Rust static-site builder for GitHub Pages.

Build: `cargo test` then `cargo run --release --bin build-site`.