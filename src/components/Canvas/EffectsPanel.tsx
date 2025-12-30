'use client'

import React, { useState, useEffect } from 'react'
import { useCanvasStore } from '@/lib/store/canvasStore'
import { effectsEngine } from '@/lib/effects'
import { 
  Sparkles,
  Droplet,
  Sun,
  Monitor,
  Image,
  Palette,
  Filter,
  X,
  Plus,
  Trash2,
  Eye,
  EyeOff
} from 'lucide-react'
import { Button } from '../UI/Button'
import { Slider } from '../UI/Slider'
import { Switch } from '../UI/Switch'

interface EffectsPanelProps {
  isOpen: boolean
  onClose: () => void
}

export const EffectsPanel: React.FC<EffectsPanelProps> = ({ isOpen, onClose }) => {
  const { selectedLayerId, layers } = useCanvasStore()
  const [activeTab, setActiveTab] = useState<'filters' | 'presets' | 'advanced'>('filters')
  const [effects, setEffects] = useState<any>({})

  const selectedLayer = layers.find(layer => layer.id === selectedLayerId)

  useEffect(() => {
    if (selectedLayerId && effectsEngine.canvas) {
      // Load current effects from the canvas object
      const canvasObject = effectsEngine.canvas.getObjects().find(obj => obj.id === selectedLayerId)
      if (canvasObject) {
        const effectData = effectsEngine.getEffectData(canvasObject)
        setEffects(effectData)
      }
    }
  }, [selectedLayerId])

  const applyEffect = (effectType: string, value: number) => {
    if (!selectedLayerId || !effectsEngine.canvas) return

    const canvasObject = effectsEngine.canvas.getObjects().find(obj => obj.id === selectedLayerId)
    if (!canvasObject) return

    switch (effectType) {
      case 'blur':
        effectsEngine.applyGaussianBlur(canvasObject, value)
        break
      case 'brightness':
        effectsEngine.applyBrightness(canvasObject, value)
        break
      case 'contrast':
        effectsEngine.applyContrast(canvasObject, value)
        break
      case 'saturation':
        effectsEngine.applySaturation(canvasObject, value)
        break
      case 'hue':
        effectsEngine.applyHueRotation(canvasObject, value)
        break
    }

    setEffects(prev => ({ ...prev, [effectType]: value }))
  }

  const applyPreset = (preset: string) => {
    if (!selectedLayerId || !effectsEngine.canvas) return

    const canvasObject = effectsEngine.canvas.getObjects().find(obj => obj.id === selectedLayerId)
    if (!canvasObject) return

    effectsEngine.applyPreset(canvasObject, preset)
  }

  const removeEffect = (effectType: string) => {
    if (!selectedLayerId || !effectsEngine.canvas) return

    const canvasObject = effectsEngine.canvas.getObjects().find(obj => obj.id === selectedLayerId)
    if (!canvasObject) return

    effectsEngine.removeFilter(canvasObject, effectType)
    setEffects(prev => ({ ...prev, [effectType]: 0 }))
  }

  if (!isOpen || !selectedLayer) {
    return null
  }

  return (
    <div className="fixed right-4 top-20 w-80 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg z-50">
      <div className="p-4 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Effects</h3>
          <Button variant="ghost" size="sm" onClick={onClose}>
            <X className="w-4 h-4" />
          </Button>
        </div>
        <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
          Apply effects to: {selectedLayer.name}
        </p>
      </div>

      {/* Tab Navigation */}
      <div className="flex border-b border-gray-200 dark:border-gray-700">
        {[
          { id: 'filters', label: 'Filters', icon: Filter },
          { id: 'presets', label: 'Presets', icon: Sparkles },
          { id: 'advanced', label: 'Advanced', icon: Monitor }
        ].map((tab) => (
          <Button
            key={tab.id}
            variant={activeTab === tab.id ? 'default' : 'ghost'}
            size="sm"
            onClick={() => setActiveTab(tab.id as any)}
            className="flex-1"
          >
            <tab.icon className="w-4 h-4 mr-2" />
            {tab.label}
          </Button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="p-4 space-y-4 max-h-96 overflow-y-auto">
        {activeTab === 'filters' && (
          <div className="space-y-4">
            {/* Blur Effect */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Blur</label>
                <span className="text-xs text-gray-500 dark:text-gray-400">{effects.blur || 0}%</span>
              </div>
              <Slider
                value={[effects.blur || 0]}
                min={0}
                max={20}
                step={1}
                onValueChange={(value) => applyEffect('blur', value[0])}
              />
            </div>

            {/* Brightness Effect */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Brightness</label>
                <span className="text-xs text-gray-500 dark:text-gray-400">{effects.brightness || 0}%</span>
              </div>
              <Slider
                value={[effects.brightness || 0]}
                min={-100}
                max={100}
                step={1}
                onValueChange={(value) => applyEffect('brightness', value[0])}
              />
            </div>

            {/* Contrast Effect */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Contrast</label>
                <span className="text-xs text-gray-500 dark:text-gray-400">{effects.contrast || 0}%</span>
              </div>
              <Slider
                value={[effects.contrast || 0]}
                min={-100}
                max={100}
                step={1}
                onValueChange={(value) => applyEffect('contrast', value[0])}
              />
            </div>

            {/* Saturation Effect */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Saturation</label>
                <span className="text-xs text-gray-500 dark:text-gray-400">{effects.saturation || 0}%</span>
              </div>
              <Slider
                value={[effects.saturation || 0]}
                min={-100}
                max={100}
                step={1}
                onValueChange={(value) => applyEffect('saturation', value[0])}
              />
            </div>

            {/* Hue Rotation Effect */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Hue Rotation</label>
                <span className="text-xs text-gray-500 dark:text-gray-400">{effects.hue || 0}°</span>
              </div>
              <Slider
                value={[effects.hue || 0]}
                min={0}
                max={360}
                step={1}
                onValueChange={(value) => applyEffect('hue', value[0])}
              />
            </div>

            {/* Quick Actions */}
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => effectsEngine.applyGrayscale(effectsEngine.canvas?.getObjects().find(obj => obj.id === selectedLayerId)!)}
              >
                <Droplet className="w-4 h-4 mr-2" />
                Grayscale
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => effectsEngine.applySepia(effectsEngine.canvas?.getObjects().find(obj => obj.id === selectedLayerId)!)}
              >
                <Sun className="w-4 h-4 mr-2" />
                Sepia
              </Button>
            </div>
          </div>
        )}

        {activeTab === 'presets' && (
          <div className="space-y-3">
            <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300">Quick Presets</h4>
            
            <div className="grid grid-cols-2 gap-2">
              {[
                { name: 'Dramatic', preset: 'dramatic', icon: Sparkles },
                { name: 'Dreamy', preset: 'dreamy', icon: Image },
                { name: 'Vintage', preset: 'vintage', icon: Palette },
                { name: 'Cyberpunk', preset: 'cyberpunk', icon: Monitor },
                { name: 'Monochrome', preset: 'monochrome', icon: Droplet }
              ].map((preset) => (
                <Button
                  key={preset.name}
                  variant="outline"
                  size="sm"
                  onClick={() => applyPreset(preset.preset)}
                  className="flex flex-col items-center gap-2 h-16"
                >
                  <preset.icon className="w-4 h-4" />
                  <span className="text-xs">{preset.name}</span>
                </Button>
              ))}
            </div>

            <div className="pt-2 border-t border-gray-200 dark:border-gray-700">
              <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Vintage Effects</h4>
              <div className="grid grid-cols-3 gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => effectsEngine.applyVintage(effectsEngine.canvas?.getObjects().find(obj => obj.id === selectedLayerId)!)}
                >
                  Vintage
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => effectsEngine.applyKodachrome(effectsEngine.canvas?.getObjects().find(obj => obj.id === selectedLayerId)!)}
                >
                  Kodachrome
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => effectsEngine.applyTechnicolor(effectsEngine.canvas?.getObjects().find(obj => obj.id === selectedLayerId)!)}
                >
                  Technicolor
                </Button>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'advanced' && (
          <div className="space-y-4">
            <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300">Advanced Effects</h4>
            
            <div className="grid grid-cols-2 gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => effectsEngine.applyEmboss(effectsEngine.canvas?.getObjects().find(obj => obj.id === selectedLayerId)!)}
              >
                Emboss
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => effectsEngine.applySharpen(effectsEngine.canvas?.getObjects().find(obj => obj.id === selectedLayerId)!)}
              >
                Sharpen
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => effectsEngine.applyEdgeDetection(effectsEngine.canvas?.getObjects().find(obj => obj.id === selectedLayerId)!)}
              >
                Edge Detect
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => effectsEngine.applyInvert(effectsEngine.canvas?.getObjects().find(obj => obj.id === selectedLayerId)!)}
              >
                Invert
              </Button>
            </div>

            {/* Blend Modes */}
            <div>
              <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Blend Modes</h4>
              <div className="grid grid-cols-2 gap-2">
                {[
                  'normal', 'multiply', 'screen', 'overlay', 'darken', 'lighten'
                ].map((mode) => (
                  <Button
                    key={mode}
                    variant="outline"
                    size="sm"
                    onClick={() => effectsEngine.applyBlendMode(effectsEngine.canvas?.getObjects().find(obj => obj.id === selectedLayerId)!, mode)}
                  >
                    {mode.charAt(0).toUpperCase() + mode.slice(1)}
                  </Button>
                ))}
              </div>
            </div>

            {/* Effects List */}
            <div>
              <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Applied Effects</h4>
              <div className="space-y-2">
                {Object.entries(effects).map(([key, value]) => (
                  <div key={key} className="flex items-center justify-between p-2 bg-gray-50 dark:bg-gray-700 rounded">
                    <div className="flex items-center space-x-2">
                      <Eye className="w-4 h-4 text-green-500" />
                      <span className="text-sm font-medium">{key}</span>
                      <span className="text-xs text-gray-500 dark:text-gray-400">({value})</span>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => removeEffect(key)}
                    >
                      <Trash2 className="w-3 h-3" />
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Footer Actions */}
      <div className="p-4 border-t border-gray-200 dark:border-gray-700">
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => effectsEngine.removeAllFilters(effectsEngine.canvas?.getObjects().find(obj => obj.id === selectedLayerId)!)}
            className="flex-1"
          >
            Clear All Effects
          </Button>
          <Button
            variant="default"
            size="sm"
            onClick={onClose}
            className="flex-1"
          >
            Done
          </Button>
        </div>
      </div>
    </div>
  )
}

// Effects Panel Toggle Component
export const EffectsPanelToggle: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <>
      <Button
        variant="outline"
        size="sm"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full justify-start"
      >
        <Sparkles className="w-4 h-4 mr-2" />
        Effects
      </Button>
      
      <EffectsPanel isOpen={isOpen} onClose={() => setIsOpen(false)} />
    </>
  )
}