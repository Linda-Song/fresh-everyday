import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { loginRequest, registerRequest, type User } from "../api";

type AuthState = { token: string | null; user: User | null };

const EMPTY: AuthState = { token: null, user: null };
const KEY = "fresh-everyday-auth";

function load(): AuthState {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as AuthState) : EMPTY;
  } catch {
    return EMPTY;
  }
}

type AuthContextValue = AuthState & {
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [auth, setAuth] = useState<AuthState>(load);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(auth));
    } catch {}
  }, [auth]);

  async function login(email: string, password: string) {
    const { token, user } = await loginRequest(email, password);
    setAuth({ token, user });
  }

  async function register(name: string, email: string, password: string) {
    await registerRequest(name, email, password);
    await login(email, password);
  }

  function logout() {
    setAuth(EMPTY);
  }

  return (
    <AuthContext.Provider value={{ ...auth, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
