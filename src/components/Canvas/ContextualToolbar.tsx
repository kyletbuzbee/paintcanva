import React from 'react';
import { useCanvasStore } from '@/lib/store/canvasStore';

// Proposed component to match your picture's top-center controls
export const ContextualToolbar: React.FC = () => {
  const { currentTool, brushSize, setBrushSize, brushColor } = useCanvasStore();

  if (currentTool !== 'brush') return null;

  return (
    <div className="absolute top-4 left-1/2 -translate-x-1/2 flex items-center gap-4 bg-gray-900/90 text-white p-2 px-4 rounded-full shadow-2xl border border-gray-700 backdrop-blur-md">
      <div className="flex items-center gap-2">
        <span className="text-xs uppercase font-bold text-gray-400">Size</span>
        <input 
          type="range" 
          value={brushSize} 
          onChange={(e) => setBrushSize(Number(e.target.value))}
          className="w-24 h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
        />
      </div>
      <div className="h-4 w-[1px] bg-gray-700" />
      <input type="color" value={brushColor} className="w-6 h-6 rounded-full bg-transparent border-none cursor-pointer" />
    </div>
  );
};
