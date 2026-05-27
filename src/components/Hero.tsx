import { LuCode, LuMail, LuLightbulb, LuCoffee } from "react-icons/lu";

interface HeroProps {
  onSelectPrompt: (prompt: string) => void
}

const Hero = ({ onSelectPrompt }: HeroProps) => {
  const cards = [
    {
      title: "Debug React",
      desc: "Fix a useEffect dependency loop",
      icon: <LuCode className="w-5 h-5 text-zinc-600" />,
      bg: "bg-white border-zinc-200 hover:bg-zinc-50",
      prompt: "Help me debug a React useEffect hook that is causing an infinite render loop. Show me how to fix it."
    },
    {
      title: "Draft email",
      desc: "Request a salary review",
      icon: <LuMail className="w-5 h-5 text-zinc-600" />,
      bg: "bg-white border-zinc-200 hover:bg-zinc-50",
      prompt: "Draft a professional, polite, and persuasive email to my manager requesting a salary review based on my recent accomplishments."
    },
    {
      title: "Explain concept",
      desc: "Quantum Computing for kids",
      icon: <LuLightbulb className="w-5 h-5 text-zinc-600" />,
      bg: "bg-white border-zinc-200 hover:bg-zinc-50",
      prompt: "Explain quantum computing in simple terms that a 10-year-old can easily understand with analogies."
    },
    {
      title: "Brainstorm ideas",
      desc: "Cafe names for book lovers",
      icon: <LuCoffee className="w-5 h-5 text-zinc-600" />,
      bg: "bg-white border-zinc-200 hover:bg-zinc-50",
      prompt: "Suggest 15 creative, cozy, and catchy names for a bookstore-cafe hybrid shop. Include brief reasons for each."
    }
  ]

  return (
    <div className="flex-1 flex flex-col justify-center items-center py-12 px-4 max-w-4xl mx-auto w-full">
      {/* App Branding Logo */}
      <div className="mb-6 flex items-center justify-center w-16 h-16 rounded-3xl bg-zinc-200 shadow-sm text-zinc-700 text-2xl font-bold">
        C
      </div>

      {/* Heading */}
      <h1 className="text-3xl font-bold text-zinc-800 text-center mb-2 tracking-tight">
        How can I help you today?
      </h1>
      <p className="text-zinc-500 text-center mb-10 max-w-md text-sm md:text-base">
        Ask a question, analyze a file, or write code. Get started by selecting a prompt card below or typing your own.
      </p>

      {/* Action Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
        {cards.map((card, idx) => (
          <button
            key={idx}
            onClick={() => onSelectPrompt(card.prompt)}
            className={`flex items-start gap-4 p-4 rounded-2xl border text-left hover:scale-[1.01] hover:shadow-sm transition-all duration-200 cursor-pointer ${card.bg}`}
          >
            <div className="p-2.5 rounded-xl bg-zinc-100 border border-zinc-200 flex-shrink-0">
              {card.icon}
            </div>
            <div className="min-w-0">
              <h3 className="font-semibold text-sm text-zinc-800">
                {card.title}
              </h3>
              <p className="text-xs text-zinc-500 mt-0.5 line-clamp-2">
                {card.desc}
              </p>
            </div>
          </button>
        ))}
      </div>
    </div>
  )
}

export default Hero