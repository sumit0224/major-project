import React, { useState } from 'react'
import { LuCopy, LuCheck, LuThumbsUp, LuThumbsDown, LuSparkles, LuUser } from 'react-icons/lu';

interface MessageProps {
    text: string
    textId: 'client' | 'ai'
}

const CodeBlock = ({ language, code }: { language: string; code: string }) => {
    const [copied, setCopied] = useState(false);

    const handleCopy = () => {
        navigator.clipboard.writeText(code);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className="my-3 rounded-lg overflow-hidden border border-zinc-200 bg-zinc-50 text-zinc-800 shadow-sm font-mono text-sm">
            <div className="flex items-center justify-between px-4 py-1.5 bg-zinc-100 text-xs text-zinc-500 border-b border-zinc-200">
                <span className="uppercase font-semibold tracking-wider">{language || 'code'}</span>
                <button
                    onClick={handleCopy}
                    className="flex items-center gap-1 hover:text-zinc-800 transition cursor-pointer"
                >
                    {copied ? (
                        <>
                            <LuCheck className="w-3.5 h-3.5 text-green-600" />
                            <span className="text-green-600">Copied!</span>
                        </>
                    ) : (
                        <>
                            <LuCopy className="w-3.5 h-3.5" />
                            <span>Copy code</span>
                        </>
                    )}
                </button>
            </div>
            <pre className="p-4 overflow-x-auto text-xs leading-relaxed">
                <code>{code}</code>
            </pre>
        </div>
    );
};

const parseInline = (text: string): React.ReactNode[] => {
    const regex = /(\*\*.*?\*\*|\*.*?\*|`.*?`)/g;
    const parts = text.split(regex);

    return parts.map((part, index) => {
        if (part.startsWith('**') && part.endsWith('**')) {
            return <strong key={index} className="font-bold text-zinc-900">{part.slice(2, -2)}</strong>;
        }
        if (part.startsWith('*') && part.endsWith('*')) {
            return <em key={index} className="italic">{part.slice(1, -1)}</em>;
        }
        if (part.startsWith('`') && part.endsWith('`')) {
            return (
                <code key={index} className="px-1.5 py-0.5 rounded bg-zinc-200 text-zinc-700 font-mono text-xs">
                    {part.slice(1, -1)}
                </code>
            );
        }
        return part;
    });
};

