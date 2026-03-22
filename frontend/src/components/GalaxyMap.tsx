import { useRef, useMemo, useEffect } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { OrbitControls, Stars } from '@react-three/drei'
import * as THREE from 'three'
import { useStore, Civilization } from '../store'

// ─── Civilization Point ───────────────────────────────────────────────────────

function CivPoint({ civ, onClick }: { civ: Civilization; onClick: () => void }) {
  const meshRef = useRef<THREE.Mesh>(null)
  const selected = useStore((s) => s.selectedCiv?.id === civ.id)

  const color = useMemo(() => {
    const k = civ.current.kardashev_type
    if (civ.current.state === 'Collapsed') return '#ff4444'
    if (k >= 3.0) return '#bc8cff'
    if (k >= 2.0) return '#58a6ff'
    if (k >= 1.0) return '#3fb950'
    return '#d29922'
  }, [civ])

  // Scale down galaxy coords for Three.js scene (1 unit = 1000 ly)
  const pos: [number, number, number] = [
    civ.coords.x_ly / 5000,
    civ.coords.z_ly / 5000,
    civ.coords.y_ly / 5000,
  ]

  useFrame(({ clock }) => {
    if (meshRef.current && selected) {
      meshRef.current.scale.setScalar(1 + 0.3 * Math.sin(clock.elapsedTime * 4))
    }
  })

  const size = 0.04 + civ.current.kardashev_type * 0.015

  return (
    <mesh ref={meshRef} position={pos} onClick={onClick}>
      <sphereGeometry args={[size, 8, 8]} />
      <meshBasicMaterial color={color} />
      {selected && (
        <mesh>
          <sphereGeometry args={[size * 2.5, 12, 12]} />
          <meshBasicMaterial color={color} transparent opacity={0.2} />
        </mesh>
      )}
    </mesh>
  )
}

// ─── Galactic Spiral Arms ─────────────────────────────────────────────────────

function GalacticPlane() {
  const points = useMemo(() => {
    const pts: THREE.Vector3[] = []
    const arms = 4
    for (let arm = 0; arm < arms; arm++) {
      const offset = (arm / arms) * Math.PI * 2
      for (let i = 0; i < 400; i++) {
        const t = i / 400
        const r = t * 10
        const theta = t * Math.PI * 6 + offset
        const spread = t * 0.3
        const x = r * Math.cos(theta) + (Math.random() - 0.5) * spread
        const z = r * Math.sin(theta) + (Math.random() - 0.5) * spread
        const y = (Math.random() - 0.5) * 0.1
        pts.push(new THREE.Vector3(x, y, z))
      }
    }
    return pts
  }, [])

  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry()
    const positions = new Float32Array(points.length * 3)
    points.forEach((p, i) => {
      positions[i * 3] = p.x
      positions[i * 3 + 1] = p.y
      positions[i * 3 + 2] = p.z
    })
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    return geo
  }, [points])

  return (
    <points geometry={geometry}>
      <pointsMaterial color="#334466" size={0.02} transparent opacity={0.5} />
    </points>
  )
}

// ─── Earth Marker ─────────────────────────────────────────────────────────────

function EarthMarker() {
  const meshRef = useRef<THREE.Mesh>(null)

  useFrame(({ clock }) => {
    if (meshRef.current) {
      meshRef.current.rotation.y = clock.elapsedTime * 0.5
    }
  })

  return (
    <mesh ref={meshRef} position={[0, 0, 1.6]}>
      <sphereGeometry args={[0.08, 16, 16]} />
      <meshBasicMaterial color="#3399ff" />
      <mesh>
        <sphereGeometry args={[0.15, 12, 12]} />
        <meshBasicMaterial color="#3399ff" transparent opacity={0.1} wireframe />
      </mesh>
    </mesh>
  )
}

// ─── Camera Controls ──────────────────────────────────────────────────────────

function CameraSetup() {
  const { camera } = useThree()
  useEffect(() => {
    camera.position.set(0, 12, 8)
    camera.lookAt(0, 0, 0)
  }, [camera])
  return null
}

// ─── Main Galaxy Map ──────────────────────────────────────────────────────────

export default function GalaxyMap() {
  const { civilizations, setSelectedCiv, fetchGalaxy, galaxyLoaded } = useStore()

  useEffect(() => {
    if (!galaxyLoaded) fetchGalaxy()
  }, [])

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative' }}>
      <Canvas>
        <CameraSetup />
        <OrbitControls enablePan enableZoom enableRotate autoRotate autoRotateSpeed={0.2} />
        <Stars radius={200} depth={50} count={8000} factor={3} saturation={0} fade />
        <GalacticPlane />
        <EarthMarker />
        {civilizations.map((civ) => (
          <CivPoint
            key={civ.id}
            civ={civ}
            onClick={() => setSelectedCiv(civ)}
          />
        ))}
        <ambientLight intensity={0.3} />
      </Canvas>

      {/* Legend */}
      <div style={{
        position: 'absolute',
        bottom: 16,
        left: 16,
        display: 'flex',
        flexDirection: 'column',
        gap: 6,
        background: 'rgba(3,7,18,0.8)',
        border: '1px solid rgba(255,255,255,0.07)',
        borderRadius: 8,
        padding: '12px 16px',
        fontSize: '0.7rem',
        fontFamily: 'Space Mono, monospace',
        color: '#7d8590',
      }}>
        <div style={{ color: '#e6edf3', marginBottom: 4, fontWeight: 700 }}>LEGEND</div>
        {[
          { color: '#d29922', label: 'Type I — Planetary' },
          { color: '#3fb950', label: 'Type II — Stellar' },
          { color: '#58a6ff', label: 'Type III — Galactic' },
          { color: '#bc8cff', label: 'Type III+ — Transcended' },
          { color: '#ff4444', label: 'Collapsed' },
          { color: '#3399ff', label: '◉ Earth' },
        ].map(({ color, label }) => (
          <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ width: 8, height: 8, borderRadius: '50%', background: color }} />
            <span>{label}</span>
          </div>
        ))}
      </div>

      <div style={{
        position: 'absolute',
        top: 16,
        left: '50%',
        transform: 'translateX(-50%)',
        color: 'rgba(255,255,255,0.3)',
        fontSize: '0.65rem',
        fontFamily: 'Space Mono, monospace',
        letterSpacing: '0.1em',
      }}>
        MILKY WAY — {civilizations.length} CIVILIZATIONS SIMULATED
      </div>
    </div>
  )
}
