// Copyright (c) 2026 Soumyadip Chakrabarti (APEXPRE123207)
// Licensed under the MIT License.

//! On-demand system telemetry (CPU, RAM, disks, network delta, battery, OS info).
//! Never polls unless the renderer asks for a snapshot.

use serde_json::{json, Value};
use std::sync::Mutex;
use std::time::Instant;
use sysinfo::{Disks, Networks, System};

struct MonitorState {
    sys: System,
    disks: Disks,
    networks: Networks,
    last_net: Instant,
    last_rx: u64,
    last_tx: u64,
}

static MONITOR: Mutex<Option<MonitorState>> = Mutex::new(None);

fn battery_info() -> Value {
    #[cfg(windows)]
    unsafe {
        use windows_sys::Win32::System::Power::{GetSystemPowerStatus, SYSTEM_POWER_STATUS};
        let mut status: SYSTEM_POWER_STATUS = std::mem::zeroed();
        if GetSystemPowerStatus(&mut status) != 0 && status.BatteryLifePercent <= 100 {
            return json!({
                "present": (status.BatteryFlag & 128) == 0,
                "percent": status.BatteryLifePercent,
                "charging": status.ACLineStatus == 1,
            });
        }
    }
    json!({ "present": false, "percent": Value::Null, "charging": false })
}

pub fn snapshot() -> Value {
    let mut guard = match MONITOR.lock() {
        Ok(g) => g,
        Err(_) => return json!({}),
    };
    let state = guard.get_or_insert_with(|| {
        let mut sys = System::new_all();
        sys.refresh_cpu_usage();
        sys.refresh_memory();
        let disks = Disks::new_with_refreshed_list();
        let networks = Networks::new_with_refreshed_list();
        let (rx, tx) = networks
            .iter()
            .fold((0u64, 0u64), |(r, t), (_, n)| (r + n.total_received(), t + n.total_transmitted()));
        MonitorState {
            sys,
            disks,
            networks,
            last_net: Instant::now(),
            last_rx: rx,
            last_tx: tx,
        }
    });

    state.sys.refresh_cpu_usage();
    state.sys.refresh_memory();
    state.disks.refresh(true);
    state.networks.refresh(true);

    let now = Instant::now();
    let elapsed = now.duration_since(state.last_net).as_secs_f64().max(0.2);
    let (rx, tx) = state
        .networks
        .iter()
        .fold((0u64, 0u64), |(r, t), (_, n)| (r + n.total_received(), t + n.total_transmitted()));
    let rx_bps = rx.saturating_sub(state.last_rx) as f64 / elapsed;
    let tx_bps = tx.saturating_sub(state.last_tx) as f64 / elapsed;
    state.last_net = now;
    state.last_rx = rx;
    state.last_tx = tx;

    let cpu_usage = state.sys.global_cpu_usage();
    let cpu_name = state
        .sys
        .cpus()
        .first()
        .map(|c| c.brand().trim().to_owned())
        .unwrap_or_default();
    let cpu_cores = state.sys.cpus().len();
    let cpu_freq = state.sys.cpus().first().map(|c| c.frequency()).unwrap_or(0);

    let total_mem = state.sys.total_memory();
    let used_mem = state.sys.used_memory();
    let mem_pct = if total_mem > 0 {
        (used_mem as f64 / total_mem as f64) * 100.0
    } else {
        0.0
    };

    let disks: Vec<Value> = state
        .disks
        .iter()
        .map(|d| {
            let total = d.total_space();
            let avail = d.available_space();
            let used = total.saturating_sub(avail);
            json!({
                "mount": d.mount_point().to_string_lossy(),
                "total": total,
                "used": used,
                "free": avail,
            })
        })
        .collect();

    let ifaces: Vec<Value> = state
        .networks
        .iter()
        .filter(|(_, n)| n.total_received() > 0 || n.total_transmitted() > 0)
        .take(4)
        .map(|(name, n)| {
            json!({
                "name": name,
                "rx": n.total_received(),
                "tx": n.total_transmitted(),
            })
        })
        .collect();

    json!({
        "cpu": {
            "usage": cpu_usage,
            "name": cpu_name,
            "cores": cpu_cores,
            "freqMhz": cpu_freq,
        },
        "memory": {
            "used": used_mem,
            "total": total_mem,
            "percent": mem_pct,
        },
        "network": {
            "rxBps": rx_bps,
            "txBps": tx_bps,
            "interfaces": ifaces,
        },
        "disks": disks,
        "battery": battery_info(),
        "os": {
            "name": System::name().unwrap_or_default(),
            "version": System::os_version().unwrap_or_default(),
            "host": System::host_name().unwrap_or_default(),
            "uptimeSec": System::uptime(),
        }
    })
}
