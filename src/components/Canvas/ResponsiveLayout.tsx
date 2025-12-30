'use client'

import React, { useState, useEffect } from 'react'
import { useCanvasStore } from '@/lib/store/canvasStore'
import { Button } from '../UI/Button'
import { 
  PanelLeft, 
  PanelRight, 
  PanelBottom, 
  Maximize2, 
  Minimize2,
  Menu,
  X,
  Plus
} from 'lucide-react'

interface ResponsiveLayoutProps {
  children: React.ReactNode
}

export const ResponsiveLayout: React.FC<ResponsiveLayoutProps> = ({ children }) => {
  const [isMobile, setIsMobile] = useState(false)
  const [isTablet, setIsTablet] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [propertiesOpen, setPropertiesOpen] = useState(false)

  // Detect screen size
  useEffect(() => {
    const checkScreenSize = () => {
      const width = window.innerWidth
      setIsMobile(width < 768)
      setIsTablet(width >= 768 && width < 1024)
    }

    checkScreenSize()
    window.addEventListener('resize', checkScreenSize)
    return () => window.removeEventListener('resize', checkScreenSize)
  }, [])

  // Auto-close sidebars on mobile when canvas is clicked
  const handleCanvasClick = () => {
    if (isMobile) {
      setSidebarOpen(false)
      setPropertiesOpen(false)
    }
  }

  if (isMobile) {
    return (
      <div className="flex flex-col h-screen bg-gray-900">
        {/* Mobile Header */}
        <div className="flex items-center justify-between p-4 bg-gray-800 border-b border-gray-700">
          <h1 className="text-white font-semibold">PaintCanva</h1>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="text-white border-gray-600 hover:bg-gray-700"
            >
              <Menu className="w-4 h-4 mr-2" />
              Tools
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPropertiesOpen(!propertiesOpen)}
              className="text-white border-gray-600 hover:bg-gray-700"
            >
              <PanelBottom className="w-4 h-4 mr-2" />
              Properties
            </Button>
          </div>
        </div>

        {/* Mobile Canvas Area */}
        <div 
          className="flex-1 relative bg-gray-900 overflow-hidden"
          onClick={handleCanvasClick}
        >
          {children}
          
          {/* Mobile Floating Action Button */}
          <div className="absolute bottom-4 right-4">
            <Button
              variant="default"
              size="lg"
              className="rounded-full w-14 h-14 shadow-lg"
            >
              <Plus className="w-6 h-6" />
            </Button>
          </div>
        </div>

        {/* Mobile Sidebar */}
        {sidebarOpen && (
          <div className="fixed inset-0 bg-black bg-opacity-50 z-50" onClick={() => setSidebarOpen(false)}>
            <div 
              className="fixed left-0 top-0 h-full w-64 bg-gray-800 border-r border-gray-700 p-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-white font-semibold">Tools</h2>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setSidebarOpen(false)}
                  className="text-white"
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
              {/* Mobile toolbar content would go here */}
              <div className="space-y-2">
                <Button variant="outline" className="w-full justify-start">Select</Button>
                <Button variant="outline" className="w-full justify-start">Brush</Button>
                <Button variant="outline" className="w-full justify-start">Eraser</Button>
                <Button variant="outline" className="w-full justify-start">Text</Button>
              </div>
            </div>
          </div>
        )}

        {/* Mobile Properties Panel */}
        {propertiesOpen && (
          <div className="fixed bottom-0 left-0 right-0 bg-gray-800 border-t border-gray-700 max-h-1/2 overflow-y-auto">
            <div className="flex items-center justify-between p-4 border-b border-gray-700">
              <h2 className="text-white font-semibold">Properties</h2>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setPropertiesOpen(false)}
                className="text-white"
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
            {/* Mobile properties content would go here */}
            <div className="p-4">
              <p className="text-gray-400">Properties panel content</p>
            </div>
          </div>
        )}
      </div>
    )
  }

  if (isTablet) {
    return (
      <div className="flex h-screen bg-gray-900">
        {/* Tablet Sidebar */}
        <aside className={`w-20 bg-gray-800 border-r border-gray-700 flex flex-col items-center py-4 transition-all duration-300 ${
          sidebarOpen ? 'w-64' : 'w-20'
        }`}>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="mb-4 text-white"
          >
            {sidebarOpen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </Button>
          
          {sidebarOpen && (
            <div className="w-full px-4">
              <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Tools</h3>
              <div className="space-y-2">
                <Button variant="outline" className="w-full justify-start">Select</Button>
                <Button variant="outline" className="w-full justify-start">Brush</Button>
                <Button variant="outline" className="w-full justify-start">Eraser</Button>
                <Button variant="outline" className="w-full justify-start">Text</Button>
              </div>
            </div>
          )}
        </aside>

        {/* Tablet Canvas Area */}
        <main className="flex-1 relative bg-gray-900">
          {children}
        </main>

        {/* Tablet Properties Panel */}
        <aside className={`w-80 bg-gray-800 border-l border-gray-700 transition-all duration-300 ${
          propertiesOpen ? 'translate-x-0' : 'translate-x-full'
        }`}>
          <div className="flex items-center justify-between p-4 border-b border-gray-700">
            <h2 className="text-white font-semibold">Properties</h2>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setPropertiesOpen(!propertiesOpen)}
              className="text-white"
            >
              {propertiesOpen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </Button>
          </div>
          {/* Tablet properties content would go here */}
          <div className="p-4">
            <p className="text-gray-400">Properties panel content</p>
          </div>
        </aside>
      </div>
    )
  }

  // Desktop Layout
  return (
    <div className="flex h-screen bg-gray-900">
      {/* Desktop Sidebar */}
      <aside className="w-20 bg-gray-800 border-r border-gray-700 flex flex-col items-center py-4">
        <div className="space-y-2">
          <Button variant="ghost" size="sm" className="text-white">
            <PanelLeft className="w-5 h-5" />
          </Button>
          <Button variant="ghost" size="sm" className="text-white">
            <PanelRight className="w-5 h-5" />
          </Button>
          <Button variant="ghost" size="sm" className="text-white">
            <PanelBottom className="w-5 h-5" />
          </Button>
        </div>
      </aside>

      {/* Desktop Canvas Area */}
      <main className="flex-1 relative bg-gray-900">
        {children}
      </main>

      {/* Desktop Properties Panel */}
      <aside className="w-80 bg-gray-800 border-l border-gray-700">
        <div className="p-4 border-b border-gray-700">
          <h2 className="text-white font-semibold">Properties</h2>
        </div>
        {/* Desktop properties content would go here */}
        <div className="p-4">
          <p className="text-gray-400">Properties panel content</p>
        </div>
      </aside>
    </div>
  )
}

// Utility hook for responsive design
export const useResponsive = () => {
  const [screenSize, setScreenSize] = useState<'mobile' | 'tablet' | 'desktop'>('desktop')

  useEffect(() => {
    const checkScreenSize = () => {
      const width = window.innerWidth
      if (width < 768) setScreenSize('mobile')
      else if (width < 1024) setScreenSize('tablet')
      else setScreenSize('desktop')
    }

    checkScreenSize()
    window.addEventListener('resize', checkScreenSize)
    return () => window.removeEventListener('resize', checkScreenSize)
  }, [])

  return {
    isMobile: screenSize === 'mobile',
    isTablet: screenSize === 'tablet',
    isDesktop: screenSize === 'desktop',
    screenSize
  }
}

// Touch gesture support
export const useTouchGestures = () => {
  const handleTouchStart = (e: React.TouchEvent) => {
    // Handle touch gestures for mobile
    const touch = e.touches[0]
    // Implementation for touch gestures
  }

  const handleTouchEnd = (e: React.TouchEvent) => {
    // Handle touch end
  }

  return {
    handleTouchStart,
    handleTouchEnd
  }
}