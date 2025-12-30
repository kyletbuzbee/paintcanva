'use client'

import dynamic from 'next/dynamic'
import { Toolbar } from '@/components/Canvas/Toolbar'
import Properties from '@/components/Canvas/Properties'
import { Layers } from '@/components/Canvas/Layers'
import { Toaster } from 'react-hot-toast'
import { CanvasProvider } from '@/lib/canvasContext'
import { DndProvider } from 'react-dnd'
import { HTML5Backend } from 'react-dnd-html5-backend'

// Dynamic Import for the Canvas Engine to avoid SSR issues with Fabric.js
const Canvas = dynamic(() => import('@/components/Canvas/CanvasBoard'), {
    ssr: false,
    loading: () => (
        <div className="flex-1 bg-gray-100 dark:bg-gray-900 flex items-center justify-center text-gray-400">
            Initializing Engine...
        </div>
    ),
})

export default function EditorPage() {
    return (
        <DndProvider backend={HTML5Backend}>
            <CanvasProvider>
                <main className="flex h-screen w-full bg-gray-50 dark:bg-gray-900 overflow-hidden">
                    {/* Left Sidebar - Tools */}
                    <aside className="z-10 w-16 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 flex flex-col h-full shadow-sm">
                        <Toolbar />
                    </aside>

                    {/* Main Canvas Area */}
                    <section className="flex-1 relative flex flex-col h-full overflow-hidden">
                        {/* Canvas is now a direct child here */}
                        <Canvas />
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
            </CanvasProvider>
        </DndProvider>
    )
}