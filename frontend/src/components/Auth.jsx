import { Input } from "@/components/ui/input"
import { useState } from "react"
import { useDispatch, useSelector } from "react-redux"
import { setAuth, setLoading,logout } from "../redux/authSlice"
import { loginUser, signupUser,logoutUser } from "../apis/authApi"

const Auth = ({onSuccess})=>{
    const dispatch = useDispatch()
    const { user, loading } = useSelector(state => state.auth)

    const [isSignup, setIsSignup] = useState(false)
    const [name, setName] = useState("")
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [error, setError] = useState("")

    const handleAuth = async()=>{
        if(!email.trim() || !password || (isSignup && !name.trim())){
        setError("Please fill all required fields")
        return
    }

    try {
        dispatch(setLoading(true))
        setError("")

        const data = isSignup ? await signupUser(name, email, password) : await loginUser(email, password)

        dispatch(setAuth(data))
        onSuccess?.()

        setPassword("")

    } catch(error) {
        setError(
            error.response?.data?.message ||
            "Authentication failed"
        )
    } finally {
        dispatch(setLoading(false))
    }
    }
    const handleLogout = async () => {
    try {
        dispatch(setLoading(true))
        setError("")

        await logoutUser()

        dispatch(logout())

        setName("")
        setEmail("")
        setPassword("")

    } catch {
        setError("Logout failed")
    } finally {
        dispatch(setLoading(false))
    }
}
    if(user){
    return (
        <div className="account"><strong className="truncate">{user.name}</strong>

            <button
                onClick={handleLogout}
                disabled={loading}
            >
                Logout
            </button>

            {error && <p role="alert">{error}</p>}
        </div>
    )
}

return (
    <div style={{
        display: "flex",
        flexDirection: "column",
        gap: 12,
        padding: 16
    }}>

        <h2>{isSignup ? "Sign Up" : "Login"}</h2>

        {isSignup && (
            <Input
                type="text"
                placeholder="Name"
                aria-label="Name"
                value={name}
                onChange={e => setName(e.target.value)}
            />
        )}

        <Input
            type="email"
            placeholder="Email"
            aria-label="Email"
            value={email}
            onChange={e => setEmail(e.target.value)}
        />

        <Input
            type="password"
            placeholder="Password"
            aria-label="Password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            onKeyDown={e => {
                if(e.key === "Enter" && !loading){
                    handleAuth()
                }
            }}
        />

        {error && <p role="alert">{error}</p>}

        <button className="primary" onClick={handleAuth} disabled={loading}>
            {loading ? "Please wait..." : isSignup ? "Sign Up" : "Login"}
        </button>

        <button
            disabled={loading}
            onClick={() => {
                setIsSignup(!isSignup)
                setError("")
            }}
        >
            {isSignup ? "Already registered? Login" : "New user? Sign up"}
        </button>

    </div>
)
}

export default Auth