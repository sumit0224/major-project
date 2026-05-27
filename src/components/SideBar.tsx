import { useState, useRef, useEffect } from 'react'
import { BsLayoutSidebarInset, BsLayoutSidebarInsetReverse } from "react-icons/bs";
import { LuPencilLine, LuMessageSquare, LuTrash2, LuCheck, LuX, LuUser } from "react-icons/lu";
import type { ChatSession } from '../App';

interface SideBarProps {
  sessions: ChatSession[]
  activeSessionId: string
  setActiveSessionId: (id: string) => void
  onCreateSession: () => void
  onDeleteSession: (id: string, e?: React.MouseEvent) => void
  onRenameSession: (id: string, newTitle: string) => void
}

const SideBar = ({
  sessions,
  activeSessionId,
  setActiveSessionId,
  onCreateSession,
  onDeleteSession,
  onRenameSession
}: SideBarProps) => {
  const [isOpen, setIsOpen] = useState(true)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editVal, setEditVal] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  const toggleSidebar = () => setIsOpen(!isOpen)

  const startRename = (id: string, currentTitle: string, e: React.MouseEvent) => {
    e.stopPropagation()
    setEditingId(id)
    setEditVal(currentTitle)
  }

  const cancelRename = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation()
    setEditingId(null)
    setEditVal('')
  }

  const saveRename = (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation()
    onRenameSession(id, editVal)
    setEditingId(null)
  }

  useEffect(() => {
    if (editingId && inputRef.current) {
      inputRef.current.focus()
      inputRef.current.select()
    }
  }, [editingId])

  return (
    <div 
      className={`h-screen relative flex flex-col border-r border-zinc-200 bg-zinc-50 transition-all duration-300 ${
        isOpen ? 'w-64' : 'w-[70px]'
      }`}
    >
      {/* Header controls */}
      <div className="flex items-center justify-between px-4 py-4 h-16">
        {isOpen ? (
          <h1 className="text-xl font-bold text-zinc-800">
            Chat
          </h1>
        ) : (
          <span className="w-2" />
        )}
        <button 
          onClick={toggleSidebar}
          className="p-2 rounded-lg text-zinc-500 hover:text-zinc-700 hover:bg-zinc-200/50 transition-colors duration-200 cursor-pointer"
          title={isOpen ? "Collapse sidebar" : "Expand sidebar"}
        >
          {isOpen ? <BsLayoutSidebarInset size={20} /> : <BsLayoutSidebarInsetReverse size={20} />}
        </button>
      </div>

      {/* New Chat Button */}
      <div className="px-3 mb-4">
        <button
          onClick={onCreateSession}
          className={`flex items-center justify-center gap-2 w-full py-2.5 rounded-xl border border-zinc-200 bg-white shadow-sm hover:shadow-md hover:border-zinc-300 text-zinc-700 font-medium transition-all duration-200 group cursor-pointer ${
            !isOpen && 'px-0'
          }`}
          title="New Chat"
        >
          <LuPencilLine className="w-5 h-5 text-blue-600 group-hover:scale-110 transition-transform" />
          {isOpen && <span>New Chat</span>}
        </button>
      </div>

      {/* Sessions list */}
      <div className="flex-1 overflow-y-auto px-2 space-y-1.5 scrollbar-thin">
        {sessions.map((session) => {
          const isActive = session.id === activeSessionId
          const isEditing = session.id === editingId

          return (
            <div
              key={session.id}
              onClick={() => !isEditing && setActiveSessionId(session.id)}
              className={`flex items-center justify-between px-3 py-2.5 rounded-xl transition-all duration-200 group cursor-pointer relative ${
                isActive 
                  ? 'bg-blue-50/70 text-blue-700 border border-blue-100/50' 
                  : 'text-zinc-600 hover:bg-zinc-200/50 border border-transparent'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0 flex-1">
                <LuMessageSquare className={`w-4 h-4 flex-shrink-0 ${
                  isActive ? 'text-blue-600' : 'text-zinc-400'
                }`} />
                {isOpen && (
                  <div className="min-w-0 flex-1 text-sm font-medium">
                    {isEditing ? (
                      <input
                        ref={inputRef}
                        type="text"
                        value={editVal}
                        onChange={(e) => setEditVal(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') saveRename(session.id)
                          if (e.key === 'Escape') cancelRename()
                        }}
                        onClick={(e) => e.stopPropagation()}
                        className="w-full bg-transparent border-b border-blue-500 outline-none text-zinc-900 px-0.5 py-0"
                      />
                    ) : (
                      <div className="truncate">{session.title}</div>
                    )}
                  </div>
                )}
              </div>

              {/* Hover Actions */}
              {isOpen && isActive && !isEditing && (
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                  <button
                    onClick={(e) => startRename(session.id, session.title, e)}
                    className="p-1 rounded text-zinc-500 hover:text-zinc-700 hover:bg-zinc-200 transition"
                    title="Rename chat"
                  >
                    <LuPencilLine className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={(e) => onDeleteSession(session.id, e)}
                    className="p-1 rounded text-zinc-500 hover:text-red-600 hover:bg-zinc-200 transition"
                    title="Delete chat"
                  >
                    <LuTrash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              {isOpen && isEditing && (
                <div className="flex items-center gap-1">
                  <button
                    onClick={(e) => saveRename(session.id, e)}
                    className="p-1 rounded text-green-600 hover:text-green-700 hover:bg-zinc-200 transition"
                  >
                    <LuCheck className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={cancelRename}
                    className="p-1 rounded text-red-600 hover:text-red-700 hover:bg-zinc-200 transition"
                  >
                    <LuX className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          )
        })}
      </div>

      {/* Footer controls */}
      <div className="p-3 border-t border-zinc-200 space-y-2">
        <div className={`flex items-center gap-3 px-3 py-2.5 rounded-xl border border-transparent ${
          !isOpen && 'justify-center px-0'
        }`}>
          <div className="w-8 h-8 rounded-full bg-zinc-200 flex items-center justify-center text-zinc-650 font-semibold text-sm shadow-sm flex-shrink-0">
            {isOpen ? <LuUser className="w-4 h-4" /> : 'S'}
          </div>
          {isOpen && (
            <div className="min-w-0 flex-1">
              <div className="text-sm font-semibold truncate">Sumit</div>
              <div className="text-xs text-zinc-400 truncate">Free Plan</div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default SideBar
