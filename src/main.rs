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
    if !source.is_file() { return Err("index.html was not found".into()); }

    let html = fs::read_to_string(&source)?;
    if !html.to_lowercase().contains("<html") || !html.to_lowercase().contains("</html>") {
        return Err("index.html is not a complete HTML document".into());
    }
    for asset in ["site.css", "modern.css", "data.js", "app.js", "modern.js"] {
        if !root.join("assets").join(asset).is_file() {
            return Err(format!("Required asset assets/{asset} is missing").into());
        }
    }
    for required in ["assets/site.css", "assets/data.js", "assets/app.js"] {
        if !html.contains(required) {
            return Err(format!("index.html does not link {required}").into());
        }
    }

    fs::create_dir_all(&output)?;
    fs::write(output.join("index.html"), html)?;
    copy_dir(&root.join("assets"), &output.join("assets"))?;

    println!("Built the separated Japanese N5 website with Rust.");
    println!("index.html contains structure; CSS, learning data, and application logic are external assets.");
    Ok(())
}

#[cfg(test)]
mod tests {
    #[test]
    fn html_is_separated_from_content_and_logic() {
        let root = std::path::PathBuf::from(env!("CARGO_MANIFEST_DIR"));
        let html = std::fs::read_to_string(root.join("index.html")).unwrap();
        assert!(!html.contains("<style"));
        assert!(html.contains("assets/site.css"));
        assert!(html.contains("assets/data.js"));
        assert!(html.contains("assets/app.js"));
        assert!(root.join("assets/data.js").is_file());
        assert!(root.join("assets/app.js").is_file());
    }
}
