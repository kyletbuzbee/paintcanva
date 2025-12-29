import React from 'react';
import { useCanvasStore } from '@/lib/store/canvasStore';
import { HexColorPicker } from 'react-colorful';
import { AlignLeft, AlignCenter, AlignRight } from 'lucide-react';
import { Button } from '../UI/Button';

export const ContextualToolbar: React.FC = () => {
  const { 
    currentTool, 
    selectedLayerId, 
    layers,
    brushSize,
    brushColor,
    setBrushSize,
    setBrushColor,
    updateLayer,
  } = useCanvasStore();

  const selectedLayer = layers.find(layer => layer.id === selectedLayerId);

  const renderContent = () => {
    if (selectedLayer) {
      switch (selectedLayer.type) {
        case 'text':
          return (
            <div className="flex items-center space-x-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Font Size
                </label>
                <input
                  type="number"
                  value={selectedLayer.fontSize || 24}
                  onChange={(e) => updateLayer(selectedLayer.id, { fontSize: parseInt(e.target.value) })}
                  className="w-20"
                />
              </div>
              <div className="flex items-center space-x-1">
                <Button variant="ghost" onClick={() => updateLayer(selectedLayer.id, { textAlign: 'left' })}>
                  <AlignLeft className="w-5 h-5" />
                </Button>
                <Button variant="ghost" onClick={() => updateLayer(selectedLayer.id, { textAlign: 'center' })}>
                  <AlignCenter className="w-5 h-5" />
                </Button>
                <Button variant="ghost" onClick={() => updateLayer(selectedLayer.id, { textAlign: 'right' })}>
                  <AlignRight className="w-5 h-5" />
                </Button>
              </div>
            </div>
          );
        case 'image':
          return <div>Image properties</div>;
        default:
          return <div>Object properties</div>;
      }
    }

    switch (currentTool) {
      case 'brush':
        return (
          <div className="flex items-center space-x-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Brush Size
              </label>
              <input
                type="range"
                min="1"
                max="50"
                value={brushSize}
                onChange={(e) => setBrushSize(parseInt(e.target.value))}
                className="w-32"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Brush Color
              </label>
              <div className="w-8 h-8 rounded border-2 border-gray-300 dark:border-gray-600 cursor-pointer shadow-sm"
                style={{ backgroundColor: brushColor }}
                onClick={() => {
                  // This should open a color picker popover
                }}
              />
            </div>
          </div>
        );
      case 'select':
        return null;
      default:
        return null;
    }
  };

  const content = renderContent();
  if (!content) {
    return null;
  }

  return (
    <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-white dark:bg-gray-800 shadow-lg rounded-lg p-2 flex items-center space-x-2 z-20">
      {content}
    </div>
  );
};
