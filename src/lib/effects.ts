// Advanced Effects and Filters System

import { fabric } from "fabric";

export interface EffectOptions {
  blur?: number;
  brightness?: number;
  contrast?: number;
  saturation?: number;
  hue?: number;
  shadow?: {
    color: string;
    blur: number;
    offsetX: number;
    offsetY: number;
  };
  glow?: {
    color: string;
    blur: number;
    intensity: number;
  };
  grayscale?: boolean;
  sepia?: boolean;
  invert?: boolean;
  pixelate?: number;
  vintage?: boolean;
  kodachrome?: boolean;
  technicolor?: boolean;
  polaroid?: boolean;
  blendMode?:
    | "normal"
    | "multiply"
    | "screen"
    | "overlay"
    | "darken"
    | "lighten"
    | "color-dodge"
    | "color-burn"
    | "hard-light"
    | "soft-light"
    | "difference"
    | "exclusion"
    | "hue"
    | "saturation"
    | "color"
    | "luminosity";
}

export class EffectsEngine {
  private static instance: EffectsEngine;
  private canvas: fabric.Canvas | null = null;

  static getInstance(): EffectsEngine {
    if (!EffectsEngine.instance) {
      EffectsEngine.instance = new EffectsEngine();
    }
    return EffectsEngine.instance;
  }

  setCanvas(canvas: fabric.Canvas): void {
    this.canvas = canvas;
  }

  // Blur Effects
  applyGaussianBlur(object: fabric.Object, blur: number): void {
    if (!this.canvas) return;

    const filter = new fabric.Image.filters.Blur({
      blur: blur / 10, // Normalize blur value
    });

    this.applyFilter(object, filter);
  }

  applyMotionBlur(
    object: fabric.Object,
    angle: number,
    distance: number
  ): void {
    if (!this.canvas) return;

    const filter = new fabric.Image.filters.Convolute({
      matrix: this.createMotionBlurMatrix(angle, distance),
    });

    this.applyFilter(object, filter);
  }

  // Color Effects
  applyBrightness(object: fabric.Object, brightness: number): void {
    const filter = new fabric.Image.filters.Brightness({
      brightness: brightness / 100,
    });

    this.applyFilter(object, filter);
  }

  applyContrast(object: fabric.Object, contrast: number): void {
    const filter = new fabric.Image.filters.Contrast({
      contrast: contrast / 100,
    });

    this.applyFilter(object, filter);
  }

  applySaturation(object: fabric.Object, saturation: number): void {
    const filter = new fabric.Image.filters.Saturation({
      saturation: saturation / 100,
    });

    this.applyFilter(object, filter);
  }

  applyHueRotation(object: fabric.Object, hue: number): void {
    const filter = new fabric.Image.filters.HueRotation({
      rotation: (hue * Math.PI) / 180,
    });

    this.applyFilter(object, filter);
  }

  // Preset Effects
  applyGrayscale(object: fabric.Object): void {
    const filter = new fabric.Image.filters.Grayscale();
    this.applyFilter(object, filter);
  }

  applySepia(object: fabric.Object): void {
    const filter = new fabric.Image.filters.Sepia();
    this.applyFilter(object, filter);
  }

  applyInvert(object: fabric.Object): void {
    const filter = new fabric.Image.filters.Invert();
    this.applyFilter(object, filter);
  }

  applyPixelate(object: fabric.Object, pixelSize: number): void {
    const filter = new fabric.Image.filters.Pixelate({
      blocksize: pixelSize,
    });

    this.applyFilter(object, filter);
  }

  // Shadow and Glow Effects
  applyShadow(object: fabric.Object, options: EffectOptions["shadow"]): void {
    if (!options) return;

    object.set("shadow", {
      color: options.color,
      blur: options.blur,
      offsetX: options.offsetX,
      offsetY: options.offsetY,
    });

    this.canvas?.renderAll();
  }

  applyGlow(object: fabric.Object, options: EffectOptions["glow"]): void {
    if (!options) return;

    // Create glow effect by duplicating object with blur
    const glowObject = object.clone({}) as fabric.Object;
    glowObject.set({
      opacity: options.intensity / 100,
      fill: options.color,
      shadow: {
        color: options.color,
        blur: options.blur,
        offsetX: 0,
        offsetY: 0,
      },
    });

    // Add glow object behind the original
    const index = this.canvas?.getObjects().indexOf(object) || 0;
    this.canvas?.insertAt(glowObject, index, true);
  }

  // Vintage Effects
  applyVintage(object: fabric.Object): void {
    const filters = [
      new fabric.Image.filters.Brightness({ brightness: -0.1 }),
      new fabric.Image.filters.Contrast({ contrast: 0.2 }),
      new fabric.Image.filters.Sepia(),
      new fabric.Image.filters.Noise({ noise: 10 }),
    ];

    this.applyFilters(object, filters);
  }

  applyKodachrome(object: fabric.Object): void {
    const filters = [
      new fabric.Image.filters.Brightness({ brightness: 0.1 }),
      new fabric.Image.filters.Contrast({ contrast: 0.3 }),
      new fabric.Image.filters.Saturation({ saturation: 0.2 }),
      new fabric.Image.filters.Vintage(),
    ];

    this.applyFilters(object, filters);
  }

  applyTechnicolor(object: fabric.Object): void {
    const filters = [
      new fabric.Image.filters.Brightness({ brightness: 0.2 }),
      new fabric.Image.filters.Contrast({ contrast: 0.4 }),
      new fabric.Image.filters.Technicolor(),
    ];

    this.applyFilters(object, filters);
  }

