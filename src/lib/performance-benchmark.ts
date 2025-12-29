import { fabric } from 'fabric'

interface BenchmarkResult {
    testName: string
    duration: number
    memoryUsage?: number
    objectCount?: number
    fps?: number
}

interface BenchmarkSuite {
    name: string
    tests: BenchmarkTest[]
}

interface BenchmarkTest {
    name: string
    setup: () => void | Promise<void>
    run: () => void | Promise<void>
    cleanup: () => void | Promise<void>
    iterations?: number
}

export class PerformanceBenchmark {
    private static instance: PerformanceBenchmark
    private canvas: fabric.Canvas | null = null
    private results: BenchmarkResult[] = []

    static getInstance(): PerformanceBenchmark {
        if (!PerformanceBenchmark.instance) {
            PerformanceBenchmark.instance = new PerformanceBenchmark()
        }
        return PerformanceBenchmark.instance
    }

    setCanvas(canvas: fabric.Canvas): void {
        this.canvas = canvas
    }

    async runBenchmark(testName: string, testFn: () => void | Promise<void>): Promise<BenchmarkResult> {
        const startTime = performance.now()
        let memoryBefore = 0
        let memoryAfter = 0

        // Measure memory before (if available)
        // Check for memory API availability
        if ((performance as unknown as { memory?: { usedJSHeapSize: number } }).memory) {
            memoryBefore = (performance as unknown as { memory: { usedJSHeapSize: number } }).memory.usedJSHeapSize
        }

        try {
            await testFn()
        } catch (error) {
            console.error(`Benchmark ${testName} failed:`, error)
        }

        const duration = performance.now() - startTime

        // Measure memory after
        if ((performance as unknown as { memory?: { usedJSHeapSize: number } }).memory) {
            memoryAfter = (performance as unknown as { memory: { usedJSHeapSize: number } }).memory.usedJSHeapSize
        }

        const result: BenchmarkResult = {
            testName,
            duration,
            memoryUsage: memoryAfter - memoryBefore,
            objectCount: this.canvas?.getObjects().length
        }

        this.results.push(result)
        return result
    }

    async runSuite(suite: BenchmarkSuite): Promise<BenchmarkResult[]> {
        console.log(`Running benchmark suite: ${suite.name}`)

        const suiteResults: BenchmarkResult[] = []

        for (const test of suite.tests) {
            console.log(`Running test: ${test.name}`)

            // Setup
            await test.setup()

            // Run test multiple times if specified
            const iterations = test.iterations || 1
            let totalDuration = 0

            for (let i = 0; i < iterations; i++) {
                const result = await this.runBenchmark(`${test.name}-${i + 1}`, test.run)
                totalDuration += result.duration
            }

            // Cleanup
            await test.cleanup()

            // Calculate average
            const avgDuration = totalDuration / iterations

            const result: BenchmarkResult = {
                testName: test.name,
                duration: avgDuration,
                objectCount: this.canvas?.getObjects().length
            }

            suiteResults.push(result)
            console.log(`${test.name}: ${avgDuration.toFixed(2)}ms average`)
        }

        return suiteResults
    }

    getResults(): BenchmarkResult[] {
        return [...this.results]
    }

    clearResults(): void {
        this.results = []
    }

    generateReport(): string {
        const results = this.getResults()
        let report = '\n=== Performance Benchmark Report ===\n\n'

        results.forEach(result => {
            report += `${result.testName}:\n`
            report += `  Duration: ${result.duration.toFixed(2)}ms\n`
            if (result.memoryUsage) {
                report += `  Memory Usage: ${(result.memoryUsage / 1024 / 1024).toFixed(2)}MB\n`
            }
            if (result.objectCount) {
                report += `  Object Count: ${result.objectCount}\n`
            }
            report += '\n'
        })

        // Performance summary
        const avgDuration = results.reduce((sum, r) => sum + r.duration, 0) / results.length
        report += `Average Test Duration: ${avgDuration.toFixed(2)}ms\n`

        return report
    }

