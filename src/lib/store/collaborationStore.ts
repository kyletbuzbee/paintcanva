import { create } from 'zustand'
import { subscribeWithSelector } from 'zustand/middleware'

interface Collaborator {
  id: string
  name: string
  color: string
  cursor: { x: number; y: number }
}

interface CollaborationState {
  isCollaborating: boolean
  roomId: string | null
  collaborators: Collaborator[]
  currentUser: Collaborator | null
  
  // Actions
  startCollaboration: (roomId: string) => void
  stopCollaboration: () => void
  setCollaborators: (collaborators: Collaborator[]) => void
  updateCurrentUser: (updates: Partial<Collaborator>) => void
  addCollaborator: (collaborator: Collaborator) => void
  removeCollaborator: (collaboratorId: string) => void
  updateCollaboratorCursor: (collaboratorId: string, cursor: { x: number; y: number }) => void
}

export const useCollaborationStore = create<CollaborationState>()(
  subscribeWithSelector((set, get) => ({
    isCollaborating: false,
    roomId: null,
    collaborators: [],
    currentUser: null,
    
    startCollaboration: (roomId) => {
      set((state) => ({
        ...state,
        isCollaborating: true,
        roomId,
        currentUser: {
          id: `user_${Math.random().toString(36).substr(2, 9)}`,
          name: `User ${Math.floor(Math.random() * 1000)}`,
          color: `hsl(${Math.floor(Math.random() * 360)}, 70%, 50%)`,
          cursor: { x: 0, y: 0 }
        }
      }))
    },
    
    stopCollaboration: () => {
      set((state) => ({
        ...state,
        isCollaborating: false,
        roomId: null,
        collaborators: [],
        currentUser: null
      }))
    },
    
    setCollaborators: (collaborators) => {
      set((state) => ({
        ...state,
        collaborators
      }))
    },
    
    updateCurrentUser: (updates) => {
      set((state) => ({
        ...state,
        currentUser: state.currentUser ? { ...state.currentUser, ...updates } : null
      }))
    },
    
    addCollaborator: (collaborator) => {
      set((state) => ({
        ...state,
        collaborators: [...state.collaborators, collaborator]
      }))
    },
    
    removeCollaborator: (collaboratorId) => {
      set((state) => ({
        ...state,
        collaborators: state.collaborators.filter(c => c.id !== collaboratorId)
      }))
    },
    
    updateCollaboratorCursor: (collaboratorId, cursor) => {
      set((state) => ({
        ...state,
        collaborators: state.collaborators.map(c => 
          c.id === collaboratorId ? { ...c, cursor } : c
        )
      }))
    }
  }))
)