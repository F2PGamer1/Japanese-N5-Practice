use leptos::prelude::*;

#[component]
fn App() -> impl IntoView {
    view! {
        <main class="shell">
            <aside class="sidebar">
                <a class="brand" href="#home"><span class="brand-mark">日</span><span><b>日本語 N5</b><small>"PRACTICE STUDIO"</small></span></a>
                <div class="nav-label">"LEARNING"</div>
                <a class="nav-item active" href="#home"><span>"⌂"</span>"Overview"</a>
                <a class="nav-item" href="#vocabulary"><span>"語"</span>"Vocabulary"</a>
                <a class="nav-item" href="#grammar"><span>"文"</span>"Grammar"</a>
                <a class="nav-item" href="#kanji"><span>"漢"</span>"Kanji"</a>
                <a class="nav-item" href="#listening"><span>"♫"</span>"Listening"</a>
                <a class="nav-item" href="#kaiwa"><span>"会"</span>"Kaiwa Studio"</a>
                <div class="sidebar-bottom"><span class="avatar">"S"</span><span><b>"SiRJ0"</b><small>"N5 LEARNER"</small></span></div>
            </aside>
            <section class="main">
                <header class="topbar"><div><span class="eyebrow">"YOUR JAPANESE JOURNEY"</span><h1>"おかえりなさい！"</h1><p>"চলো, আজকের পড়াশোনা শুরু করি।"</p></div><div class="top-actions"><span class="status">"● LOCAL PROGRESS"</span><button class="profile">"S"</button></div></header>
                <section class="hero">
                    <div><span class="eyebrow">"JLPT N5 · LEARNING DASHBOARD"</span><h2>"Small steps. "<em>"大きな進歩。"</em></h2><p>"প্রতিদিন একটু একটু করে জাপানি শেখার যাত্রা। Vocabulary, grammar, kanji এবং listening—সব এক জায়গায়।"</p><a class="primary" href="#study">"Continue learning " <span>"→"</span></a></div>
                    <div class="hero-kanji" aria-hidden="true">"日本語"</div>
                </section>
                <div class="section-head"><div><span class="eyebrow">"YOUR WORKSPACE"</span><h2>"Learning modules"</h2></div><span class="muted">"JLPT N5"</span></div>
                <div class="modules">
                    <a class="module" id="vocabulary" href="#vocabulary"><span class="module-icon mint">"語"</span><span class="module-tag">"01 · WORDS"</span><h3>"Vocabulary"</h3><p>"শব্দ, উচ্চারণ ও বাংলা অর্থ অনুশীলন করো।"</p><span class="module-link">"Open module →"</span></a>
                    <a class="module" id="grammar" href="#grammar"><span class="module-icon violet">"文"</span><span class="module-tag">"02 · RULES"</span><h3>"Grammar Guide"</h3><p>"Minna no Nihongo Lesson 1–25 grammar।"</p><span class="module-link">"Open module →"</span></a>
                    <a class="module" id="kanji" href="#kanji"><span class="module-icon amber">"漢"</span><span class="module-tag">"03 · KANJI"</span><h3>"Kanji Practice"</h3><p>"অর্থ, reading ও writing practice।"</p><span class="module-link">"Open module →"</span></a>
                    <a class="module" id="listening" href="#listening"><span class="module-icon blue">"♫"</span><span class="module-tag">"04 · AUDIO"</span><h3>"Listening Lab"</h3><p>"JLPT-style listening অনুশীলন।"</p><span class="module-link">"Open module →"</span></a>
                    <a class="module" id="kaiwa" href="#kaiwa"><span class="module-icon rose">"会"</span><span class="module-tag">"05 · SPEAKING"</span><h3>"Kaiwa Studio"</h3><p>"দৈনন্দিন জাপানি কথোপকথন।"</p><span class="module-link">"Open module →"</span></a>
                    <a class="module" id="study" href="#study"><span class="module-icon gold">"試"</span><span class="module-tag">"06 · EXAM"</span><h3>"Mock Exam"</h3><p>"সময় ধরে JLPT N5 mock test দাও।"</p><span class="module-link">"Open module →"</span></a>
                </div>
                <footer>"BUILT FOR CONSISTENT PROGRESS" <span>"日本語を一緒に勉強しましょう。"</span></footer>
            </section>
        </main>
    }
}

fn main() {
    console_error_panic_hook::set_once();
    mount_to_body(App);
}
