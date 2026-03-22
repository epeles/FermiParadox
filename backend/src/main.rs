mod api;
mod physics;
mod simulation;

use axum::{routing::get, routing::post, Router};
use tower_http::cors::{Any, CorsLayer};
use tracing_subscriber::{layer::SubscriberExt, util::SubscriberInitExt};

#[tokio::main]
async fn main() {
    tracing_subscriber::registry()
        .with(tracing_subscriber::fmt::layer())
        .init();

    let cors = CorsLayer::new()
        .allow_origin(Any)
        .allow_methods(Any)
        .allow_headers(Any);

    let app = Router::new()
        .route("/health", get(api::health))
        .route("/api/simulate", post(api::simulate_civilization))
        .route("/api/galaxy", get(api::get_galaxy_map))
        .route("/api/fermi-analysis", post(api::fermi_analysis))
        .route("/api/kardashev", get(api::kardashev_scale))
        .route("/api/andromeda-paradox", get(api::andromeda_paradox))
        .layer(cors);

    let listener = tokio::net::TcpListener::bind("0.0.0.0:8080").await.unwrap();
    tracing::info!("FermiParadox engine running on http://0.0.0.0:8080");
    axum::serve(listener, app).await.unwrap();
}
