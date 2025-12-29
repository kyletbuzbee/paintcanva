import React, { useRef } from 'react'
import { useDrag, useDrop } from 'react-dnd'
import type { Identifier, XYCoord } from 'dnd-core'
import {
  Layers as LayersIcon,
  Eye,
  EyeOff,
  Lock,
  Unlock,
  Trash2,
  Plus,
  ArrowUp,
  ArrowDown,
  Copy,
  Combine
} from 'lucide-react'
import { useCanvasStore, Layer } from '../../lib/store/canvasStore'
import { Button } from '../UI/Button'

const ItemTypes = {
  LAYER: 'layer',
}

// --- Draggable Layer Item ---

interface DraggableLayerItemProps {
  id: string;
  index: number;
  moveLayer: (dragIndex: number, hoverIndex: number) => void;
  children: React.ReactNode;
}

function DraggableLayerItem({ id, index, moveLayer, children }: DraggableLayerItemProps) {
  const ref = useRef<HTMLDivElement>(null);

  const [{ handlerId }, drop] = useDrop<
    { id: string; index: number },
    void,
    { handlerId: Identifier | null }
  >({
    accept: ItemTypes.LAYER,
    collect(monitor) {
      return {
        handlerId: monitor.getHandlerId(),
      };
    },
    hover(item, monitor) {
      if (!ref.current) return;

      const dragIndex = item.index;
      const hoverIndex = index;

      if (dragIndex === hoverIndex) return;

      const hoverBoundingRect = ref.current.getBoundingClientRect();
      const hoverMiddleY = (hoverBoundingRect.bottom - hoverBoundingRect.top) / 2;
      const clientOffset = monitor.getClientOffset();
      const hoverClientY = (clientOffset as XYCoord).y - hoverBoundingRect.top;

      if (dragIndex < hoverIndex && hoverClientY < hoverMiddleY) return;
      if (dragIndex > hoverIndex && hoverClientY > hoverMiddleY) return;

      moveLayer(dragIndex, hoverIndex);
      item.index = hoverIndex;
    },
  });

  const [{ isDragging }, drag] = useDrag({
    type: ItemTypes.LAYER,
    item: () => ({ id, index }),
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  });

  const opacity = isDragging ? 0 : 1;
  drag(drop(ref));

  return (
    <div ref={ref} style={{ opacity }} data-handler-id={handlerId}>
      {children}
    </div>
  );
}


// --- Layer Item Component ---

interface LayerItemProps {
  layer: Layer
  isSelected: boolean
  onSelect: (id: string) => void
  onToggleVisibility: (id: string, e: React.MouseEvent) => void
  onToggleLock: (id: string, e: React.MouseEvent) => void
  onDelete: (id: string, e: React.MouseEvent) => void
}

