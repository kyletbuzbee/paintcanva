'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import { useCanvasStore } from '@/lib/store/canvasStore'
import { useCollaborationStore } from '@/lib/store/collaborationStore'
import { initCollaboration } from '@/lib/collaboration/yjs'
import { useCanvasRef } from '@/lib/canvasContext' // Import useCanvasRef
import { fabric } from 'fabric' // Import fabric for type information

interface PathCreatedEvent extends fabric.IEvent<MouseEvent> {
  path: fabric.Path;
}

interface CanvasBoardProps {
  width?: number
  height?: number
}

export default function CanvasBoard({ width = 800, height = 600 }: CanvasBoardProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null) // This will be the actual canvas DOM element
  const fabricCanvasRef = useCanvasRef(); // This will give us the fabric.Canvas instance from the context.

  const drawingCanvasRef = useRef<HTMLCanvasElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  // const fabricCanvasInstanceRef = useRef<fabric.Canvas | null>(null); // Removed, now using fabricCanvasRef
  const [drawingCanvas, setDrawingCanvas] = useState<fabric.Canvas | null>(null) // Use fabric.Canvas type
  const drawingCanvasInstanceRef = useRef<fabric.Canvas | null>(null); // New ref for the drawing canvas instance

  // -- STORE CONNECTIONS --
  const {
    currentTool,
    brushSize,
    brushColor,
    fillColor,
    addHistory,
    addLayer,
    updateLayer,
  } = useCanvasStore();
  
  const { isCollaborating, collaborators } = useCollaborationStore();

  // This is the new exportCanvas function that will be passed to the store
  const exportCanvas = useCallback((format: 'png' | 'jpeg' | 'svg') => {
    if (!fabricCanvasRef.current) return; // Use fabricCanvasRef

    let dataUrl: string;
    let filename: string;

    switch (format) {
      case 'svg':
        dataUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(fabricCanvasRef.current.toSVG())}`;
        filename = `canvas.${format}`;
        break;
      case 'jpeg':
        dataUrl = fabricCanvasRef.current.toDataURL({
          format: 'jpeg',
          quality: 0.8,
        });
        filename = `canvas.${format}`;
        break;
      case 'png':
      default:
        dataUrl = fabricCanvasRef.current.toDataURL({
          format: 'png',
        });
        filename = `canvas.${format}`;
        break;
    }

    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = filename;
    document.body.appendChild(link);
    document.body.removeChild(link);
  }, [fabricCanvasRef]);

  // -- INTERNAL STATE REFS --
  // We use refs for drawing state to avoid re-renders during mouse movements
  const isDrawing = useRef(false);
  const startPoint = useRef({ x: 0, y: 0 });
  const activeObject = useRef<fabric.Object | null>(null); // Use fabric.Object type

  // 3. Define Event Listeners
  const setupCanvasEvents = useCallback((canvas: fabric.Canvas) => { // Use fabric.Canvas type
    
    // -> Selection Sync (Fixes Properties Panel)
    const handleSelection = () => {
      // Selection handling would go here if needed
    }
    canvas.on('selection:created', handleSelection)
    canvas.on('selection:updated', handleSelection)
    canvas.on('selection:cleared', handleSelection)

    // -> History Sync
    canvas.on('object:modified', () => addHistory({ action: 'modify' }))
    canvas.on('path:created', () => {
      if (currentTool === 'brush' && drawingCanvasInstanceRef.current && fabricCanvasRef.current) {
        // Flatten the drawing canvas into an image and add it to the main canvas
        const dataURL = drawingCanvasInstanceRef.current.toDataURL();
        fabric.Image.fromURL(dataURL, (img: fabric.Image) => {
          if (fabricCanvasRef.current) {
            fabricCanvasRef.current.add(img);
          }
          if (drawingCanvasInstanceRef.current) { // Added null check
            drawingCanvasInstanceRef.current.clear();
          }
        });
      }
      addHistory({ action: 'add' })
    })

    // -> Shape Drawing Logic: MouseDown
    canvas.on('mouse:down', (o: fabric.IEvent) => { // Use fabric.IEvent type
      const tool = currentTool
      if (!['rectangle', 'circle', 'text'].includes(tool) || !o.pointer) return // fabric is globally available

      isDrawing.current = true
      const pointer = canvas.getPointer(o.e)
      startPoint.current = { x: pointer.x, y: pointer.y }

      let shape: fabric.Object | null = null; // Use fabric.Object type
      const commonProps = {
        fill: fillColor || 'transparent',
        stroke: brushColor || '#000',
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
      } else if (tool === 'text') {
        // Create text input overlay
        const textInput = document.createElement('input');
        textInput.type = 'text';
        textInput.value = 'Double-click to edit';
        textInput.style.position = 'absolute';
        textInput.style.left = `${pointer.x}px`;
        textInput.style.top = `${pointer.y}px`;
        textInput.style.zIndex = '1000';
        textInput.style.background = 'white';
        textInput.style.border = '1px solid #ccc';
        textInput.style.padding = '4px';
        textInput.style.fontSize = '16px';
        
        document.body.appendChild(textInput);
        textInput.focus();
        
        const handleTextComplete = () => {
          if (textInput.value.trim()) {
            const textObj = new fabric.Textbox(textInput.value, {
              left: pointer.x,
              top: pointer.y,
              fontSize: 24,
              fill: brushColor,
              selectable: true
            });
            canvas.add(textObj);
            addHistory({ action: 'add' });
          }
          document.body.removeChild(textInput);
          isDrawing.current = false;
        };

        textInput.addEventListener('blur', handleTextComplete);
        textInput.addEventListener('keydown', (e) => {
          if (e.key === 'Enter') {
            handleTextComplete();
          }
        });

        return; // Exit early for text tool
      }

      if (shape) {
        activeObject.current = shape
        canvas.add(shape)
      }
    })

    // -> Shape Drawing Logic: MouseMove
    canvas.on('mouse:move', (o: fabric.IEvent) => { // Use fabric.IEvent type
      if (!isDrawing.current || !activeObject.current) return // fabric is globally available
      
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
        const circleShape = shape as fabric.Circle; // Assert type
        const radius = Math.sqrt(
          Math.pow(pointer.x - start.x, 2) + Math.pow(pointer.y - start.y, 2)
        ) / 2
        
        // Adjust origin to keep circle under mouse
        const left = Math.min(start.x, pointer.x)
        const top = Math.min(start.y, pointer.y)
        
        circleShape.set({ radius, left, top }) // Use circleShape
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
          // setCurrentTool('select')
          
          activeObject.current = null
        }
      }
    })
  }, [addHistory, currentTool, fillColor, brushColor, fabricCanvasRef]);

  // 1. Initialize Canvas
  useEffect(() => {
    // Only initialize if fabric is loaded and refs are available
    if (!canvasRef.current || !drawingCanvasRef.current) return; 

    // Important: fabric.Canvas needs the DOM element, not the ref object itself for its first argument
    const mainCanvasElement = canvasRef.current;
    const drawingCanvasElement = drawingCanvasRef.current;

    const canvas = new fabric.Canvas(mainCanvasElement, {
      width,
      height,
      backgroundColor: '#ffffff',
      selection: true,
      preserveObjectStacking: true,
    });

    const dCanvas = new fabric.Canvas(drawingCanvasElement, {
      width,
      height,
      isDrawingMode: true,
    });

    fabricCanvasRef.current = canvas; // Store fabric.Canvas instance
    setDrawingCanvas(dCanvas);
    drawingCanvasInstanceRef.current = dCanvas; // Set the ref for the drawing canvas


    // Initialize Collaboration (YJS)
    if (isCollaborating) {
      initCollaboration(canvas);
    }

    // Attach Event Listeners
    setupCanvasEvents(canvas);

    canvas.on('path:created', (e) => {
      const newPath = (e as PathCreatedEvent).path;
      // This ensures the "Layer" panel in your picture adds an item immediately
      addLayer({
        id: crypto.randomUUID(),
        type: 'path',
        name: 'Brush Stroke',
        visible: true,
        locked: false,
        opacity: newPath.opacity || 1,
      });
    });

    canvas.on('object:modified', (e) => {
      const activeObject = e.target as fabric.Object & { id: string };
      if (!activeObject) return;
      
      // Syncs the X, Y, and Scale back to your Sidebar
      updateLayer(activeObject.id!, { // 'id!' is used to assert that id is not null
        x: activeObject.left,
        y: activeObject.top,
        width: activeObject.width! * activeObject.scaleX!,
        height: activeObject.height! * activeObject.scaleY!,
      });
    });

    return () => {
      canvas.dispose();
      dCanvas.dispose();
    };
  }, [width, height, isCollaborating, setupCanvasEvents, fabricCanvasRef, addLayer, updateLayer]); // Added addLayer, updateLayer to dependencies

  useEffect(() => {
    if (fabricCanvasRef.current) { // Depend on fabricCanvasRef.current
      useCanvasStore.setState({ exportCanvas });
    }
  }, [exportCanvas, fabricCanvasRef]);
  
  // 2. Sync Tools & Properties (The "Wiring")
  useEffect(() => {
    if (!fabricCanvasRef.current || !drawingCanvasInstanceRef.current) return // No fabric dependency here, as it's globally imported

    if (currentTool === 'brush') {
      drawingCanvasInstanceRef.current.isDrawingMode = true;
      drawingCanvasInstanceRef.current.freeDrawingBrush = new fabric.PencilBrush(drawingCanvasInstanceRef.current)
      drawingCanvasInstanceRef.current.freeDrawingBrush.width = brushSize
      drawingCanvasInstanceRef.current.freeDrawingBrush.color = brushColor
    } else if (currentTool === 'eraser') {
      drawingCanvasInstanceRef.current.isDrawingMode = true;
      drawingCanvasInstanceRef.current.freeDrawingBrush = new fabric.PencilBrush(drawingCanvasInstanceRef.current)
      drawingCanvasInstanceRef.current.freeDrawingBrush.width = brushSize
      drawingCanvasInstanceRef.current.freeDrawingBrush.color = '#ffffff' // White for erasing
    } else {
      drawingCanvasInstanceRef.current.isDrawingMode = false;
    }

    // Reset standard modes
    if (fabricCanvasRef.current) { // Null check
      fabricCanvasRef.current.isDrawingMode = false 
      fabricCanvasRef.current.selection = true 
      fabricCanvasRef.current.defaultCursor = 'default' 

      // -- SHAPE MODES --
      if (['rectangle', 'circle', 'text'].includes(currentTool)) {
        fabricCanvasRef.current.selection = false 
        fabricCanvasRef.current.defaultCursor = 'crosshair' 
        
        // Make existing objects unselectable while drawing to prevent accidental drags
        fabricCanvasRef.current.getObjects().forEach((obj: fabric.Object) => { 
          obj.selectable = false
          obj.evented = false
        })
      }
      // -- SELECT MODE --
      else if (currentTool === 'select') {
        fabricCanvasRef.current.getObjects().forEach((obj: fabric.Object) => { 
          obj.selectable = true
          obj.evented = true
        })
      }

      fabricCanvasRef.current.requestRenderAll() 
    }
  }, [currentTool, brushSize, brushColor, fabricCanvasRef, drawingCanvasInstanceRef])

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