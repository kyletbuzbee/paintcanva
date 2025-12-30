// Enhanced Collaboration Features

import * as Y from 'yjs'
import { WebrtcProvider } from 'y-webrtc'
import { fabric } from 'fabric'
import { useCollaborationStore } from '../store/collaborationStore'

export interface EnhancedCollaborator {
  id: string
  name: string
  color: string
  cursor: { x: number; y: number }
  tool: string
  status: 'active' | 'idle' | 'typing'
  lastSeen: number
}

export interface ChatMessage {
  id: string
  userId: string
  userName: string
  message: string
  timestamp: number
  type: 'text' | 'system'
}

export interface PresenceIndicator {
  userId: string
  status: 'online' | 'away' | 'busy'
  lastActivity: number
}

class EnhancedCollaborationManager {
  private static instance: EnhancedCollaborationManager
  private ydoc: Y.Doc | null = null
  private provider: WebrtcProvider | null = null
  private awareness: any = null
  private canvas: fabric.Canvas | null = null
  private chatMessages: ChatMessage[] = []
  private presenceIndicators: Map<string, PresenceIndicator> = new Map()

  static getInstance(): EnhancedCollaborationManager {
    if (!EnhancedCollaborationManager.instance) {
      EnhancedCollaborationManager.instance = new EnhancedCollaborationManager()
    }
    return EnhancedCollaborationManager.instance
  }

  async initializeCollaboration(canvas: fabric.Canvas, roomId: string): Promise<void> {
    this.canvas = canvas
    
    // Initialize Yjs document
    this.ydoc = new Y.Doc()
    this.provider = new WebrtcProvider(roomId, this.ydoc)
    this.awareness = this.provider.awareness

    // Set local user info
    const localUser = {
      id: `user_${Math.random().toString(36).substr(2, 9)}`,
      name: `User ${Math.floor(Math.random() * 1000)}`,
      color: `hsl(${Math.floor(Math.random() * 360)}, 70%, 50%)`,
      tool: 'select',
      status: 'active' as const,
      lastSeen: Date.now()
    }

    this.awareness.setLocalStateField('user', localUser)
    this.awareness.setLocalStateField('cursor', { x: 0, y: 0 })

    // Setup event listeners
    this.setupEventListeners()
    this.setupCanvasEvents()
    this.setupChatSystem()
    this.setupPresenceSystem()

    // Update store
    useCollaborationStore.getState().startCollaboration(roomId)
  }

  private setupEventListeners(): void {
    // Awareness changes
    this.awareness.on('change', () => {
      const states = this.awareness.getStates()
      const collaborators: EnhancedCollaborator[] = []

      states.forEach((state: any) => {
        if (state.user && state.cursor) {
          collaborators.push({
            id: state.user.id,
            name: state.user.name,
            color: state.user.color,
            cursor: state.cursor,
            tool: state.user.tool || 'select',
            status: state.user.status || 'active',
            lastSeen: state.user.lastSeen || Date.now()
          })
        }
      })

      useCollaborationStore.getState().setCollaborators(collaborators)
      this.updatePresenceIndicators(collaborators)
    })

    // Connection events
    this.provider?.on('status', (status: any) => {
      console.log('Connection status:', status)
    })
  }

  private setupCanvasEvents(): void {
    if (!this.canvas) return

    // Mouse movement tracking
    this.canvas.on('mouse:move', (e: any) => {
      if (e.pointer) {
        this.awareness.setLocalStateField('cursor', {
          x: e.pointer.x,
          y: e.pointer.y
        })
      }
    })

    // Tool changes
    this.canvas.on('object:selected', () => {
      this.updateUserTool('select')
    })

    this.canvas.on('path:created', () => {
      this.updateUserTool('brush')
    })
  }

  private setupChatSystem(): void {
    // Initialize chat document
    const chatDoc = this.ydoc?.getArray('chat') as Y.Array<ChatMessage>
    
    // Listen for new messages
    chatDoc?.observe((event) => {
      event.changes.added.forEach((item) => {
        const message = item.content.getContent()[0]
        if (message) {
          this.chatMessages.push(message)
          this.handleNewMessage(message)
        }
      })
    })
  }

  private setupPresenceSystem(): void {
    // Update presence every 30 seconds
    setInterval(() => {
      this.updatePresence()
    }, 30000)

    // Clean up inactive users
    setInterval(() => {
      this.cleanupInactiveUsers()
    }, 60000)
  }

