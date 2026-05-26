import { useState } from 'react'
import { BsLayoutSidebarInset } from "react-icons/bs";
import { BsLayoutSidebarInsetReverse } from "react-icons/bs";
import { LuPencilLine } from "react-icons/lu";
const SideBar = () => {
  const [close, setClose] = useState(false)
  const handleClose = () => {
    setClose((prev) => !prev)
  }
  return (
    <div className={`${close ? "w-16" : "w-64"} h-screen border-r-1 border-zinc-200 px-4 py-3 flex flex-col gap-5`}>
      {
        !close ? <div className='flex justify-end'> <BsLayoutSidebarInset onClick={handleClose} size={26} color='grey' /></div> : <div><BsLayoutSidebarInsetReverse onClick={handleClose} size={26} color='grey' /></div>
      }
      <div className={`flex gap-3 justify-center items-center  ${!close && "bg-black px-3 py-2"} text-white rounded-xl`}>
        <LuPencilLine size={24}  />
        {
          !close && <span> New Chat</span>
        }
      </div>
    </div>
  )
}

export default SideBar
