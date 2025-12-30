'use client'

import { useState } from 'react'
import { useCanvasStore } from '@/lib/store/canvasStore'
import { HexColorPicker } from 'react-colorful'
import {
  Trash2,
  Copy,
  Wand2,
  Type,
  Palette,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Bold,
  Italic,
  Underline
} from 'lucide-react'
import { Button } from '../UI/Button'

export default function Properties() {
  const {
    currentTool,
    selectedLayerId,
    layers,
    updateLayer,
    deleteLayer,
    clearSelection,
    removeLayerBackground,
  } = useCanvasStore()

  const [showColorPicker, setShowColorPicker] = useState(false)
  const [activeColorProp, setActiveColorProp] = useState<'fill' | 'stroke' | null>(null)

  // Find the selected layer
  const selectedLayer = layers.find(layer => layer.id === selectedLayerId)

  const handleColorChange = (color: string) => {
    if (activeColorProp === 'fill' && selectedLayer) {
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
      case 'select':
        if (selectedLayer) {
          return (
            <div className="p-4 space-y-4">
              <div className="flex items-center justify-between border-b border-white/10 pb-2">
                <h3 className="text-sm font-medium text-gray-300">
                  Selected: <span className="capitalize">{selectedLayer.type}</span>
                </h3>
                <Button
                  variant="ghost"
                  onClick={() => clearSelection()}
                  className="text-xs text-blue-400 hover:text-blue-200"
                >
                  Clear
                </Button>
              </div>

              <div className="space-y-4">
                {/* Fill Color */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Fill Color
                  </label>
                  <div className="flex flex-col space-y-2">
                    <div className="flex items-center space-x-2">
                      <div
                        className="w-8 h-8 rounded border-2 border-white/10 cursor-pointer shadow-sm"
                        style={{ backgroundColor: selectedLayer.fill }}
                        onClick={() => {
                          setShowColorPicker(activeColorProp !== 'fill' || !showColorPicker)
                          setActiveColorProp('fill')
                        }}
                      />
                      <span className="text-sm text-gray-400 uppercase">{selectedLayer.fill}</span>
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
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Stroke Color
                  </label>
                  <div className="flex flex-col space-y-2">
                    <div className="flex items-center space-x-2">
                      <div
                        className="w-8 h-8 rounded border-2 border-white/10 cursor-pointer shadow-sm"
                        style={{ backgroundColor: selectedLayer.stroke }}
                        onClick={() => {
                          setShowColorPicker(activeColorProp !== 'stroke' || !showColorPicker)
                          setActiveColorProp('stroke')
                        }}
                      />
                      <span className="text-sm text-gray-400 uppercase">{selectedLayer.stroke}</span>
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

                {/* Text Properties */}
                {selectedLayer.type === 'text' && (
                  <div className="border-t border-white/10 pt-4">
                    <h4 className="text-sm font-medium text-gray-300 mb-3">Text Properties</h4>
                    
                    <div className="space-y-3">
                      {/* Font Size */}
                      <div>
                        <label className="block text-xs font-medium text-gray-400 mb-1">Font Size</label>
                        <input
                          type="number"
                          value={selectedLayer.fontSize || 24}
                          onChange={(e) => updateLayer(selectedLayer.id, { fontSize: parseInt(e.target.value) })}
                          className="w-full px-2 py-1 text-sm border border-white/10 bg-slate-800 text-white rounded focus:ring-1 focus:ring-blue-500 focus:outline-none"
                        />
                      </div>

                      {/* Font Family */}
                      <div>
                        <label className="block text-xs font-medium text-gray-400 mb-1">Font Family</label>
                        <select
                          value={selectedLayer.fontFamily || 'Arial'}
                          onChange={(e) => updateLayer(selectedLayer.id, { fontFamily: e.target.value })}
                          className="w-full px-2 py-1 text-sm border border-white/10 bg-slate-800 text-white rounded focus:ring-1 focus:ring-blue-500 focus:outline-none"
                        >
                          <option value="Arial">Arial</option>
                          <option value="Helvetica">Helvetica</option>
                          <option value="Times New Roman">Times New Roman</option>
                          <option value="Georgia">Georgia</option>
                          <option value="Courier New">Courier New</option>
                          <option value="Verdana">Verdana</option>
                        </select>
                      </div>

                      {/* Text Alignment */}
                      <div>
                        <label className="block text-xs font-medium text-gray-400 mb-2">Text Alignment</label>
                        <div className="flex space-x-1">
                          <Button
                            variant={selectedLayer.textAlign === 'left' ? 'default' : 'outline'}
                            size="sm"
                            onClick={() => updateLayer(selectedLayer.id, { textAlign: 'left' })}
                          >
                            <AlignLeft className="w-3 h-3" />
                          </Button>
                          <Button
                            variant={selectedLayer.textAlign === 'center' ? 'default' : 'outline'}
                            size="sm"
                            onClick={() => updateLayer(selectedLayer.id, { textAlign: 'center' })}
                          >
                            <AlignCenter className="w-3 h-3" />
                          </Button>
                          <Button
                            variant={selectedLayer.textAlign === 'right' ? 'default' : 'outline'}
                            size="sm"
                            onClick={() => updateLayer(selectedLayer.id, { textAlign: 'right' })}
                          >
                            <AlignRight className="w-3 h-3" />
                          </Button>
                        </div>
                      </div>

                      {/* Text Styling */}
                      <div>
                        <label className="block text-xs font-medium text-gray-400 mb-2">Text Styling</label>
                        <div className="flex space-x-1">
                          <Button
                            variant={selectedLayer.fontWeight === 'bold' ? 'default' : 'outline'}
                            size="sm"
                            onClick={() => updateLayer(selectedLayer.id, { 
                              fontWeight: selectedLayer.fontWeight === 'bold' ? 'normal' : 'bold' 
                            })}
                          >
                            <Bold className="w-3 h-3" />
                          </Button>
                          <Button
                            variant={selectedLayer.fontStyle === 'italic' ? 'default' : 'outline'}
                            size="sm"
                            onClick={() => updateLayer(selectedLayer.id, { 
                              fontStyle: selectedLayer.fontStyle === 'italic' ? 'normal' : 'italic' 
                            })}
                          >
                            <Italic className="w-3 h-3" />
                          </Button>
                          <Button
                            variant={selectedLayer.textDecoration === 'underline' ? 'default' : 'outline'}
                            size="sm"
                            onClick={() => updateLayer(selectedLayer.id, { 
                              textDecoration: selectedLayer.textDecoration === 'underline' ? 'none' : 'underline' 
                            })}
                          >
                            <Underline className="w-3 h-3" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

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
                    className="text-xs text-red-400 hover:text-red-300 border-white/10 hover:border-white/20"
                  >
                    <Trash2 className="w-3 h-3 mr-2" />
                    Delete
                  </Button>
                </div>

                {/* AI Actions for Images */}
                {selectedLayer.type === 'image' && (
                  <div className="border-t border-white/10 pt-4">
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
                  <div className="grid grid-cols-2 gap-4 border-t border-white/10 pt-4">
                    <div>
                      <label className="block text-xs font-medium text-gray-400 mb-1">
                        Width
                      </label>
                      <input
                        type="number"
                        value={Math.round(selectedLayer.width || 0)}
                        onChange={(e) => updateLayer(selectedLayer.id, { width: parseInt(e.target.value) })}
                        className="w-full px-2 py-1 text-sm border border-white/10 bg-slate-800 text-white rounded focus:ring-1 focus:ring-blue-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-400 mb-1">
                        Height
                      </label>
                      <input
                        type="number"
                        value={Math.round(selectedLayer.height || 0)}
                        onChange={(e) => updateLayer(selectedLayer.id, { height: parseInt(e.target.value) })}
                        className="w-full px-2 py-1 text-sm border border-white/10 bg-slate-800 text-white rounded focus:ring-1 focus:ring-blue-500 focus:outline-none"
                      />
                    </div>
                  </div>
                )}

                {selectedLayer.type === 'circle' && (
                  <div className="border-t border-white/10 pt-4">
                    <label className="block text-xs font-medium text-gray-400 mb-1">
                      Radius
                    </label>
                    <input
                      type="number"
                      value={Math.round(selectedLayer.radius || 0)}
                      onChange={(e) => updateLayer(selectedLayer.id, { radius: parseInt(e.target.value) })}
                      className="w-full px-2 py-1 text-sm border border-white/10 bg-slate-800 text-white rounded focus:ring-1 focus:ring-blue-500 focus:outline-none"
                    />
                  </div>
                )}
              </div>
            </div>
          )
        }
        return (
          <div className="p-4 text-center text-gray-400 text-sm mt-10">
            <p>Select an object to edit properties</p>
          </div>
        )

      default:
        return (
          <div className="p-4 text-center text-gray-400 text-sm mt-10">
            No properties for {currentTool}
          </div>
        )
    }
  }

  return (
    <div className="border-b border-white/10 h-full flex flex-col bg-slate-900">
      <div className="p-4 border-b border-white/10">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-white">
            Properties
          </h2>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {renderToolProperties()}
      </div>
    </div>
  )
}