import { useEffect } from "react"
import { useDispatch } from "react-redux"
import { getCurrentUser } from "../apis/authApi"
import { setAuth, setLoading } from "../redux/authSlice"

const useCurrentUser = () => {
    const dispatch = useDispatch()

    useEffect(() => {
        let stopped = false

        const fetchCurrentUser = async () => {
            try {
                dispatch(setLoading(true))

                const data = await getCurrentUser()

                if(!stopped){
                    dispatch(setAuth({
                        user: data.user,
                        token: null
                    }))
                }

            } catch(error) {
                if(error.response?.status !== 401){
                    console.error("Could not restore session")
                }
            } finally {
                if(!stopped){
                    dispatch(setLoading(false))
                }
            }
        }

        fetchCurrentUser()

        return () => {
            stopped = true
        }

    }, [dispatch])
}

export default useCurrentUser