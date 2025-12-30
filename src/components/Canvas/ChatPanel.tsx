'use client'

import React, { useState, useEffect, useRef } from 'react'
import { useCollaborationStore } from '@/lib/store/collaborationStore'
import { enhancedCollaboration } from '@/lib/collaboration/enhanced'
import { 
  MessageSquare,
  Send,
  Users,
  User,
  Clock,
  X,
  Mic,
  Video,
  Phone
} from 'lucide-react'
import { Button } from '../UI/Button'

interface ChatPanelProps {
  isOpen: boolean
  onClose: () => void
}

export const ChatPanel: React.FC<ChatPanelProps> = ({ isOpen, onClose }) => {
  const [message, setMessage] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null)

  const collaborators = useCollaborationStore(state => state.collaborators)

  useEffect(() => {
    scrollToBottom()
  }, [collaborators])

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  const handleSendMessage = () => {
    if (message.trim()) {
      enhancedCollaboration.sendChatMessage(message)
      setMessage('')
      setIsTyping(false)
    }
  }

  const handleTyping = () => {
    setIsTyping(true)
    
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current)
    }
    
    typingTimeoutRef.current = setTimeout(() => {
      setIsTyping(false)
    }, 2000)
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage()
    }
  }

  if (!isOpen) {
    return null
  }

  return (
    <div className="fixed right-4 top-20 w-80 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg z-50">
      {/* Header */}
      <div className="p-4 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <MessageSquare className="w-5 h-5 text-blue-500" />
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Chat</h3>
            <span className="px-2 py-1 bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200 text-xs rounded-full">
              {collaborators.length} online
            </span>
          </div>
          <Button variant="ghost" size="sm" onClick={onClose}>
            <X className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Collaborators List */}
      <div className="p-4 border-b border-gray-200 dark:border-gray-700">
        <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Collaborators</h4>
        <div className="space-y-2 max-h-32 overflow-y-auto">
          {collaborators.map((collaborator) => (
            <div key={collaborator.id} className="flex items-center space-x-3 p-2 bg-gray-50 dark:bg-gray-700 rounded">
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-medium"
                style={{ backgroundColor: collaborator.color }}
              >
                {collaborator.name.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium text-gray-900 dark:text-white truncate">
                  {collaborator.name}
                </div>
                <div className="text-xs text-gray-500 dark:text-gray-400">
                  {collaborator.tool} • {collaborator.status}
                </div>
              </div>
              <div className="flex space-x-1">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Messages */}
      <div className="p-4 space-y-3 max-h-64 overflow-y-auto">
        {collaborators.map((collaborator) => (
          <div key={collaborator.id} className="flex items-start space-x-2">
            <div
              className="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-medium flex-shrink-0"
              style={{ backgroundColor: collaborator.color }}
            >
              {collaborator.name.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center space-x-2 text-xs text-gray-500 dark:text-gray-400">
                <span className="font-medium text-gray-900 dark:text-white">{collaborator.name}</span>
                <span>joined the session</span>
                <Clock className="w-3 h-3" />
                <span>{new Date(collaborator.cursor.x).toLocaleTimeString()}</span>
              </div>
            </div>
          </div>
        ))}
        
        {isTyping && (
          <div className="flex items-center space-x-2 text-sm text-gray-500 dark:text-gray-400">
            <div className="flex space-x-1">
              <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
              <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
              <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
            </div>
            <span>Someone is typing...</span>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-4 border-t border-gray-200 dark:border-gray-700">
        <div className="flex space-x-2">
          <div className="flex-1 relative">
            <input
              type="text"
              value={message}
              onChange={(e) => {
                setMessage(e.target.value)
                handleTyping()
              }}
              onKeyPress={handleKeyPress}
              placeholder="Type a message..."
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
            />
          </div>
          <Button
            variant="primary"
            size="sm"
            onClick={handleSendMessage}
            disabled={!message.trim()}
            className="flex items-center space-x-2"
          >
            <Send className="w-4 h-4" />
            <span>Send</span>
          </Button>
        </div>
      </div>
    </div>
  )
}

// Video Call Panel
export const VideoCallPanel: React.FC = () => {
  const [isVideoCallOpen, setIsVideoCallOpen] = useState(false)

  return (
    <>
      <Button
        variant="outline"
        size="sm"
        onClick={() => setIsVideoCallOpen(!isVideoCallOpen)}
        className="w-full justify-start"
      >
        <Video className="w-4 h-4 mr-2" />
        Video Call
      </Button>
      
      {isVideoCallOpen && (
        <div className="fixed right-4 top-20 w-96 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg z-50 p-4">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold">Video Call</h3>
            <div className="flex space-x-2">
              <Button variant="ghost" size="sm">
                <Mic className="w-4 h-4" />
              </Button>
              <Button variant="ghost" size="sm">
                <Video className="w-4 h-4" />
              </Button>
              <Button variant="ghost" size="sm">
                <Phone className="w-4 h-4" />
              </Button>
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-2">
            <div className="bg-gray-300 dark:bg-gray-600 rounded-lg h-32 flex items-center justify-center">
              <span className="text-gray-600 dark:text-gray-300">Your Camera</span>
            </div>
            <div className="bg-gray-300 dark:bg-gray-600 rounded-lg h-32 flex items-center justify-center">
              <span className="text-gray-600 dark:text-gray-300">Collaborator</span>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

// Chat Panel Toggle Component
export const ChatPanelToggle: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <>
      <Button
        variant="outline"
        size="sm"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full justify-start"
      >
        <MessageSquare className="w-4 h-4 mr-2" />
        Chat
      </Button>
      
      <ChatPanel isOpen={isOpen} onClose={() => setIsOpen(false)} />
    </>
  )
}