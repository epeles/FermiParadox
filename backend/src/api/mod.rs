use axum::{extract::Json, http::StatusCode, response::IntoResponse};
use serde::{Deserialize, Serialize};
use serde_json::json;

use crate::physics::{
    andromeda_simultaneity, drake_equation, kardashev_type, power_from_kardashev,
    DrakeParams, Star, StellarClass,
};
use crate::simulation::{run_simulation, SimulationRequest};

// ─────────────────────────────────────────────
// Health
// ─────────────────────────────────────────────

pub async fn health() -> impl IntoResponse {
    Json(json!({ "status": "ok", "engine": "FermiParadox Rust Engine v0.1.0" }))
}

// ─────────────────────────────────────────────
// Simulate Civilization
// ─────────────────────────────────────────────

pub async fn simulate_civilization(
    Json(req): Json<SimulationRequest>,
) -> impl IntoResponse {
    let civ = run_simulation(req);
    Json(json!(civ))
}

// ─────────────────────────────────────────────
// Galaxy Map
// ─────────────────────────────────────────────

pub async fn get_galaxy_map() -> impl IntoResponse {
    // Returns a set of randomly generated civilizations for the 3D map
    let civs: Vec<_> = (0..50)
        .map(|i| {
            run_simulation(SimulationRequest {
                stellar_class: None,
                stellar_mass: None,
                stellar_age_gyr: None,
                metallicity: None,
                galaxy_position: None,
                simulation_years: Some(500_000.0),
                seed: Some(i * 31337),
            })
        })
        .collect();

    Json(json!({ "civilizations": civs, "count": civs.len() }))
}

// ─────────────────────────────────────────────
// Fermi Analysis
// ─────────────────────────────────────────────

#[derive(Deserialize)]
pub struct FermiRequest {
    pub r_star: Option<f64>,
    pub f_p: Option<f64>,
    pub n_e: Option<f64>,
    pub f_l: Option<f64>,
    pub f_i: Option<f64>,
    pub f_c: Option<f64>,
    pub l_years: Option<f64>,
}

pub async fn fermi_analysis(Json(req): Json<FermiRequest>) -> impl IntoResponse {
    let params = DrakeParams {
        r_star: req.r_star.unwrap_or(3.0),
        f_p: req.f_p.unwrap_or(0.99),
        n_e: req.n_e.unwrap_or(0.4),
        f_l: req.f_l.unwrap_or(0.13),
        f_i: req.f_i.unwrap_or(1.0),
        f_c: req.f_c.unwrap_or(0.2),
        l_years: req.l_years.unwrap_or(10_000.0),
    };

    let result = drake_equation(&params);
    Json(json!({ "params": params, "result": result }))
}

// ─────────────────────────────────────────────
// Kardashev Scale Reference
// ─────────────────────────────────────────────

pub async fn kardashev_scale() -> impl IntoResponse {
    let types: Vec<_> = (0..=7)
        .map(|k| {
            let k_f = k as f64;
            let watts = power_from_kardashev(k_f);
            json!({
                "type": k_f,
                "power_watts": watts,
                "power_scientific": format!("{:.2e}", watts),
                "description": kardashev_description(k),
            })
        })
        .collect();

    Json(json!({ "scale": types }))
}

fn kardashev_description(k: u32) -> &'static str {
    match k {
        0 => "Pre-Type I — current Earth (~0.73)",
        1 => "Full planetary energy utilization",
        2 => "Full stellar energy — Dyson Sphere territory",
        3 => "Full galactic energy — colonized the Milky Way",
        4 => "Observable universe energy — manipulates spacetime",
        5 => "Multiverse energy — traverses parallel universes",
        6 => "Beyond spacetime — creates/destroys universes",
        7 => "Transcended physics — indistinguishable from God",
        _ => "Unknown",
    }
}

// ─────────────────────────────────────────────
// Andromeda Paradox
// ─────────────────────────────────────────────

pub async fn andromeda_paradox() -> impl IntoResponse {
    // Returns simultaneity offsets for several walking speeds
    let velocities = vec![0.5, 1.0, 1.5, 2.0, 3.0, 10.0, 100.0, 1000.0];
    let results: Vec<_> = velocities
        .iter()
        .map(|&v| andromeda_simultaneity(v))
        .collect();

    Json(json!({
        "description": "Andromeda Paradox: relativistic simultaneity across 2.537 million light years",
        "results": results,
        "block_universe_note": "These offsets are physically real under Special Relativity. \
            The Block Universe interpretation holds that all these 'nows' coexist as a static 4D manifold."
    }))
}
