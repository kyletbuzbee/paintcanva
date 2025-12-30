'use client'

import dynamic from 'next/dynamic'
import { DndProvider } from 'react-dnd'
import { HTML5Backend } from 'react-dnd-html5-backend'
import { AssetPanel } from '@/components/layout/AssetPanel'
import Properties from '@/components/Canvas/Properties'
import { Layers } from '@/components/Canvas/Layers'
// import { CanvasProvider } from '@/lib/canvasContext' // Removed
import { Toaster } from 'react-hot-toast'
import { Header } from '@/components/layout/Header'
import { ContextualToolbar } from '@/components/Canvas/ContextualToolbar'

const CanvasBoard = dynamic(() => import('@/components/Canvas/CanvasBoard'), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center w-full h-full">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
    </div>
  )
})

export default function EditorPage() {
  return (
    <DndProvider backend={HTML5Backend}>
      {/* <CanvasProvider> */} {/* Removed */}
        <div className="flex flex-col h-screen bg-gray-100 dark:bg-gray-900">
          <Header />
          <div className="flex flex-1 overflow-hidden">
            {/* Left Sidebar */}
            <div className="w-64 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 flex flex-col z-10">
              <AssetPanel />
            </div>

            {/* Main Workspace */}
            <main className="flex-1 flex items-center justify-center overflow-hidden bg-gray-50 dark:bg-gray-800/50 relative">
              <ContextualToolbar />
              <CanvasBoard />
            </main>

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
        </div>
        <Toaster position="bottom-right" />
      {/* </CanvasProvider> */} {/* Removed */}
    </DndProvider>
  )
}