  applyPolaroid(object: fabric.Object): void {
    const filters = [
      new fabric.Image.filters.Brightness({ brightness: 0.1 }),
      new fabric.Image.filters.Contrast({ contrast: 0.2 }),
      new fabric.Image.filters.Polaroid(),
    ];

    this.applyFilters(object, filters);
  }

  // Blend Modes
  applyBlendMode(object: fabric.Object, blendMode: string): void {
    object.set("globalCompositeOperation", blendMode);
    this.canvas?.renderAll();
  }

  // Advanced Effects
  applyEmboss(object: fabric.Object): void {
    const filter = new fabric.Image.filters.Convolute({
      matrix: [1, 1, 1, 1, 0.7, -1, -1, -1, -1],
    });

    this.applyFilter(object, filter);
  }

  applySharpen(object: fabric.Object): void {
    const filter = new fabric.Image.filters.Convolute({
      matrix: [0, -1, 0, -1, 5, -1, 0, -1, 0],
    });

    this.applyFilter(object, filter);
  }

  applyEdgeDetection(object: fabric.Object): void {
    const filter = new fabric.Image.filters.Convolute({
      matrix: [-1, -1, -1, -1, 8, -1, -1, -1, -1],
    });

    this.applyFilter(object, filter);
  }

  // Utility Methods
  private applyFilter(object: fabric.Object, filter: any): void {
    if (!this.canvas) return;

    // Get existing filters
    const filters = (object as any).filters || [];
    filters.push(filter);
    (object as any).filters = filters;

    // Apply filters
    (object as any).applyFilters();
    this.canvas.renderAll();
  }

  private applyFilters(object: fabric.Object, filters: any[]): void {
    if (!this.canvas) return;

    // Get existing filters
    const existingFilters = (object as any).filters || [];
    (object as any).filters = [...existingFilters, ...filters];

    // Apply filters
    (object as any).applyFilters();
    this.canvas.renderAll();
  }

  private createMotionBlurMatrix(angle: number, distance: number): number[] {
    const matrixSize = Math.max(3, Math.ceil(distance));
    const matrix = new Array(matrixSize * matrixSize).fill(0);

    // Calculate blur direction
    const radians = (angle * Math.PI) / 180;
    const cos = Math.cos(radians);
    const sin = Math.sin(radians);

    // Create motion blur line
    for (let i = 0; i < distance; i++) {
      const x = Math.round(i * cos);
      const y = Math.round(i * sin);
      const index =
        (y + Math.floor(matrixSize / 2)) * matrixSize +
        (x + Math.floor(matrixSize / 2));
      if (index >= 0 && index < matrix.length) {
        matrix[index] = 1 / distance;
      }
    }

    return matrix;
  }

  // Batch Effects
  applyPreset(
    object: fabric.Object,
    preset: string,
    intensity: number = 1
  ): void {
    switch (preset) {
      case "dramatic":
        this.applyFilters(object, [
          new fabric.Image.filters.Contrast({ contrast: 0.5 * intensity }),
          new fabric.Image.filters.Brightness({ brightness: -0.2 * intensity }),
          new fabric.Image.filters.Saturation({ saturation: 0.3 * intensity }),
        ]);
        break;
      case "dreamy":
        this.applyFilters(object, [
          new fabric.Image.filters.Brightness({ brightness: 0.2 * intensity }),
          new fabric.Image.filters.Contrast({ contrast: -0.2 * intensity }),
          new fabric.Image.filters.Saturation({ saturation: -0.3 * intensity }),
        ]);
        break;
      case "vintage":
        this.applyVintage(object);
        break;
      case "cyberpunk":
        this.applyFilters(object, [
          new fabric.Image.filters.Contrast({ contrast: 0.4 * intensity }),
          new fabric.Image.filters.Saturation({ saturation: 0.5 * intensity }),
          new fabric.Image.filters.HueRotation({ rotation: 1.57 * intensity }), // 90 degrees
        ]);
        break;
      case "monochrome":
        this.applyGrayscale(object);
        this.applyFilters(object, [
          new fabric.Image.filters.Contrast({ contrast: 0.3 * intensity }),
          new fabric.Image.filters.Brightness({ brightness: -0.1 * intensity }),
        ]);
        break;
    }
  }

  // Remove Effects
  removeFilter(object: fabric.Object, filterType: string): void {
    if (!this.canvas) return;

    const filters = (object as any).filters || [];
    const filtered = filters.filter(
      (filter: any) => filter.type !== filterType
    );
    (object as any).filters = filtered;
    (object as any).applyFilters();
    this.canvas.renderAll();
  }

  removeAllFilters(object: fabric.Object): void {
    if (!this.canvas) return;

    (object as any).filters = [];
    (object as any).applyFilters();
    this.canvas.renderAll();
  }

  // Export Effects
  getEffectData(object: fabric.Object): EffectOptions {
    const filters = (object as any).filters || [];
    const effects: EffectOptions = {};

    filters.forEach((filter: any) => {
      switch (filter.type) {
        case "Blur":
          effects.blur = filter.blur * 10;
          break;
        case "Brightness":
          effects.brightness = filter.brightness * 100;
          break;
        case "Contrast":
          effects.contrast = filter.contrast * 100;
          break;
        case "Saturation":
          effects.saturation = filter.saturation * 100;
          break;
        case "HueRotation":
          effects.hue = (filter.rotation * 180) / Math.PI;
          break;
        case "Grayscale":
          effects.grayscale = true;
          break;
        case "Sepia":
          effects.sepia = true;
          break;
        case "Invert":
          effects.invert = true;
          break;
      }
    });

    return effects;
  }
}

// Export singleton instance
export const effectsEngine = EffectsEngine.getInstance();

// Export for direct use
export default EffectsEngine;
