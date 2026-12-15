# Kotoba — Japanese N5 Studio

A fast, static Japanese-learning website hosted directly on GitHub Pages.

## Stack
- HTML for the app shell.
- CSS for responsive layout, visual effects and animation.
- JavaScript for learning features and interactions.
- A separate JavaScript data file for the preserved Japanese-learning datasets.

## Project structure
- `index.html`: page structure and asset references only.
- `assets/modern.css`: responsive visual system and animations.
- `assets/app.js`: dashboard, vocabulary, grammar, kanji/kana, verbs, quizzes, speech and local progress.
- `assets/data.js`: preserved learning datasets, loaded separately from the UI.

## Deployment
GitHub Actions publishes the repository directly to GitHub Pages. No Rust, Cargo, compile step, server, or build directory is required.
