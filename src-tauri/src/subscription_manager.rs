use std::sync::Mutex;
use std::path::PathBuf;
use tauri::State;
use serde_json::{self, json};
use crate::models::*;
use chrono::Utc;

pub struct SubscriptionManager {
    pub data_path: PathBuf,
}

impl SubscriptionManager {
    pub fn new() -> Self {
        let data_dir = dirs::data_dir()
            .unwrap_or_else(|| PathBuf::from("."))
            .join("subscription-tracker");

        std::fs::create_dir_all(&data_dir).unwrap_or(());

        let data_path = data_dir.join("subscriptions.json");

        // Create file if doesn't exist
        if !data_path.exists() {
            std::fs::write(&data_path, "[]").unwrap_or(());
        }

        Self { data_path }
    }

    fn load_subscriptions(&self) -> Vec<Subscription> {
        match std::fs::read_to_string(&self.data_path) {
            Ok(content) => {
                serde_json::from_str(&content).unwrap_or_else(|_| Vec::new())
            }
            Err(_) => Vec::new(),
        }
    }

    fn save_subscriptions(&self, subscriptions: &[Subscription]) -> Result<(), String> {
        match serde_json::to_string_pretty(subscriptions) {
            Ok(content) => {
                std::fs::write(&self.data_path, content)
                    .map_err(|e| e.to_string())
            }
            Err(e) => Err(e.to_string()),
        }
    }

    fn get_next_id(subscriptions: &[Subscription]) -> u64 {
        subscriptions.iter()
            .filter_map(|s| s.id)
            .max()
            .unwrap_or(0) + 1
    }
}

#[tauri::command]
pub fn add_subscription(
    manager: State<'_, Mutex<SubscriptionManager>>,
    subscription: Subscription,
) -> Result<ApiResponse<Subscription>, String> {
    println!("🔥 Backend: add_subscription called with: {:?}", subscription);

    let manager = manager.lock().map_err(|e| {
        println!("🔥 Backend: Failed to acquire lock: {}", e);
        e.to_string()
    })?;

    let mut subscriptions = manager.load_subscriptions();
    println!("🔥 Backend: Loaded {} subscriptions", subscriptions.len());

    let id = SubscriptionManager::get_next_id(&subscriptions);
    println!("🔥 Backend: Generated new ID: {}", id);

    let new_subscription = Subscription {
        id: Some(id),
        name: subscription.name.clone(),
        price: subscription.price,
        billing_cycle: subscription.billing_cycle.clone(),
        category: subscription.category.clone(),
        start_date: subscription.start_date.clone(),
        end_date: subscription.end_date.clone(),
        description: subscription.description.clone(),
        created_at: Some(Utc::now().to_rfc3339()),
    };

    println!("🔥 Backend: Created new subscription: {:?}", new_subscription);
    subscriptions.push(new_subscription.clone());

    manager.save_subscriptions(&subscriptions)
        .map_err(|e| {
            println!("🔥 Backend: Failed to save subscriptions: {}", e);
            e.to_string()
        })?;

    println!("🔥 Backend: Successfully saved subscription");
    Ok(ApiResponse::success(new_subscription))
}

#[tauri::command]
pub fn get_all_subscriptions(
    manager: State<'_, Mutex<SubscriptionManager>>,
) -> Result<ApiResponse<Vec<Subscription>>, String> {
    let manager = manager.lock().map_err(|e| e.to_string())?;
    let subscriptions = manager.load_subscriptions();
    Ok(ApiResponse::success(subscriptions))
}

#[tauri::command]
pub fn get_subscription(
    manager: State<'_, Mutex<SubscriptionManager>>,
    id: u64,
) -> Result<ApiResponse<Option<Subscription>>, String> {
    let manager = manager.lock().map_err(|e| e.to_string())?;
    let subscriptions = manager.load_subscriptions();
    let subscription = subscriptions.into_iter().find(|s| s.id == Some(id));
    Ok(ApiResponse::success(subscription))
}

#[tauri::command]
pub fn update_subscription(
    manager: State<'_, Mutex<SubscriptionManager>>,
    id: u64,
    subscription: Subscription,
) -> Result<ApiResponse<Subscription>, String> {
    let manager = manager.lock().map_err(|e| e.to_string())?;
    let mut subscriptions = manager.load_subscriptions();

    let index = subscriptions.iter().position(|s| s.id == Some(id));

    match index {
        Some(idx) => {
            let updated = Subscription {
                id: Some(id),
                name: subscription.name,
                price: subscription.price,
                billing_cycle: subscription.billing_cycle,
                category: subscription.category,
                start_date: subscription.start_date,
                end_date: subscription.end_date,
                description: subscription.description,
                created_at: subscriptions[idx].created_at.clone(),
            };

            subscriptions[idx] = updated.clone();

            manager.save_subscriptions(&subscriptions)
                .map_err(|e| e.to_string())?;

            Ok(ApiResponse::success(updated))
        }
        None => Ok(ApiResponse::error(format!("Subscription with ID {} not found", id))),
    }
}

