import { useState, useMemo } from 'react'
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts'

const C = 3e8 // m/s
const ANDROMEDA_LY = 2_537_000
const LY_TO_M = 9.461e15
const SEC_TO_YEAR = 1 / (365.25 * 24 * 3600)

function computeOffset(velocityMs: number) {
  const beta = velocityMs / C
  const gamma = 1 / Math.sqrt(1 - beta * beta)
  const d = ANDROMEDA_LY * LY_TO_M
  const dtSec = gamma * (velocityMs / (C * C)) * d
  return dtSec * SEC_TO_YEAR
}

export default function AndromedaPanel() {
  const [velocity, setVelocity] = useState(1.5) // m/s walking speed

  const offset = useMemo(() => computeOffset(velocity), [velocity])
  const beta = velocity / C

  const chartData = useMemo(() => {
    return Array.from({ length: 60 }, (_, i) => {
      const v = (i + 1) * 0.5
      return {
        v: v.toFixed(1),
        offset: computeOffset(v),
      }
    })
  }, [])

  return (
    <div style={{ padding: 16, overflowY: 'auto', height: '100%', display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div>
        <div style={{ fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: '1rem', color: '#e6edf3' }}>
          Andromeda Paradox
        </div>
        <div style={{ fontSize: '0.65rem', color: '#7d8590', marginTop: 4, lineHeight: 1.7 }}>
          Two observers standing still relative to each other, moving at ±v,
          have "now" planes in Andromeda separated by Δt years.
        </div>
      </div>

      {/* Formula */}
      <div className="card" style={{ fontFamily: 'Space Mono, monospace', fontSize: '0.7rem', color: '#bc8cff', lineHeight: 1.8 }}>
        <div style={{ fontSize: '0.55rem', color: '#7d8590', marginBottom: 4, letterSpacing: '0.08em' }}>RELATIVISTIC SIMULTANEITY</div>
        Δt = γ · (v/c²) · d
        <div style={{ color: '#7d8590', fontSize: '0.6rem', marginTop: 4 }}>
          γ = 1/√(1-β²) &nbsp;·&nbsp; β = v/c &nbsp;·&nbsp; d = 2.537M ly
        </div>
      </div>

      {/* Velocity slider */}
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
          <label style={{ fontSize: '0.65rem', color: '#7d8590', letterSpacing: '0.08em' }}>OBSERVER VELOCITY</label>
          <span style={{ fontSize: '0.7rem', color: '#58a6ff' }}>{velocity.toFixed(1)} m/s</span>
        </div>
        <input
          type="range" min="0.1" max="30" step="0.1"
          value={velocity}
          onChange={(e) => setVelocity(parseFloat(e.target.value))}
          style={{ width: '100%', accentColor: '#bc8cff' }}
        />
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.55rem', color: 'rgba(255,255,255,0.2)', marginTop: 4 }}>
          <span>Stationary</span>
          <span>Walking (1.5)</span>
          <span>Running (5)</span>
          <span>Car (30)</span>
        </div>
      </div>

      {/* Result */}
      <div className="card" style={{ textAlign: 'center', padding: 20, borderColor: 'rgba(188,140,255,0.2)' }}>
        <div style={{ fontSize: '0.6rem', color: '#7d8590', letterSpacing: '0.1em', marginBottom: 8 }}>
          SIMULTANEITY OFFSET IN ANDROMEDA
        </div>
        <div style={{ fontSize: '2rem', fontFamily: 'Syne, sans-serif', fontWeight: 800, color: '#bc8cff' }}>
          {offset.toFixed(0)} years
        </div>
        <div style={{ fontSize: '0.65rem', color: '#7d8590', marginTop: 8, lineHeight: 1.6 }}>
          β = {beta.toExponential(3)} · γ ≈ 1.0000...
        </div>
      </div>

      {/* Interpretation */}
      <div className="card" style={{ fontSize: '0.7rem', lineHeight: 1.8, color: '#c9d1d9' }}>
        <div style={{ fontSize: '0.55rem', color: '#7d8590', letterSpacing: '0.08em', marginBottom: 8 }}>PENROSE INTERPRETATION</div>
        Two people walking past each other at {velocity.toFixed(1)} m/s have "now" slices in Andromeda
        separated by <span style={{ color: '#bc8cff' }}>{offset.toFixed(0)} years</span>.
        Both slices are equally valid under Special Relativity.
        <br /><br />
        This implies the <span style={{ color: '#58a6ff' }}>Block Universe</span>: past, present, and future
        coexist as a static 4D manifold. "Now" is an observer-dependent slice through it.
        A Type VII civilization could observe all slices simultaneously.
      </div>

      {/* Chart: offset vs velocity */}
      <div className="card">
        <div style={{ fontSize: '0.6rem', color: '#7d8590', marginBottom: 12, letterSpacing: '0.08em' }}>
          SIMULTANEITY OFFSET vs VELOCITY (m/s)
        </div>
        <ResponsiveContainer width="100%" height={150}>
          <LineChart data={chartData}>
            <XAxis dataKey="v" tick={{ fill: '#7d8590', fontSize: 9 }} axisLine={false} tickLine={false} interval={9} />
            <YAxis tick={{ fill: '#7d8590', fontSize: 9 }} axisLine={false} tickLine={false} />
            <Tooltip
              contentStyle={{ background: '#0d1117', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 6, fontSize: '0.7rem' }}
              formatter={(v: number) => [`${v.toFixed(0)} years`, 'Δt']}
            />
            <ReferenceLine x={velocity.toFixed(1)} stroke="rgba(188,140,255,0.5)" strokeDasharray="3 3" />
            <Line type="monotone" dataKey="offset" stroke="#bc8cff" strokeWidth={2} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div style={{ fontSize: '0.6rem', color: 'rgba(255,255,255,0.2)', textAlign: 'center', lineHeight: 1.6 }}>
        Based on Penrose & Rindler (1986) · Special Relativity (Einstein 1905)<br />
        No quantum gravity or GR corrections applied
      </div>
    </div>
  )
}
