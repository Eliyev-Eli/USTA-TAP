import { createContext, useContext, useEffect, useState } from "react";
import { api } from "../api";
const AuthContext = createContext(null);
export function AuthProvider({ children }) {
  const [user,setUser]=useState(null); const [loading,setLoading]=useState(true);
  useEffect(()=>{api.get("/auth/me").then(({data})=>setUser(data.user)).catch(()=>setUser(null)).finally(()=>setLoading(false));},[]);
  async function login(credentials){const {data}=await api.post("/auth/login",credentials);setUser(data.user);return data.user;}
  async function register(values){const {data}=await api.post("/auth/register",values);setUser(data.user);return data.user;}
  async function logout(){await api.post("/auth/logout");setUser(null);}
  async function refresh(){const {data}=await api.get("/auth/me");setUser(data.user);return data.user;}
  return <AuthContext.Provider value={{user,loading,login,register,logout,refresh}}>{children}</AuthContext.Provider>;
}
export const useAuth=()=>useContext(AuthContext);
