import { useState, useEffect } from 'react'
import { useStore, DrakeParams } from '../store'
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer, Tooltip } from 'recharts'

const PARAM_INFO: Record<keyof DrakeParams, { label: string; desc: string; min: number; max: number; step: number }> = {
  r_star: { label: 'R★ Star formation rate', desc: 'New stars per year in Milky Way', min: 1, max: 10, step: 0.5 },
  f_p: { label: 'fp Fraction with planets', desc: 'Stars with planetary systems', min: 0, max: 1, step: 0.01 },
  n_e: { label: 'ne Habitable planets', desc: 'Planets per star in habitable zone', min: 0, max: 5, step: 0.1 },
  f_l: { label: 'fl Life emerges', desc: 'Fraction where life develops', min: 0, max: 1, step: 0.01 },
  f_i: { label: 'fi Intelligence', desc: 'Fraction with intelligent life', min: 0, max: 1, step: 0.01 },
  f_c: { label: 'fc Communicating', desc: 'Fraction attempting communication', min: 0, max: 1, step: 0.01 },
  l_years: { label: 'L Civilization lifespan', desc: 'Years civilization transmits signals', min: 100, max: 1_000_000, step: 1000 },
}

export default function FermiPanel() {
  const { drakeResult, fetchDrakeAnalysis } = useStore()

  const [params, setParams] = useState<DrakeParams>({
    r_star: 3,
    f_p: 0.99,
    n_e: 0.4,
    f_l: 0.13,
    f_i: 1.0,
    f_c: 0.2,
    l_years: 10_000,
  })

  useEffect(() => {
    fetchDrakeAnalysis(params)
  }, [])

  const N = Object.values(params).reduce((acc, v, i) => {
    if (i === 0) return v
    return acc * v
  }, 1)

  const filterColor = N >= 100 ? '#ff4444' : N >= 1 ? '#d29922' : '#3fb950'

  const radarData = [
    { subject: 'R★', value: params.r_star / 10 * 100 },
    { subject: 'fp', value: params.f_p * 100 },
    { subject: 'ne', value: (params.n_e / 5) * 100 },
    { subject: 'fl', value: params.f_l * 100 },
    { subject: 'fi', value: params.f_i * 100 },
    { subject: 'fc', value: params.f_c * 100 },
    { subject: 'L', value: Math.min(params.l_years / 1_000_000 * 100, 100) },
  ]

  return (
    <div style={{ padding: 16, overflowY: 'auto', height: '100%', display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div>
        <div style={{ fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: '1rem', color: '#e6edf3' }}>
          Drake Equation
        </div>
        <div style={{ fontSize: '0.6rem', color: '#7d8590', marginTop: 2, fontStyle: 'italic' }}>
          N = R★ · fp · ne · fl · fi · fc · L
        </div>
      </div>

      {/* N Result */}
      <div className="card" style={{ textAlign: 'center', padding: 20, borderColor: `${filterColor}33` }}>
        <div style={{ fontSize: '0.6rem', color: '#7d8590', letterSpacing: '0.1em', marginBottom: 8 }}>
          COMMUNICATING CIVILIZATIONS IN MILKY WAY
        </div>
        <div style={{ fontSize: '2.5rem', fontFamily: 'Syne, sans-serif', fontWeight: 800, color: filterColor }}>
          N = {N.toFixed(2)}
        </div>
        <div style={{ fontSize: '0.65rem', color: '#7d8590', marginTop: 8, lineHeight: 1.6 }}>
          {drakeResult?.filter_location || (
            N >= 100 ? '⚠ Great Filter likely BEHIND us — danger ahead' :
            N >= 1 ? '~ Ambiguous — a few civilizations may exist' :
            '✓ Great Filter likely AHEAD — we may be alone'
          )}
        </div>
      </div>

      {/* Radar Chart */}
      <div className="card">
        <div style={{ fontSize: '0.6rem', color: '#7d8590', marginBottom: 8, letterSpacing: '0.08em' }}>PARAMETER PROFILE</div>
        <ResponsiveContainer width="100%" height={200}>
          <RadarChart data={radarData}>
            <PolarGrid stroke="rgba(255,255,255,0.07)" />
            <PolarAngleAxis dataKey="subject" tick={{ fill: '#7d8590', fontSize: 10 }} />
            <Radar dataKey="value" stroke="#58a6ff" fill="#58a6ff" fillOpacity={0.15} />
            <Tooltip
              contentStyle={{ background: '#0d1117', border: '1px solid rgba(255,255,255,0.07)', fontSize: '0.7rem' }}
            />
          </RadarChart>
        </ResponsiveContainer>
      </div>

      {/* Sliders */}
      {(Object.entries(PARAM_INFO) as [keyof DrakeParams, typeof PARAM_INFO[keyof DrakeParams]][]).map(([key, info]) => (
        <div key={key}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
            <label style={{ fontSize: '0.6rem', color: '#7d8590' }}>{info.label}</label>
            <span style={{ fontSize: '0.65rem', color: '#58a6ff' }}>
              {key === 'l_years' ? params[key].toLocaleString() + ' yr' : params[key]}
            </span>
          </div>
          <input
            type="range"
            min={info.min} max={info.max} step={info.step}
            value={params[key]}
            onChange={(e) => {
              const v = parseFloat(e.target.value)
              setParams((p) => ({ ...p, [key]: v }))
            }}
            style={{ width: '100%', accentColor: '#58a6ff' }}
          />
          <div style={{ fontSize: '0.55rem', color: 'rgba(255,255,255,0.2)' }}>{info.desc}</div>
        </div>
      ))}

      <button
        onClick={() => fetchDrakeAnalysis(params)}
        style={{
          padding: '10px',
          background: 'rgba(88,166,255,0.1)',
          border: '1px solid rgba(88,166,255,0.3)',
          borderRadius: 6,
          color: '#58a6ff',
          fontSize: '0.75rem',
          fontFamily: 'Syne, sans-serif',
          fontWeight: 700,
        }}
      >
        Run Analysis
      </button>
    </div>
  )
}
