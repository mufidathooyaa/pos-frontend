import React, { createContext, useContext, useState } from "react";
import { USERS } from "../mockData";

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem("pos_user")); } catch { return null; }
  });

  // Fungsi helper untuk menerjemahkan angka role_id kembali ke teks
  // karena frontend (AppShell, menuByRole, Login) sangat bergantung pada teks "Admin", "Kasir", dll.
  const getRoleString = (id) => {
    if (id === 1 || id === "1") return "Admin";
    if (id === 2 || id === "2") return "Kasir";
    if (id === 3 || id === "3") return "Operator Inventaris";
    return "Unknown";
  };

  const login = (email, password, remember) => {
    // PERBAIKAN 1: Ganti item.active menjadi item.status (karena struktur dummy kita sudah ikut backend)
    const found = USERS.find((item) => item.email === email && item.password === password && item.status);
    
    if (!found) return false;
    
    // PERBAIKAN 2: Simpan role_id, tapi tambahkan juga properti 'role' berisi teks 
    // agar router dan UI tidak error
    const safe = { 
      id: found.id, 
      name: found.name, 
      email: found.email, 
      role_id: found.role_id,
      role: getRoleString(found.role_id) 
    };
    
    localStorage.setItem("pos_user", JSON.stringify(safe));
    localStorage.setItem("pos_remember", remember ? "1" : "0");
    setUser(safe);
    return safe;
  };

  const logout = () => { localStorage.removeItem("pos_user"); setUser(null); };
  
  return <AuthContext.Provider value={{ user, login, logout }}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);