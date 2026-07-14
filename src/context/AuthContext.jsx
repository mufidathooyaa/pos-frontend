import React, { createContext, useContext, useState } from "react";
import { USERS } from "../mockData";

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem("pos_user")); } catch { return null; }
  });
  const login = (email, password, remember) => {
    const found = USERS.find((item) => item.email === email && item.password === password && item.active);
    if (!found) return false;
    const safe = { id: found.id, name: found.name, email: found.email, role: found.role };
    localStorage.setItem("pos_user", JSON.stringify(safe));
    localStorage.setItem("pos_remember", remember ? "1" : "0");
    setUser(safe);
    return safe;
  };
  const logout = () => { localStorage.removeItem("pos_user"); setUser(null); };
  return <AuthContext.Provider value={{ user, login, logout }}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
