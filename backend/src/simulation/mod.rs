/// Civilization Simulation Engine
/// Models the full lifecycle of a civilization from emergence to collapse or transcendence.

use crate::physics::*;
use rand::Rng;
use rand_distr::{Distribution, Normal};
use serde::{Deserialize, Serialize};
use uuid::Uuid;

// ─────────────────────────────────────────────
// Civilization Definition
// ─────────────────────────────────────────────

#[derive(Debug, Clone, Serialize, Deserialize)]
pub enum CivilizationState {
    Emerging,
    Expanding,
    Stable,
    Declining,
    Transcended,   // Reached Type III+
    Collapsed,
    Silent,        // Zoo hypothesis — deliberately hiding
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct GalacticCoords {
    pub x_ly: f64,
    pub y_ly: f64,
    pub z_ly: f64,
}

impl GalacticCoords {
    pub fn distance_to(&self, other: &GalacticCoords) -> f64 {
        let dx = self.x_ly - other.x_ly;
        let dy = self.y_ly - other.y_ly;
        let dz = self.z_ly - other.z_ly;
        (dx * dx + dy * dy + dz * dz).sqrt()
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct CivilizationSnapshot {
    pub age_years: f64,
    pub kardashev_type: f64,
    pub power_watts: f64,
    pub state: CivilizationState,
    pub population: f64,       // billions
    pub tech_level: f64,       // 0–100 abstract scale
}

#[derive(Debug, Serialize, Deserialize)]
pub struct Civilization {
    pub id: Uuid,
    pub name: String,
    pub star: Star,
    pub coords: GalacticCoords,
    pub origin_age_gyr: f64,
    pub history: Vec<CivilizationSnapshot>,
    pub current: CivilizationSnapshot,
    pub dyson_signature: DysonSignature,
    pub collapse_cause: Option<String>,
    pub ai_narrative_prompt: String,
}

// ─────────────────────────────────────────────
// Simulation Parameters
// ─────────────────────────────────────────────

#[derive(Debug, Deserialize)]
pub struct SimulationRequest {
    pub stellar_class: Option<String>,
    pub stellar_mass: Option<f64>,
    pub stellar_age_gyr: Option<f64>,
    pub metallicity: Option<f64>,
    pub galaxy_position: Option<String>, // "core", "arm", "rim"
    pub simulation_years: Option<f64>,
    pub seed: Option<u64>,
}

// ─────────────────────────────────────────────
// Collapse Causes
// ─────────────────────────────────────────────

const COLLAPSE_CAUSES: &[&str] = &[
    "Self-replicating AI misalignment event",
    "Runaway greenhouse effect from industrial expansion",
    "Engineered pandemic exceeding immune response",
    "Resource depletion before achieving Type II",
    "Stellar flare sterilization event",
    "Nuclear exchange during resource wars",
    "Simulation shutdown by parent civilization",
    "Entropy maximization — heat death of local energy sources",
    "Gravitational disruption by passing rogue star",
    "Philosophical stagnation — lost will to expand",
];

// ─────────────────────────────────────────────
// Civilization Name Generator
// ─────────────────────────────────────────────

fn generate_name(rng: &mut impl Rng, star: &Star) -> String {
    let prefixes = ["Vor", "Ael", "Keth", "Zar", "Omni", "Ith", "Cael", "Nyx", "Sol", "Vel"];
    let suffixes = ["ian", "ori", "athi", "enn", "ux", "ara", "eki", "yon", "ari", "enn"];
    let class_suffix = match star.class {
        StellarClass::G => "Prime",
        StellarClass::K => "Minor",
        StellarClass::M => "Deep",
        StellarClass::F => "Bright",
        _ => "Ancient",
    };
    format!(
        "{}{} {}",
        prefixes[rng.gen_range(0..prefixes.len())],
        suffixes[rng.gen_range(0..suffixes.len())],
        class_suffix
    )
}

// ─────────────────────────────────────────────
// Main Simulation
// ─────────────────────────────────────────────

pub fn run_simulation(req: SimulationRequest) -> Civilization {
    let mut rng = if let Some(seed) = req.seed {
        rand::rngs::StdRng::seed_from_u64(seed)
    } else {
        rand::rngs::StdRng::from_entropy()
    };

    // Build the star
    let stellar_mass = req.stellar_mass.unwrap_or_else(|| {
        let dist = Normal::new(1.0_f64, 0.3).unwrap();
        dist.sample(&mut rng).clamp(0.5, 2.0)
    });

    let stellar_age = req.stellar_age_gyr.unwrap_or_else(|| {
        rng.gen_range(1.0..8.0)
    });

    let star = Star {
        class: classify_star(stellar_mass),
        mass_solar: stellar_mass,
        age_gyr: stellar_age,
        metallicity: req.metallicity.unwrap_or_else(|| rng.gen_range(-0.5..0.5)),
    };

    // Galactic position
    let (hz_inner, hz_outer) = star.habitable_zone_au();
    let planet_au = rng.gen_range(hz_inner..hz_outer);
    let coords = galactic_position(&req.galaxy_position, &mut rng);

    let sim_years = req.simulation_years.unwrap_or(1_000_000.0);
    let name = generate_name(&mut rng, &star);

    // Simulate lifecycle
    let (history, current, collapse_cause) = simulate_lifecycle(&star, sim_years, &mut rng);

    let dyson = dyson_sphere_signature(&star, current.kardashev_type);

    // Build AI narrative prompt
    let ai_prompt = build_narrative_prompt(&name, &star, &current, &coords, &dyson, &collapse_cause, planet_au);

    Civilization {
        id: Uuid::new_v4(),
        name,
        star,
        coords,
        origin_age_gyr: stellar_age,
        history,
        current,
        dyson_signature: dyson,
        collapse_cause,
        ai_narrative_prompt: ai_prompt,
    }
}

fn classify_star(mass: f64) -> StellarClass {
    match mass {
        m if m >= 16.0 => StellarClass::O,
        m if m >= 2.1 => StellarClass::B,
        m if m >= 1.4 => StellarClass::A,
        m if m >= 1.04 => StellarClass::F,
        m if m >= 0.8 => StellarClass::G,
        m if m >= 0.45 => StellarClass::K,
        _ => StellarClass::M,
    }
}

fn galactic_position(position: &Option<String>, rng: &mut impl Rng) -> GalacticCoords {
    let (r_min, r_max) = match position.as_deref() {
        Some("core") => (0.0_f64, 5_000.0),
        Some("arm") => (15_000.0, 35_000.0),
        Some("rim") => (40_000.0, 52_000.0),
        _ => (8_000.0, 30_000.0),
    };

    let r = rng.gen_range(r_min..r_max);
    let theta = rng.gen_range(0.0..2.0 * std::f64::consts::PI);
    let z = rng.gen_range(-1_000.0_f64..1_000.0);

    GalacticCoords {
        x_ly: r * theta.cos(),
        y_ly: r * theta.sin(),
        z_ly: z,
    }
}

fn simulate_lifecycle(
    star: &Star,
    sim_years: f64,
    rng: &mut impl Rng,
) -> (Vec<CivilizationSnapshot>, CivilizationSnapshot, Option<String>) {
    let mut history = Vec::new();
    let mut current_power = 1e13_f64; // ~Type 0.7 starting point
    let mut tech = 10.0_f64;
    let mut population = 8.0_f64; // billions
    let mut state = CivilizationState::Emerging;
    let mut collapse_cause = None;

    let steps = 20usize;
    let step_years = sim_years / steps as f64;

    // Collapse probability per step — modified by star type
    let collapse_prob = match star.class {
        StellarClass::M => 0.08, // Flare stars — higher risk
        StellarClass::G => 0.04,
        StellarClass::K => 0.03, // Stable — lower risk
        _ => 0.06,
    };

    for i in 0..steps {
        let age = step_years * i as f64;

        // Growth model: exponential with diminishing returns
        let growth_factor = 1.0 + 0.15 * (1.0 - current_power / 1e36).max(0.0);
        current_power *= growth_factor;
        tech = (tech + 2.5).min(100.0);
        population *= 1.02;

        // Collapse check
        if rng.gen::<f64>() < collapse_prob && matches!(state, CivilizationState::Emerging | CivilizationState::Expanding) {
            state = CivilizationState::Collapsed;
            collapse_cause = Some(
                COLLAPSE_CAUSES[rng.gen_range(0..COLLAPSE_CAUSES.len())].to_string()
            );
            let snap = CivilizationSnapshot {
                age_years: age,
                kardashev_type: kardashev_type(current_power),
                power_watts: current_power,
                state: CivilizationState::Collapsed,
                population: 0.0,
                tech_level: tech,
            };
            history.push(snap.clone());
            return (history, snap, collapse_cause);
        }

        // State transition
        state = match kardashev_type(current_power) {
            k if k >= 3.0 => CivilizationState::Transcended,
            k if k >= 2.0 => CivilizationState::Expanding,
            k if k >= 1.0 => CivilizationState::Stable,
            _ => CivilizationState::Emerging,
        };

        history.push(CivilizationSnapshot {
            age_years: age,
            kardashev_type: kardashev_type(current_power),
            power_watts: current_power,
            state: state.clone(),
            population,
            tech_level: tech,
        });
    }

    let final_snap = history.last().cloned().unwrap_or(CivilizationSnapshot {
        age_years: sim_years,
        kardashev_type: kardashev_type(current_power),
        power_watts: current_power,
        state,
        population,
        tech_level: tech,
    });

    (history, final_snap, collapse_cause)
}

fn build_narrative_prompt(
    name: &str,
    star: &Star,
    current: &CivilizationSnapshot,
    coords: &GalacticCoords,
    dyson: &DysonSignature,
    collapse: &Option<String>,
    planet_au: f64,
) -> String {
    let state_desc = match current.state {
        CivilizationState::Collapsed => format!("collapsed due to: {}", collapse.clone().unwrap_or_default()),
        CivilizationState::Transcended => "transcended to Type III+ and may have left the galaxy".to_string(),
        CivilizationState::Silent => "gone silent — possibly observing other civilizations without contact".to_string(),
        _ => format!("currently at Kardashev Type {:.2}", current.kardashev_type),
    };

    format!(
        "You are a cosmic historian describing the civilization '{name}'. \
        They evolved on a planet {planet_au:.2} AU from a {class:?}-class star with mass {mass:.1} solar masses, \
        located {dist:.0} light years from Earth's galactic position. \
        After {age:.0} years of history, this civilization {state}. \
        Their population reached {pop:.1} billion at peak. \
        Dyson detectability: {dyson}. \
        Write a 3-paragraph narrative covering: (1) their origin and world, (2) their technological arc, \
        (3) their fate and what signals, if any, they left behind detectable from Earth. \
        Be scientifically grounded, poetic, and specific. Do not use clichés.",
        name = name,
        planet_au = planet_au,
        class = star.class,
        mass = star.mass_solar,
        dist = coords.distance_to(&GalacticCoords { x_ly: 0.0, y_ly: 8000.0, z_ly: 0.0 }),
        state = state_desc,
        age = current.age_years,
        pop = current.population,
        dyson = if dyson.jwst_detectable { "detectable by JWST" } else { "undetectable with current instruments" },
    )
}

use rand::SeedableRng;
