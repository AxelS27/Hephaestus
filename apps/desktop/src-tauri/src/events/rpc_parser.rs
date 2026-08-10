use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct RpcEvent {
    pub event_type: String,
    pub payload: serde_json::Value,
    pub timestamp: u64,
}

pub fn parse_pi_rpc_line(line: &str) -> Option<RpcEvent> {
    if line.trim().starts_with('{') {
        if let Ok(value) = serde_json::from_str::<serde_json::Value>(line) {
            let event_type = value.get("type")
                .and_then(|v| v.as_str())
                .unwrap_or("activity")
                .to_string();
            
            return Some(RpcEvent {
                event_type,
                payload: value,
                timestamp: std::time::SystemTime::now()
                    .duration_since(std::time::UNIX_EPOCH)
                    .unwrap_or_default()
                    .as_millis() as u64,
            });
        }
    }
    None
}
