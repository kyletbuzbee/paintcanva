import React from 'react';
import { useCanvasStore } from '../../lib/store/canvasStore';
import { Button } from '../UI/Button';
import clsx from 'clsx';
import { Text, Eraser, Type, Brush } from 'lucide-react';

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

  const tools = [
    { id: 'select', name: 'Select', icon: <Type className="w-5 h-5" strokeWidth={1.5} /> },
    { id: 'brush', name: 'Brush', icon: <Brush className="w-5 h-5" strokeWidth={1.5} /> },
    { id: 'eraser', name: 'Eraser', icon: <Eraser className="w-5 h-5" strokeWidth={1.5} /> },
    { id: 'text', name: 'Text', icon: <Text className="w-5 h-5" strokeWidth={1.5} /> },
    { id: 'rectangle', name: 'Rectangle', icon: <span className="w-5 h-5">▭</span> },
    { id: 'circle', name: 'Circle', icon: <span className="w-5 h-5">◯</span> },
  ];

  return (
    <div className="flex flex-col space-y-4 p-4 bg-slate-900">
      <div className="space-y-2">
        <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Tools</h3>
        
        {/* Tool Grid */}
        <div className="grid grid-cols-2 gap-2">
          {tools.map((tool) => (
            <Button
              key={tool.id}
              variant={currentTool === tool.id ? 'default' : 'outline'}
              onClick={() => setCurrentTool(tool.id)}
              className={clsx(
                "w-full justify-start text-left font-medium",
                currentTool === tool.id && "bg-primary/10 border-l-4 border-primary"
              )}
            >
              <span className="mr-2">{tool.icon}</span>
              {tool.name}
            </Button>
          ))}
        </div>
      </div>

      {/* Tool-specific controls */}
      {mode === 'paint' && (
        <div className="space-y-4 p-4 bg-slate-800 rounded-lg">
          <h4 className="text-sm font-medium text-gray-300 mb-3">Paint Settings</h4>
          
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

      {/* Text tool controls */}
      {currentTool === 'text' && (
        <div className="space-y-4 p-4 bg-slate-800 rounded-lg">
          <h4 className="text-sm font-medium text-gray-300 mb-3">Text Settings</h4>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Font Size
            </label>
            <input
              type="range"
              min="12"
              max="72"
              defaultValue="24"
              className="w-full"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Font Family
            </label>
            <select className="w-full px-3 py-2 bg-slate-700 text-white rounded border border-slate-600 focus:ring-2 focus:ring-blue-500 focus:border-transparent">
              <option value="Arial">Arial</option>
              <option value="Helvetica">Helvetica</option>
              <option value="Times New Roman">Times New Roman</option>
              <option value="Georgia">Georgia</option>
              <option value="Courier New">Courier New</option>
              <option value="Verdana">Verdana</option>
            </select>
          </div>
        </div>
      )}

      <div className="mt-auto space-y-2">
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
