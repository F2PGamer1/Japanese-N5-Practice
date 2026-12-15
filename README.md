# Japanese N5 Practice — Rust static website build

The original root `index.html` is the website source and is intentionally preserved.
The Rust program validates that source and produces `dist/index.html` for GitHub Pages.

This is a Rust-powered **static website build**, not a newly designed dashboard or SPA.
The existing HTML/CSS and browser-side JavaScript are retained unchanged in this first
static-build stage. Replacing the existing interactive JavaScript with Rust would require
a separate, feature-by-feature rewrite and is not claimed by this build.
