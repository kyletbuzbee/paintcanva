'use client'

import { useState } from 'react'
import { useCanvasStore } from '@/lib/store/canvasStore'
import { useWorkspaceStore } from '@/lib/store/workspaceStore'
import { useCanvasRef } from '../../lib/canvasContext'
import { HexColorPicker } from 'react-colorful'
import {
  Settings,
  Trash2,
  Copy,
  Wand2
} from 'lucide-react'
import { removeBackground } from '@imgly/background-removal'

export default function Properties() {
  const canvasRef = useCanvasRef()
  const {
    currentTool,
    brushSize,
    brushColor,
    selectedLayerId,
    layers,
    updateLayer,
    deleteLayer,
    clearSelection
  } = useCanvasStore()

  // Use generic fallback if store isn't fully set up yet
  const workspaceStore = useWorkspaceStore()
  const currentProfile = workspaceStore?.currentProfile || { name: 'Default' }

  const [showColorPicker, setShowColorPicker] = useState(false)
  const [activeColorProp, setActiveColorProp] = useState<'brush' | 'fill' | 'stroke' | null>(null)

  // Find the selected layer
  const selectedLayer = layers.find(layer => layer.id === selectedLayerId)

  const handleColorChange = (color: string) => {
    if (activeColorProp === 'brush') {
      useCanvasStore.getState().setBrushColor(color)
    } else if (activeColorProp === 'fill' && selectedLayer) {
      updateLayer(selectedLayer.id, { fill: color })
    } else if (activeColorProp === 'stroke' && selectedLayer) {
      updateLayer(selectedLayer.id, { stroke: color })
    }
  }

  const handleRemoveBackground = async () => {
    if (!selectedLayer || selectedLayer.type !== 'image' || !canvasRef.current) return

    const obj = canvasRef.current.getObjects().find(o => (o as any).id === selectedLayer.id) as any
    if (!obj || !obj.getElement) return

    try {
      // Get the image element
      const imgElement = obj.getElement()
      if (!imgElement) return

      // Convert to blob
      const canvas = document.createElement('canvas')
      const ctx = canvas.getContext('2d')
      canvas.width = imgElement.width
      canvas.height = imgElement.height
      ctx?.drawImage(imgElement, 0, 0)

      canvas.toBlob(async (blob) => {
        if (!blob) return

        // Remove background
        const resultBlob = await removeBackground(blob)

        // Create new image from result
        const resultUrl = URL.createObjectURL(resultBlob)
          ; (window as any).fabric.Image.fromURL(resultUrl, (newImg: any) => {
            newImg.set({
              left: obj.left,
              top: obj.top,
              scaleX: obj.scaleX,
              scaleY: obj.scaleY,
              angle: obj.angle,
            })
              ; (newImg as any).id = selectedLayer.id

            // Replace the old image
            canvasRef.current?.remove(obj)
            canvasRef.current?.add(newImg)
            canvasRef.current?.setActiveObject(newImg)
            canvasRef.current?.requestRenderAll()

            // Clean up
            URL.revokeObjectURL(resultUrl)
          })
      })
    } catch (error) {
      console.error('Background removal failed:', error)
    }
  }

  const renderToolProperties = () => {
    switch (currentTool) {
      case 'brush':
        return (
          <div className="p-4 space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Brush Size
              </label>
              <input
                type="range"
                min="1"
                max="50"
                value={brushSize}
                onChange={(e) => useCanvasStore.getState().setBrushSize(parseInt(e.target.value))}
                className="w-full"
              />
              <div className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                {brushSize}px
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Brush Color
              </label>
              <div className="flex flex-col space-y-2">
                <div className="flex items-center space-x-2">
                  <div
                    className="w-8 h-8 rounded border-2 border-gray-300 dark:border-gray-600 cursor-pointer shadow-sm"
                    style={{ backgroundColor: brushColor }}
                    onClick={() => {
                      setShowColorPicker(!showColorPicker)
                      setActiveColorProp('brush')
                    }}
                  />
                  <span className="text-sm text-gray-600 dark:text-gray-400 uppercase">{brushColor}</span>
                </div>
                {showColorPicker && activeColorProp === 'brush' && (
                  <div className="mt-2 relative z-10">
                    <HexColorPicker
                      color={brushColor}
                      onChange={handleColorChange}
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        )

      case 'select':
        if (selectedLayer) {
          return (
            <div className="p-4 space-y-4">
              <div className="flex items-center justify-between border-b border-gray-100 pb-2">
                <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Selected: <span className="capitalize">{selectedLayer.type}</span>
                </h3>
                <button
                  onClick={() => clearSelection()}
                  className="text-xs text-blue-600 dark:text-blue-400 hover:text-blue-800"
                >
                  Clear
                </button>
              </div>

              <div className="space-y-4">
                {/* Fill Color */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Fill Color
                  </label>
                  <div className="flex flex-col space-y-2">
                    <div className="flex items-center space-x-2">
                      <div
                        className="w-8 h-8 rounded border-2 border-gray-300 dark:border-gray-600 cursor-pointer shadow-sm"
                        style={{ backgroundColor: selectedLayer.fill }}
                        onClick={() => {
                          setShowColorPicker(activeColorProp !== 'fill' || !showColorPicker)
                          setActiveColorProp('fill')
                        }}
                      />
                      <span className="text-sm text-gray-600 dark:text-gray-400 uppercase">{selectedLayer.fill}</span>
                    </div>
                    {showColorPicker && activeColorProp === 'fill' && (
                      <div className="mt-2 relative z-10">
                        <HexColorPicker
                          color={selectedLayer.fill}
                          onChange={handleColorChange}
                        />
                      </div>
                    )}
                  </div>
                </div>

                {/* Stroke Color */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Stroke Color
                  </label>
                  <div className="flex flex-col space-y-2">
                    <div className="flex items-center space-x-2">
                      <div
                        className="w-8 h-8 rounded border-2 border-gray-300 dark:border-gray-600 cursor-pointer shadow-sm"
                        style={{ backgroundColor: selectedLayer.stroke }}
                        onClick={() => {
                          setShowColorPicker(activeColorProp !== 'stroke' || !showColorPicker)
                          setActiveColorProp('stroke')
                        }}
                      />
                      <span className="text-sm text-gray-600 dark:text-gray-400 uppercase">{selectedLayer.stroke}</span>
                    </div>
                    {showColorPicker && activeColorProp === 'stroke' && (
                      <div className="mt-2 relative z-10">
                        <HexColorPicker
                          color={selectedLayer.stroke}
                          onChange={handleColorChange}
                        />
                      </div>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-2">
                  <button
                    onClick={() => {
                      // Copy functionality placeholder
                      console.log('Copy layer:', selectedLayer)
                    }}
                    className="p-2 text-xs border border-gray-300 dark:border-gray-600 rounded hover:bg-gray-50 dark:hover:bg-gray-700 flex items-center justify-center space-x-2 transition-colors"
                  >
                    <Copy className="w-3 h-3" />
                    <span>Copy</span>
                  </button>
                  <button
                    onClick={() => deleteLayer(selectedLayer.id)}
                    className="p-2 text-xs border border-red-200 text-red-600 bg-red-50 rounded hover:bg-red-100 flex items-center justify-center space-x-2 transition-colors"
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>Delete</span>
                  </button>
                </div>

                {/* AI Actions for Images */}
                {selectedLayer.type === 'image' && (
                  <div className="border-t border-gray-100 pt-4">
                    <button
                      onClick={handleRemoveBackground}
                      className="w-full p-2 text-sm bg-purple-600 text-white border border-purple-600 rounded hover:bg-purple-700 flex items-center justify-center space-x-2 transition-colors"
                    >
                      <Wand2 className="w-4 h-4" />
                      <span>Remove Background</span>
                    </button>
                  </div>
                )}

                {/* Specific Layer Props */}
                {selectedLayer.type === 'rect' && (
                  <div className="grid grid-cols-2 gap-4 border-t border-gray-100 pt-4">
                    <div>
                      <label className="block text-xs font-medium text-gray-500 mb-1">
                        Width
                      </label>
                      <input
                        type="number"
                        value={selectedLayer.width}
                        onChange={(e) => updateLayer(selectedLayer.id, { width: parseInt(e.target.value) })}
                        className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-500 mb-1">
                        Height
                      </label>
                      <input
                        type="number"
                        value={selectedLayer.height}
                        onChange={(e) => updateLayer(selectedLayer.id, { height: parseInt(e.target.value) })}
                        className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 focus:outline-none"
                      />
                    </div>
                  </div>
                )}

                {selectedLayer.type === 'circle' && (
                  <div className="border-t border-gray-100 pt-4">
                    <label className="block text-xs font-medium text-gray-500 mb-1">
                      Radius
                    </label>
                    <input
                      type="number"
                      value={selectedLayer.radius}
                      onChange={(e) => updateLayer(selectedLayer.id, { radius: parseInt(e.target.value) })}
                      className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 focus:outline-none"
                    />
                  </div>
                )}
              </div>
            </div>
          )
        }
        return (
          <div className="p-4 text-center text-gray-500 dark:text-gray-400 text-sm mt-10">
            <p>Select an object to edit properties</p>
          </div>
        )

      default:
        return (
          <div className="p-4 text-center text-gray-500 dark:text-gray-400 text-sm mt-10">
            No properties for {currentTool}
          </div>
        )
    }
  }

  return (
    <div className="border-b border-gray-200 dark:border-gray-700 h-full flex flex-col bg-white">
      <div className="p-4 border-b border-gray-100">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            Properties
          </h2>
          <div className="flex items-center space-x-2 text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded-full">
            <Settings className="w-3 h-3" />
            <span>{currentProfile?.name || 'Default'}</span>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {renderToolProperties()}
      </div>

      {/* Quick Actions Footer */}
      <div className="border-t border-gray-200 dark:border-gray-700 p-4 bg-gray-50">
        <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
          Quick Actions
        </h3>
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => useCanvasStore.getState().undo()}
            className="px-3 py-2 text-sm bg-white border border-gray-300 rounded hover:bg-gray-50 text-gray-700 shadow-sm transition-all"
          >
            Undo
          </button>
          <button
            onClick={() => useCanvasStore.getState().redo()}
            className="px-3 py-2 text-sm bg-white border border-gray-300 rounded hover:bg-gray-50 text-gray-700 shadow-sm transition-all"
          >
            Redo
          </button>
          <button
            onClick={() => {
              useCanvasStore.getState().setLayers([])
              clearSelection()
            }}
            className="px-3 py-2 text-sm bg-white border border-gray-300 rounded hover:bg-gray-50 text-gray-700 shadow-sm transition-all"
          >
            Clear All
          </button>
          <button
            onClick={() => console.log('Export canvas')}
            className="px-3 py-2 text-sm bg-blue-600 text-white border border-blue-600 rounded hover:bg-blue-700 shadow-sm transition-all"
          >
            Export
          </button>
        </div>
      </div>
    </div>
  )
}