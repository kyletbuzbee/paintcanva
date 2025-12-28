// @ts-expect-error - onnxruntime-web types not available
import * as ort from 'onnxruntime-web'

interface ObjectDetectionResult {
  id: string
  boundingBox: { x: number; y: number; width: number; height: number }
  confidence: number
  label: string
  mask?: ImageData
}

interface DetectionModel {
  session: ort.InferenceSession
  inputName: string
  outputNames: string[]
}

class AILayerDetector {
  private model: DetectionModel | null = null
  private isInitialized = false

  async initialize(): Promise<void> {
    if (this.isInitialized) return

    try {
      // Load U2Net model for object detection and segmentation
      const modelUrl = '/models/u2net.onnx'
      const session = await ort.InferenceSession.create(modelUrl)

      this.model = {
        session,
        inputName: session.inputNames[0],
        outputNames: session.outputNames
      }

      this.isInitialized = true
    } catch (error) {
      console.error('Failed to initialize AI detection model:', error)
      throw new Error('AI model initialization failed')
    }
  }

  async detectObjects(canvas: HTMLCanvasElement): Promise<ObjectDetectionResult[]> {
    if (!this.model || !this.isInitialized) {
      await this.initialize()
    }

    const inputTensor = this.preprocessImage(canvas)
    const outputs = await this.model!.session.run({ [this.model!.inputName]: inputTensor })

    return this.postprocessOutputs(outputs, canvas.width, canvas.height)
  }

  private preprocessImage(canvas: HTMLCanvasElement): ort.Tensor {
    // Resize and normalize image for model input
    const targetSize = 320
    const ctx = document.createElement('canvas').getContext('2d')!
    ctx.canvas.width = targetSize
    ctx.canvas.height = targetSize

    // Draw canvas to target size
    ctx.drawImage(canvas, 0, 0, targetSize, targetSize)

    // Get image data
    const imageData = ctx.getImageData(0, 0, targetSize, targetSize)
    const data = imageData.data

    // Convert to float32 array and normalize
    const floatData = new Float32Array(targetSize * targetSize * 3)
    let idx = 0
    for (let i = 0; i < data.length; i += 4) {
      // Convert RGB and normalize to [0, 1]
      floatData[idx++] = data[i] / 255.0     // R
      floatData[idx++] = data[i + 1] / 255.0 // G
      floatData[idx++] = data[i + 2] / 255.0 // B
    }

    // Create tensor with shape [1, 3, 320, 320]
    return new ort.Tensor('float32', floatData, [1, 3, targetSize, targetSize])
  }

  private postprocessOutputs(outputs: Record<string, ort.Tensor>, originalWidth: number, originalHeight: number): ObjectDetectionResult[] {
    // U2Net outputs a mask, we need to process it to find objects
    const maskOutput = outputs[this.model!.outputNames[0]]
    const maskData = maskOutput.data as Float32Array

    // Find connected components in the mask
    const objects = this.findObjectsInMask(maskData, originalWidth, originalHeight)

    return objects.map((obj, index) => ({
      id: `object_${index}`,
      boundingBox: obj.bbox,
      confidence: obj.confidence,
      label: 'detected_object',
      mask: obj.mask
    }))
  }

  private findObjectsInMask(maskData: Float32Array, width: number, height: number): Array<{
    bbox: { x: number; y: number; width: number; height: number }
    confidence: number
    mask: ImageData
  }> {
    // Simple connected component analysis
    const threshold = 0.5
    const visited = new Uint8Array(maskData.length)
    const objects: Array<{
      bbox: { x: number; y: number; width: number; height: number }
      confidence: number
      mask: ImageData
    }> = []

    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const idx = y * width + x
        const pixelValue = maskData[idx]

        if (pixelValue > threshold && !visited[idx]) {
          const component = this.findConnectedComponent(maskData, visited, x, y, width, height, threshold)
          if (component.pixels.length > 100) { // Filter out small noise
            objects.push({
              bbox: component.bbox,
              confidence: component.avgValue,
              mask: this.createMaskFromComponent(component, width, height)
            })
          }
        }
      }
    }

    return objects
  }

  private findConnectedComponent(
    maskData: Float32Array,
    visited: Uint8Array,
    startX: number,
    startY: number,
    width: number,
    height: number,
    threshold: number
  ): {
    pixels: Array<{ x: number, y: number, value: number }>
    bbox: { x: number; y: number; width: number; height: number }
    avgValue: number
  } {
    const pixels: Array<{ x: number, y: number, value: number }> = []
    const queue: Array<{ x: number, y: number }> = [{ x: startX, y: startY }]
    let minX = startX, maxX = startX, minY = startY, maxY = startY
    let totalValue = 0

    while (queue.length > 0) {
      const { x, y } = queue.shift()!
      const idx = y * width + x

      if (x < 0 || x >= width || y < 0 || y >= height || visited[idx] || maskData[idx] <= threshold) {
        continue
      }

      visited[idx] = 1
      const value = maskData[idx]
      pixels.push({ x, y, value })
      totalValue += value

      minX = Math.min(minX, x)
      maxX = Math.max(maxX, x)
      minY = Math.min(minY, y)
      maxY = Math.max(maxY, y)

      // Add neighbors
      queue.push({ x: x + 1, y }, { x: x - 1, y }, { x, y: y + 1 }, { x, y: y - 1 })
    }

    return {
      pixels,
      bbox: {
        x: minX,
        y: minY,
        width: maxX - minX + 1,
        height: maxY - minY + 1
      },
      avgValue: totalValue / pixels.length
    }
  }

  private createMaskFromComponent(component: {
    pixels: Array<{ x: number, y: number, value: number }>
  }, width: number, height: number): ImageData {
    const mask = new ImageData(width, height)
    const data = mask.data

    component.pixels.forEach(({ x, y }: { x: number, y: number }) => {
      const idx = (y * width + x) * 4
      data[idx] = 255     // R
      data[idx + 1] = 255 // G
      data[idx + 2] = 255 // B
      data[idx + 3] = 255 // A
    })

    return mask
  }
}

// Singleton instance
export const aiDetector = new AILayerDetector()

// Export for direct use
export default AILayerDetector