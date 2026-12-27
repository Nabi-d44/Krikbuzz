import axios from "axios"
import { serverUrl } from "../App"


export const signupUser = async(name,email,password)=>{
    const res = await axios.post(`${serverUrl}/api/auth/signup`,{name, email, password },{ withCredentials: true })
    return res.data
}

export const loginUser = async(email,password)=>{
    const res = await axios.post(`${serverUrl}/api/auth/login`,{ email, password },{ withCredentials: true })
    return res.data
}

export const getCurrentUser = async () => {
    const res = await axios.get(`${serverUrl}/api/auth/me`,
    { withCredentials: true })
    return res.data
}

export const logoutUser = async () => {
    const res = await axios.post(`${serverUrl}/api/auth/logout`,{},{ withCredentials: true })
    return res.data
}