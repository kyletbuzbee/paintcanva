import * as Y from 'yjs'
import { WebrtcProvider } from 'y-webrtc'
// @ts-expect-error - fabric types not available
import { fabric } from 'fabric'

interface Collaborator {
  id: string
  name: string
  color: string
  cursor: { x: number; y: number }
}

interface UserState {
  user?: {
    id?: string
    name: string
    color: string
  }
  cursor?: { x: number; y: number }
}

interface FabricMouseEvent {
  pointer?: { x: number; y: number }
}

interface CollaborationState {
  ydoc: Y.Doc
  provider: WebrtcProvider
  awareness: WebrtcProvider['awareness']
  collaborators: Collaborator[]
}

let collaborationState: CollaborationState | null = null

export function initCollaboration(canvas: fabric.Canvas, roomId: string = 'default-room') {
  if (collaborationState) {
    return collaborationState
  }

  const ydoc = new Y.Doc()
  const provider = new WebrtcProvider(roomId, ydoc)
  const awareness = provider.awareness

  // Set local user info
  awareness.setLocalStateField('user', {
    name: `User ${Math.floor(Math.random() * 1000)}`,
    color: `hsl(${Math.floor(Math.random() * 360)}, 70%, 50%)`
  })

  // Handle awareness changes
  awareness.on('change', () => {
    const states = awareness.getStates()

    // Update collaborators list
    const collaborators: Collaborator[] = Array.from(states.values())
      .filter((state: UserState) => state.user && state.cursor)
      .map((state: UserState) => ({
        id: state.user!.id || state.user!.name,
        name: state.user!.name,
        color: state.user!.color,
        cursor: state.cursor!
      }))

    // Update canvas cursors
    updateCollaboratorCursors(canvas, collaborators)
  })

  // Handle canvas changes
  canvas.on('mouse:move', (e: FabricMouseEvent) => {
    if (e.pointer) {
      awareness.setLocalStateField('cursor', {
        x: e.pointer.x,
        y: e.pointer.y
      })
    }
  })

  collaborationState = {
    ydoc,
    provider,
    awareness,
    collaborators: []
  }

  return collaborationState
}

function updateCollaboratorCursors(canvas: fabric.Canvas, collaborators: Collaborator[]) {
  // Remove old cursor indicators
  canvas.getObjects().forEach((obj: Record<string, unknown>) => {
    if ((obj as { name?: string }).name === 'collaborator-cursor') {
      canvas.remove(obj as fabric.Object)
    }
  })

  // Add new cursor indicators
  collaborators.forEach(collaborator => {
    if (collaborator.cursor) {
      const cursor = new fabric.Circle({
        radius: 4,
        fill: collaborator.color,
        left: collaborator.cursor.x,
        top: collaborator.cursor.y,
        selectable: false,
        evented: false,
        name: 'collaborator-cursor'
      })

      canvas.add(cursor)
    }
  })

  canvas.renderAll()
}

export function destroyCollaboration() {
  if (collaborationState) {
    collaborationState.provider.destroy()
    collaborationState.ydoc.destroy()
    collaborationState = null
  }
}

export function getCollaborationState(): CollaborationState | null {
  return collaborationState
}
