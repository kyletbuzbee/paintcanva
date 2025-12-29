import React from 'react';
import { Button } from '../UI/Button';
import { useCanvasStore } from '@/lib/store/canvasStore';

export const Header: React.FC = () => {
  const { undo, redo } = useCanvasStore();

  return (
    <header className="flex items-center justify-between p-4 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
      <div className="flex items-center space-x-4">
        <h1 className="text-lg font-semibold">PaintCanva</h1>
      </div>
      <div className="flex items-center space-x-2">
        <Button variant="ghost" onClick={undo}>Undo</Button>
        <Button variant="ghost" onClick={redo}>Redo</Button>
        <Button variant="secondary">Share</Button>
        <Button variant="secondary" onClick={() => useCanvasStore.getState().exportCanvas('png')}>
          Export
        </Button>
      </div>
    </header>
  );
};
