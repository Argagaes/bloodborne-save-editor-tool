#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

#[tauri::command]
async fn save_export(name: String, bytes: Vec<u8>) -> Result<bool, String> {
    let file_name = std::path::Path::new(&name)
        .file_name()
        .and_then(|part| part.to_str())
        .filter(|part| !part.is_empty())
        .ok_or_else(|| "Invalid suggested filename.".to_string())?
        .to_string();
    tauri::async_runtime::spawn_blocking(move || {
        let Some(path) = rfd::FileDialog::new().set_file_name(&file_name).save_file() else {
            return Ok(false);
        };
        std::fs::write(&path, bytes).map_err(|error| format!("Could not save file: {error}"))?;
        Ok(true)
    })
    .await
    .map_err(|error| format!("Could not open save dialog: {error}"))?
}

fn main() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![save_export])
        .run(tauri::generate_context!())
        .expect("failed to start editor");
}
