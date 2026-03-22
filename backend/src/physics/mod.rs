/// FermiParadox Physics Engine
/// Implements real astrophysics formulas for civilization simulation.

use serde::{Deserialize, Serialize};

// ─────────────────────────────────────────────
// Constants
// ─────────────────────────────────────────────

pub const SOLAR_LUMINOSITY: f64 = 3.828e26;        // Watts
pub const SOLAR_MASS: f64 = 1.989e30;              // kg
pub const AU_IN_METERS: f64 = 1.496e11;            // m
pub const BOLTZMANN: f64 = 5.67e-8;                // W/m²K⁴
pub const KARDASHEV_BASE: f64 = 1e6;               // Watts (Type 0 baseline)
pub const LIGHT_YEAR_IN_METERS: f64 = 9.461e15;    // m
pub const GALAXY_RADIUS_LY: f64 = 52_850.0;        // Light years (Milky Way)

// ─────────────────────────────────────────────
// Stellar Models
// ─────────────────────────────────────────────

#[derive(Debug, Clone, Serialize, Deserialize)]
pub enum StellarClass {
    O, B, A, F, G, K, M,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Star {
    pub class: StellarClass,
    pub mass_solar: f64,       // in solar masses
    pub age_gyr: f64,          // billion years
    pub metallicity: f64,      // [Fe/H]
}

impl Star {
    /// Luminosity evolution: L(t) = L₀ · (t/t₀)^0.4
    /// Approximation valid for main-sequence stars.
    pub fn luminosity_watts(&self) -> f64 {
        let l0 = self.luminosity_zams();
        let t0 = self.main_sequence_lifetime_gyr();
        let t = self.age_gyr.max(0.1);
        l0 * (t / t0).powf(0.4)
    }

    /// Zero-age main sequence luminosity: L ∝ M^3.5
    fn luminosity_zams(&self) -> f64 {
        SOLAR_LUMINOSITY * self.mass_solar.powf(3.5)
    }

    /// Main sequence lifetime (Gyr): τ ≈ (M/L) × 10 Gyr
    pub fn main_sequence_lifetime_gyr(&self) -> f64 {
        let l_solar = self.mass_solar.powf(3.5);
        self.mass_solar / l_solar * 10.0
    }

    /// Habitable zone inner/outer edges in AU
    pub fn habitable_zone_au(&self) -> (f64, f64) {
        let l_solar = self.luminosity_watts() / SOLAR_LUMINOSITY;
        let inner = (l_solar / 1.1).sqrt();
        let outer = (l_solar / 0.53).sqrt();
        (inner, outer)
    }

    /// Surface temperature via Stefan-Boltzmann: T = (L/4πR²σ)^0.25
    pub fn effective_temperature_k(&self) -> f64 {
        let radius = self.radius_meters();
        let l = self.luminosity_watts();
        (l / (4.0 * std::f64::consts::PI * radius * radius * BOLTZMANN)).powf(0.25)
    }

