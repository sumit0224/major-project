import { useState } from 'react'
import { PiWaveformBold } from "react-icons/pi";
import { FaMicrophone, FaPlus, FaArrowUp } from "react-icons/fa";
import axios from "axios"
import Message from './Message';

export interface MessageType {
    text: string
    textId: string
}

interface PromptType {
    prompt: string
}

const ChatWindow = () => {

    const [input, setInput] = useState("")
    const [message, setMessage] = useState<MessageType[]>([])
    const [loading, setLoading] = useState(false)

    const handleMessage = async () => {

        if (input.trim() === "") return

        // User Message
        const userMessage: MessageType = {
            text: input,
            textId: "client"
        }

        setMessage((prev) => [...prev, userMessage])

        const prompt = input

        setInput("")
        setLoading(true)

        try {

            const res = await fetch(
                "http://localhost:3000/chat",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        prompt
                    })
                }
            )

            // Stream Reader
            const reader = res.body?.getReader()

            const decoder = new TextDecoder()

            let aiText = ""

            // Empty AI Message First
            setMessage((prev) => [
                ...prev,
                {
                    text: "",
                    textId: "ai"
                }
            ])

            while (true) {

                const { done, value } = await reader!.read()

                if (done) break

                const chunk = decoder.decode(value)
                let res = JSON.parse(chunk)
                console.log(res.response)
                aiText += res.response

                // Update last AI message live
                setMessage((prev) => {

                    const updatedMessages = [...prev]

                    updatedMessages[updatedMessages.length - 1] = {
                        text: aiText,
                        textId: "ai"
                    }

                    return updatedMessages
                })
            }

        } catch (error) {
            console.log(error)
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className='w-full flex-1 h-full relative bg-zinc-100'>

            {/* Messages */}
            <div className='w-full h-screen px-20 py-10 flex flex-col gap-3 overflow-y-auto pb-40'>

                {
                    message.map((item: MessageType, index) => {
                        return <Message key={index} text={item.text} textId={item.textId} />


                    })
                }
                {
                    loading && (
                        <div className='flex justify-start'>
                            <span className='px-4 py-2 rounded-2xl bg-white shadow animate-pulse'>
                                Typing...
                            </span>
                        </div>
                    )
                }

            </div>

            {/* Input Box */}
            <div className='w-full max-w-3xl bg-white border absolute bottom-10 left-1/2 -translate-x-1/2 border-zinc-200 rounded-full shadow-lg px-4 py-3 flex items-center gap-3'>

                {/* Plus */}
                <button className='w-10 h-10 rounded-full flex items-center justify-center hover:bg-zinc-100 transition'>
                    <FaPlus className='text-zinc-600' />
                </button>

                {/* Input */}
                <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => {
                        if (e.key === "Enter") {
                            handleMessage()
                        }
                    }}
                    placeholder='Ask anything...'
                    className='flex-1 bg-transparent outline-none text-lg placeholder:text-zinc-400'
                />

                {/* Mic */}
                <button className='w-10 h-10 rounded-full flex items-center justify-center hover:bg-zinc-100 transition'>
                    <FaMicrophone size={20} className='text-zinc-600' />
                </button>

                {/* Send */}
                <button
                    onClick={handleMessage}
                    className='w-12 h-12 rounded-full bg-blue-600 flex items-center justify-center hover:bg-blue-700 transition'
                >
                    {
                        input.length === 0
                            ? <PiWaveformBold size={24} color='white' />
                            : <FaArrowUp size={20} color='white' />
                    }
                </button>

            </div>
        </div>
    )
}

export default ChatWindow