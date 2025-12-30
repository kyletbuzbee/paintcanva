import { create } from 'zustand'
import { subscribeWithSelector } from 'zustand/middleware'
import { removeBackground } from '@imgly/background-removal'

// Layer types for Fabric.js objects
export type LayerType = 'rect' | 'circle' | 'line' | 'text' | 'path' | 'image' | 'eraser'

export interface Layer {
  id: string
  name: string
  type: LayerType
  visible: boolean
  locked?: boolean
  opacity: number
  // Optional properties for UI display
  fill?: string
  stroke?: string
  strokeWidth?: number
  width?: number
  height?: number
  radius?: number
  x?: number
  y?: number
  rotation?: number
  src?: string // For image layers
  text?: string // For text layers
  fontSize?: number // For text layers
  fontFamily?: string // For text layers
  textAlign?: 'left' | 'center' | 'right' // For text layers
  lineHeight?: number // For text layers
  fontWeight?: 'normal' | 'bold' | 'lighter' // For text layers
  fontStyle?: 'normal' | 'italic' // For text layers
  textDecoration?: 'none' | 'underline' | 'line-through' // For text layers
  blendMode?: 'normal' | 'multiply' | 'screen' | 'overlay' | 'darken' | 'lighten' // For all layers
  effects?: Effect[] // For all layers
  mask?: Layer // For layer masking
}

export interface Effect {
  id: string
  type: 'blur' | 'shadow' | 'glow' | 'grayscale' | 'sepia'
  enabled: boolean
  options: Record<string, any>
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

  // History
  history: HistoryEntry[]
  historyIndex: number


  // Actions
  exportCanvas: (format: 'png' | 'jpeg' | 'svg') => void;
  setLayers: (layers: Layer[]) => void;
  addLayer: (layer: Partial<Layer>) => void;
  updateLayer: (id: string, updates: Partial<Layer>) => void;
  deleteLayer: (id: string) => void;
  duplicateLayer: (layerId: string) => void;
  moveLayer: (fromIndex: number, toIndex: number) => void;
  mergeDown: (topLayerId: string, bottomLayerId: string) => void;
  setSelectedLayerId: (id: string | null) => void;
  setCurrentTool: (tool: string) => void;
  setBrushSize: (size: number) => void;
  setBrushColor: (color: string) => void;
  setFillColor: (color: string) => void;
  clearSelection: () => void;
  undo: () => void;
  redo: () => void;
  removeLayerBackground: (layerId: string) => Promise<void>
  addHistory: (entry: Omit<HistoryEntry, 'timestamp'>) => void
}

interface HistoryEntry {
  action: 'add' | 'remove' | 'modify' | 'reorder'
  layerBefore?: Layer | Layer[]
  layerAfter?: Layer | Layer[]
  timestamp: Date
}

