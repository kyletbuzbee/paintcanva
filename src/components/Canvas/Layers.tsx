import React, { useState, useCallback, useMemo } from 'react'
import { fabric } from 'fabric'
import {
  Layers as LayersIcon,
  Eye,
  EyeOff,
  Lock,
  Unlock,
  Trash2,
  Plus,
  ArrowUp,
  ArrowDown,
  Copy,
  Combine,
  MoreVertical,
  Move
} from 'lucide-react'
import { useCanvasStore, Layer } from '../../lib/store/canvasStore'
import { useCanvasRef } from '../../lib/canvasContext'

// --- Layer Item Component ---

interface LayerItemProps {
  layer: Layer
  isSelected: boolean
  onSelect: (id: string) => void
  onToggleVisibility: (id: string, e: React.MouseEvent) => void
  onToggleLock: (id: string, e: React.MouseEvent) => void
  onDelete: (id: string, e: React.MouseEvent) => void
}

function LayerItem({
  layer,
  isSelected,
  onSelect,
  onToggleVisibility,
  onToggleLock,
  onDelete
}: LayerItemProps) {
  const layerTypeColors = {
    rect: 'bg-blue-500',
    circle: 'bg-green-500',
    line: 'bg-purple-500',
    text: 'bg-yellow-500',
    path: 'bg-red-500',
    image: 'bg-indigo-500'
  }

  return (
    <div
      onClick={() => onSelect(layer.id)}
      className={`
        group flex items-center justify-between p-3 rounded-lg border cursor-pointer transition-all
        ${isSelected
          ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
          : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-750'}
      `}
    >
      <div className="flex items-center space-x-3 flex-1 overflow-hidden">
        {/* Layer Type Indicator */}
        <div
          className={`w-3 h-3 rounded-full flex-shrink-0 ${layerTypeColors[layer.type] || 'bg-gray-400'}`}
          title={layer.type}
        />

        {/* Layer Name & Details */}
        <div className="flex-1 min-w-0">
          <span className={`text-sm font-medium truncate block ${isSelected ? 'text-blue-700 dark:text-blue-300' : 'text-gray-900 dark:text-white'}`}>
            {layer.name}
          </span>
          <span className="text-xs text-gray-500 dark:text-gray-400 capitalize flex items-center gap-2">
            {layer.type} • {Math.round(layer.opacity * 100)}% Opacity
          </span>
        </div>
      </div>

      {/* Quick Actions (Visible on hover or if status is non-default) */}
      <div className="flex items-center space-x-1 ml-2">
        <button
          onClick={(e) => onToggleVisibility(layer.id, e)}
          className={`p-1.5 rounded-md transition-colors ${!layer.visible ? 'text-gray-400 bg-gray-100 dark:bg-gray-700' : 'text-gray-400 hover:text-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700 opacity-0 group-hover:opacity-100'}`}
          title={layer.visible ? "Hide layer" : "Show layer"}
        >
          {layer.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
        </button>

        <button
          onClick={(e) => onToggleLock(layer.id, e)}
          className={`p-1.5 rounded-md transition-colors ${layer.locked ? 'text-red-400 bg-red-50 dark:bg-red-900/20' : 'text-gray-400 hover:text-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700 opacity-0 group-hover:opacity-100'}`}
          title={layer.locked ? "Unlock layer" : "Lock layer"}
        >
          {layer.locked ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
        </button>

        <button
          onClick={(e) => onDelete(layer.id, e)}
          className="p-1.5 rounded-md text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 opacity-0 group-hover:opacity-100 transition-colors"
          title="Delete layer"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  )
}

// --- Action Sections ---

interface LayerActionsProps {
  hasSelection: boolean
  isTopLayer: boolean
  isBottomLayer: boolean
  onMergeDown: () => void
  onDuplicate: () => void
  onMoveUp: () => void
  onMoveDown: () => void
}

function LayerActionsSection({
  hasSelection,
  isTopLayer,
  isBottomLayer,
  onMergeDown,
  onDuplicate,
  onMoveUp,
  onMoveDown
}: LayerActionsProps) {
  return (
    <div className="border-t border-gray-200 dark:border-gray-700 mt-4 pt-4">
      <h4 className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-3">
        Actions
      </h4>
      <div className="grid grid-cols-4 gap-2">
        <button
          onClick={onMergeDown}
          disabled={!hasSelection || isBottomLayer}
          className="flex flex-col items-center justify-center p-2 rounded-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-750 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
          title="Merge Down"
        >
          <Combine className="w-4 h-4 mb-1 text-gray-600 dark:text-gray-300" />
          <span className="text-[10px] text-gray-500">Merge</span>
        </button>

        <button
          onClick={onDuplicate}
          disabled={!hasSelection}
          className="flex flex-col items-center justify-center p-2 rounded-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-750 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
          title="Duplicate Layer"
        >
          <Copy className="w-4 h-4 mb-1 text-gray-600 dark:text-gray-300" />
          <span className="text-[10px] text-gray-500">Clone</span>
        </button>

        <button
          onClick={onMoveUp}
          disabled={!hasSelection || isTopLayer}
          className="flex flex-col items-center justify-center p-2 rounded-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-750 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
          title="Move Up"
        >
          <ArrowUp className="w-4 h-4 mb-1 text-gray-600 dark:text-gray-300" />
          <span className="text-[10px] text-gray-500">Up</span>
        </button>

        <button
          onClick={onMoveDown}
          disabled={!hasSelection || isBottomLayer}
          className="flex flex-col items-center justify-center p-2 rounded-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-750 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
          title="Move Down"
        >
          <ArrowDown className="w-4 h-4 mb-1 text-gray-600 dark:text-gray-300" />
          <span className="text-[10px] text-gray-500">Down</span>
        </button>
      </div>
    </div>
  )
}

// --- Main Component ---

export const Layers = () => {
  const canvasRef = useCanvasRef()
  const {
    layers,
    selectedLayerId,
    setSelectedLayerId,
    updateLayer,
    deleteLayer,
    addLayer,
    mergeDown
  } = useCanvasStore()

  // Helpers
  const generateLayerId = () => `layer_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`

  const generateLayerName = useCallback((baseName: string, currentLayers: Layer[]) => {
    const existingNames = new Set(currentLayers.map(l => l.name))
    let counter = 1
    let name = `${baseName} ${counter}`
    while (existingNames.has(name)) {
      counter++
      name = `${baseName} ${counter}`
    }
    return name
  }, [])

  // Actions
  const handleSelect = (id: string) => setSelectedLayerId(id)

  const handleToggleVisibility = (id: string, e: React.MouseEvent) => {
    e.stopPropagation()
    // Update store
    const layer = layers.find(l => l.id === id)
    if (layer) {
      updateLayer(id, { visible: !layer.visible })
      // Update canvas
      const obj = canvasRef.current?.getObjects().find(o => (o as any).id === id)
      if (obj) {
        obj.visible = !layer.visible
        canvasRef.current?.requestRenderAll()
      }
    }
  }

  const handleToggleLock = (id: string, e: React.MouseEvent) => {
    e.stopPropagation()
    const layer = layers.find(l => l.id === id)
    if (layer) {
      updateLayer(id, { locked: !layer.locked })
      // Update canvas
      const obj = canvasRef.current?.getObjects().find(o => (o as any).id === id)
      if (obj) {
        obj.selectable = !layer.locked
        obj.evented = !layer.locked
        canvasRef.current?.requestRenderAll()
      }
    }
  }

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation()
    deleteLayer(id)
    // Remove from canvas
    const obj = canvasRef.current?.getObjects().find(o => (o as any).id === id)
    if (obj) {
      canvasRef.current?.remove(obj)
    }
  }

  const handleAddLayer = () => {
    const newLayer: Layer = {
      id: generateLayerId(),
      name: generateLayerName('New Layer', layers),
      visible: true,
      locked: false,
      opacity: 1,
      type: 'rect',
    }
    addLayer(newLayer)
    setSelectedLayerId(newLayer.id)
  }

  const handleDuplicate = () => {
    const original = layers.find(l => l.id === selectedLayerId)
    if (!original) return

    const newLayer: Layer = {
      ...original,
      id: generateLayerId(),
      name: `${original.name} Copy`,
    }
    addLayer(newLayer)
    setSelectedLayerId(newLayer.id)
  }

  const handleMergeDown = () => {
    const index = layers.findIndex(l => l.id === selectedLayerId)
    if (index === -1 || index === layers.length - 1) return

    const topLayer = layers[index]
    const bottomLayer = layers[index + 1]

    // Merge in canvas
    const topObj = canvasRef.current?.getObjects().find(o => (o as any).id === topLayer.id)
    const bottomObj = canvasRef.current?.getObjects().find(o => (o as any).id === bottomLayer.id)

    if (topObj && bottomObj && canvasRef.current) {
      // Create a group with both objects
      const group = new fabric.Group([topObj, bottomObj])

      // Get the group's data URL (rasterize)
      const dataURL = group.toDataURL({ format: 'png' })

      // Create a new image object
      fabric.Image.fromURL(dataURL, (img) => {
        img.set({
          left: bottomObj.left,
          top: bottomObj.top,
        })
          ; (img as any).id = bottomLayer.id

        // Remove old objects and add new merged image
        canvasRef.current?.remove(topObj)
        canvasRef.current?.remove(bottomObj)
        canvasRef.current?.add(img)
        canvasRef.current?.requestRenderAll()
      })
    }

    // Merge in store
    mergeDown(topLayer.id, bottomLayer.id)
  }

  const handleMove = (direction: 'up' | 'down') => {
    // TODO: Implement layer reordering
    console.log('Move layer not implemented yet')
  }

  // Derived State
  const selectedIndex = layers.findIndex(l => l.id === selectedLayerId)
  const isTopLayer = selectedIndex === 0
  const isBottomLayer = selectedIndex === layers.length - 1

  return (
    <div className="flex flex-col h-full bg-white dark:bg-gray-800">
      {/* Header */}
      <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between bg-white dark:bg-gray-800 z-10">
        <div className="flex items-center space-x-2">
          <LayersIcon className="w-5 h-5 text-blue-600 dark:text-blue-400" />
          <h3 className="font-semibold text-gray-900 dark:text-white">Layers</h3>
          <span className="px-2 py-0.5 rounded-full bg-gray-100 dark:bg-gray-700 text-xs font-medium text-gray-600 dark:text-gray-300">
            {layers.length}
          </span>
        </div>
        <button
          onClick={handleAddLayer}
          className="p-1.5 rounded-lg bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-900/50 transition-colors"
          title="Add New Layer"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>

      {/* Layer List Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-2 custom-scrollbar">
        {layers.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-gray-400 text-sm">
            <LayersIcon className="w-8 h-8 mb-2 opacity-20" />
            <p>No layers</p>
          </div>
        ) : (
          layers.map((layer) => (
            <LayerItem
              key={layer.id}
              layer={layer}
              isSelected={selectedLayerId === layer.id}
              onSelect={handleSelect}
              onToggleVisibility={handleToggleVisibility}
              onToggleLock={handleToggleLock}
              onDelete={handleDelete}
            />
          ))
        )}
      </div>

      {/* Footer / Controls */}
      <div className="p-4 bg-gray-50 dark:bg-gray-850 border-t border-gray-200 dark:border-gray-700">
        {/* Opacity Slider for Selected Layer */}
        <div className="mb-4">
          <div className="flex justify-between items-center mb-1.5">
            <label className="text-xs font-medium text-gray-500 dark:text-gray-400">Opacity</label>
            <span className="text-xs font-mono text-gray-700 dark:text-gray-300">
              {selectedLayerId
                ? Math.round((layers.find(l => l.id === selectedLayerId)?.opacity || 0) * 100) + '%'
                : '--'}
            </span>
          </div>
          <input
            type="range"
            min="0" max="1" step="0.01"
            disabled={!selectedLayerId}
            value={selectedLayerId ? (layers.find(l => l.id === selectedLayerId)?.opacity || 0) : 0}
            onChange={(e) => {
              const val = parseFloat(e.target.value)
              if (selectedLayerId) {
                updateLayer(selectedLayerId, { opacity: val })
                // Update canvas
                const obj = canvasRef.current?.getObjects().find(o => (o as any).id === selectedLayerId)
                if (obj) {
                  obj.opacity = val
                  canvasRef.current?.requestRenderAll()
                }
              }
            }}
            className="w-full h-1.5 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer disabled:opacity-50 accent-blue-500"
          />
        </div>

        <LayerActionsSection
          hasSelection={!!selectedLayerId}
          isTopLayer={isTopLayer}
          isBottomLayer={isBottomLayer}
          onMergeDown={handleMergeDown}
          onDuplicate={handleDuplicate}
          onMoveUp={() => handleMove('up')}
          onMoveDown={() => handleMove('down')}
        />
      </div>
    </div>
  )
}