#[tauri::command]
pub fn delete_subscription(
    manager: State<'_, Mutex<SubscriptionManager>>,
    id: u64,
) -> Result<ApiResponse<bool>, String> {
    let manager = manager.lock().map_err(|e| e.to_string())?;
    let mut subscriptions = manager.load_subscriptions();

    let initial_len = subscriptions.len();
    subscriptions.retain(|s| s.id != Some(id));

    if subscriptions.len() < initial_len {
        manager.save_subscriptions(&subscriptions)
            .map_err(|e| e.to_string())?;
        Ok(ApiResponse::success(true))
    } else {
        Ok(ApiResponse::error(format!("Subscription with ID {} not found", id)))
    }
}

#[tauri::command]
pub fn get_monthly_cost(
    manager: State<'_, Mutex<SubscriptionManager>>,
) -> Result<ApiResponse<f64>, String> {
    let manager = manager.lock().map_err(|e| e.to_string())?;
    let subscriptions = manager.load_subscriptions();

    let total: f64 = subscriptions.iter()
        .map(|s| {
            match s.billing_cycle.as_str() {
                "monthly" => s.price,
                "yearly" => s.price / 12.0,
                "weekly" => s.price * 4.33,
                _ => s.price,
            }
        })
        .sum();

    Ok(ApiResponse::success((total * 100.0).round() / 100.0))
}

#[tauri::command]
pub fn get_yearly_cost(
    manager: State<'_, Mutex<SubscriptionManager>>,
) -> Result<ApiResponse<f64>, String> {
    let manager_guard = manager.lock().map_err(|e| e.to_string())?;
    let subscriptions = manager_guard.load_subscriptions();

    let monthly_total: f64 = subscriptions.iter()
        .map(|s| {
            match s.billing_cycle.as_str() {
                "monthly" => s.price,
                "yearly" => s.price / 12.0,
                "weekly" => s.price * 4.33,
                _ => s.price,
            }
        })
        .sum();

    let monthly_cost = (monthly_total * 100.0).round() / 100.0;
    let yearly_cost = monthly_cost * 12.0;

    Ok(ApiResponse::success(yearly_cost))
}

#[tauri::command]
pub fn get_by_category(
    manager: State<'_, Mutex<SubscriptionManager>>,
) -> Result<ApiResponse<Vec<CategoryStats>>, String> {
    let manager = manager.lock().map_err(|e| e.to_string())?;
    let subscriptions = manager.load_subscriptions();

    let mut category_map: std::collections::HashMap<String, Vec<Subscription>> =
        std::collections::HashMap::new();

    for sub in subscriptions {
        category_map
            .entry(sub.category.clone())
            .or_insert_with(Vec::new)
            .push(sub);
    }

    let stats: Vec<CategoryStats> = category_map
        .into_iter()
        .map(|(category, subs)| {
            let monthly_cost: f64 = subs.iter()
                .map(|s| {
                    match s.billing_cycle.as_str() {
                        "monthly" => s.price,
                        "yearly" => s.price / 12.0,
                        "weekly" => s.price * 4.33,
                        _ => s.price,
                    }
                })
                .sum();

            CategoryStats {
                category,
                count: subs.len(),
                monthly_cost: (monthly_cost * 100.0).round() / 100.0,
                subscriptions: subs,
            }
        })
        .collect();

    Ok(ApiResponse::success(stats))
}

#[tauri::command]
pub fn search_subscriptions(
    manager: State<'_, Mutex<SubscriptionManager>>,
    keyword: String,
) -> Result<ApiResponse<Vec<Subscription>>, String> {
    let manager = manager.lock().map_err(|e| e.to_string())?;
    let subscriptions = manager.load_subscriptions();

    let keyword_lower = keyword.to_lowercase();
    let results: Vec<Subscription> = subscriptions.into_iter()
        .filter(|s| {
            s.name.to_lowercase().contains(&keyword_lower) ||
            s.category.to_lowercase().contains(&keyword_lower) ||
            s.description.as_ref().map_or(false, |d| d.to_lowercase().contains(&keyword_lower))
        })
        .collect();

    Ok(ApiResponse::success(results))
}
