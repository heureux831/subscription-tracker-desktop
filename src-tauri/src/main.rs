// Prevents additional console window on Windows in release, DO NOT REMOVE!!
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod subscription_manager;
mod models;

use subscription_manager::SubscriptionManager;
use tauri::Manager;

fn main() {
    tauri::Builder::default()
        .plugin(tauri_plugin_shell::init())
        .invoke_handler(tauri::generate_handler![
            subscription_manager::add_subscription,
            subscription_manager::get_all_subscriptions,
            subscription_manager::get_subscription,
            subscription_manager::update_subscription,
            subscription_manager::delete_subscription,
            subscription_manager::get_monthly_cost,
            subscription_manager::get_yearly_cost,
            subscription_manager::get_by_category,
            subscription_manager::search_subscriptions
        ])
        .setup(|app| {
            app.manage(std::sync::Mutex::new(SubscriptionManager::new()));
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
