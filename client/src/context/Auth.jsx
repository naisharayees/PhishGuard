import { createContext, useContext, useState, useEffect } from "react";
import api from "../services/api";
const Context = createContext(null);
export const useAuth = () => useContext(Context);
export default function Auth({ children }) {
  const [user, setUser] = useState();
  useEffect(() => {
    const reset = () => setUser(null);
    window.addEventListener("expired", reset);
    api.get("/auth/profile").then(setUser).catch(reset);
    return () => window.removeEventListener("expired", reset);
  }, []);
  return (
    <Context.Provider value={{ user, setUser, admin: user?.role === "admin" }}>
      {children}
    </Context.Provider>
  );
}
