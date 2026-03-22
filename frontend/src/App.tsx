import { useStore } from './store'
import GalaxyMap from './components/GalaxyMap'
import CivPanel from './components/CivPanel'
import SimulatorPanel from './components/SimulatorPanel'
import FermiPanel from './components/FermiPanel'
import AndromedaPanel from './components/AndromedaPanel'

const TABS = [
  { id: 'galaxy', label: '🌌 Galaxy', desc: '3D Map' },
  { id: 'simulator', label: '⚡ Simulate', desc: 'New Civilization' },
  { id: 'fermi', label: '📡 Drake', desc: 'Equation' },
  { id: 'andromeda', label: '🕰 Andromeda', desc: 'Paradox' },
] as const

export default function App() {
  const { activeTab, setActiveTab } = useStore()

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', overflow: 'hidden' }}>

      {/* Top bar */}
      <header style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 20px',
        height: 52,
        borderBottom: '1px solid rgba(255,255,255,0.07)',
        background: 'rgba(3,7,18,0.95)',
        backdropFilter: 'blur(8px)',
        flexShrink: 0,
        zIndex: 10,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{
            fontFamily: 'Syne, sans-serif',
            fontWeight: 800,
            fontSize: '1.1rem',
            color: '#e6edf3',
            letterSpacing: '-0.02em',
          }}>
            FERMI<span style={{ color: '#58a6ff' }}>PARADOX</span>
          </div>
          <span style={{
            fontSize: '0.55rem',
            color: '#7d8590',
            background: 'rgba(255,255,255,0.05)',
            border: '1px solid rgba(255,255,255,0.07)',
            padding: '2px 6px',
            borderRadius: 4,
            letterSpacing: '0.05em',
          }}>
            v0.1.0 · Rust + React
          </span>
        </div>

        {/* Tabs */}
        <nav style={{ display: 'flex', gap: 4 }}>
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                padding: '5px 14px',
                borderRadius: 6,
                fontSize: '0.7rem',
                fontFamily: 'Space Mono, monospace',
                background: activeTab === tab.id ? 'rgba(88,166,255,0.15)' : 'transparent',
                border: activeTab === tab.id ? '1px solid rgba(88,166,255,0.3)' : '1px solid transparent',
                color: activeTab === tab.id ? '#58a6ff' : '#7d8590',
                transition: 'all 0.15s',
              }}
            >
              {tab.label}
            </button>
          ))}
        </nav>

        <div style={{ fontSize: '0.6rem', color: '#7d8590', fontFamily: 'Space Mono, monospace' }}>
          "Where is everybody?"
        </div>
      </header>

      {/* Main content */}
      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>

        {/* Left panel — always shown on galaxy tab */}
        {activeTab === 'galaxy' && (
          <>
            {/* 3D Galaxy */}
            <div style={{ flex: 1, position: 'relative' }}>
              <GalaxyMap />
            </div>

            {/* Right sidebar — civ detail */}
            <div style={{
              width: 320,
              borderLeft: '1px solid rgba(255,255,255,0.07)',
              background: 'var(--bg-2)',
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column',
            }}>
              <CivPanel />
            </div>
          </>
        )}

        {/* Simulator tab */}
        {activeTab === 'simulator' && (
          <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
            <div style={{
              width: 380,
              borderRight: '1px solid rgba(255,255,255,0.07)',
              background: 'var(--bg-2)',
              overflow: 'hidden',
            }}>
              <SimulatorPanel />
            </div>
            <div style={{ flex: 1, overflow: 'hidden' }}>
              <CivPanel />
            </div>
          </div>
        )}

        {/* Fermi tab */}
        {activeTab === 'fermi' && (
          <div style={{ flex: 1, overflow: 'hidden' }}>
            <FermiPanel />
          </div>
        )}

        {/* Andromeda tab */}
        {activeTab === 'andromeda' && (
          <div style={{ flex: 1, overflow: 'hidden' }}>
            <AndromedaPanel />
          </div>
        )}
      </div>

      {/* Footer */}
      <footer style={{
        height: 28,
        borderTop: '1px solid rgba(255,255,255,0.05)',
        display: 'flex',
        alignItems: 'center',
        padding: '0 16px',
        gap: 16,
        flexShrink: 0,
      }}>
        <span style={{ fontSize: '0.55rem', color: 'rgba(255,255,255,0.15)', fontFamily: 'Space Mono, monospace' }}>
          Physics: Rust engine · Stellar evolution · Drake Equation · Relativistic simultaneity · Dyson detectability
        </span>
        <span style={{ fontSize: '0.55rem', color: 'rgba(255,255,255,0.1)', marginLeft: 'auto' }}>
          github.com/epeles/FermiParadox
        </span>
      </footer>
    </div>
  )
}
