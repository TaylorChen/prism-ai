#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
  tauri::Builder::default()
    .plugin(tauri_plugin_dialog::init())
    .plugin(tauri_plugin_fs::init())
    .setup(|app| {
      if cfg!(debug_assertions) {
        app.handle().plugin(
          tauri_plugin_log::Builder::default()
            .level(log::LevelFilter::Info)
            .build(),
        )?;
      }
      Ok(())
    })
    .plugin(tauri_plugin_sql::Builder::default().build())
    .invoke_handler(tauri::generate_handler![store_api_key, load_api_key, delete_api_key])
    .run(tauri::generate_context!())
    .expect("error while running tauri application");
}

#[tauri::command]
fn store_api_key(service: String, key: String) -> Result<(), String> {
  let entry = keyring::Entry::new(&service, "prism-ai")
    .map_err(|e| format!("keyring init error: {e}"))?;
  entry.set_password(&key).map_err(|e| format!("keyring set error: {e}"))
}

#[tauri::command]
fn load_api_key(service: String) -> Result<Option<String>, String> {
  let entry = keyring::Entry::new(&service, "prism-ai")
    .map_err(|e| format!("keyring init error: {e}"))?;
  match entry.get_password() {
    Ok(v) => Ok(Some(v)),
    Err(keyring::Error::NoEntry) => Ok(None),
    Err(e) => Err(format!("keyring get error: {e}")),
  }
}

#[tauri::command]
fn delete_api_key(service: String) -> Result<(), String> {
  let entry = keyring::Entry::new(&service, "prism-ai")
    .map_err(|e| format!("keyring init error: {e}"))?;
  match entry.delete_password() {
    Ok(()) => Ok(()),
    Err(keyring::Error::NoEntry) => Ok(()),
    Err(e) => Err(format!("keyring delete error: {e}")),
  }
}
