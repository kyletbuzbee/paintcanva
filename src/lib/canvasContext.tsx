import React, { createContext, useContext, useRef, MutableRefObject } from 'react';
import { fabric } from 'fabric';

interface CanvasContextType {
  canvas: MutableRefObject<fabric.Canvas | null>;
}

const CanvasContext = createContext<CanvasContextType | undefined>(undefined);

export const CanvasProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const canvasRef = useRef<fabric.Canvas | null>(null);

  return (
    <CanvasContext.Provider value={{ canvas: canvasRef }}>
      {children}
    </CanvasContext.Provider>
  );
};

export const useCanvasRef = () => {
  const context = useContext(CanvasContext);
  if (context === undefined) {
    throw new Error('useCanvasRef must be used within a CanvasProvider');
  }
  return context.canvas;
};
