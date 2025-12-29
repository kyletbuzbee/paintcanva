'use client'

import dynamic from 'next/dynamic'
import { Toolbar } from '@/components/Canvas/Toolbar'
import Properties from '@/components/Canvas/Properties'
import { Layers } from '@/components/Canvas/Layers'
import { CanvasProvider } from '@/lib/canvasContext'
import { Toaster } from 'react-hot-toast'

const CanvasBoard = dynamic(() => import('@/components/Canvas/CanvasBoard').then(mod => mod.CanvasBoard), {
    ssr: false,
    loading: () => (
        <div className="flex items-center justify-center min-h-screen">
            <div className="text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                <p className="mt-4 text-gray-600">Loading optimized editor...</p>
            </div>
        </div>
    )
})

export default function OptimizedEditorPage() {
  return (
    <CanvasProvider>
          <div className="flex h-screen bg-gray-50 dark:bg-gray-900 overflow-hidden">
            {/* Left Sidebar */}
            <div className="w-16 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 flex flex-col z-10">
              <Toolbar />
            </div>

            {/* Main Canvas Area */}
            <div className="flex-1 relative">
              <CanvasBoard /> 
            </div>

            {/* Right Sidebar */}
            <div className="w-80 bg-white dark:bg-gray-800 border-l border-gray-200 dark:border-gray-700 flex flex-col z-10">
              <div className="flex-1 overflow-y-auto">
                <Properties />
              </div>
              <div className="border-t border-gray-200 dark:border-gray-700 h-1/3 min-h-[200px]">
                <Layers />
              </div>
            </div>
          </div>
          <Toaster 
            position="bottom-right"
            toastOptions={{
              duration: 4000,
              style: {
                background: '#363636',
                color: '#fff',
              },
            }}
          />
      </CanvasProvider>
  )
}