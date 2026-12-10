import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { loginRequest, registerRequest, type User } from "../api";

// Login state shared by the whole app (React Context).
// Any component can call useAuth() to read the current user or to
// log in, register, and log out, without passing props down.

// Login state: the JWT token and the user info. Both are null when logged out.
type AuthState = { token: string | null; user: User | null };

const EMPTY: AuthState = { token: null, user: null };
const KEY = "fresh-everyday-auth";

// Restore the saved login from the browser, so a page refresh does not log
// the user out. If nothing is saved (or it is broken), start logged out.
function load(): AuthState {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as AuthState) : EMPTY;
  } catch {
    return EMPTY;
  }
}

// What components get from useAuth(): the state plus the actions.
type AuthContextValue = AuthState & {
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

// Wrap the app with this provider (once, near the top) to share the login state.
export function AuthProvider({ children }: { children: ReactNode }) {
  const [auth, setAuth] = useState<AuthState>(load);

  // Save the login to the browser every time it changes.
  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(auth));
    } catch {}
  }, [auth]);

  // Ask the server to check the email and password, then keep the result.
  async function login(email: string, password: string) {
    const { token, user } = await loginRequest(email, password);
    setAuth({ token, user });
  }

  // Create the account, then log in right away.
  async function register(name: string, email: string, password: string) {
    await registerRequest(name, email, password);
    await login(email, password);
  }

  // Forget the token and user (the saved copy is cleared by the effect above).
  function logout() {
    setAuth(EMPTY);
  }

  return (
    <AuthContext.Provider value={{ ...auth, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

// Hook for components to read the login state and actions.
// It throws a clear error if used outside <AuthProvider>.
// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
