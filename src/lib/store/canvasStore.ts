import { create } from 'zustand'
import { subscribeWithSelector } from 'zustand/middleware'

// Layer types for Fabric.js objects
export type LayerType = 'rect' | 'circle' | 'line' | 'text' | 'path' | 'image'

export interface Layer {
  id: string
  name: string
  type: LayerType
  visible: boolean
  locked?: boolean
  opacity: number
  // Optional properties for UI display (actual values stored in Fabric.js objects)
  fill?: string
  stroke?: string
  strokeWidth?: number
  width?: number
  height?: number
  radius?: number
  x?: number
  y?: number
  rotation?: number
}

interface CanvasState {
  // Canvas properties
  width: number
  height: number
  backgroundColor: string

  // Tools
  currentTool: string
  brushSize: number
  brushColor: string
  fillColor: string

  // Layers
  layers: Layer[]
  selectedLayerId: string | null

  // Drawing state
  isDrawing: boolean
  drawingStartPoint: { x: number; y: number } | null

  // History
  history: HistoryEntry[]
  historyIndex: number

  // Actions
  setCanvasSize: (size: { width: number; height: number }) => void
  setCurrentTool: (tool: string) => void
  setBrushSize: (size: number) => void
  setBrushColor: (color: string) => void
  setFillColor: (color: string) => void
  setLayers: (layers: Layer[]) => void
  addLayer: (layer: Layer) => void
  updateLayer: (id: string, updates: Partial<Layer>) => void
  deleteLayer: (id: string) => void
  mergeDown: (topLayerId: string, bottomLayerId: string) => void
  setSelectedLayerId: (id: string | null) => void
  clearSelection: () => void
  addHistory: (action: string, layer?: Layer) => void
  undo: () => void
  redo: () => void
  startDrawing: (x: number, y: number) => void
  updateDrawing: (x: number, y: number) => void
  finishDrawing: () => void
}

interface HistoryEntry {
  action: string
  layer?: Layer
  timestamp: Date
}

export const useCanvasStore = create<CanvasState>()(
  subscribeWithSelector((set, get) => ({
    // Initial state
    width: 800,
    height: 600,
    backgroundColor: '#ffffff',
    currentTool: 'select',
    brushSize: 5,
    brushColor: '#000000',
    fillColor: 'transparent',
    layers: [],
    selectedLayerId: null,
    isDrawing: false,
    drawingStartPoint: null,
    history: [],
    historyIndex: -1,

    // Actions
    setCanvasSize: (size) => set((state) => ({ ...state, ...size })),

    setCurrentTool: (tool) => set((state) => ({ ...state, currentTool: tool })),

    setBrushSize: (size) => set((state) => ({ ...state, brushSize: size })),

    setBrushColor: (color) => set((state) => ({ ...state, brushColor: color })),

    setFillColor: (color) => set((state) => ({ ...state, fillColor: color })),

    setLayers: (layers) => set((state) => ({ ...state, layers })),

    addLayer: (layer) => {
      const state = get()
      const newLayers = [...state.layers, layer]
      set((state) => ({ ...state, layers: newLayers }))
      state.addHistory('add', layer)
    },

    updateLayer: (id, updates) => {
      const state = get()
      const newLayers = state.layers.map(layer =>
        layer.id === id ? { ...layer, ...updates } : layer
      ) as Layer[]
      set((state) => ({ ...state, layers: newLayers }))
      state.addHistory('modify', state.layers.find(l => l.id === id))
    },

    deleteLayer: (id) => {
      const state = get()
      const layerToDelete = state.layers.find(l => l.id === id)
      const newLayers = state.layers.filter(layer => layer.id !== id)
      set((state) => ({ ...state, layers: newLayers }))
      if (layerToDelete) {
        state.addHistory('remove', layerToDelete)
      }
    },

    mergeDown: (topLayerId, bottomLayerId) => {
      const state = get()
      const topIndex = state.layers.findIndex(l => l.id === topLayerId)
      const bottomIndex = state.layers.findIndex(l => l.id === bottomLayerId)

      if (topIndex === -1 || bottomIndex === -1 || topIndex !== bottomIndex + 1) return

      const topLayer = state.layers[topIndex]
      const bottomLayer = state.layers[bottomIndex]

      // Create merged layer
      const mergedLayer: Layer = {
        ...bottomLayer,
        id: bottomLayer.id,
        name: `Merged: ${topLayer.name} & ${bottomLayer.name}`,
      }

      // Remove top layer, keep bottom as merged
      const newLayers = [...state.layers]
      newLayers.splice(topIndex, 1) // Remove top layer
      newLayers[bottomIndex] = mergedLayer // Update bottom layer

      set((state) => ({ ...state, layers: newLayers, selectedLayerId: mergedLayer.id }))
      state.addHistory('merge', mergedLayer)
    },

    setSelectedLayerId: (id) => set((state) => ({ ...state, selectedLayerId: id })),

    clearSelection: () => set((state) => ({ ...state, selectedLayerId: null })),

    addHistory: (action, layer) => {
      const state = get()
      const newEntry: HistoryEntry = {
        action,
        layer,
        timestamp: new Date()
      }

      // Remove future history if we're not at the end
      const newHistory = state.history.slice(0, state.historyIndex + 1)
      newHistory.push(newEntry)

      set((state) => ({
        ...state,
        history: newHistory,
        historyIndex: newHistory.length - 1
      }))
    },

    undo: () => {
      const state = get()
      if (state.historyIndex >= 0) {
        const entry = state.history[state.historyIndex]

        // Implement undo logic based on action type
        switch (entry.action) {
          case 'add':
            if (entry.layer) {
              state.deleteLayer(entry.layer.id)
            }
            break
          case 'modify':
            // Restore previous state (would need to store previous state)
            break
          case 'remove':
            if (entry.layer) {
              state.addLayer(entry.layer)
            }
            break
        }

        set((state) => ({
          ...state,
          historyIndex: state.historyIndex - 1
        }))
      }
    },

    redo: () => {
      const state = get()
      if (state.historyIndex < state.history.length - 1) {
        const entry = state.history[state.historyIndex + 1]

        // Implement redo logic based on action type
        switch (entry.action) {
          case 'add':
            if (entry.layer) {
              state.addLayer(entry.layer)
            }
            break
          case 'modify':
            // Restore modified state
            break
          case 'remove':
            if (entry.layer) {
              state.deleteLayer(entry.layer.id)
            }
            break
        }

        set((state) => ({
          ...state,
          historyIndex: state.historyIndex + 1
        }))
      }
    },

    startDrawing: (x, y) => set((state) => ({
      ...state,
      isDrawing: true,
      drawingStartPoint: { x, y }
    })),

    updateDrawing: (x, y) => {
      const state = get()
      if (!state.isDrawing || !state.drawingStartPoint) return

      const { drawingStartPoint } = state
      const width = x - drawingStartPoint.x
      const height = y - drawingStartPoint.y

      // Update the last layer if it's being drawn
      if (state.layers.length > 0) {
        const lastLayer = state.layers[state.layers.length - 1]
        if (lastLayer.type === 'rect') {
          state.updateLayer(lastLayer.id, {
            width: Math.abs(width),
            height: Math.abs(height),
            x: width > 0 ? drawingStartPoint.x : x,
            y: height > 0 ? drawingStartPoint.y : y
          })
        }
      }
    },

    finishDrawing: () => set((state) => ({
      ...state,
      isDrawing: false,
      drawingStartPoint: null
    }))
  }))
)