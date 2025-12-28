'use client'

import { useState, useEffect } from 'react'
import dynamic from 'next/dynamic'
import { Toolbar } from '@/components/Canvas/Toolbar'
import Properties from '@/components/Canvas/Properties'
import { Layers } from '@/components/Canvas/Layers'
import { Toaster } from 'react-hot-toast'
import { CanvasProvider } from '@/lib/canvasContext'

// 1. Dynamic Import for the Canvas Engine
// This is critical: Fabric.js cannot run on the server (SSR), so we disable it.
const Canvas = dynamic(() => import('@/components/Canvas/CanvasBoard'), {
  ssr: false,
  loading: () => (
    <div className="flex-1 bg-gray-100 flex items-center justify-center text-gray-400">
      Initializing Engine...
    </div>
  ),
})

export default function EditorPage() {
  const [isLoaded, setIsLoaded] = useState(false)

  useEffect(() => {
    setIsLoaded(true)
  }, [])

  const handleModeChange = (mode: 'vector' | 'paint') => {
    // This will be handled by the Toolbar component directly
    console.log('Mode changed to:', mode)
  }

  const handleMergeDown = () => {
    // This will be implemented in a separate component that has access to canvas ref
    console.log('Merge down clicked')
  }

  if (!isLoaded) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50 dark:bg-gray-900">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600 dark:text-gray-400">Loading editor...</p>
        </div>
      </div>
    )
  }

  return (
    <>
      <main className="flex h-screen w-full bg-gray-50 dark:bg-gray-900 overflow-hidden">
        {/* Left Sidebar - Tools */}
        <aside className="z-10 w-16 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 flex flex-col h-full shadow-sm">
          <Toolbar onModeChange={handleModeChange} onMergeDown={handleMergeDown} />
        </aside>

        {/* Main Canvas Area */}
        <section className="flex-1 relative flex flex-col h-full overflow-hidden">
          <CanvasProvider>
            <Canvas />
          </CanvasProvider>
        </section>

        {/* Right Sidebar - Properties & Layers */}
        <aside className="w-80 bg-white dark:bg-gray-800 border-l border-gray-200 dark:border-gray-700 flex flex-col h-full z-10 overflow-hidden">
          <div className="flex-1 overflow-y-auto">
            <Properties />
          </div>
          <div className="border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800">
            <Layers />
          </div>
        </aside>
      </main>

      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: '#363636',
            color: '#fff',
          },
        }}
      />
    </>
  )
}