const parseMarkdown = (content: string) => {
    if (!content) return null;

    const parts = content.split(/(```[\s\S]*?```)/g);

    return parts.map((part, index) => {
        if (part.startsWith('```') && part.endsWith('```')) {
            const match = part.match(/```(\w*)\n([\s\S]*?)```/);
            const language = match ? match[1] : '';
            const code = match ? match[2].trim() : part.slice(3, -3).trim();
            return <CodeBlock key={index} language={language} code={code} />;
        }

        const lines = part.split('\n');
        let inList = false;
        let listItems: React.ReactNode[] = [];
        const elements: React.ReactNode[] = [];

        lines.forEach((line, lineIdx) => {
            const h3Match = line.match(/^###\s+(.*)/);
            const h2Match = line.match(/^##\s+(.*)/);
            const h1Match = line.match(/^#\s+(.*)/);

            if (h3Match) {
                if (inList) {
                    elements.push(<ul key={`ul-${lineIdx}`} className="list-disc pl-5 mb-2">{...listItems}</ul>);
                    listItems = [];
                    inList = false;
                }
                elements.push(<h3 key={lineIdx} className="text-base font-bold mt-3 mb-1 text-zinc-800">{parseInline(h3Match[1])}</h3>);
                return;
            }
            if (h2Match) {
                if (inList) {
                    elements.push(<ul key={`ul-${lineIdx}`} className="list-disc pl-5 mb-2">{...listItems}</ul>);
                    listItems = [];
                    inList = false;
                }
                elements.push(<h2 key={lineIdx} className="text-lg font-bold mt-4 mb-1.5 text-zinc-800">{parseInline(h2Match[1])}</h2>);
                return;
            }
            if (h1Match) {
                if (inList) {
                    elements.push(<ul key={`ul-${lineIdx}`} className="list-disc pl-5 mb-2">{...listItems}</ul>);
                    listItems = [];
                    inList = false;
                }
                elements.push(<h1 key={lineIdx} className="text-xl font-bold mt-5 mb-2 text-zinc-900">{parseInline(h1Match[1])}</h1>);
                return;
            }

            const bulletMatch = line.match(/^[\*\-]\s+(.*)/);
            if (bulletMatch) {
                inList = true;
                listItems.push(<li key={lineIdx} className="mb-0.5">{parseInline(bulletMatch[1])}</li>);
                return;
            }

            const numMatch = line.match(/^\d+\.\s+(.*)/);
            if (numMatch) {
                inList = true;
                listItems.push(<li key={lineIdx} className="mb-0.5 list-decimal ml-1">{parseInline(numMatch[1])}</li>);
                return;
            }

            if (inList && line.trim() === '') {
                elements.push(<ul key={`ul-${lineIdx}`} className="list-disc pl-5 mb-2">{...listItems}</ul>);
                listItems = [];
                inList = false;
                return;
            }

            if (line.trim() !== '') {
                if (inList) {
                    elements.push(<ul key={`ul-${lineIdx}`} className="list-disc pl-5 mb-2">{...listItems}</ul>);
                    listItems = [];
                    inList = false;
                }
                elements.push(<p key={lineIdx} className="mb-2 last:mb-0 leading-relaxed">{parseInline(line)}</p>);
            } else if (!inList) {
                elements.push(<div key={lineIdx} className="h-2" />);
            }
        });

        if (inList && listItems.length > 0) {
            elements.push(<ul key={`ul-end-${index}`} className="list-disc pl-5 mb-2">{...listItems}</ul>);
        }

        return <React.Fragment key={index}>{elements}</React.Fragment>;
    });
};

const Message = ({ text, textId }: MessageProps) => {
    const [copied, setCopied] = useState(false);
    const [liked, setLiked] = useState<boolean | null>(null);

    const handleCopy = () => {
        navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const isUser = textId === 'client';

    return (
        <div className={`flex w-full gap-4 mb-6 group ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
            {/* Avatar */}
            <div className={`w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center text-white text-sm font-semibold shadow-sm ${
                isUser 
                    ? 'bg-zinc-600' 
                    : 'bg-zinc-700'
            }`}>
                {isUser ? <LuUser className="w-4 h-4" /> : <LuSparkles className="w-4 h-4" />}
            </div>

            {/* Bubble wrapper */}
            <div className={`flex flex-col max-w-[80%] ${isUser ? 'items-end' : 'items-start'}`}>
                {/* Bubble */}
                <div className={`px-4.5 py-3 rounded-2xl text-sm ${
                    isUser 
                        ? 'bg-blue-600 text-white rounded-tr-none shadow-sm' 
                        : 'bg-white text-zinc-800 border border-zinc-200 rounded-tl-none shadow-sm prose-chat'
                }`}>
                    {isUser ? (
                        <p className="whitespace-pre-wrap leading-relaxed">{text}</p>
                    ) : text ? (
                        parseMarkdown(text)
                    ) : (
                        <div className="flex items-center gap-1.5 py-1">
                            <span className="w-2.5 h-2.5 rounded-full bg-zinc-400 animate-bounce [animation-delay:-0.3s]" />
                            <span className="w-2.5 h-2.5 rounded-full bg-zinc-400 animate-bounce [animation-delay:-0.15s]" />
                            <span className="w-2.5 h-2.5 rounded-full bg-zinc-400 animate-bounce" />
                        </div>
                    )}
                </div>

                {/* Controls (AI only) */}
                {!isUser && text && (
                    <div className="flex items-center gap-2 mt-1.5 px-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200 text-zinc-400">
                        <button
                            onClick={handleCopy}
                            className="p-1 rounded hover:bg-zinc-100 hover:text-zinc-700 transition cursor-pointer"
                            title="Copy message"
                        >
                            {copied ? <LuCheck className="w-3.5 h-3.5 text-green-500" /> : <LuCopy className="w-3.5 h-3.5" />}
                        </button>
                        <button
                            onClick={() => setLiked(liked === true ? null : true)}
                            className={`p-1 rounded hover:bg-zinc-100 hover:text-green-600 transition cursor-pointer ${
                                liked === true ? 'text-green-600' : ''
                            }`}
                            title="Helpful"
                        >
                            <LuThumbsUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                            onClick={() => setLiked(liked === false ? null : false)}
                            className={`p-1 rounded hover:bg-zinc-100 hover:text-red-600 transition cursor-pointer ${
                                liked === false ? 'text-red-600' : ''
                            }`}
                            title="Not helpful"
                        >
                            <LuThumbsDown className="w-3.5 h-3.5" />
                        </button>
                    </div>
                )}
            </div>
        </div>
    )
}

export default Message