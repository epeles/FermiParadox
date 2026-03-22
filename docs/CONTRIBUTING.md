# Contributing to FermiParadox

## Physics Accuracy First

This project is grounded in real astrophysics. All contributions to the simulation engine must include references to peer-reviewed papers or textbook formulas. No hand-wavy numbers.

## Architecture

- **Rust backend** — all physics computation lives here. No physics in the frontend.
- **React frontend** — visualization only. Consumes the Rust API.
- **AI layer** — narrative generation via Anthropic API. Constrained by simulation outputs.

## Running Locally

```bash
# Backend
cd backend && cargo run

# Frontend (separate terminal)
cd frontend && npm install && npm run dev
```

## Adding Physics Models

1. Add your formula to `backend/src/physics/mod.rs`
2. Add a test in the same file
3. Expose it via a new endpoint in `backend/src/api/mod.rs`
4. Document the formula with a comment including the source

## Adding Civilization Parameters

Extend `SimulationRequest` in `backend/src/simulation/mod.rs` and add corresponding UI controls in `frontend/src/components/SimulatorPanel.tsx`.

## Reporting Physics Bugs

If a formula is wrong, open an issue with:
- The incorrect output
- The expected output with source citation
- The correct formula

## Code Style

- Rust: `cargo clippy` must pass with no warnings
- TypeScript: strict mode, no `any`
- Commit messages: imperative mood (`Add Dyson Sphere detection model`)
