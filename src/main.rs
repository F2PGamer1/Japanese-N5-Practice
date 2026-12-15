use std::{env, fs, path::{Path, PathBuf}, process};

fn main() {
    if let Err(error) = build() {
        eprintln!("Website build failed: {error}");
        process::exit(1);
    }
}

fn copy_dir(source: &Path, destination: &Path) -> Result<(), Box<dyn std::error::Error>> {
    if !source.exists() { return Ok(()); }
    fs::create_dir_all(destination)?;
    for entry in fs::read_dir(source)? {
        let entry = entry?;
        let from = entry.path();
        let to = destination.join(entry.file_name());
        if from.is_dir() { copy_dir(&from, &to)?; }
        else { fs::copy(&from, &to)?; }
    }
    Ok(())
}

fn build() -> Result<(), Box<dyn std::error::Error>> {
    let root = PathBuf::from(env::var("CARGO_MANIFEST_DIR")?);
    let source = root.join("index.html");
    let output = root.join("dist");
    if !source.is_file() { return Err("Original root index.html was not found".into()); }

    let mut html = fs::read_to_string(&source)?;
    if !html.to_lowercase().contains("<html") || !html.to_lowercase().contains("</html>") {
        return Err("The original index.html does not look like a complete HTML document".into());
    }

    let style = r#"<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="assets/modern.css">"#;
    let script = r#"<script defer src="assets/modern.js"></script>"#;
    if !html.contains("assets/modern.css") {
        html = html.replacen("</head>", &format!("{style}\n</head>"), 1);
    }
    if !html.contains("assets/modern.js") {
        html = html.replacen("</body>", &format!("{script}\n</body>"), 1);
    }

    fs::create_dir_all(&output)?;
    fs::write(output.join("index.html"), html)?;
    copy_dir(&root.join("assets"), &output.join("assets"))?;

    println!("Built Japanese N5 Learning Studio with Rust.");
    println!("Original learning data and practice engines are retained; modern assets are layered on top.");
    Ok(())
}

#[cfg(test)]
mod tests {
    #[test]
    fn original_website_source_exists() {
        let root = std::path::PathBuf::from(env!("CARGO_MANIFEST_DIR"));
        assert!(root.join("index.html").is_file());
        assert!(root.join("assets/modern.css").is_file());
        assert!(root.join("assets/modern.js").is_file());
    }
}
