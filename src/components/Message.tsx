import React from 'react'

interface MessageType {
    text: string
    textId: string
}

const Message = ({ text, textId }: MessageType) => {

    return (
        <div
            className={`flex mb-3 ${textId === "client"
                    ? "justify-end"
                    : "justify-start"
                }`}
        >
            <span
                className={`px-4 py-2 rounded-2xl shadow max-w-full ${textId === "client"
                        ? "bg-blue-600 text-white"
                        : "bg-white text-black"
                    }`}
            >
                {text}
            </span>
        </div>
    )
}

export default Message