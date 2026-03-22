import { useState } from 'react'
import { useStore, SimParams } from '../store'

const SLIDER_STYLE = {
  width: '100%',
  accentColor: '#58a6ff',
  cursor: 'pointer',
}

export default function SimulatorPanel() {
  const { simulate, simulating } = useStore()

  const [params, setParams] = useState<SimParams>({
    stellar_mass: 1.0,
    stellar_age_gyr: 5.0,
    metallicity: 0.0,
    galaxy_position: 'arm',
    simulation_years: 1_000_000,
  })

  const kardashevColor = (k: number) => {
    if (k >= 3) return '#bc8cff'
    if (k >= 2) return '#58a6ff'
    if (k >= 1) return '#3fb950'
    return '#d29922'
  }

  const setParam = (key: keyof SimParams, value: any) =>
    setParams((p) => ({ ...p, [key]: value }))

  return (
    <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 20, overflowY: 'auto', height: '100%' }}>
      <div>
        <div style={{ fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: '1rem', color: '#e6edf3' }}>
          Civilization Simulator
        </div>
        <div style={{ fontSize: '0.65rem', color: '#7d8590', marginTop: 4 }}>
          Configure stellar and galactic parameters
        </div>
      </div>

      {/* Stellar Mass */}
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
          <label style={{ fontSize: '0.65rem', color: '#7d8590', letterSpacing: '0.08em' }}>STELLAR MASS</label>
          <span style={{ fontSize: '0.7rem', color: '#58a6ff' }}>{params.stellar_mass?.toFixed(2)} M☉</span>
        </div>
        <input
          type="range" min="0.5" max="2.0" step="0.05"
          value={params.stellar_mass}
          onChange={(e) => setParam('stellar_mass', parseFloat(e.target.value))}
          style={SLIDER_STYLE}
        />
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.55rem', color: 'rgba(255,255,255,0.2)', marginTop: 4 }}>
          <span>0.5 (Red Dwarf M)</span>
          <span>1.0 (Sun-like G)</span>
          <span>2.0 (Sirius A)</span>
        </div>
      </div>

      {/* Stellar Age */}
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
          <label style={{ fontSize: '0.65rem', color: '#7d8590', letterSpacing: '0.08em' }}>STELLAR AGE</label>
          <span style={{ fontSize: '0.7rem', color: '#58a6ff' }}>{params.stellar_age_gyr?.toFixed(1)} Gyr</span>
        </div>
        <input
          type="range" min="0.5" max="12" step="0.5"
          value={params.stellar_age_gyr}
          onChange={(e) => setParam('stellar_age_gyr', parseFloat(e.target.value))}
          style={SLIDER_STYLE}
        />
      </div>

      {/* Metallicity */}
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
          <label style={{ fontSize: '0.65rem', color: '#7d8590', letterSpacing: '0.08em' }}>METALLICITY [Fe/H]</label>
          <span style={{ fontSize: '0.7rem', color: '#58a6ff' }}>{params.metallicity?.toFixed(2)}</span>
        </div>
        <input
          type="range" min="-1.0" max="0.5" step="0.05"
          value={params.metallicity}
          onChange={(e) => setParam('metallicity', parseFloat(e.target.value))}
          style={SLIDER_STYLE}
        />
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.55rem', color: 'rgba(255,255,255,0.2)', marginTop: 4 }}>
          <span>Metal-poor (old)</span>
          <span>Solar</span>
          <span>Metal-rich</span>
        </div>
      </div>

      {/* Simulation Duration */}
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
          <label style={{ fontSize: '0.65rem', color: '#7d8590', letterSpacing: '0.08em' }}>SIMULATION DURATION</label>
          <span style={{ fontSize: '0.7rem', color: '#58a6ff' }}>
            {params.simulation_years! >= 1_000_000
              ? `${(params.simulation_years! / 1_000_000).toFixed(1)}M`
              : `${(params.simulation_years! / 1000).toFixed(0)}k`} years
          </span>
        </div>
        <input
          type="range" min="100000" max="5000000" step="100000"
          value={params.simulation_years}
          onChange={(e) => setParam('simulation_years', parseInt(e.target.value))}
          style={SLIDER_STYLE}
        />
      </div>

      {/* Galaxy Position */}
      <div>
        <label style={{ fontSize: '0.65rem', color: '#7d8590', letterSpacing: '0.08em', display: 'block', marginBottom: 8 }}>
          GALACTIC POSITION
        </label>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
          {['core', 'arm', 'rim'].map((pos) => (
            <button
              key={pos}
              onClick={() => setParam('galaxy_position', pos)}
              style={{
                padding: '8px 4px',
                borderRadius: 6,
                fontSize: '0.7rem',
                background: params.galaxy_position === pos ? 'rgba(88,166,255,0.2)' : 'rgba(255,255,255,0.03)',
                border: params.galaxy_position === pos ? '1px solid rgba(88,166,255,0.5)' : '1px solid rgba(255,255,255,0.07)',
                color: params.galaxy_position === pos ? '#58a6ff' : '#7d8590',
                textTransform: 'uppercase',
              }}
            >
              {pos}
            </button>
          ))}
        </div>
        <div style={{ fontSize: '0.6rem', color: '#7d8590', marginTop: 8 }}>
          {params.galaxy_position === 'core' && '⚠ High radiation density — lower survival probability'}
          {params.galaxy_position === 'arm' && '✓ Optimal — moderate star density, good metallicity'}
          {params.galaxy_position === 'rim' && '○ Sparse — lower metallicity, fewer interactions'}
        </div>
      </div>

      {/* Run Button */}
      <button
        onClick={() => simulate(params)}
        disabled={simulating}
        style={{
          padding: '14px',
          background: simulating ? 'rgba(255,255,255,0.03)' : 'rgba(88,166,255,0.15)',
          border: `1px solid ${simulating ? 'rgba(255,255,255,0.07)' : 'rgba(88,166,255,0.4)'}`,
          borderRadius: 8,
          color: simulating ? '#7d8590' : '#58a6ff',
          fontSize: '0.8rem',
          fontFamily: 'Syne, sans-serif',
          fontWeight: 700,
          letterSpacing: '0.1em',
          transition: 'all 0.2s',
          marginTop: 8,
        }}
      >
        {simulating ? '⏳ Simulating...' : '▶ RUN SIMULATION'}
      </button>

      <div style={{ fontSize: '0.6rem', color: 'rgba(255,255,255,0.2)', textAlign: 'center' }}>
        Physics engine: Rust · Stellar evolution · Kardashev dynamics · Collapse probability
      </div>
    </div>
  )
}
