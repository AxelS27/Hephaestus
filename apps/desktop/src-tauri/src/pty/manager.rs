use portable_pty::{CommandBuilder, NativePtySystem, PtySize, PtySystem};
use serde::{Deserialize, Serialize};
use std::sync::{Arc, Mutex};
use std::io::{Read, Write};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct PtySessionInfo {
    pub id: String,
    pub command: String,
    pub active: bool,
}

pub struct PtyManager {
    pty_system: NativePtySystem,
    writer: Arc<Mutex<Option<Box<dyn Write + Send>>>>,
}

impl PtyManager {
    pub fn new() -> Self {
        Self {
            pty_system: NativePtySystem::default(),
            writer: Arc::new(Mutex::new(None)),
        }
    }

    pub fn spawn_pi_session(&mut self, cwd: &str, rpc_mode: bool) -> anyhow::Result<PtySessionInfo> {
        let pair = self.pty_system.openpty(PtySize {
            rows: 24,
            cols: 80,
            pixel_width: 0,
            pixel_height: 0,
        })?;

        let mut cmd = CommandBuilder::new("pi");
        if rpc_mode {
            cmd.arg("--rpc");
        }
        cmd.cwd(cwd);

        let _child = pair.slave.spawn_command(cmd)?;
        let reader = pair.master.try_clone_reader()?;
        let writer = pair.master.take_writer()?;

        *self.writer.lock().unwrap() = Some(writer);

        // Spawn async reader task to forward output bytes
        std::thread::spawn(move || {
            let mut buf = [0u8; 1024];
            let mut reader = reader;
            while let Ok(n) = reader.read(&mut buf) {
                if n == 0 { break; }
                // Output stream pipe logic
            }
        });

        Ok(PtySessionInfo {
            id: "pi-session-1".to_string(),
            command: if rpc_mode { "pi --rpc".to_string() } else { "pi".to_string() },
            active: true,
        })
    }

    pub fn write_bytes(&self, data: &[u8]) -> anyhow::Result<()> {
        if let Some(ref mut writer) = *self.writer.lock().unwrap() {
            writer.write_all(data)?;
            writer.flush()?;
        }
        Ok(())
    }
}
