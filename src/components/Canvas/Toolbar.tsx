import React, { useCallback } from 'react';
import { useCanvasStore } from '../../lib/store/canvasStore';

interface ToolbarProps {
  onModeChange: (mode: 'vector' | 'paint') => void;
  onMergeDown: () => void;
}

export const Toolbar: React.FC<ToolbarProps> = ({ onModeChange, onMergeDown }) => {
  const { currentTool, brushSize, brushColor, setBrushSize, setBrushColor } = useCanvasStore();
  const mode = currentTool === 'brush' ? 'paint' : 'vector';

  const handleModeChange = useCallback((newMode: 'vector' | 'paint') => {
    onModeChange(newMode);
  }, [onModeChange]);

  const handleBrushSizeChange = useCallback((size: number) => {
    setBrushSize(size);
  }, [setBrushSize]);

  const handleBrushColorChange = useCallback((color: string) => {
    setBrushColor(color);
  }, [setBrushColor]);

  return (
    <div style={{
      position: 'fixed',
      top: 20,
      left: 20,
      zIndex: 100,
      background: 'white',
      padding: '1rem',
      borderRadius: '8px',
      boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
      display: 'flex',
      gap: '1rem',
      alignItems: 'center',
    }}>
      <div>
        <button
          onClick={() => handleModeChange('vector')}
          style={{
            padding: '8px 16px',
            backgroundColor: mode === 'vector' ? '#007bff' : '#f8f9fa',
            color: mode === 'vector' ? 'white' : 'black',
            border: '1px solid #dee2e6',
            borderRadius: '4px',
            cursor: 'pointer',
          }}
        >
          Vector Mode
        </button>
        <button
          onClick={() => handleModeChange('paint')}
          style={{
            padding: '8px 16px',
            backgroundColor: mode === 'paint' ? '#007bff' : '#f8f9fa',
            color: mode === 'paint' ? 'white' : 'black',
            border: '1px solid #dee2e6',
            borderRadius: '4px',
            cursor: 'pointer',
            marginLeft: '8px',
          }}
        >
          Paint Mode
        </button>
      </div>

      {mode === 'paint' && (
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <input
            type="color"
            value={brushColor}
            onChange={(e) => handleBrushColorChange(e.target.value)}
            style={{ width: '40px', height: '40px', border: 'none' }}
          />
          <input
            type="range"
            min="1"
            max="50"
            value={brushSize}
            onChange={(e) => handleBrushSizeChange(parseInt(e.target.value))}
            style={{ width: '100px' }}
          />
          <span>Size: {brushSize}px</span>
        </div>
      )}

      <button
        onClick={onMergeDown}
        style={{
          padding: '8px 16px',
          backgroundColor: '#28a745',
          color: 'white',
          border: 'none',
          borderRadius: '4px',
          cursor: 'pointer',
          marginLeft: '1rem',
        }}
      >
        Merge Down
      </button>
    </div>
  );
};