    fn radius_meters(&self) -> f64 {
        // R ∝ M^0.8 for main sequence
        6.957e8 * self.mass_solar.powf(0.8)
    }
}

// ─────────────────────────────────────────────
// Kardashev Scale
// ─────────────────────────────────────────────

/// K = (log₁₀(P) - 6) / 10.4
/// Returns Kardashev type (0.0 to 7.0+)
pub fn kardashev_type(power_watts: f64) -> f64 {
    if power_watts <= 0.0 {
        return 0.0;
    }
    (power_watts.log10() - 6.0) / 10.4
}

/// Inverse: watts from Kardashev type
pub fn power_from_kardashev(k_type: f64) -> f64 {
    10f64.powf(k_type * 10.4 + 6.0)
}

/// Power available at each stage
pub fn kardashev_milestone_watts(k: u32) -> f64 {
    match k {
        1 => 1e16,   // Full planetary energy
        2 => 1e26,   // Full stellar energy
        3 => 1e36,   // Full galactic energy
        4 => 1e46,   // Observable universe
        5 => 1e56,   // Multiverse (speculative)
        _ => 1e66,
    }
}

// ─────────────────────────────────────────────
// Dyson Sphere Detectability
// ─────────────────────────────────────────────

#[derive(Debug, Serialize, Deserialize)]
pub struct DysonSignature {
    pub has_ir_excess: bool,
    pub ir_excess_ratio: f64,       // ratio of IR to optical flux
    pub peak_wavelength_um: f64,    // Wien's law peak in micrometers
    pub detectable_ly: f64,         // max detection distance in light years
    pub jwst_detectable: bool,      // within JWST sensitivity
}

/// Calculates Dyson Sphere IR signature.
/// A Dyson Sphere reradiates stellar energy as ~300K blackbody (mid-IR).
pub fn dyson_sphere_signature(star: &Star, kardashev: f64) -> DysonSignature {
    let fraction_captured = if kardashev >= 2.0 {
        1.0
    } else if kardashev >= 1.5 {
        (kardashev - 1.5) / 0.5
    } else {
        0.0
    };

    // Wien's displacement law: λ_max = b/T, b = 2898 μm·K
    let shell_temp_k = 300.0 - (fraction_captured * 100.0); // cooler = more complete
    let peak_wavelength_um = 2898.0 / shell_temp_k;

    // IR excess ratio: how much of the star's optical flux is missing / re-emitted in IR
    let ir_excess_ratio = fraction_captured;

    // Detection distance: scales with stellar luminosity and IR sensitivity
    // JWST can detect ~10μm excess to ~1000 ly for solar-type stars
    let l_solar = star.luminosity_watts() / SOLAR_LUMINOSITY;
    let detectable_ly = 1000.0 * l_solar.sqrt() * fraction_captured;

    DysonSignature {
        has_ir_excess: fraction_captured > 0.1,
        ir_excess_ratio,
        peak_wavelength_um,
        detectable_ly,
        jwst_detectable: detectable_ly > 10.0 && fraction_captured > 0.05,
    }
}

// ─────────────────────────────────────────────
// Drake Equation / Great Filter
// ─────────────────────────────────────────────

#[derive(Debug, Serialize, Deserialize)]
pub struct DrakeParams {
    pub r_star: f64,       // star formation rate (stars/year)
    pub f_p: f64,          // fraction with planets
    pub n_e: f64,          // habitable planets per star
    pub f_l: f64,          // fraction where life emerges
    pub f_i: f64,          // fraction developing intelligence
    pub f_c: f64,          // fraction capable of communication
    pub l_years: f64,      // civilizational lifespan (years)
}

impl Default for DrakeParams {
    fn default() -> Self {
        Self {
            r_star: 3.0,
            f_p: 0.99,
            n_e: 0.4,
            f_l: 0.13,
            f_i: 1.0,
            f_c: 0.2,
            l_years: 10_000.0,
        }
    }
}

#[derive(Debug, Serialize, Deserialize)]
pub struct DrakeResult {
    pub n_communicating: f64,
    pub avg_separation_ly: f64,
    pub great_filter_probability: f64,
    pub filter_location: String,
}

pub fn drake_equation(params: &DrakeParams) -> DrakeResult {
    let n = params.r_star
        * params.f_p
        * params.n_e
        * params.f_l
        * params.f_i
        * params.f_c
        * params.l_years;

    // Average separation: galaxy volume / N civilizations
    let galaxy_volume_ly3 = (4.0 / 3.0) * std::f64::consts::PI * GALAXY_RADIUS_LY.powi(3);
    let avg_separation_ly = if n > 0.0 {
        (galaxy_volume_ly3 / n).cbrt()
    } else {
        GALAXY_RADIUS_LY * 2.0
    };

    // Great Filter probability: if N << 1, filter is ahead of us; if N >> 1, behind
    let great_filter_probability = if n < 1.0 { 1.0 - n } else { 0.0 };

    let filter_location = if n >= 100.0 {
        "Likely behind us — life is common, we may be in danger".to_string()
    } else if n >= 1.0 {
        "Ambiguous — civilizations exist but communication is sparse".to_string()
    } else {
        "Likely ahead of us — something prevents civilizations from surviving".to_string()
    };

    DrakeResult {
        n_communicating: n,
        avg_separation_ly,
        great_filter_probability,
        filter_location,
    }
}

// ─────────────────────────────────────────────
// Andromeda Paradox / Relativistic Simultaneity
// ─────────────────────────────────────────────

#[derive(Debug, Serialize, Deserialize)]
pub struct AndromedaParadox {
    pub velocity_ms: f64,
    pub andromeda_distance_ly: f64,
    pub simultaneity_offset_years: f64,
    pub interpretation: String,
}

/// Calculates the simultaneity offset for the Andromeda Paradox.
/// Two observers moving at ±v relative to each other have "now" planes
/// in Andromeda offset by: Δt = γ·v·d/c²
pub fn andromeda_simultaneity(velocity_ms: f64) -> AndromedaParadox {
    let c = 3e8_f64;
    let andromeda_ly = 2_537_000.0_f64;
    let andromeda_m = andromeda_ly * LIGHT_YEAR_IN_METERS;

    let beta = velocity_ms / c;
    let gamma = 1.0 / (1.0 - beta * beta).sqrt();

    // Simultaneity offset in seconds: Δt = γ·(v/c²)·d
    let delta_t_seconds = gamma * (velocity_ms / (c * c)) * andromeda_m;
    let delta_t_years = delta_t_seconds / (365.25 * 24.0 * 3600.0);

    let interpretation = format!(
        "At v = {:.1} m/s ({:.6}c), two observers walking in opposite directions have \
        'now' slices in Andromeda separated by {:.0} years. \
        This means one observer's present includes events that are in the other's future — \
        suggesting the Block Universe: all moments coexist as a 4D structure.",
        velocity_ms, beta, delta_t_years
    );

    AndromedaParadox {
        velocity_ms,
        andromeda_distance_ly: andromeda_ly,
        simultaneity_offset_years: delta_t_years,
        interpretation,
    }
}
