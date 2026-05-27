import { useState, useRef, useEffect } from 'react'
import { PiWaveformBold } from "react-icons/pi";
import { FaMicrophone, FaPlus, FaArrowUp, FaVolumeUp, FaVolumeMute, FaTrashAlt } from "react-icons/fa";
import { LuVolume2, LuVolumeX } from "react-icons/lu";
import Message from './Message';
import Hero from './Hero';
import type { ChatSession, MessageType } from '../App';

interface ChatWindowProps {
    activeSession: ChatSession
    onUpdateMessages: (messages: MessageType[] | ((prev: MessageType[]) => MessageType[])) => void
    selectedModel: string
    setSelectedModel: (model: string) => void
    availableModels: string[]
}

const ChatWindow = ({ 
    activeSession, 
    onUpdateMessages,
    selectedModel,
    setSelectedModel,
    availableModels
}: ChatWindowProps) => {
    const [input, setInput] = useState("")
    const [loading, setLoading] = useState(false)
    const [isListening, setIsListening] = useState(false)
    const [soundEnabled, setSoundEnabled] = useState(true)
    const [voiceAssistance, setVoiceAssistance] = useState(() => {
        return localStorage.getItem('nexus_voice_assistance') === 'true';
    })
    const [showAttachments, setShowAttachments] = useState(false)
    
    const messagesEndRef = useRef<HTMLDivElement>(null)
    const textareaRef = useRef<HTMLTextAreaElement>(null)
    const recognitionRef = useRef<any>(null)

    // Typewriter refs
    const responseBufferRef = useRef("")
    const displayedTextRef = useRef("")
    const typingTimerRef = useRef<ReturnType<typeof setInterval> | null>(null)
    const isStreamingFinishedRef = useRef(false)

    // Persist voice assistance settings and handle cancellations
    useEffect(() => {
        localStorage.setItem('nexus_voice_assistance', String(voiceAssistance));
        if (!voiceAssistance) {
            window.speechSynthesis.cancel();
        }
    }, [voiceAssistance]);

    // Stop speaking when session changes
    useEffect(() => {
        window.speechSynthesis.cancel();
    }, [activeSession.id]);

    // Voice assistance TTS
    const speakText = (text: string) => {
        if (!voiceAssistance) return;
        try {
            window.speechSynthesis.cancel();
            
            // Clean up markdown elements for cleaner speech output
            const cleanText = text
                .replace(/```[\s\S]*?```/g, "") // remove code blocks completely
                .replace(/\*\*([\s\S]*?)\*\*/g, "$1") // remove bold formatting
                .replace(/`([\s\S]*?)`/g, "$1") // remove inline code formatting
                .replace(/[#*_\-`]/g, "") // remove markdown punctuation
                .trim();

            if (cleanText === "") return;

            const utterance = new SpeechSynthesisUtterance(cleanText);
            const voices = window.speechSynthesis.getVoices();
            
            // Find English voice
            const englishVoice = voices.find(v => v.lang.startsWith("en") && v.name.includes("Google")) ||
                                 voices.find(v => v.lang.startsWith("en"));
            if (englishVoice) {
                utterance.voice = englishVoice;
            }
            
            window.speechSynthesis.speak(utterance);
        } catch (e) {
            console.error("SpeechSynthesis failed:", e);
        }
    };

    // Play synthesized double-note bubble chime when AI finishes
    const playBubbleChime = () => {
        if (!soundEnabled) return;
        try {
            const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.connect(gain);
            gain.connect(ctx.destination);
            
            osc.type = 'sine';
            osc.frequency.setValueAtTime(587.33, ctx.currentTime); // D5
            osc.frequency.setValueAtTime(880, ctx.currentTime + 0.08); // A5
            
            gain.gain.setValueAtTime(0.12, ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);
            
            osc.start(ctx.currentTime);
            osc.stop(ctx.currentTime + 0.35);
        } catch (e) {
            console.warn("AudioContext failed:", e);
        }
    }

    // Speech Recognition setup
    useEffect(() => {
        const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
        if (SpeechRecognition) {
            const rec = new SpeechRecognition();
            rec.continuous = true;
            rec.interimResults = false;
            rec.lang = 'en-US';

            rec.onstart = () => setIsListening(true);
            rec.onend = () => setIsListening(false);
            rec.onerror = (e: any) => {
                console.error("Speech recognition error:", e);
                setIsListening(false);
            };
            
            rec.onresult = (e: any) => {
                let finalTranscript = "";
                for (let i = e.resultIndex; i < e.results.length; ++i) {
                    if (e.results[i].isFinal) {
                        finalTranscript += e.results[i][0].transcript;
                    }
                }
                if (finalTranscript) {
                    setInput(prev => {
                        const spacer = prev && !prev.endsWith(" ") ? " " : "";
                        return prev + spacer + finalTranscript.trim();
                    });
                }
            };
            recognitionRef.current = rec;
        }

        return () => {
            if (typingTimerRef.current) {
                clearInterval(typingTimerRef.current);
            }
        };
    }, []);

    const toggleSpeech = () => {
        if (!recognitionRef.current) {
            alert("Speech recognition is not supported in this browser. Try Chrome or Safari.");
            return;
        }
        if (isListening) {
            recognitionRef.current.stop();
        } else {
            recognitionRef.current.start();
        }
    };

    // Auto-scroll messages
    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }

    useEffect(() => {
        scrollToBottom()
    }, [activeSession.messages, loading])

    // Autogrow input textarea
    useEffect(() => {
        if (textareaRef.current) {
            textareaRef.current.style.height = 'auto';
            textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 144)}px`;
        }
    }, [input]);

    // Typing loop character by character
    const startTypingLoop = () => {
        if (typingTimerRef.current) return;

        displayedTextRef.current = "";
        isStreamingFinishedRef.current = false;

        typingTimerRef.current = setInterval(() => {
            const buffer = responseBufferRef.current;
            const displayed = displayedTextRef.current;

            if (displayed.length < buffer.length) {
                const remaining = buffer.length - displayed.length;
                const step = remaining > 30 ? 6 : (remaining > 10 ? 3 : 1);
                
                const nextText = buffer.substring(0, displayed.length + step);
                displayedTextRef.current = nextText;

                onUpdateMessages((prev) => {
                    const updated = [...prev];
                    if (updated.length > 0) {
                        updated[updated.length - 1] = {
                            text: nextText,
                            textId: "ai"
                        };
                    }
                    return updated;
                });
            } else if (isStreamingFinishedRef.current) {
                if (typingTimerRef.current) {
                    clearInterval(typingTimerRef.current);
                    typingTimerRef.current = null;
                }
                playBubbleChime();
                setLoading(false);
                speakText(buffer);
            }
        }, 15);
    };

    const handleMessage = async (overridePrompt?: string) => {
        const promptToSend = overridePrompt || input;
        if (promptToSend.trim() === "" || loading) return;

        // Cancel any ongoing voice speech
        window.speechSynthesis.cancel();

        // Clear input and collapse attachments
        if (!overridePrompt) setInput("");
        setShowAttachments(false);

        // Reset textarea height
        if (textareaRef.current) {
            textareaRef.current.style.height = 'auto';
        }

        // Add user message AND empty AI placeholder immediately
        const userMessage: MessageType = {
            text: promptToSend,
            textId: "client"
        }
        
        const aiPlaceholder: MessageType = {
            text: "",
            textId: "ai"
        }

        onUpdateMessages((prev) => [...prev, userMessage, aiPlaceholder])
        setLoading(true)

        // Clear refs
        responseBufferRef.current = "";
        displayedTextRef.current = "";
        isStreamingFinishedRef.current = false;

        try {
            const res = await fetch(
                "http://localhost:3000/chat",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        prompt: promptToSend,
                        model: selectedModel
                    })
                }
            )

            if (!res.body) {
                throw new Error("Empty body");
            }

            const reader = res.body.getReader()
            const decoder = new TextDecoder()

            // Start typing loop immediately
            startTypingLoop();

            while (true) {
                const { done, value } = await reader.read()
                if (done) break

                const rawChunk = decoder.decode(value)
                let chunkResponse = rawChunk

                // Robust JSON parsing just in case response is JSON formatted
                try {
                    if (rawChunk.trim().startsWith('{')) {
                        const parsed = JSON.parse(rawChunk)
                        if (parsed && parsed.response !== undefined) {
                            chunkResponse = parsed.response
                        }
                    }
                } catch (e) {
                    // Ignore and treat as raw text
                }

                responseBufferRef.current += chunkResponse;
            }

            isStreamingFinishedRef.current = true;

        } catch (error) {
            console.error(error)
            
            if (typingTimerRef.current) {
                clearInterval(typingTimerRef.current);
                typingTimerRef.current = null;
            }

            onUpdateMessages((prev) => {
                const updated = [...prev];
                if (updated.length > 0) {
                    updated[updated.length - 1] = {
                        text: "**Error:** Failed to connect to server. Ensure that the Ollama backend is running.",
                        textId: "ai"
                    };
                }
                return updated;
            });
            setLoading(false);
        }
    }

    const handleClearChat = () => {
        if (window.confirm("Are you sure you want to clear this conversation?")) {
            onUpdateMessages([])
        }
    }

    const handleMockAttachment = (type: string) => {
        setInput(prev => prev + ` [Attachment: ${type}] `)
        setShowAttachments(false)
        textareaRef.current?.focus()
    }

    const messages = activeSession.messages;

    return (
        <div className='flex-1 h-full flex flex-col relative bg-zinc-50 overflow-hidden'>
            
            {/* Header / Utility bar */}
            <div className="h-16 px-6 border-b border-zinc-200 flex items-center justify-between flex-shrink-0 bg-white z-10">
                <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                    <div className="relative">
                        <select
                            value={selectedModel}
                            onChange={(e) => setSelectedModel(e.target.value)}
                            className="bg-transparent border-0 font-bold text-zinc-700 text-xs md:text-sm uppercase tracking-wider focus:outline-none pr-6 cursor-pointer appearance-none bg-[right_center] bg-no-repeat bg-[length:16px] select-none"
                            style={{ 
                                backgroundImage: `url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%236b7280' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E")`
                            }}
                        >
                            {availableModels.length > 0 ? (
                                availableModels.map((m) => (
                                    <option key={m} value={m} className="bg-white text-zinc-850 normal-case font-sans font-medium">
                                        {m}
                                    </option>
                                ))
                            ) : (
                                <option value={selectedModel}>{selectedModel}</option>
                            )}
                        </select>
                    </div>
                </div>
                
                <div className="flex items-center gap-3">
                    {/* Clear Chat Button */}
                    {messages.length > 0 && (
                        <button
                            onClick={handleClearChat}
                            className="p-2 rounded-xl text-zinc-500 hover:text-red-500 hover:bg-zinc-100 transition cursor-pointer"
                            title="Clear conversation"
                        >
                            <FaTrashAlt size={15} />
                        </button>
                    )}

                    {/* Voice Assistance Toggle */}
                    <button
                        onClick={() => setVoiceAssistance(!voiceAssistance)}
                        className={`p-2 rounded-xl transition cursor-pointer ${
                            voiceAssistance 
                                ? 'text-blue-600 hover:bg-blue-50' 
                                : 'text-zinc-400 hover:bg-zinc-100'
                        }`}
                        title={voiceAssistance ? "Mute voice assistance" : "Unmute voice assistance (Read Aloud)"}
                    >
                        {voiceAssistance ? <LuVolume2 size={16} /> : <LuVolumeX size={16} />}
                    </button>

                    {/* Sound Toggle */}
                    <button
                        onClick={() => setSoundEnabled(!soundEnabled)}
                        className={`p-2 rounded-xl transition cursor-pointer ${
                            soundEnabled 
                                ? 'text-blue-600 hover:bg-blue-50' 
                                : 'text-zinc-400 hover:bg-zinc-100'
                        }`}
                        title={soundEnabled ? "Mute audio response chime" : "Unmute audio response chime"}
                    >
                        {soundEnabled ? <FaVolumeUp size={16} /> : <FaVolumeMute size={16} />}
                    </button>
                </div>
            </div>

            {/* Messages Area / Landing viewport */}
            <div className='flex-1 overflow-y-auto px-4 md:px-20 py-8 space-y-6 scroll-smooth'>
                {messages.length === 0 ? (
                    <Hero onSelectPrompt={(prompt) => handleMessage(prompt)} />
                ) : (
                    <div className="max-w-4xl mx-auto w-full">
                        {messages.map((item, index) => (
                            <Message key={index} text={item.text} textId={item.textId} />
                        ))}
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>

            {/* Input Box Area */}
            <div className='p-4 md:p-6 flex-shrink-0 bg-gradient-to-t from-zinc-50 via-zinc-50 to-transparent z-10'>
                <div className='w-full max-w-3xl mx-auto relative'>
                    
                    {/* Attachment menu popup */}
                    {showAttachments && (
                        <div className="absolute bottom-18 left-4 p-2 bg-white border border-zinc-200 rounded-2xl shadow-xl z-20 flex flex-col gap-1 w-44">
                            <button 
                                onClick={() => handleMockAttachment("Document.pdf")}
                                className="flex items-center gap-2.5 px-3 py-2 text-sm text-zinc-700 hover:bg-zinc-100 rounded-xl text-left cursor-pointer"
                            >
                                <span className="text-red-500">PDF</span> Document
                            </button>
                            <button 
                                onClick={() => handleMockAttachment("Screenshot.png")}
                                className="flex items-center gap-2.5 px-3 py-2 text-sm text-zinc-700 hover:bg-zinc-100 rounded-xl text-left cursor-pointer"
                            >
                                <span className="text-green-500">IMG</span> Image
                            </button>
                            <button 
                                onClick={() => handleMockAttachment("Dataset.csv")}
                                className="flex items-center gap-2.5 px-3 py-2 text-sm text-zinc-700 hover:bg-zinc-100 rounded-xl text-left cursor-pointer"
                            >
                                <span className="text-blue-500">CSV</span> Data sheet
                            </button>
                        </div>
                    )}

                    {/* Main input container */}
                    <div className="bg-white border border-zinc-200 rounded-3xl shadow-lg px-4 py-3 flex items-end gap-3 focus-within:ring-2 focus-within:ring-blue-500/20 focus-within:border-blue-500 transition-all duration-200">
                        {/* Plus button */}
                        <button 
                            onClick={() => setShowAttachments(!showAttachments)}
                            className={`w-10 h-10 rounded-full flex items-center justify-center hover:bg-zinc-100 transition flex-shrink-0 cursor-pointer ${
                                showAttachments ? 'bg-zinc-100 rotate-45' : ''
                            }`}
                        >
                            <FaPlus className="text-zinc-500 transition-transform" />
                        </button>

                        {/* Input Area */}
                        <textarea
                            ref={textareaRef}
                            rows={1}
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === "Enter" && !e.shiftKey) {
                                    e.preventDefault();
                                    handleMessage();
                                }
                            }}
                            placeholder='Ask anything...'
                            className='flex-1 bg-transparent outline-none text-zinc-800 py-2.5 text-base placeholder:text-zinc-400 max-h-36 resize-none min-w-0 font-sans'
                        />

                        {/* Mic voice input */}
                        <button 
                            onClick={toggleSpeech}
                            className={`w-10 h-10 rounded-full flex items-center justify-center hover:bg-zinc-100 transition flex-shrink-0 cursor-pointer ${
                                isListening ? 'bg-red-50 voice-recording-active' : ''
                            }`}
                            title={isListening ? "Recording voice..." : "Voice typing"}
                        >
                            <FaMicrophone size={18} className={isListening ? 'text-red-500' : 'text-zinc-500'} />
                        </button>

                        {/* Send button */}
                        <button
                            onClick={() => handleMessage()}
                            disabled={input.trim().length === 0 && !isListening}
                            className={`w-10 h-10 rounded-full flex items-center justify-center transition flex-shrink-0 ${
                                input.trim().length > 0 
                                    ? 'bg-blue-600 hover:bg-blue-700 text-white cursor-pointer' 
                                    : 'bg-zinc-100 text-zinc-300 cursor-not-allowed'
                            }`}
                        >
                            {input.trim().length === 0 ? (
                                <PiWaveformBold size={20} />
                            ) : (
                                <FaArrowUp size={16} />
                            )}
                        </button>
                    </div>

                    <div className="text-[10px] text-center text-zinc-400 mt-2 px-4">
                        Chat can make mistakes. Verify important information.
                    </div>
                </div>
            </div>
        </div>
    )
}

export default ChatWindow