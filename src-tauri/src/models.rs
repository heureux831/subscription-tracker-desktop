use serde::{Deserialize, Serialize};
use chrono::{DateTime, Utc};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Subscription {
    pub id: Option<u64>,
    pub name: String,
    pub price: f64,
    pub billing_cycle: String,
    pub category: String,
    pub start_date: String,
    pub end_date: Option<String>,
    pub description: Option<String>,
    pub created_at: Option<String>,
}

#[derive(Debug, Serialize)]
pub struct CategoryStats {
    pub category: String,
    pub count: usize,
    pub monthly_cost: f64,
    pub subscriptions: Vec<Subscription>,
}

#[derive(Debug, Serialize)]
pub struct Statistics {
    pub total_subscriptions: usize,
    pub active_subscriptions: usize,
    pub monthly_cost: f64,
    pub yearly_cost: f64,
    pub categories: Vec<CategoryStats>,
}

#[derive(Debug, Serialize)]
pub struct ApiResponse<T> {
    pub success: bool,
    pub data: Option<T>,
    pub error: Option<String>,
}

impl<T> ApiResponse<T> {
    pub fn success(data: T) -> Self {
        Self {
            success: true,
            data: Some(data),
            error: None,
        }
    }

    pub fn error(msg: String) -> Self {
        Self {
            success: false,
            data: None,
            error: Some(msg),
        }
    }
}
