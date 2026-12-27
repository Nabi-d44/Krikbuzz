import Home from './pages/Home'
import useCurrentUser from './hooks/useCurrentUser'

export const serverUrl = import.meta.env.VITE_API_URL || (import.meta.env.DEV ? "http://localhost:5008" : window.location.origin)
const App = () => {
  useCurrentUser()
  return (
    <div>
      <Home/>
    </div>
  )
}

export default App