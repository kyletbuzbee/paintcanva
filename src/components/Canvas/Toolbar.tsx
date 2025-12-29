import React from 'react';
import { useCanvasStore } from '../../lib/store/canvasStore';
import { Button } from '../UI/Button';

export const Toolbar: React.FC = () => {
  const { 
    currentTool, 
    brushSize, 
    brushColor, 
    setBrushSize, 
    setBrushColor,
    setCurrentTool,
    setLayers,
    mergeDown,
    selectedLayerId,
  } = useCanvasStore();
  
  const mode = currentTool === 'brush' ? 'paint' : 'vector';

  // In the new architecture, the Undo/Redo and Merge logic requires knowing the selected layer.
  // This is a placeholder for a more robust implementation in the store.
  const handleMerge = () => {
    if (selectedLayerId) {
      const layers = useCanvasStore.getState().layers;
      const selectedIndex = layers.findIndex(l => l.id === selectedLayerId);
      if (selectedIndex > 0) {
        const bottomLayerId = layers[selectedIndex - 1].id;
        mergeDown(selectedLayerId, bottomLayerId);
      }
    }
  }

  return (
    <div className="flex flex-col space-y-4 p-4 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 shadow-sm">
      <div className="space-y-2">
        <Button
          variant={mode === 'vector' ? 'default' : 'outline'}
          onClick={() => setCurrentTool('select')}
          className="w-full justify-start"
        >
          <span className="mr-2">🎨</span>
          Vector Mode
        </Button>
        <Button
          variant={mode === 'paint' ? 'default' : 'outline'}
          onClick={() => setCurrentTool('brush')}
          className="w-full justify-start"
        >
          <span className="mr-2">🖌️</span>
          Paint Mode
        </Button>
      </div>

      {mode === 'paint' && (
        <div className="space-y-4 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Brush Color
            </label>
            <input
              type="color"
              value={brushColor}
              onChange={(e) => setBrushColor(e.target.value)}
              className="w-full h-10 rounded cursor-pointer"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Brush Size: {brushSize}px
            </label>
            <input
              type="range"
              min="1"
              max="50"
              value={brushSize}
              onChange={(e) => setBrushSize(parseInt(e.target.value, 10))}
              className="w-full"
            />
          </div>
        </div>
      )}

      <div className="mt-auto space-y-2">
        <Button
          variant="secondary"
          onClick={() => useCanvasStore.getState().exportCanvas('png')}
          className="w-full"
        >
          <span className="mr-2">🖼️</span>
          Export as PNG
        </Button>
        <Button
          variant="secondary"
          onClick={handleMerge}
          className="w-full"
          disabled={!selectedLayerId || useCanvasStore.getState().layers.findIndex(l => l.id === selectedLayerId) === 0}
        >
          <span className="mr-2">⬇️</span>
          Merge Down
        </Button>

        <Button
          variant="ghost"
          onClick={() => setLayers([])}
          className="w-full text-red-600 hover:text-red-700"
        >
          <span className="mr-2">🗑️</span>
          Clear Canvas
        </Button>
      </div>
    </div>
  );
};
