'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import { fabric } from 'fabric'
import { useCanvasStore } from '@/lib/store/canvasStore'
import { useCollaborationStore } from '@/lib/store/collaborationStore'
import { initCollaboration } from '@/lib/collaboration/yjs'

interface CanvasBoardProps {
  width?: number
  height?: number
}

export default function CanvasBoard({ width = 800, height = 600 }: CanvasBoardProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const drawingCanvasRef = useRef<HTMLCanvasElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const [fabricCanvas, setFabricCanvas] = useState<fabric.Canvas | null>(null)
  const [drawingCanvas, setDrawingCanvas] = useState<fabric.Canvas | null>(null)

  // -- STORE CONNECTIONS --
  const {
    currentTool,
    brushSize,
    brushColor,
    addHistory,
  } = useCanvasStore();
  
  const { isCollaborating, collaborators } = useCollaborationStore();

  // This is the new exportCanvas function that will be passed to the store
  const exportCanvas = useCallback((format: 'png' | 'jpeg' | 'svg') => {
    if (!fabricCanvas) return;

    let dataUrl: string;
    let filename: string;

    switch (format) {
      case 'svg':
        dataUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(fabricCanvas.toSVG())}`;
        filename = `canvas.${format}`;
        break;
      case 'jpeg':
        dataUrl = fabricCanvas.toDataURL({
          format: 'jpeg',
          quality: 0.8,
        });
        filename = `canvas.${format}`;
        break;
      case 'png':
      default:
        dataUrl = fabricCanvas.toDataURL({
          format: 'png',
        });
        filename = `canvas.${format}`;
        break;
    }

    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }, [fabricCanvas]);
  
  // -- INTERNAL STATE REFS --
  // We use refs for drawing state to avoid re-renders during mouse movements
  const isDrawing = useRef(false);
  const startPoint = useRef({ x: 0, y: 0 });
  const activeObject = useRef<fabric.Object | null>(null);

  // 3. Define Event Listeners
  const setupCanvasEvents = useCallback((canvas: fabric.Canvas) => {
    
    // -> Selection Sync (Fixes Properties Panel)
    const handleSelection = () => {
      // Selection handling would go here if needed
    }
    canvas.on('selection:created', handleSelection)
    canvas.on('selection:updated', handleSelection)
    canvas.on('selection:cleared', handleSelection)

    // -> History Sync
    canvas.on('object:modified', () => addHistory({ action: 'modify' }))
    canvas.on('path:created', (e) => {
      if (currentTool === 'brush') {
        // Flatten the drawing canvas into an image and add it to the main canvas
        const dataURL = (drawingCanvas as fabric.Canvas).toDataURL();
        fabric.Image.fromURL(dataURL, (img) => {
          (fabricCanvas as fabric.Canvas).add(img);
          (drawingCanvas as fabric.Canvas).clear();
        });
      }
      addHistory({ action: 'add' })
    })

    // -> Shape Drawing Logic: MouseDown
    canvas.on('mouse:down', (o) => {
      const tool = useCanvasStore.getState().currentTool
      if (!['rectangle', 'circle'].includes(tool) || !o.pointer) return

      isDrawing.current = true
      const pointer = canvas.getPointer(o.e)
      startPoint.current = { x: pointer.x, y: pointer.y }

      let shape: fabric.Object | null = null
      const commonProps = {
        fill: useCanvasStore.getState().fillColor || 'transparent',
        stroke: useCanvasStore.getState().brushColor || '#000',
        strokeWidth: 2,
        selectable: false, // Initially false until finished drawing
        evented: false
      }

      if (tool === 'rectangle') {
        shape = new fabric.Rect({
          left: pointer.x,
          top: pointer.y,
          width: 0,
          height: 0,
          ...commonProps
        })
      } else if (tool === 'circle') {
        shape = new fabric.Circle({
          left: pointer.x,
          top: pointer.y,
          radius: 0,
          originX: 'left',
          originY: 'top',
          ...commonProps
        })
      }

      if (shape) {
        activeObject.current = shape
        canvas.add(shape)
      }
    })

    // -> Shape Drawing Logic: MouseMove
    canvas.on('mouse:move', (o) => {
      if (!isDrawing.current || !activeObject.current) return
      
      const pointer = canvas.getPointer(o.e)
      const start = startPoint.current
      const shape = activeObject.current

      if (shape instanceof fabric.Rect) {
        // Handle negative width/height (drawing backwards/upwards)
        const left = Math.min(start.x, pointer.x)
        const top = Math.min(start.y, pointer.y)
        const width = Math.abs(pointer.x - start.x)
        const height = Math.abs(pointer.y - start.y)
        
        shape.set({ left, top, width, height })
      } else if (shape instanceof fabric.Circle) {
        const radius = Math.sqrt(
          Math.pow(pointer.x - start.x, 2) + Math.pow(pointer.y - start.y, 2)
        ) / 2
        
        // Adjust origin to keep circle under mouse
        const left = Math.min(start.x, pointer.x)
        const top = Math.min(start.y, pointer.y)
        
        shape.set({ radius, left, top })
      }
      canvas.renderAll()
    })

    // -> Shape Drawing Logic: MouseUp
    canvas.on('mouse:up', () => {
      if (isDrawing.current) {
        isDrawing.current = false
        if (activeObject.current) {
          activeObject.current.setCoords()
          addHistory({ action: 'add' })
          
          // Optional: Auto-switch back to select tool after drawing
          // useCanvasStore.getState().setCurrentTool('select')
          
          activeObject.current = null
        }
      }
    })
  }, [addHistory, currentTool, drawingCanvas, fabricCanvas]);

  // 1. Initialize Canvas
  useEffect(() => {
    if (!canvasRef.current || !drawingCanvasRef.current) return;

    const canvas = new fabric.Canvas(canvasRef.current, {
      width,
      height,
      backgroundColor: '#ffffff',
      selection: true,
      preserveObjectStacking: true,
    });

    const dCanvas = new fabric.Canvas(drawingCanvasRef.current, {
      width,
      height,
      isDrawingMode: true,
    });

    setFabricCanvas(canvas);
    setDrawingCanvas(dCanvas);

    // Initialize Collaboration (YJS)
    if (isCollaborating) {
      initCollaboration(canvas);
    }

    // Attach Event Listeners
    setupCanvasEvents(canvas);

    return () => {
      canvas.dispose();
      dCanvas.dispose();
    };
  }, [width, height, isCollaborating, setupCanvasEvents]);

  useEffect(() => {
    useCanvasStore.setState({ exportCanvas });
  }, [fabricCanvas, exportCanvas]);
  
  // 2. Sync Tools & Properties (The "Wiring")
  useEffect(() => {
    if (!fabricCanvas || !drawingCanvas) return

    if (currentTool === 'brush') {
      drawingCanvas.isDrawingMode = true;
      drawingCanvas.freeDrawingBrush = new fabric.PencilBrush(drawingCanvas)
      drawingCanvas.freeDrawingBrush.width = brushSize
      drawingCanvas.freeDrawingBrush.color = brushColor
    } else {
      drawingCanvas.isDrawingMode = false;
    }

    // Reset standard modes
    fabricCanvas.isDrawingMode = false
    fabricCanvas.selection = true
    fabricCanvas.defaultCursor = 'default'

    // -- SHAPE MODES --
    if (['rectangle', 'circle'].includes(currentTool)) {
      fabricCanvas.selection = false // Disable drag-selection so we can draw shapes
      fabricCanvas.defaultCursor = 'crosshair'
      
      // Make existing objects unselectable while drawing to prevent accidental drags
      fabricCanvas.getObjects().forEach(obj => {
        obj.selectable = false
        obj.evented = false
      })
    }
    // -- SELECT MODE --
    else if (currentTool === 'select') {
      // Re-enable selection for all objects
      fabricCanvas.getObjects().forEach(obj => {
        obj.selectable = true
        obj.evented = true
      })
    }

    fabricCanvas.requestRenderAll()
  }, [fabricCanvas, drawingCanvas, currentTool, brushSize, brushColor])
  
  return (
    <div 
      ref={containerRef}
      className="relative w-full h-full bg-gray-50 dark:bg-gray-900 overflow-hidden"
    >
      <canvas 
        ref={canvasRef}
        className="absolute inset-0 outline-none"
      />
      <canvas
        ref={drawingCanvasRef}
        className="absolute inset-0 outline-none"
      />
      
      {/* Collaborator Cursors Overlay */}
      {collaborators.map((c) => (
        <div
          key={c.id}
          className="absolute w-4 h-4 pointer-events-none z-50 transition-all duration-75 ease-out"
          style={{ left: c.cursor.x, top: c.cursor.y }}
        >
          <div className="w-3 h-3 rounded-full border border-white shadow-sm" style={{ backgroundColor: c.color }} />
          <span className="absolute left-4 top-0 bg-black/80 text-white text-[10px] px-1.5 rounded whitespace-nowrap">
            {c.name}
          </span>
        </div>
      ))}
    </div>
  )
}