
import { useState, useEffect } from 'react'
import SideBar from "./components/SideBar"
import ChatWindow from "./components/ChatWindow"

export interface MessageType {
  text: string
  textId: 'client' | 'ai'
  id?: string
}

export interface ChatSession {
  id: string
  title: string
  messages: MessageType[]
  createdAt: string
}

const App = () => {
  const [sessions, setSessions] = useState<ChatSession[]>(() => {
    const saved = localStorage.getItem('nexus_chat_sessions')
    if (saved) {
      try {
        return JSON.parse(saved)
      } catch (e) {
        console.error(e)
      }
    }
    const defaultSession: ChatSession = {
      id: 'default-session',
      title: 'New Chat',
      messages: [],
      createdAt: new Date().toISOString()
    }
    return [defaultSession]
  })

  const [activeSessionId, setActiveSessionId] = useState<string>(() => {
    const savedActive = localStorage.getItem('nexus_chat_active_id')
    if (savedActive) {
      return savedActive
    }
    return 'default-session'
  })


  const [availableModels, setAvailableModels] = useState<string[]>([])
  const [selectedModel, setSelectedModel] = useState<string>(() => {
    return localStorage.getItem('nexus_chat_model') || 'llama3'
  })

  // Fetch available models on load
  useEffect(() => {
    const fetchModels = async () => {
      try {
        const res = await fetch("http://localhost:3000/models")
        const data = await res.json()
        if (data && data.models && data.models.length > 0) {
          setAvailableModels(data.models)
          const currentSaved = localStorage.getItem('nexus_chat_model')
          if (!currentSaved || !data.models.includes(currentSaved)) {
            setSelectedModel(data.models[0])
            localStorage.setItem('nexus_chat_model', data.models[0])
          }
        }
      } catch (e) {
        console.error("Failed to load models list from server", e)
      }
    }
    fetchModels()
  }, [])

  // Persist selected model
  useEffect(() => {
    localStorage.setItem('nexus_chat_model', selectedModel)
  }, [selectedModel])

  // Persist sessions
  useEffect(() => {
    localStorage.setItem('nexus_chat_sessions', JSON.stringify(sessions))
  }, [sessions])

  // Persist active session ID
  useEffect(() => {
    localStorage.setItem('nexus_chat_active_id', activeSessionId)
  }, [activeSessionId])

  // Enforce light mode on mount
  useEffect(() => {
    document.documentElement.classList.remove('dark')
    localStorage.setItem('nexus_chat_theme', 'light')
  }, [])

  const activeSession = sessions.find(s => s.id === activeSessionId) || sessions[0]

  const createNewSession = (initialTitle = 'New Chat') => {
    const newId = `session-${Date.now()}`
    const newSession: ChatSession = {
      id: newId,
      title: initialTitle,
      messages: [],
      createdAt: new Date().toISOString()
    }
    setSessions(prev => [newSession, ...prev])
    setActiveSessionId(newId)
    return newSession
  }

  const deleteSession = (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation()
    
    // Don't allow deleting if it's the last session
    if (sessions.length <= 1) {
      // Clear messages of current instead
      setSessions([{
        id: 'default-session',
        title: 'New Chat',
        messages: [],
        createdAt: new Date().toISOString()
      }])
      setActiveSessionId('default-session')
      return
    }

    const filtered = sessions.filter(s => s.id !== id)
    setSessions(filtered)
    
    if (activeSessionId === id) {
      setActiveSessionId(filtered[0].id)
    }
  }

  const renameSession = (id: string, newTitle: string) => {
    if (!newTitle.trim()) return
    setSessions(prev => prev.map(s => s.id === id ? { ...s, title: newTitle } : s))
  }

  const updateSessionMessages = (id: string, messages: MessageType[] | ((prev: MessageType[]) => MessageType[])) => {
    setSessions(prev => prev.map(s => {
      if (s.id === id) {
        const nextMessages = typeof messages === 'function' ? messages(s.messages) : messages
        
        // Auto rename from first message if title is "New Chat" or similar
        let nextTitle = s.title
        if (s.title === 'New Chat' && nextMessages.length > 0 && nextMessages[0].textId === 'client') {
          const text = nextMessages[0].text
          nextTitle = text.length > 24 ? text.substring(0, 24) + '...' : text
        }
        
        return {
          ...s,
          title: nextTitle,
          messages: nextMessages
        }
      }
      return s
    }))
  }

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-zinc-50 text-zinc-900 font-sans">
      <SideBar 
        sessions={sessions}
        activeSessionId={activeSessionId}
        setActiveSessionId={setActiveSessionId}
        onCreateSession={() => createNewSession()}
        onDeleteSession={deleteSession}
        onRenameSession={renameSession}
      />
      <ChatWindow 
        activeSession={activeSession}
        onUpdateMessages={(msgs) => updateSessionMessages(activeSession.id, msgs)}
        selectedModel={selectedModel}
        setSelectedModel={setSelectedModel}
        availableModels={availableModels}
      />
    </div>
  )
}

export default App

