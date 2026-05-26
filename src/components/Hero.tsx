"use client"
import { useState } from 'react'
import { PiWaveformBold } from "react-icons/pi";
import { FaMicrophone } from "react-icons/fa6";
import { FaPlus } from "react-icons/fa";
import { FaArrowUp } from "react-icons/fa";

const Hero = () => {
 const [input , setInput] = useState("")
  return (
    <div className='flex-1 min-h-screen bg-[#f7f7f8] flex justify-center items-center px-4'>

      <div className='flex flex-col justify-center items-center gap-8 w-full'>

        {/* Heading */}
        <h1 className='text-4xl font-semibold text-zinc-800 text-center'>
          What’s on the agenda today?
        </h1>

        {/* Input Box */}
        <div className='w-full max-w-3xl bg-white border border-zinc-200 rounded-full shadow-lg px-4 py-3 flex items-center gap-3 transition-all duration-300 hover:shadow-xl'>

          {/* Plus Icon */}
          <button className='w-10 h-10 rounded-full flex items-center justify-center hover:bg-zinc-100 transition'>
            <FaPlus className='text-zinc-600' />
          </button>

          {/* Input */}
          <input
            type="text"
            value={input}
            onChange={(e)=>setInput(e.target.value)}
            placeholder='Ask anything...'
            className='flex-1 bg-transparent  outline-none text-lg placeholder:text-zinc-400'
          />

          {/* Mic */}
          <button className='w-10 h-10 rounded-full flex items-center justify-center hover:bg-zinc-100 transition'>
            <FaMicrophone size={20} className='text-zinc-600' />
          </button>

          {/* Voice Button */}
          <button className='w-12 h-12 rounded-full bg-blue-600 flex items-center justify-center hover:bg-blue-700 transition'>
            {
              input.length ===0?<PiWaveformBold size={24} color='white' />: <FaArrowUp size={24} color='white'/>
            }
          </button>

        </div>

        {/* Action Buttons */}
        <div className='flex flex-wrap justify-center gap-4'>

          <button className='px-5 py-2 rounded-full border border-zinc-300 bg-white text-zinc-600 hover:bg-zinc-100 transition'>
            Create an image
          </button>

          <button className='px-5 py-2 rounded-full border border-zinc-300 bg-white text-zinc-600 hover:bg-zinc-100 transition'>
            Write or edit
          </button>

          <button className='px-5 py-2 rounded-full border border-zinc-300 bg-white text-zinc-600 hover:bg-zinc-100 transition'>
            Look something up
          </button>

        </div>

      </div>
    </div>
  )
}

export default Hero