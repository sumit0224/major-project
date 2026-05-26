
import ChatWindow from "./components/ChatWindow"
import Hero from "./components/Hero"
import SideBar from "./components/SideBar"
const App = () => {
  return (
    <div className="flex">
      <SideBar />
      {/* <Hero/> */}
      <ChatWindow/>
    </div>
  )
}

export default App

