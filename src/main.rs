use std::{env, fs, path::PathBuf, process};

fn main() {
    if let Err(error) = build() {
        eprintln!("Website build failed: {error}");
        process::exit(1);
    }
}

fn build() -> Result<(), Box<dyn std::error::Error>> {
    let root = PathBuf::from(env::var("CARGO_MANIFEST_DIR")?);
    let source = root.join("index.html");
    let output = root.join("dist");

    if !source.is_file() {
        return Err("Original root index.html was not found".into());
    }

    let html = fs::read_to_string(&source)?;
    if !html.to_lowercase().contains("<html") || !html.to_lowercase().contains("</html>") {
        return Err("The original index.html does not look like a complete HTML document".into());
    }

    fs::create_dir_all(&output)?;
    fs::write(output.join("index.html"), html)?;

    println!("Built the original Japanese N5 website into dist/index.html");
    println!("Original HTML, CSS, JavaScript, learning content and layout were preserved.");
    Ok(())
}

#[cfg(test)]
mod tests {
    #[test]
    fn build_source_is_the_original_root_index() {
        let root = std::path::PathBuf::from(env!("CARGO_MANIFEST_DIR"));
        assert!(root.join("index.html").is_file());
    }
}
