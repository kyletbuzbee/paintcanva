import React, { createContext, useContext, useRef, ReactNode } from 'react';
import { fabric } from 'fabric';

interface CanvasContextType {
    canvasRef: React.MutableRefObject<fabric.Canvas | null>;
}

const CanvasContext = createContext<CanvasContextType | undefined>(undefined);

export const useCanvasRef = (): React.MutableRefObject<fabric.Canvas | null> => {
    const context = useContext(CanvasContext);
    if (!context) {
        throw new Error('useCanvasRef must be used within a CanvasProvider');
    }
    return context.canvasRef;
};

interface CanvasProviderProps {
    children: ReactNode;
}

export const CanvasProvider: React.FC<CanvasProviderProps> = ({ children }) => {
    const canvasRef = useRef<fabric.Canvas | null>(null);

    return (
        <CanvasContext.Provider value={{ canvasRef }}>
            {children}
        </CanvasContext.Provider>
    );
};