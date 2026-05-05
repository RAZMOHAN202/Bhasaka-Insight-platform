import { createContext, useContext, useEffect, useState } from "react";
import { auth } from "../services/firebase";
import { onAuthStateChanged } from "firebase/auth";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [role, setRole] = useState(null);

  const getRoleFromEmail = (email) => {
  if (email.includes("admin")) return "admin";
  if (email.includes("dev")) return "dev";
  return "bdm";
};

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
  if (firebaseUser) {
    const assignedRole = getRoleFromEmail(firebaseUser.email);
    setUser(firebaseUser);
    setRole(assignedRole);
  } else {
    setUser(null);
    setRole(null);
  }
  setLoading(false);
});
    return () => unsubscribe();
  }, []);

  return (
    <AuthContext.Provider value={{ user, role }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);