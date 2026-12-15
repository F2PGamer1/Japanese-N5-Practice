# Japanese N5 Learning Studio

A complete visual refresh of the original Japanese N5 Practice website.

## What changed
- New responsive dark learning-studio visual system with animated screen transitions, glass panels, ambient background, hover states and mobile navigation.
- A compact navigation rail links to the existing Home, Practice, Grammar, Kanji, Kaiwa, Mock Exam and Settings screens.
- Original vocabulary, grammar, kanji, listening, kaiwa, mock exam data and existing practice engines remain in the original `index.html`.
- The Rust builder injects the new design assets into the generated site and copies the assets directory to `dist`.

## Build
```sh
cargo test
cargo run --release --bin build-site
```

This is a Rust-powered static build with the existing browser-based learning app preserved. The new visual layer is CSS/JavaScript; the original learning data and engines have not been discarded.
