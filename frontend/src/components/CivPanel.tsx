import { useState } from 'react'
import { useStore, Civilization } from '../store'
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'

function KardashevBar({ value }: { value: number }) {
  const max = 7
  const pct = Math.min((value / max) * 100, 100)
  const color = value >= 3 ? '#bc8cff' : value >= 2 ? '#58a6ff' : value >= 1 ? '#3fb950' : '#d29922'

  return (
    <div style={{ marginBottom: 12 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4, fontSize: '0.7rem', color: '#7d8590' }}>
        <span>KARDASHEV TYPE</span>
        <span style={{ color, fontWeight: 700 }}>K{value.toFixed(2)}</span>
      </div>
      <div style={{ height: 6, background: 'rgba(255,255,255,0.05)', borderRadius: 3, overflow: 'hidden' }}>
        <div style={{
          height: '100%',
          width: `${pct}%`,
          background: `linear-gradient(90deg, #d29922, ${color})`,
          borderRadius: 3,
          transition: 'width 1s ease',
          boxShadow: `0 0 10px ${color}`,
        }} />
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 2, fontSize: '0.55rem', color: 'rgba(255,255,255,0.2)' }}>
        {['0', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII'].map(l => <span key={l}>{l}</span>)}
      </div>
    </div>
  )
}

function StateChip({ state }: { state: string }) {
  const map: Record<string, { label: string; cls: string }> = {
    Emerging: { label: 'EMERGING', cls: 'badge-yellow' },
    Expanding: { label: 'EXPANDING', cls: 'badge-blue' },
    Stable: { label: 'STABLE', cls: 'badge-green' },
    Declining: { label: 'DECLINING', cls: 'badge-red' },
    Transcended: { label: 'TRANSCENDED', cls: 'badge-purple' },
    Collapsed: { label: 'COLLAPSED', cls: 'badge-red' },
    Silent: { label: 'SILENT / ZOO', cls: 'badge-purple' },
  }
  const { label, cls } = map[state] || { label: state, cls: 'badge-blue' }
  return <span className={`badge ${cls}`}>{label}</span>
}

