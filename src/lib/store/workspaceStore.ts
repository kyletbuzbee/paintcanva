import { create } from 'zustand'
import { subscribeWithSelector } from 'zustand/middleware'

interface WorkspaceProfile {
  id: string
  name: string
  tools: string[]
  settings: {
    gridEnabled: boolean
    snapToGrid: boolean
    showGuides: boolean
    pixelGrid: boolean
    pressureSensitivity: boolean
    colorBlending: boolean
  }
}

interface WorkspaceState {
  currentProfile: WorkspaceProfile
  profiles: WorkspaceProfile[]
  
  switchProfile: (profileId: string) => void
  customizeProfile: (settings: Partial<WorkspaceProfile['settings']>) => void
  addProfile: (profile: Omit<WorkspaceProfile, 'id'>) => void
  removeProfile: (profileId: string) => void
}

const designerMode: WorkspaceProfile = {
  id: 'designer',
  name: 'Designer Mode',
  tools: ['select', 'rectangle', 'circle', 'text', 'image', 'brush', 'eraser', 'eyedropper'],
  settings: {
    gridEnabled: true,
    snapToGrid: true,
    showGuides: true,
    pixelGrid: false,
    pressureSensitivity: false,
    colorBlending: false
  }
}

const artistMode: WorkspaceProfile = {
  id: 'artist',
  name: 'Artist Mode',
  tools: ['select', 'brush', 'eraser', 'eyedropper'],
  settings: {
    gridEnabled: false,
    snapToGrid: false,
    showGuides: false,
    pixelGrid: true,
    pressureSensitivity: true,
    colorBlending: true
  }
}

const brandMode: WorkspaceProfile = {
  id: 'brand',
  name: 'Brand Mode',
  tools: ['select', 'rectangle', 'circle', 'text', 'image'],
  settings: {
    gridEnabled: true,
    snapToGrid: true,
    showGuides: true,
    pixelGrid: false,
    pressureSensitivity: false,
    colorBlending: false
  }
}

const developerMode: WorkspaceProfile = {
  id: 'developer',
  name: 'Developer Mode',
  tools: ['select', 'rectangle', 'circle', 'text', 'image'],
  settings: {
    gridEnabled: true,
    snapToGrid: true,
    showGuides: true,
    pixelGrid: false,
    pressureSensitivity: false,
    colorBlending: false
  }
}

export const useWorkspaceStore = create<WorkspaceState>()(
  subscribeWithSelector((set, get) => ({
    currentProfile: designerMode,
    profiles: [designerMode, artistMode, brandMode, developerMode],
    
    switchProfile: (profileId) => {
      const state = get()
      const profile = state.profiles.find(p => p.id === profileId)
      if (profile) {
        set((state) => ({ ...state, currentProfile: profile }))
      }
    },
    
    customizeProfile: (settings) => {
      set((state) => ({
        ...state,
        currentProfile: {
          ...state.currentProfile,
          settings: {
            ...state.currentProfile.settings,
            ...settings
          }
        }
      }))
    },
    
    addProfile: (profile) => {
      const newProfile = {
        ...profile,
        id: Math.random().toString(36).substr(2, 9)
      }
      
      set((state) => ({
        ...state,
        profiles: [...state.profiles, newProfile],
        currentProfile: newProfile
      }))
    },
    
    removeProfile: (profileId) => {
      set((state) => {
        const profiles = state.profiles.filter(p => p.id !== profileId)
        const currentProfile = profiles[0] || state.currentProfile
        
        return {
          ...state,
          profiles,
          currentProfile
        }
      })
    }
  }))
)