    // Pre-defined benchmark suites
    static createLayerBenchmarkSuite(): BenchmarkSuite {
        return {
            name: 'Layer Performance Benchmark',
            tests: [
                {
                    name: 'Add 100 layers',
                    setup: () => { },
                    run: async () => {
                        if (!PerformanceBenchmark.getInstance().canvas) return

                        const canvas = PerformanceBenchmark.getInstance().canvas!

                        // Add 100 rectangles
                        for (let i = 0; i < 100; i++) {
                            const rect = new fabric.Rect({
                                left: Math.random() * 800,
                                top: Math.random() * 600,
                                fill: `hsl(${Math.random() * 360}, 70%, 50%)`,
                                width: 50,
                                height: 50
                            })
                            canvas.add(rect)
                        }

                        canvas.renderAll()
                    },
                    cleanup: () => {
                        if (!PerformanceBenchmark.getInstance().canvas) return
                        const canvas = PerformanceBenchmark.getInstance().canvas!
                        canvas.clear()
                    },
                    iterations: 3
                },
                {
                    name: 'Select and modify 50 layers',
                    setup: async () => {
                        if (!PerformanceBenchmark.getInstance().canvas) return

                        const canvas = PerformanceBenchmark.getInstance().canvas!

                        // Add 50 rectangles for testing
                        for (let i = 0; i < 50; i++) {
                            const rect = new fabric.Rect({
                                left: Math.random() * 800,
                                top: Math.random() * 600,
                                fill: `hsl(${Math.random() * 360}, 70%, 50%)`,
                                width: 50,
                                height: 50
                            })
                            canvas.add(rect)
                        }
                    },
                    run: async () => {
                        if (!PerformanceBenchmark.getInstance().canvas) return

                        const canvas = PerformanceBenchmark.getInstance().canvas!
                        const objects = canvas.getObjects()

                        // Select and modify first 50 objects
                        for (let i = 0; i < Math.min(50, objects.length); i++) {
                            const obj = objects[i]
                            canvas.setActiveObject(obj)

                            // Modify properties
                            obj.set({
                                fill: `hsl(${Math.random() * 360}, 70%, 50%)`,
                                angle: Math.random() * 360
                            })
                        }

                        canvas.renderAll()
                    },
                    cleanup: () => {
                        if (!PerformanceBenchmark.getInstance().canvas) return
                        const canvas = PerformanceBenchmark.getInstance().canvas!
                        canvas.clear()
                    },
                    iterations: 3
                }
            ]
        }
    }

    static createRenderingBenchmarkSuite(): BenchmarkSuite {
        return {
            name: 'Rendering Performance Benchmark',
            tests: [
                {
                    name: 'Render 200 objects',
                    setup: () => { },
                    run: async () => {
                        if (!PerformanceBenchmark.getInstance().canvas) return

                        const canvas = PerformanceBenchmark.getInstance().canvas!

                        // Add 200 objects
                        for (let i = 0; i < 200; i++) {
                            const rect = new fabric.Rect({
                                left: Math.random() * 800,
                                top: Math.random() * 600,
                                fill: `hsl(${Math.random() * 360}, 70%, 50%)`,
                                width: 20,
                                height: 20
                            })
                            canvas.add(rect)
                        }

                        canvas.renderAll()
                    },
                    cleanup: () => {
                        if (!PerformanceBenchmark.getInstance().canvas) return
                        const canvas = PerformanceBenchmark.getInstance().canvas!
                        canvas.clear()
                    },
                    iterations: 5
                },
                {
                    name: 'Pan viewport with 100 objects',
                    setup: async () => {
                        if (!PerformanceBenchmark.getInstance().canvas) return

                        const canvas = PerformanceBenchmark.getInstance().canvas!

                        // Add 100 objects
                        for (let i = 0; i < 100; i++) {
                            const rect = new fabric.Rect({
                                left: Math.random() * 2000, // Spread out
                                top: Math.random() * 2000,
                                fill: `hsl(${Math.random() * 360}, 70%, 50%)`,
                                width: 50,
                                height: 50
                            })
                            canvas.add(rect)
                        }
                    },
                    run: async () => {
                        if (!PerformanceBenchmark.getInstance().canvas) return

                        const canvas = PerformanceBenchmark.getInstance().canvas!

                        // Simulate panning
                        for (let i = 0; i < 10; i++) {
                            canvas.absolutePan({ x: i * 10, y: i * 10 })
                            canvas.renderAll()
                        }
                    },
                    cleanup: () => {
                        if (!PerformanceBenchmark.getInstance().canvas) return
                        const canvas = PerformanceBenchmark.getInstance().canvas!
                        canvas.clear()
                        canvas.setViewportTransform([1, 0, 0, 1, 0, 0]) // Reset viewport
                    },
                    iterations: 3
                }
            ]
        }
    }

    static createMemoryBenchmarkSuite(): BenchmarkSuite {
        return {
            name: 'Memory Management Benchmark',
            tests: [
                {
                    name: 'Image loading and caching',
                    setup: () => { },
                    run: async () => {
                        if (!PerformanceBenchmark.getInstance().canvas) return

                        const canvas = PerformanceBenchmark.getInstance().canvas!

                        // Load multiple images
                        const imagePromises = []
                        for (let i = 0; i < 10; i++) {
                            const img = new Image()
                            img.src = `https://picsum.photos/200/200?random=${i}`

                            imagePromises.push(new Promise<void>((resolve) => {
                                img.onload = () => {
                                    const fabricImg = new fabric.Image(img, {
                                        left: i * 50,
                                        top: i * 50
                                    })
                                    canvas.add(fabricImg)
                                    resolve()
                                }
                            }))
                        }

                        await Promise.all(imagePromises)
                        canvas.renderAll()
                    },
                    cleanup: () => {
                        if (!PerformanceBenchmark.getInstance().canvas) return
                        const canvas = PerformanceBenchmark.getInstance().canvas!
                        canvas.clear()
                    },
                    iterations: 3
                }
            ]
        }
    }
}

// Export singleton instance
export const benchmark = PerformanceBenchmark.getInstance()