export default function CivPanel() {
  const { selectedCiv, narratives, generateNarrative, simulating, simulate } = useStore()
  const [apiKey, setApiKey] = useState('')
  const [showApiInput, setShowApiInput] = useState(false)

  if (!selectedCiv) {
    return (
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100%',
        gap: 16,
        color: '#7d8590',
        textAlign: 'center',
        padding: 24,
      }}>
        <div style={{ fontSize: '2rem' }}>🌌</div>
        <div style={{ fontSize: '0.75rem', lineHeight: 1.8 }}>
          Select a civilization from the galaxy map,<br />
          or simulate a new one.
        </div>
        <button
          onClick={() => simulate()}
          disabled={simulating}
          style={{
            background: 'rgba(88,166,255,0.1)',
            border: '1px solid rgba(88,166,255,0.3)',
            color: '#58a6ff',
            padding: '8px 16px',
            borderRadius: 6,
            fontSize: '0.75rem',
            marginTop: 8,
          }}
        >
          {simulating ? 'Simulating...' : '+ Simulate New Civilization'}
        </button>
      </div>
    )
  }

  const civ = selectedCiv
  const narrative = narratives[civ.id]

  const chartData = civ.history.map((snap) => ({
    age: (snap.age_years / 1000).toFixed(0) + 'k',
    kardashev: Number(snap.kardashev_type.toFixed(3)),
    population: Number(snap.population.toFixed(1)),
  }))

  return (
    <div style={{ height: '100%', overflowY: 'auto', padding: 16, display: 'flex', flexDirection: 'column', gap: 16, animation: 'fade-in-up 0.3s ease' }}>

      {/* Header */}
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
          <div>
            <div style={{ fontSize: '1.1rem', fontFamily: 'Syne, sans-serif', fontWeight: 800, color: '#e6edf3' }}>
              {civ.name}
            </div>
            <div style={{ fontSize: '0.65rem', color: '#7d8590', marginTop: 2 }}>
              {civ.id.slice(0, 8).toUpperCase()}
            </div>
          </div>
          <StateChip state={civ.current.state} />
        </div>
      </div>

      {/* Kardashev bar */}
      <KardashevBar value={civ.current.kardashev_type} />

      {/* Stats grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
        {[
          { label: 'STELLAR CLASS', value: civ.star.class },
          { label: 'STAR MASS', value: `${civ.star.mass_solar.toFixed(2)} M☉` },
          { label: 'STAR AGE', value: `${civ.star.age_gyr.toFixed(1)} Gyr` },
          { label: 'POPULATION', value: `${civ.current.population.toFixed(1)}B` },
          { label: 'TECH LEVEL', value: `${civ.current.tech_level.toFixed(0)}/100` },
          { label: 'POWER OUTPUT', value: `${civ.current.power_watts.toExponential(1)} W` },
        ].map(({ label, value }) => (
          <div key={label} className="card" style={{ padding: '8px 12px' }}>
            <div style={{ fontSize: '0.55rem', color: '#7d8590', letterSpacing: '0.08em' }}>{label}</div>
            <div style={{ fontSize: '0.8rem', color: '#e6edf3', marginTop: 2 }}>{value}</div>
          </div>
        ))}
      </div>

      {/* Dyson Signature */}
      <div className="card">
        <div style={{ fontSize: '0.65rem', color: '#7d8590', marginBottom: 8, letterSpacing: '0.08em' }}>DYSON SIGNATURE</div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <span className={`badge ${civ.dyson_signature.has_ir_excess ? 'badge-blue' : 'badge-red'}`}>
            {civ.dyson_signature.has_ir_excess ? 'IR EXCESS DETECTED' : 'NO IR EXCESS'}
          </span>
          {civ.dyson_signature.jwst_detectable && (
            <span className="badge badge-green">JWST DETECTABLE</span>
          )}
        </div>
        <div style={{ fontSize: '0.65rem', color: '#7d8590', marginTop: 8 }}>
          Peak λ: {civ.dyson_signature.peak_wavelength_um.toFixed(1)}μm ·
          IR Excess: {(civ.dyson_signature.ir_excess_ratio * 100).toFixed(0)}% ·
          Detectable to {civ.dyson_signature.detectable_ly.toFixed(0)} ly
        </div>
      </div>

      {/* Collapse */}
      {civ.collapse_cause && (
        <div className="card" style={{ borderColor: 'rgba(255,123,114,0.3)' }}>
          <div style={{ fontSize: '0.55rem', color: '#ff7b72', letterSpacing: '0.08em', marginBottom: 4 }}>COLLAPSE CAUSE</div>
          <div style={{ fontSize: '0.75rem', color: '#e6edf3' }}>{civ.collapse_cause}</div>
        </div>
      )}

      {/* Kardashev history chart */}
      {chartData.length > 1 && (
        <div className="card">
          <div style={{ fontSize: '0.65rem', color: '#7d8590', marginBottom: 12, letterSpacing: '0.08em' }}>KARDASHEV EVOLUTION</div>
          <ResponsiveContainer width="100%" height={120}>
            <LineChart data={chartData}>
              <XAxis dataKey="age" tick={{ fill: '#7d8590', fontSize: 9 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#7d8590', fontSize: 9 }} axisLine={false} tickLine={false} domain={[0, 4]} />
              <Tooltip
                contentStyle={{ background: '#0d1117', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 6, fontSize: '0.7rem' }}
                labelStyle={{ color: '#7d8590' }}
                itemStyle={{ color: '#58a6ff' }}
              />
              <Line type="monotone" dataKey="kardashev" stroke="#58a6ff" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* AI Narrative */}
      <div className="card">
        <div style={{ fontSize: '0.65rem', color: '#7d8590', marginBottom: 8, letterSpacing: '0.08em' }}>AI NARRATIVE</div>
        {narrative?.loading ? (
          <div style={{ color: '#7d8590', fontSize: '0.75rem' }}>Generating narrative...</div>
        ) : narrative?.narrative ? (
          <div style={{ fontSize: '0.75rem', lineHeight: 1.8, color: '#c9d1d9', whiteSpace: 'pre-wrap' }}>
            {narrative.narrative}
          </div>
        ) : (
          <div>
            {showApiInput ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <input
                  type="password"
                  placeholder="sk-ant-..."
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  style={{
                    background: 'rgba(255,255,255,0.05)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: 4,
                    padding: '6px 10px',
                    color: '#e6edf3',
                    fontFamily: 'Space Mono, monospace',
                    fontSize: '0.7rem',
                  }}
                />
                <button
                  onClick={() => { if (apiKey) generateNarrative(civ, apiKey); setShowApiInput(false) }}
                  style={{
                    background: 'rgba(188,140,255,0.1)',
                    border: '1px solid rgba(188,140,255,0.3)',
                    color: '#bc8cff',
                    padding: '6px 12px',
                    borderRadius: 4,
                    fontSize: '0.7rem',
                  }}
                >
                  Generate with Claude AI
                </button>
              </div>
            ) : (
              <button
                onClick={() => setShowApiInput(true)}
                style={{
                  background: 'rgba(188,140,255,0.1)',
                  border: '1px solid rgba(188,140,255,0.3)',
                  color: '#bc8cff',
                  padding: '6px 12px',
                  borderRadius: 4,
                  fontSize: '0.7rem',
                  width: '100%',
                }}
              >
                ✨ Generate AI Narrative (requires Anthropic API key)
              </button>
            )}
          </div>
        )}
      </div>

    </div>
  )
}