// Helper to generate a unique name
const generateLayerName = (baseName: string, layers: Layer[]) => {
    const existingNames = new Set(layers.map(l => l.name));
    let counter = (baseName.match(/\d+$/)?.[0] || 1) as number;
    let name = `${baseName} ${counter}`;
    while (existingNames.has(name)) {
      counter++;
      name = `${baseName.replace(/\s\d+$/, '')} ${counter}`;
    }
    return name;
};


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
    history: [],
    historyIndex: -1,

    // Internal helper for history
    addHistory: (entry: Omit<HistoryEntry, 'timestamp'>) => {
      const state = get()
      const newHistory = state.history.slice(0, state.historyIndex + 1)
      newHistory.push({ ...entry, timestamp: new Date() })
      set({ history: newHistory, historyIndex: newHistory.length - 1 })
    },

    // Actions
    exportCanvas: () => {
      // This will be implemented in the CanvasBoard component
      // as it needs access to the Fabric.js canvas instance.
      console.warn('exportCanvas is not implemented yet. It should be triggered on the component level.');
    },
    setLayers: (layers) => set({ layers }),

    addLayer: (layerData) => {
      const { layers } = get();
      let newId = '';
      do {
        newId = Math.random().toString(36).substr(2, 9);
      } while (layers.some(l => l.id === newId));

      const newLayer: Layer = {
        id: newId,
        name: layerData.name || generateLayerName('Layer', layers),
        type: 'rect',
        visible: true,
        opacity: 1,
        x: 50,
        y: 50,
        width: 100,
        height: 100,
        fill: '#cccccc',
        ...layerData,
      }
      set(state => ({ layers: [...state.layers, newLayer] }))
      get().addHistory({ action: 'add', layerAfter: newLayer })
      set({ selectedLayerId: newLayer.id });
    },

    updateLayer: (id, updates) => {
      const layerBefore = get().layers.find(l => l.id === id)
      if (!layerBefore) return

      const layerAfter = { ...layerBefore, ...updates }
      set(state => ({
        layers: state.layers.map(l => l.id === id ? layerAfter : l)
      }))

      get().addHistory({ action: 'modify', layerBefore, layerAfter })
    },

    deleteLayer: (id) => {
      const layerBefore = get().layers.find(l => l.id === id)
      if (!layerBefore) return

      set(state => ({
        layers: state.layers.filter(layer => layer.id !== id),
        selectedLayerId: get().selectedLayerId === id ? null : get().selectedLayerId
      }))
      get().addHistory({ action: 'remove', layerBefore })
    },

    duplicateLayer: (layerId) => {
        const { layers, addLayer } = get();
        const originalLayer = layers.find(l => l.id === layerId);
        if (!originalLayer) return;

        const newLayerData = {
            ...originalLayer,
            id: undefined, // addLayer will create a new one
            name: generateLayerName(`${originalLayer.name} Copy`, layers),
            x: (originalLayer.x || 0) + 10,
            y: (originalLayer.y || 0) + 10,
        };
        addLayer(newLayerData);
    },

    moveLayer: (fromIndex: number, toIndex: number) => {
        set(state => {
            const newLayers = [...state.layers];
            const [movedLayer] = newLayers.splice(fromIndex, 1);
            newLayers.splice(toIndex, 0, movedLayer);
            return { layers: newLayers };
        });
        // Note: Adding history for reordering can be complex; skipping for now.
    },

    mergeDown: (topLayerId, bottomLayerId) => {
        set(state => {
            const topLayer = state.layers.find(l => l.id === topLayerId);
            const bottomLayer = state.layers.find(l => l.id === bottomLayerId);

            if (!topLayer || !bottomLayer) {
                console.error("Could not find layers for merging.", { topLayerId, bottomLayerId });
                return state;
            }

            const newLayers = state.layers
                .map(l => {
                    if (l.id === bottomLayerId) {
                        // Merge specified properties from top layer into bottom layer
                        return {
                            ...l,
                            type: topLayer.type,
                            fill: topLayer.fill,
                            stroke: topLayer.stroke,
                        };
                    }
                    return l;
                })
                .filter(l => l.id !== topLayerId); // Remove top layer

            console.log(`Merged layer ${topLayerId} into ${bottomLayerId}.`);

            return { layers: newLayers, selectedLayerId: bottomLayerId };
        });
    },

    setSelectedLayerId: (id) => set({ selectedLayerId: id }),

    setCurrentTool: (tool) => set({ currentTool: tool }),

    setBrushSize: (size) => set({ brushSize: size }),

    setBrushColor: (color) => set({ brushColor: color }),

    setFillColor: (color) => set({ fillColor: color }),

    clearSelection: () => set({ selectedLayerId: null }),

    undo: () => {
      const { history, historyIndex, layers } = get()
      if (historyIndex < 0) return

      const entry = history[historyIndex]

      switch (entry.action) {
        case 'add':
          set({ layers: layers.filter(l => l.id !== (entry.layerAfter as Layer)!.id) })
          break;
        case 'remove':
          set({ layers: [...layers, entry.layerBefore as Layer] })
          break;
        case 'modify':
          set({ layers: layers.map(l => l.id === (entry.layerBefore as Layer)!.id ? (entry.layerBefore as Layer) : l) })
          break;
      }

      set({ historyIndex: historyIndex - 1 })
    },

    redo: () => {
      const { history, historyIndex, layers } = get()
      if (historyIndex >= history.length - 1) return

      const newHistoryIndex = historyIndex + 1;
      const entry = history[newHistoryIndex]

      switch (entry.action) {
        case 'add':
          set({ layers: [...layers, entry.layerAfter as Layer] })
          break;
        case 'remove':
           set({ layers: layers.filter(l => l.id !== (entry.layerBefore as Layer)!.id) })
          break;
        case 'modify':
          set({ layers: layers.map(l => l.id === (entry.layerAfter as Layer)!.id ? (entry.layerAfter as Layer) : l) })
          break;
      }

      set({ historyIndex: newHistoryIndex })
    },

    removeLayerBackground: async (layerId: string) => {
      const { layers, updateLayer } = get()
      const layer = layers.find(l => l.id === layerId)

      if (!layer || layer.type !== 'image' || !layer.src) {
        console.error("Background removal requires an image layer with a src.");
        return;
      }

      try {
        const blob = await (await fetch(layer.src)).blob()
        const resultBlob = await removeBackground(blob)
        const newSrc = URL.createObjectURL(resultBlob)
        updateLayer(layerId, { src: newSrc })
      } catch (error) {
        console.error("Failed to remove background:", error)
      }
    },
  }))
)