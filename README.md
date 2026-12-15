# Japanese N5 Learning Studio

The original Japanese N5 Practice website is organized into separate presentation, content, and application files.

## Project structure

- `index.html` — page markup and links to external assets only.
- `assets/site.css` — original site styles extracted from inline style blocks.
- `assets/modern.css` — modern responsive design layer.
- `assets/data.js` — shared learning datasets extracted from the HTML: grammar questions, vocabulary, kana, grammar guide rules, guide examples/variants, verb bank, and kanji master data.
- `assets/app.js` — original browser application logic, moved out of HTML.
- `assets/modern.js` — redesigned navigation and UI interactions.
- `src/main.rs` — Rust static-site builder; validates required assets and assembles the deployable `dist/` directory.

## Build

```sh
cargo test
cargo run --release --bin build-site
```

The data and application logic remain browser-side JavaScript for compatibility with the existing learning features. Rust validates and builds the static website. The extraction preserves the original content rather than rewriting it.
