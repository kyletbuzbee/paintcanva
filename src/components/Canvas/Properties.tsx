'use client'

import { useState } from 'react'
import { useCanvasStore } from '@/lib/store/canvasStore'
import { HexColorPicker } from 'react-colorful'
import {
  Trash2,
  Copy,
  Wand2
} from 'lucide-react'
import { Button } from '../UI/Button'

export default function Properties() {
  const {
    currentTool,
    brushSize,
    brushColor,
    selectedLayerId,
    layers,
    updateLayer,
    deleteLayer,
    clearSelection,
    setBrushColor,
    setBrushSize,
    removeLayerBackground,
    undo,
    redo,
    setLayers,
  } = useCanvasStore()

  const [showColorPicker, setShowColorPicker] = useState(false)
  const [activeColorProp, setActiveColorProp] = useState<'brush' | 'fill' | 'stroke' | null>(null)

  // Find the selected layer
  const selectedLayer = layers.find(layer => layer.id === selectedLayerId)

  const handleColorChange = (color: string) => {
    if (activeColorProp === 'brush') {
      setBrushColor(color)
    } else if (activeColorProp === 'fill' && selectedLayer) {
      updateLayer(selectedLayer.id, { fill: color })
    } else if (activeColorProp === 'stroke' && selectedLayer) {
      updateLayer(selectedLayer.id, { stroke: color })
    }
  }

  const handleRemoveBackground = async () => {
    if (!selectedLayer || selectedLayer.type !== 'image') return;
    await removeLayerBackground(selectedLayer.id);
  };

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
                onChange={(e) => setBrushSize(parseInt(e.target.value))}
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
                <Button
                  variant="ghost"
                  onClick={() => clearSelection()}
                  className="text-xs text-blue-600 dark:text-blue-400 hover:text-blue-800"
                >
                  Clear
                </Button>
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
                  <Button
                    variant="outline"
                    onClick={() => {
                      // Copy functionality placeholder
                      console.log('Copy layer:', selectedLayer)
                    }}
                    className="text-xs"
                  >
                    <Copy className="w-3 h-3 mr-2" />
                    Copy
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => deleteLayer(selectedLayer.id)}
                    className="text-xs text-red-600 hover:text-red-700 border-red-200 hover:border-red-300"
                  >
                    <Trash2 className="w-3 h-3 mr-2" />
                    Delete
                  </Button>
                </div>

                {/* AI Actions for Images */}
                {selectedLayer.type === 'image' && (
                  <div className="border-t border-gray-100 pt-4">
                    <Button
                      variant="outline"
                      onClick={handleRemoveBackground}
                      className="w-full"
                    >
                      <Wand2 className="w-4 h-4 mr-2" />
                      Remove Background
                    </Button>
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
                        value={Math.round(selectedLayer.width || 0)}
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
                        value={Math.round(selectedLayer.height || 0)}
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
                      value={Math.round(selectedLayer.radius || 0)}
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
          <Button
            variant="outline"
            onClick={undo}
            className="text-sm"
          >
            Undo
          </Button>
          <Button
            variant="outline"
            onClick={redo}
            className="text-sm"
          >
            Redo
          </Button>
          <Button
            variant="outline"
            onClick={() => {
              setLayers([])
              clearSelection()
            }}
            className="text-sm"
          >
            Clear All
          </Button>
          <Button
            variant="outline"
            onClick={() => console.log('Export canvas')}
            className="text-sm"
          >
            Export
          </Button>
        </div>
      </div>
    </div>
  )
}