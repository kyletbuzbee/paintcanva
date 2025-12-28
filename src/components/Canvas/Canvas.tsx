'use client'

import { useRef, useEffect, useState } from 'react'
import { fabric } from 'fabric'
import { useCanvasStore, Layer } from '@/lib/store/canvasStore'
import { nanoid } from 'nanoid'

// This is the core component that renders the Fabric.js canvas.
const Canvas = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const fabricCanvasRef = useRef<fabric.Canvas | null>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  // Get state and actions from our Zustand store
  const {
    width,
    height,
    backgroundColor,
    currentTool,
    brushColor,
    brushSize,
    fillColor,
    layers,
    setLayers,
    setSelectedLayerId,
    addLayer,
  } = useCanvasStore()

  // Effect to initialize the canvas and handle resizing
  useEffect(() => {
    if (!canvasRef.current || !containerRef.current) return

    const canvasElement = canvasRef.current
    const container = containerRef.current

    // Initialize Fabric canvas
    const fabricCanvas = new fabric.Canvas(canvasElement, {
      width: container.clientWidth,
      height: container.clientHeight,
      backgroundColor,
      fireRightClick: true,
      stopContextMenu: true,
    })
    fabricCanvasRef.current = fabricCanvas

    // Handle canvas events
    fabricCanvas.on('selection:created', (e) => {
      if (e.target) {
        setSelectedLayerId(e.target.data.id)
      }
    })

    fabricCanvas.on('selection:updated', (e) => {
        if (e.target) {
            setSelectedLayerId(e.target.data.id)
        }
    })

    fabricCanvas.on('selection:cleared', () => {
      setSelectedLayerId(null)
    })

    fabricCanvas.on('object:modified', (e) => {
      // This is where we would update the layer's properties in the store
      // For now, we'll just log it
      if (e.target) {
        console.log('Object modified:', e.target.data.id)
      }
    })

    // Handle resize
    const resizeObserver = new ResizeObserver((entries) => {
      const { width, height } = entries[0].contentRect
      fabricCanvas.setWidth(width)
      fabricCanvas.setHeight(height)
      fabricCanvas.renderAll()
    })
    resizeObserver.observe(container)

    // Cleanup
    return () => {
      resizeObserver.disconnect()
      fabricCanvas.dispose()
    }
  }, [backgroundColor, setSelectedLayerId])

  // Effect to handle tool changes
  useEffect(() => {
    const canvas = fabricCanvasRef.current
    if (!canvas) return

    if (currentTool === 'brush') {
      canvas.isDrawingMode = true
      canvas.freeDrawingBrush.color = brushColor
      canvas.freeDrawingBrush.width = brushSize
    } else {
      canvas.isDrawingMode = false
    }

    if (currentTool === 'rect') {
      const rect = new fabric.Rect({
        left: 100,
        top: 100,
        fill: fillColor,
        width: 200,
        height: 100,
        data: { id: nanoid() }, // Assign a unique ID
      })
      canvas.add(rect)
      canvas.setActiveObject(rect)

      // Add to store
      const newLayer: Layer = {
        id: rect.data.id,
        name: `Rectangle ${layers.length + 1}`,
        type: 'rect',
        visible: true,
        opacity: rect.opacity || 1,
        fill: rect.fill as string,
      }
      addLayer(newLayer)
      useCanvasStore.setState({ currentTool: 'select' }) // Switch back to select tool
    }
  }, [currentTool, brushColor, brushSize, fillColor, addLayer, layers.length])

  return (
    <div ref={containerRef} className="relative w-full h-full">
      <canvas ref={canvasRef} />
    </div>
  )
}

export default Canvas
