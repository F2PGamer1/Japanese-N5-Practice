use wasm_bindgen::prelude::*;
use web_sys::{window, Element};

/// Rust-owned screen navigation for the existing Japanese N5 application.
/// The original HTML/CSS and screen IDs are deliberately preserved.
#[wasm_bindgen(js_name = showScreen)]
pub fn show_screen(id: &str) -> Result<(), JsValue> {
    let win = window().ok_or_else(|| JsValue::from_str("Window is unavailable"))?;
    let document = win
        .document()
        .ok_or_else(|| JsValue::from_str("Document is unavailable"))?;

    let screens = document.query_selector_all(".screen")?;
    for index in 0..screens.length() {
        if let Some(node) = screens.item(index) {
            if let Ok(element) = node.dyn_into::<Element>() {
                element.class_list().remove_1("active")?;
            }
        }
    }

    if let Some(active) = document.get_element_by_id(id) {
        active.class_list().add_1("active")?;
    }

    if let Some(body) = document.body() {
        body.class_list().toggle_with_force("login-mode", id == "login-screen")?;
    }

    win.scroll_to_with_x_and_y(0.0, 0.0);
    Ok(())
}

/// Small deterministic core helper, also used by Rust unit tests.
pub fn bounded_percentage(correct: u32, total: u32) -> u8 {
    if total == 0 {
        return 0;
    }
    ((u64::from(correct.min(total)) * 100) / u64::from(total)) as u8
}

#[wasm_bindgen(js_name = scorePercentage)]
pub fn score_percentage(correct: u32, total: u32) -> u8 {
    bounded_percentage(correct, total)
}

#[cfg(test)]
mod tests {
    use super::bounded_percentage;

    #[test]
    fn percentage_is_bounded_and_handles_empty_tests() {
        assert_eq!(bounded_percentage(3, 4), 75);
        assert_eq!(bounded_percentage(9, 4), 100);
        assert_eq!(bounded_percentage(0, 0), 0);
    }
}
