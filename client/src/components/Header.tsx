import {
  Link,
  useLocation,
  useNavigate,
  useSearchParams,
} from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { useState, type SyntheticEvent } from "react";

export default function Header() {
  const { count } = useCart();
  const { user, logout } = useAuth();
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [text, setText] = useState(params.get("q") ?? "");

  function handleChange(value: string) {
    setText(value);
    if (pathname === "/") {
      setParams(value.trim() ? { q: value } : {}, { replace: true });
    }
  }

  function handleSubmit(e: SyntheticEvent) {
    e.preventDefault();
    if (pathname !== "/") {
      navigate(text.trim() ? `/?q=${encodeURIComponent(text.trim())}` : "/");
    }
  }

  return (
    <>
      <header className="flex flex-wrap items-center gap-x-7 gap-y-3 bg-main px-10 py-3.5 text-white">
        <Link to="/" className="text-2xl font-bold tracking-tight text-mustard">
          Fresh Everyday
        </Link>

        <form onSubmit={handleSubmit} className="flex-1 basis-72">
          <input
            type="search"
            value={text}
            onChange={(e) => handleChange(e.target.value)}
            placeholder="Search farms or products…"
            className="h-11 w-full rounded-full bg-white px-5 text-[15px] text-ink outline-none"
          />
        </form>

        {user ? (
          <>
            {user.role === "admin" ? (
              <Link
                to="/admin"
                className="px-1 py-2.5 text-[15px] font-semibold"
              >
                Admin
              </Link>
            ) : (
              <Link
                to="/orders"
                className="px-1 py-2.5 text-[15px] font-semibold"
              >
                My orders
              </Link>
            )}
            <button
              onClick={logout}
              className="cursor-pointer px-1 py-2.5 text-[15px] font-semibold"
            >
              Log out
            </button>
          </>
        ) : (
          <Link to="/login" className="px-1 py-2.5 text-[15px] font-semibold">
            Log in
          </Link>
        )}

        <Link
          to="/cart"
          className="rounded-full bg-mustard px-5 py-2.5 text-[15px] font-bold text-ink"
        >
          Cart ({count})
        </Link>
      </header>

      <svg
        viewBox="0 0 1440 40"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="block h-[30px] w-full"
      >
        <path
          d="M0,0 L1440,0 L1440,14 C1200,40 960,40 720,22 C480,4 240,4 0,24 Z"
          fill="#e0592a"
        />
      </svg>
    </>
  );
}
