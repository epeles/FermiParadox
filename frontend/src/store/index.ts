import { create } from 'zustand'
import axios from 'axios'

export interface CivilizationSnapshot {
  age_years: number
  kardashev_type: number
  power_watts: number
  state: string
  population: number
  tech_level: number
}

export interface DysonSignature {
  has_ir_excess: boolean
  ir_excess_ratio: number
  peak_wavelength_um: number
  detectable_ly: number
  jwst_detectable: boolean
}

export interface GalacticCoords {
  x_ly: number
  y_ly: number
  z_ly: number
}

export interface Civilization {
  id: string
  name: string
  star: {
    class: string
    mass_solar: number
    age_gyr: number
    metallicity: number
  }
  coords: GalacticCoords
  history: CivilizationSnapshot[]
  current: CivilizationSnapshot
  dyson_signature: DysonSignature
  collapse_cause: string | null
  ai_narrative_prompt: string
}

export interface DrakeResult {
  n_communicating: number
  avg_separation_ly: number
  great_filter_probability: number
  filter_location: string
}

export interface NarrativeResult {
  civilization_id: string
  narrative: string
  loading: boolean
}

interface AppState {
  activeTab: 'galaxy' | 'simulator' | 'fermi' | 'andromeda'
  setActiveTab: (tab: AppState['activeTab']) => void

  civilizations: Civilization[]
  selectedCiv: Civilization | null
  setSelectedCiv: (civ: Civilization | null) => void

  simulating: boolean
  simulate: (params?: Partial<SimParams>) => Promise<void>

  narratives: Record<string, NarrativeResult>
  generateNarrative: (civ: Civilization, apiKey: string) => Promise<void>

  drakeResult: DrakeResult | null
  fetchDrakeAnalysis: (params?: Partial<DrakeParams>) => Promise<void>

  galaxyLoaded: boolean
  fetchGalaxy: () => Promise<void>
}

export interface SimParams {
  stellar_mass?: number
  stellar_age_gyr?: number
  metallicity?: number
  galaxy_position?: string
  simulation_years?: number
}

export interface DrakeParams {
  r_star: number
  f_p: number
  n_e: number
  f_l: number
  f_i: number
  f_c: number
  l_years: number
}

const API = import.meta.env.VITE_API_URL || 'http://localhost:8080'

export const useStore = create<AppState>((set, get) => ({
  activeTab: 'galaxy',
  setActiveTab: (tab) => set({ activeTab: tab }),

  civilizations: [],
  selectedCiv: null,
  setSelectedCiv: (civ) => set({ selectedCiv: civ }),

  simulating: false,
  simulate: async (params = {}) => {
    set({ simulating: true })
    try {
      const res = await axios.post(`${API}/api/simulate`, params)
      const civ: Civilization = res.data
      set((s) => ({
        civilizations: [...s.civilizations, civ],
        selectedCiv: civ,
        simulating: false,
      }))
    } catch (e) {
      console.error('Simulation failed:', e)
      set({ simulating: false })
    }
  },

  narratives: {},
  generateNarrative: async (civ: Civilization, apiKey: string) => {
    set((s) => ({
      narratives: {
        ...s.narratives,
        [civ.id]: { civilization_id: civ.id, narrative: '', loading: true },
      },
    }))

    try {
      const res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': apiKey,
          'anthropic-version': '2023-06-01',
        },
        body: JSON.stringify({
          model: 'claude-opus-4-20250514',
          max_tokens: 600,
          messages: [{ role: 'user', content: civ.ai_narrative_prompt }],
        }),
      })

      const data = await res.json()
      const text = data.content?.[0]?.text || 'Narrative unavailable.'

      set((s) => ({
        narratives: {
          ...s.narratives,
          [civ.id]: { civilization_id: civ.id, narrative: text, loading: false },
        },
      }))
    } catch (e) {
      console.error('Narrative generation failed:', e)
      set((s) => ({
        narratives: {
          ...s.narratives,
          [civ.id]: { civilization_id: civ.id, narrative: 'Error generating narrative.', loading: false },
        },
      }))
    }
  },

  drakeResult: null,
  fetchDrakeAnalysis: async (params = {}) => {
    try {
      const res = await axios.post(`${API}/api/fermi-analysis`, params)
      set({ drakeResult: res.data.result })
    } catch (e) {
      console.error('Drake analysis failed:', e)
    }
  },

  galaxyLoaded: false,
  fetchGalaxy: async () => {
    try {
      const res = await axios.get(`${API}/api/galaxy`)
      set({ civilizations: res.data.civilizations, galaxyLoaded: true })
    } catch (e) {
      // Backend not running — generate demo data
      set({ galaxyLoaded: true })
    }
  },
}))
