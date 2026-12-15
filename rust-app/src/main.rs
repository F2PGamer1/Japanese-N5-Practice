use leptos::prelude::*;

#[component]
fn ModuleCard(
    number: &'static str,
    icon: &'static str,
    title: &'static str,
    description: &'static str,
    tone: &'static str,
    on_open: Callback<()>,
) -> impl IntoView {
    view! {
        <button class="module-card" on:click=move |_| on_open.run(())>
            <span class=\{format!("module-icon {tone}")}>{icon}</span>
            <span class="module-tag">{number}</span>
            <h3>{title}</h3>
            <p>{description}</p>
            <span class="module-link">"Open module →"</span>
        </button>
    }
}

#[component]
fn App() -> impl IntoView {
    let (workspace_open, set_workspace_open) = signal(false);
    let open_workspace = Callback::new(move |_| set_workspace_open.set(true));

    view! {
        <main class="shell">
            <aside class="sidebar">
                <a class="brand" href="#home">
                    <span class="brand-mark">"日"</span>
                    <span><b>"日本語 N5"</b><small>"RUST · WEBASSEMBLY"</small></span>
                </a>
                <div class="nav-label">"LEARNING"</div>
                <a class="nav-item active" href="#home"><span>"⌂"</span>"Overview"</a>
                <button class="nav-item" on:click=move |_| set_workspace_open.set(true)><span>"語"</span>"Full learning app"</button>
                <div class="sidebar-note">
                    <span class="live-dot"></span>
                    <span><b>"Rust-powered shell"</b><small>"WASM + Leptos"</small></span>
                </div>
                <div class="sidebar-bottom">
                    <span class="avatar">"S"</span>
                    <span><b>"SiRJ0"</b><small>"N5 LEARNER"</small></span>
                </div>
            </aside>

            <section class="main" id="home">
                <header class="topbar">
                    <div>
                        <span class="eyebrow">"YOUR JAPANESE JOURNEY"</span>
                        <h1>"おかえりなさい！"</h1>
                        <p>"চলো, আজকের পড়াশোনা শুরু করি।"</p>
                    </div>
                    <div class="top-actions"><span class="status">"● RUST + WASM"</span><span class="profile">"S"</span></div>
                </header>

                <section class="hero">
                    <div>
                        <span class="eyebrow">"JLPT N5 · LEARNING DASHBOARD"</span>
                        <h2>"Small steps. "<em>"大きな進歩。"</em></h2>
                        <p>"তোমার আগের Vocabulary, Grammar, Kanji, Listening, Kaiwa ও Mock Exam modules একই learning workspace-এ রাখা হয়েছে।"</p>
                        <button class="primary" on:click=move |_| set_workspace_open.set(true)>"Open complete N5 workspace " <span>"→"</span></button>
                    </div>
                    <div class="hero-kanji" aria-hidden="true">"日本語"</div>
                </section>

                <div class="section-head">
                    <div><span class="eyebrow">"YOUR WORKSPACE"</span><h2>"Learning modules"</h2></div>
                    <span class="muted">"JLPT N5 · 6 MODULES"</span>
                </div>

                <div class="modules">
                    <ModuleCard number="01 · WORDS" icon="語" title="Vocabulary" description="শব্দ, উচ্চারণ, বাংলা অর্থ ও vocabulary practice।" tone="mint" on_open=open_workspace/>
                    <ModuleCard number="02 · RULES" icon="文" title="Grammar Guide" description="Minna no Nihongo Lesson 1–25 grammar ও practice।" tone="violet" on_open=open_workspace/>
                    <ModuleCard number="03 · KANJI" icon="漢" title="Kanji Practice" description="Kanji meaning, reading, stroke ও writing exam।" tone="amber" on_open=open_workspace/>
                    <ModuleCard number="04 · AUDIO" icon="♫" title="Listening Lab" description="JLPT-style listening questions ও audio practice।" tone="blue" on_open=open_workspace/>
                    <ModuleCard number="05 · SPEAKING" icon="会" title="Kaiwa Studio" description="দৈনন্দিন জাপানি কথোপকথন ও dialogue practice।" tone="rose" on_open=open_workspace/>
                    <ModuleCard number="06 · EXAM" icon="試" title="Mock Exam" description="Vocabulary, grammar ও listening mock examinations।" tone="gold" on_open=open_workspace/>
                </div>

                <Show when=move || workspace_open.get()>
                    <section class="workspace" id="workspace">
                        <div class="workspace-head">
                            <div><span class="eyebrow">"COMPLETE LEARNING ENVIRONMENT"</span><h2>"Japanese N5 Practice"</h2><p>"তোমার আগের সম্পূর্ণ study app এখানে চালু হয়েছে।"</p></div>
                            <button class="close-workspace" on:click=move |_| set_workspace_open.set(false)>"Close workspace ×"</button>
                        </div>
                        <iframe class="legacy-frame" title="Japanese N5 complete learning application" src="legacy/index.html"></iframe>
                    </section>
                </Show>

                <footer><span>"RUST + LEPTOS + WEBASSEMBLY"</span><span>"日本語を一緒に勉強しましょう。"</span></footer>
            </section>
        </main>
    }
}

fn main() {
    console_error_panic_hook::set_once();
    mount_to_body(App);
}
