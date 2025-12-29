import { throttle } from './utils'
import { fabric } from 'fabric'

type PerfGlobal = typeof globalThis & { [key: string]: number };

// Performance monitoring utilities
export class PerformanceMonitor {
    private static instance: PerformanceMonitor
    private measurements: Map<string, number[]> = new Map()
    private isEnabled: boolean = process.env.NODE_ENV === 'development'

    static getInstance(): PerformanceMonitor {
        if (!PerformanceMonitor.instance) {
            PerformanceMonitor.instance = new PerformanceMonitor()
        }
        return PerformanceMonitor.instance
    }

    startTimer(label: string): void {
        if (!this.isEnabled) return
            ; (globalThis as PerfGlobal)[`__perf_${label}`] = performance.now()
    }

    endTimer(label: string): number {
        if (!this.isEnabled) return 0
        const startTime = (globalThis as PerfGlobal)[`__perf_${label}`]
        if (!startTime) return 0

        const duration = performance.now() - startTime
        this.recordMeasurement(label, duration)
        return duration
    }

    private recordMeasurement(label: string, duration: number): void {
        if (!this.measurements.has(label)) {
            this.measurements.set(label, [])
        }
        const measurements = this.measurements.get(label)!
        measurements.push(duration)

        // Keep only last 100 measurements
        if (measurements.length > 100) {
            measurements.shift()
        }
    }

    getAverageTime(label: string): number {
        const measurements = this.measurements.get(label)
        if (!measurements || measurements.length === 0) return 0

        return measurements.reduce((sum, time) => sum + time, 0) / measurements.length
    }

    getStats(): Record<string, { avg: number; min: number; max: number }> {
        const stats: Record<string, { avg: number; min: number; max: number }> = {}

        this.measurements.forEach((measurements, label) => {
            const avg = this.getAverageTime(label)
            const min = Math.min(...measurements)
            const max = Math.max(...measurements)

            stats[label] = { avg, min, max }
        })

        return stats
    }

    clear(): void {
        this.measurements.clear()
    }
}

// Extended Fabric Object interface for performance optimization
interface PerformanceFabricObject extends fabric.Object {
    id?: string
    uuid?: string
    optimizeCaching?: boolean
    objectCaching?: boolean
}

// Canvas performance utilities
export class CanvasPerformanceOptimizer {
    private static instance: CanvasPerformanceOptimizer
    private canvas: fabric.Canvas | null = null
    private isOptimized: boolean = false
    private objectCache: Map<string, fabric.Object> = new Map()
    private visibleObjects: Set<string> = new Set()

    static getInstance(): CanvasPerformanceOptimizer {
        if (!CanvasPerformanceOptimizer.instance) {
            CanvasPerformanceOptimizer.instance = new CanvasPerformanceOptimizer()
        }
        return CanvasPerformanceOptimizer.instance
    }

    setCanvas(canvas: fabric.Canvas): void {
        this.canvas = canvas
        this.setupOptimizations()
    }

    private setupOptimizations(): void {
        if (!this.canvas || this.isOptimized) return

        // Disable unnecessary features for performance
        this.canvas.skipOffscreen = true
        this.canvas.enableRetinaScaling = false
        this.canvas.preserveObjectStacking = true

        // Optimize rendering
        this.canvas.renderOnAddRemove = false
        this.canvas.selection = false

        // Setup object culling
        this.setupObjectCulling()

        this.isOptimized = true
    }

    private setupObjectCulling(): void {
        if (!this.canvas) return

        // Throttle viewport change detection
        const handleViewportChange = throttle(() => {
            this.updateVisibleObjects()
        }, 16) // ~60fps

        this.canvas.on('viewport:changed', handleViewportChange)
        this.canvas.on('object:added', handleViewportChange)
        this.canvas.on('object:removed', handleViewportChange)
    }

    private updateVisibleObjects(): void {
        if (!this.canvas) return

        const viewport = this.canvas.viewportTransform
        if (!viewport) return

        const visibleObjects = new Set<string>()
        const objects = this.canvas.getObjects()

        for (const obj of objects) {
            if (this.isObjectVisible(obj)) {
                const id = (obj as PerformanceFabricObject).id || ''
                visibleObjects.add(id)
                this.objectCache.set(id, obj)
            }
        }

        // Hide objects that are no longer visible
        for (const [id, cachedObj] of this.objectCache) {
            if (!visibleObjects.has(id)) {
                if (this.canvas) {
                    this.canvas.remove(cachedObj);
                }
                if (typeof (cachedObj as unknown as { dispose: () => void }).dispose === 'function') {
                    (cachedObj as unknown as { dispose: () => void }).dispose();
                }
                this.objectCache.delete(id);
            }
        }

        // Show objects that are now visible
        for (const obj of objects) {
            const id = (obj as PerformanceFabricObject).id || ''
            if (visibleObjects.has(id) && !obj.visible) {
                obj.visible = true
            }
        }

        this.visibleObjects = visibleObjects
    }