  private updatePresence(): void {
    const localUser = this.awareness.getLocalState().user
    if (localUser) {
      localUser.lastSeen = Date.now()
      this.awareness.setLocalStateField('user', localUser)
    }
  }

  private cleanupInactiveUsers(): void {
    const now = Date.now()
    const collaborators = useCollaborationStore.getState().collaborators
    
    collaborators.forEach(collaborator => {
      if (now - collaborator.lastSeen > 120000) { // 2 minutes
        this.removeCollaborator(collaborator.id)
      }
    })
  }

  private updatePresenceIndicators(collaborators: EnhancedCollaborator[]): void {
    collaborators.forEach(collaborator => {
      const presence = this.presenceIndicators.get(collaborator.id)
      if (!presence || presence.userId !== collaborator.id) {
        this.presenceIndicators.set(collaborator.id, {
          userId: collaborator.id,
          status: 'online',
          lastActivity: Date.now()
        })
      }
    })
  }

  private handleNewMessage(message: ChatMessage): void {
    // Handle different message types
    switch (message.type) {
      case 'system':
        console.log('System message:', message.message)
        break
      case 'text':
        this.displayChatMessage(message)
        break
    }
  }

  private displayChatMessage(message: ChatMessage): void {
    // Create chat bubble UI element
    const chatBubble = document.createElement('div')
    chatBubble.className = 'chat-bubble'
    chatBubble.style.position = 'absolute'
    chatBubble.style.top = '10px'
    chatBubble.style.right = '10px'
    chatBubble.style.background = '#fff'
    chatBubble.style.border = '1px solid #ccc'
    chatBubble.style.padding = '8px'
    chatBubble.style.borderRadius = '4px'
    chatBubble.style.maxWidth = '300px'
    chatBubble.style.boxShadow = '0 2px 4px rgba(0,0,0,0.1)'
    
    chatBubble.innerHTML = `
      <div style="font-weight: bold; color: #666; font-size: 12px;">${message.userName}</div>
      <div style="margin-top: 4px; font-size: 14px;">${message.message}</div>
    `
    
    document.body.appendChild(chatBubble)
    
    // Auto-remove after 5 seconds
    setTimeout(() => {
      chatBubble.remove()
    }, 5000)
  }

  // Public Methods
  updateUserTool(tool: string): void {
    const localUser = this.awareness.getLocalState().user
    if (localUser) {
      localUser.tool = tool
      localUser.lastSeen = Date.now()
      this.awareness.setLocalStateField('user', localUser)
    }
  }

  sendChatMessage(message: string): void {
    if (!this.ydoc) return

    const chatDoc = this.ydoc.getArray('chat') as Y.Array<ChatMessage>
    const chatMessage: ChatMessage = {
      id: Math.random().toString(36).substr(2, 9),
      userId: this.awareness.getLocalState().user.id,
      userName: this.awareness.getLocalState().user.name,
      message,
      timestamp: Date.now(),
      type: 'text'
    }

    chatDoc.push([chatMessage])
  }

  sendSystemMessage(message: string): void {
    if (!this.ydoc) return

    const chatDoc = this.ydoc.getArray('chat') as Y.Array<ChatMessage>
    const systemMessage: ChatMessage = {
      id: Math.random().toString(36).substr(2, 9),
      userId: 'system',
      userName: 'System',
      message,
      timestamp: Date.now(),
      type: 'system'
    }

    chatDoc.push([systemMessage])
  }

  getCollaborators(): EnhancedCollaborator[] {
    return useCollaborationStore.getState().collaborators
  }

  getChatMessages(): ChatMessage[] {
    return this.chatMessages
  }

  getPresenceIndicators(): Map<string, PresenceIndicator> {
    return this.presenceIndicators
  }

  removeCollaborator(userId: string): void {
    useCollaborationStore.getState().removeCollaborator(userId)
  }

  disconnect(): void {
    if (this.provider) {
      this.provider.destroy()
    }
    if (this.ydoc) {
      this.ydoc.destroy()
    }
    this.ydoc = null
    this.provider = null
    this.awareness = null
    this.canvas = null
    this.chatMessages = []
    this.presenceIndicators.clear()
    
    useCollaborationStore.getState().stopCollaboration()
  }
}

// Export singleton instance
export const enhancedCollaboration = EnhancedCollaborationManager.getInstance()

// Export for direct use
export default EnhancedCollaborationManager