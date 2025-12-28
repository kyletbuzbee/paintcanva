import React, { useEffect, useCallback } from 'react';
import { fabric } from 'fabric';
import { useCanvasRef } from '../../lib/canvasContext';
import { useCanvasStore, LayerType } from '../../lib/store/canvasStore';

interface CanvasBoardProps {
    width?: number;
    height?: number;
}

const CanvasBoard: React.FC<CanvasBoardProps> = ({ width = 800, height = 600 }) => {
    const canvasRef = useCanvasRef();
    const { addLayer, setSelectedLayerId, updateLayer, currentTool, brushSize, brushColor } = useCanvasStore();

    const initCanvas = useCallback(() => {
        const canvas = new fabric.Canvas('canvas', {
            selection: true,
            uniformScaling: false,
            width,
            height,
        });

        canvasRef.current = canvas;

        // Event listeners for two-way sync
        canvas.on('object:added', (e) => {
            if (!e.target) return;
            const obj = e.target as fabric.Object & { id?: string; name?: string };
            addLayer({
                id: obj.id || Math.random().toString(36).substr(2, 9),
                type: (obj.type as LayerType) || 'rect',
                name: obj.name || 'Unnamed Layer',
                visible: obj.visible !== false,
                opacity: obj.opacity || 1,
                fill: (obj as any).fill || '#000000',
                stroke: (obj as any).stroke || '#000000',
                strokeWidth: (obj as any).strokeWidth || 1,
                x: obj.left || 0,
                y: obj.top || 0,
                rotation: obj.angle || 0,
            });
        });

        canvas.on('selection:created', (e) => {
            if (e.selected && e.selected.length > 0) {
                const obj = e.selected[0] as fabric.Object & { id?: string };
                setSelectedLayerId(obj.id || null);
            }
        });

        canvas.on('selection:cleared', () => {
            setSelectedLayerId(null);
        });

        canvas.on('object:modified', (e) => {
            if (e.target) {
                const obj = e.target as fabric.Object & { id?: string };
                updateLayer(obj.id || '', {
                    visible: obj.visible !== false,
                });
            }
        });

        canvas.on('object:removed', (e) => {
            if (e.target) {
                // Remove from store would need a removeLayer action
            }
        });

        canvas.on('path:created', (e) => {
            const pathEvent = e as fabric.IEvent<MouseEvent> & { path?: fabric.Path & { id?: string } };
            if (pathEvent.path) {
                pathEvent.path.id = pathEvent.path.id || Math.random().toString(36).substr(2, 9);
                addLayer({
                    id: pathEvent.path.id || '',
                    name: 'Paint Layer',
                    type: 'path',
                    visible: true,
                    opacity: 1,
                });
            }
        });

        return canvas;
    }, [addLayer, setSelectedLayerId, updateLayer, width, height]);

    useEffect(() => {
        const canvas = initCanvas();

        const handleResize = () => {
            if (canvasRef.current) {
                canvasRef.current.setDimensions({
                    width: window.innerWidth,
                    height: window.innerHeight,
                });
                canvasRef.current.requestRenderAll();
            }
        };

        window.addEventListener('resize', handleResize);

        return () => {
            window.removeEventListener('resize', handleResize);
            if (canvasRef.current) {
                canvasRef.current.dispose();
            }
        };
    }, [initCanvas]);

    // Update canvas mode based on current tool
    useEffect(() => {
        if (canvasRef.current) {
            if (currentTool === 'brush') {
                canvasRef.current.isDrawingMode = true;
                const brush = new fabric.PencilBrush(canvasRef.current);
                brush.color = brushColor;
                brush.width = brushSize;
                canvasRef.current.freeDrawingBrush = brush;
            } else {
                canvasRef.current.isDrawingMode = false;
            }
        }
    }, [currentTool, brushSize, brushColor]);

    const handleDrop = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        const files = e.dataTransfer.files;
        if (files.length > 0 && canvasRef.current) {
            const file = files[0];
            const reader = new FileReader();
            reader.onload = (event) => {
                const dataURL = event.target?.result as string;
                const id = Math.random().toString(36).substr(2, 9);
                fabric.Image.fromURL(dataURL, (img) => {
                    img.set({
                        left: e.clientX - 100, // Offset to center
                        top: e.clientY - 100,
                    });
                    ; (img as any).id = id;
                    canvasRef.current?.add(img);
                    canvasRef.current?.setActiveObject(img);

                    // Add to store
                    addLayer({
                        id,
                        name: `Image ${file.name}`,
                        type: 'image',
                        visible: true,
                        opacity: 1,
                    });
                });
            };
            reader.readAsDataURL(file);
        }
    }, [addLayer]);

    const handleDragOver = useCallback((e: React.DragEvent) => {
        e.preventDefault();
    }, []);

    return (
        <div
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100vw',
                height: '100vh',
                zIndex: 1,
            }}
        >
            <canvas
                id="canvas"
                style={{
                    width: '100vw',
                    height: '100vh',
                }}
            />
        </div>
    );
};

export default CanvasBoard;
