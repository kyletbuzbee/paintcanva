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
                <main className="flex h-screen w-full bg-slate-950 overflow-hidden">
                    {/* Left Sidebar - Tools */}
                    <aside className="z-10 w-16 bg-slate-900 border-r border-white/10 flex flex-col h-full shadow-sm">
                        <Toolbar />
                    </aside>

                    {/* Main Canvas Area */}
                    <section className="flex-1 relative flex flex-col h-full overflow-hidden">
                        {/* Canvas is now a direct child here */}
                        <Canvas />
                    </section>

                    {/* Right Sidebar - Properties & Layers */}
                    <aside className="w-80 h-full flex flex-col border-l border-white/10 bg-slate-900">
                        <div className="flex-1 overflow-y-auto p-4">
                            <Properties />
                        </div>
                        <div className="h-1/3 border-t border-white/10 bg-slate-900/50">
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