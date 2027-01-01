
import { createContext, useContext, useState } from "react";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("campusUser")) || null;
    } catch {
      localStorage.removeItem("campusUser");
      return null;
    }
  });

  const [token, setToken] = useState(() =>
    localStorage.getItem("campusToken")
  );

  const login = (userData, jwtToken) => {
    localStorage.setItem("campusUser", JSON.stringify(userData));
    localStorage.setItem("campusToken", jwtToken);

    setUser(userData);
    setToken(jwtToken);
  };

  const logout = () => {
    localStorage.removeItem("campusUser");
    localStorage.removeItem("campusToken");

    setUser(null);
    setToken(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