    private isObjectVisible(obj: fabric.Object): boolean {
        if (!this.canvas) return false

        const viewport = this.canvas.viewportTransform
        if (!viewport) return true

        // Get object bounding box in canvas coordinates
        const bbox = obj.getBoundingRect()

        // Get viewport bounds
        const viewportWidth = this.canvas.getWidth()
        const viewportHeight = this.canvas.getHeight()

        // Simple culling: check if object is outside viewport
        const isOutsideLeft = bbox.left > viewportWidth
        const isOutsideRight = bbox.left + bbox.width < 0
        const isOutsideTop = bbox.top > viewportHeight
        const isOutsideBottom = bbox.top + bbox.height < 0

        return !(isOutsideLeft || isOutsideRight || isOutsideTop || isOutsideBottom)
    }

    optimizeImageLoading(): void {
        if (!this.canvas) return

        // Set image crossOrigin to anonymous for better caching
        fabric.Image.prototype.crossOrigin = 'anonymous'

        // Optimize image objects
        this.canvas.getObjects('image').forEach((obj) => {
            const imageObj = obj as fabric.Image & { optimizeCaching?: boolean; objectCaching?: boolean }
            imageObj.optimizeCaching = true
            imageObj.objectCaching = true
        })
    }

    batchRender(objects: fabric.Object[]): void {
        if (!this.canvas) return

        this.canvas.discardActiveObject()
        this.canvas.renderOnAddRemove = false

        objects.forEach(obj => {
            this.canvas?.add(obj)
        })

        this.canvas.renderOnAddRemove = true
        this.canvas.requestRenderAll()
    }

    clearCache(): void {
        this.objectCache.clear()
        this.visibleObjects.clear()
    }

    destroy(): void {
        if (this.canvas) {
            this.canvas.off('viewport:changed')
            this.canvas.off('object:added')
            this.canvas.off('object:removed')
        }
        this.clearCache()
        this.isOptimized = false
    }
}

// Image loading optimization
export class ImageLoader {
    private static cache: Map<string, HTMLImageElement> = new Map()
    private static loadingPromises: Map<string, Promise<HTMLImageElement>> = new Map()

    static async loadImage(src: string): Promise<HTMLImageElement> {
        // Return cached image if available
        if (this.cache.has(src)) {
            return this.cache.get(src)!
        }

        // Return existing promise if image is being loaded
        if (this.loadingPromises.has(src)) {
            return this.loadingPromises.get(src)!
        }

        // Create new loading promise
        const promise = new Promise<HTMLImageElement>((resolve, reject) => {
            const img = new Image()
            img.crossOrigin = 'anonymous'

            img.onload = () => {
                this.cache.set(src, img)
                this.loadingPromises.delete(src)
                resolve(img)
            }

            img.onerror = () => {
                this.loadingPromises.delete(src)
                reject(new Error(`Failed to load image: ${src}`))
            }

            img.src = src
        })

        this.loadingPromises.set(src, promise)
        return promise
    }

    static clearCache(): void {
        this.cache.clear()
        this.loadingPromises.clear()
    }

    static getCacheSize(): number {
        return this.cache.size
    }
}

// Memory management utilities
export class MemoryManager {
    private static instance: MemoryManager
    private cleanupInterval: NodeJS.Timeout | null = null
    private maxCacheSize: number = 50 // Maximum number of cached images

    static getInstance(): MemoryManager {
        if (!MemoryManager.instance) {
            MemoryManager.instance = new MemoryManager()
        }
        return MemoryManager.instance
    }

    startCleanup(): void {
        if (this.cleanupInterval) return

        this.cleanupInterval = setInterval(() => {
            this.performCleanup()
        }, 30000) // Cleanup every 30 seconds
    }

    stopCleanup(): void {
        if (this.cleanupInterval) {
            clearInterval(this.cleanupInterval)
            this.cleanupInterval = null
        }
    }

    private performCleanup(): void {
        const currentCacheSize = ImageLoader.getCacheSize()

        if (currentCacheSize > this.maxCacheSize) {
            // Clear oldest entries
            ImageLoader.clearCache()
        }

        // Force garbage collection if available
        if (globalThis.gc) {
            try {
                globalThis.gc()
            } catch {
                // GC might not be available in all environments
            }
        }
    }

    destroy(): void {
        this.stopCleanup()
        ImageLoader.clearCache()
    }
}

// Export singleton instances
export const performanceMonitor = PerformanceMonitor.getInstance()
export const canvasOptimizer = CanvasPerformanceOptimizer.getInstance()
export const memoryManager = MemoryManager.getInstance()