function LayerItem({
  layer,
  isSelected,
  onSelect,
  onToggleVisibility,
  onToggleLock,
  onDelete
}: LayerItemProps) {
  const layerTypeColors = {
    rect: 'bg-blue-500',
    circle: 'bg-green-500',
    line: 'bg-purple-500',
    text: 'bg-yellow-500',
    path: 'bg-red-500',
    image: 'bg-indigo-500'
  }

  return (
    <div
      onClick={() => onSelect(layer.id)}
      className={`
        group flex items-center justify-between p-3 rounded-lg border cursor-pointer transition-all
        ${isSelected
          ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
          : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-750'}
      `}
    >
      <div className="flex items-center space-x-3 flex-1 overflow-hidden">
        <div
          className={`w-3 h-3 rounded-full flex-shrink-0 ${layerTypeColors[layer.type] || 'bg-gray-400'}`}
          title={layer.type}
        />
        <div className="flex-1 min-w-0">
          <span className={`text-sm font-medium truncate block ${isSelected ? 'text-blue-700 dark:text-blue-300' : 'text-gray-900 dark:text-white'}`}>
            {layer.name}
          </span>
        </div>
      </div>

      <div className="flex items-center space-x-1 ml-2">
        <button
          onClick={(e) => onToggleVisibility(layer.id, e)}
          className={`p-1.5 rounded-md transition-colors ${!layer.visible ? 'text-gray-400 bg-gray-100 dark:bg-gray-700' : 'text-gray-400 hover:text-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700 opacity-0 group-hover:opacity-100'}`}
          title={layer.visible ? "Hide layer" : "Show layer"}
        >
          {layer.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
        </button>

        <button
          onClick={(e) => onToggleLock(layer.id, e)}
          className={`p-1.5 rounded-md transition-colors ${layer.locked ? 'text-red-400 bg-red-50 dark:bg-red-900/20' : 'text-gray-400 hover:text-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700 opacity-0 group-hover:opacity-100'}`}
          title={layer.locked ? "Unlock layer" : "Lock layer"}
        >
          {layer.locked ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
        </button>

        <button
          onClick={(e) => onDelete(layer.id, e)}
          className="p-1.5 rounded-md text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 opacity-0 group-hover:opacity-100 transition-colors"
          title="Delete layer"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  )
}

// --- Main Component ---

export const Layers = () => {
  const {
    layers,
    selectedLayerId,
    setSelectedLayerId,
    updateLayer,
    deleteLayer,
    addLayer,
    duplicateLayer,
    moveLayer,
    mergeDown,
  } = useCanvasStore()

  // Actions that call the store
  const handleToggleVisibility = (id: string, e: React.MouseEvent) => {
    e.stopPropagation()
    const layer = layers.find(l => l.id === id)
    if (layer) {
      updateLayer(id, { visible: !layer.visible })
    }
  }

  const handleToggleLock = (id: string, e: React.MouseEvent) => {
    e.stopPropagation()
    const layer = layers.find(l => l.id === id)
    if (layer) {
      updateLayer(id, { locked: !layer.locked })
    }
  }

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation()
    deleteLayer(id)
  }

  const handleDuplicate = () => {
    if (selectedLayerId) {
      duplicateLayer(selectedLayerId)
    }
  }

  const handleMergeDown = () => {
    const index = layers.findIndex(l => l.id === selectedLayerId)
    if (index > 0) { // Can't merge down if it's the bottom layer
      const topLayerId = layers[index].id;
      const bottomLayerId = layers[index - 1].id;
      mergeDown(topLayerId, bottomLayerId);
    }
  }

  // Derived State
  const selectedIndex = layers.findIndex(l => l.id === selectedLayerId)
  const isTopLayer = selectedIndex === 0
  const isBottomLayer = selectedIndex === layers.length - 1
  const selectedLayer = layers.find(l => l.id === selectedLayerId)

  return (
    <div className="flex flex-col h-full bg-white dark:bg-gray-800">
      {/* Header */}
      <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between z-10">
        <div className="flex items-center space-x-2">
          <LayersIcon className="w-5 h-5 text-blue-600 dark:text-blue-400" />
          <h3 className="font-semibold text-gray-900 dark:text-white">Layers</h3>
          <span className="px-2 py-0.5 rounded-full bg-gray-100 dark:bg-gray-700 text-xs font-medium text-gray-600 dark:text-gray-300">
            {layers.length}
          </span>
        </div>
        <Button
          variant="outline"
          onClick={() => addLayer({ type: 'rect' })}
          className="p-1.5"
          title="Add New Layer"
        >
          <Plus className="w-4 h-4" />
        </Button>
      </div>

      {/* Layer List Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-2 custom-scrollbar">
        {layers.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-gray-400 text-sm">
            <LayersIcon className="w-8 h-8 mb-2 opacity-20" />
            <p>No layers</p>
          </div>
        ) : (
          layers.map((layer, index) => (
            <DraggableLayerItem key={layer.id} id={layer.id} index={index} moveLayer={moveLayer}>
              <LayerItem
                layer={layer}
                isSelected={selectedLayerId === layer.id}
                onSelect={setSelectedLayerId}
                onToggleVisibility={handleToggleVisibility}
                onToggleLock={handleToggleLock}
                onDelete={handleDelete}
              />
            </DraggableLayerItem>
          ))
        )}
      </div>

      {/* Footer / Controls */}
      <div className="p-4 bg-gray-50 dark:bg-gray-850 border-t border-gray-200 dark:border-gray-700">
        <div className="mb-4">
          <div className="flex justify-between items-center mb-1.5">
            <label className="text-xs font-medium text-gray-500 dark:text-gray-400">Opacity</label>
            <span className="text-xs font-mono text-gray-700 dark:text-gray-300">
              {selectedLayer ? Math.round(selectedLayer.opacity * 100) + '%' : '--'}
            </span>
          </div>
          <input
            type="range"
            min="0" max="1" step="0.01"
            disabled={!selectedLayerId}
            value={selectedLayer?.opacity || 0}
            onChange={(e) => {
              if (selectedLayerId) {
                updateLayer(selectedLayerId, { opacity: parseFloat(e.target.value) })
              }
            }}
            className="w-full h-1.5 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer disabled:opacity-50 accent-blue-500"
          />
        </div>

        <div className="border-t border-gray-200 dark:border-gray-700 mt-4 pt-4">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-3">
                Actions
            </h4>
            <div className="grid grid-cols-4 gap-2">
                <Button
                variant="outline"
                onClick={handleMergeDown}
                disabled={!selectedLayerId || selectedIndex === 0}
                className="flex flex-col items-center justify-center p-2 rounded-lg"
                title="Merge Down"
                >
                <Combine className="w-4 h-4 mb-1" />
                <span className="text-[10px]">Merge</span>
                </Button>

                <Button
                variant="outline"
                onClick={handleDuplicate}
                disabled={!selectedLayerId}
                className="flex flex-col items-center justify-center p-2 rounded-lg"
                title="Duplicate Layer"
                >
                <Copy className="w-4 h-4 mb-1" />
                <span className="text-[10px]">Clone</span>
                </Button>

                <Button
                variant="outline"
                onClick={() => moveLayer(selectedIndex, selectedIndex - 1)}
                disabled={!selectedLayerId || isTopLayer}
                className="flex flex-col items-center justify-center p-2 rounded-lg"
                title="Move Up"
                >
                <ArrowUp className="w-4 h-4 mb-1" />
                <span className="text-[10px]">Up</span>
                </Button>

                <Button
                variant="outline"
                onClick={() => moveLayer(selectedIndex, selectedIndex + 1)}
                disabled={!selectedLayerId || isBottomLayer}
                className="flex flex-col items-center justify-center p-2 rounded-lg"
                title="Move Down"
                >
                <ArrowDown className="w-4 h-4 mb-1" />
                <span className="text-[10px]">Down</span>
                </Button>
            </div>
        </div>
      </div>
    </div>
  )
}