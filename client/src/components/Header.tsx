import {
  Link,
  useLocation,
  useNavigate,
  useSearchParams,
} from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { useState, type SyntheticEvent } from "react";

// Site header shown on every page: logo, search box, account links, and cart.
export default function Header() {
  const { count } = useCart();
  const { user, logout } = useAuth();
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  // The search text is kept in the URL (?q=...) so the home page can read it.
  const [text, setText] = useState(params.get("q") ?? "");

  // On the home page, filter live as the user types by updating the URL.
  // On other pages, wait until the form is submitted.
  function handleChange(value: string) {
    setText(value);
    if (pathname === "/") {
      setParams(value.trim() ? { q: value } : {}, { replace: true });
    }
  }

  // On other pages, pressing Enter sends the user to the home page
  // with the search text.
  function handleSubmit(e: SyntheticEvent) {
    e.preventDefault();
    if (pathname !== "/") {
      navigate(text.trim() ? `/?q=${encodeURIComponent(text.trim())}` : "/");
    }
  }

  return (
    <>
      <header className="flex flex-wrap items-center gap-x-7 gap-y-3 bg-main px-10 py-3.5 text-white">
        {/* Logo: links back to the home page */}
        <Link to="/" className="flex-none">
          <img
            src="/images/fresh-everyday-logo2.png"
            alt="Fresh Everyday"
            className="h-14 w-auto  "
          />
        </Link>

        {/* Search box */}
        <form onSubmit={handleSubmit} className="flex-1 basis-72">
          <input
            type="search"
            value={text}
            onChange={(e) => handleChange(e.target.value)}
            placeholder="Search farms or products…"
            className="h-11 w-full rounded-full bg-white px-5 text-[15px] text-ink outline-none"
          />
        </form>

        {/* Account links depend on who is logged in:
            admin -> Admin page, customer -> My orders, guest -> Log in */}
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

        {/* Cart button with the number of items */}
        <Link
          to="/cart"
          className="rounded-full bg-mustard px-5 py-2.5 text-[15px] font-bold text-ink"
        >
          Cart ({count})
        </Link>
      </header>

      {/* Decorative wave under the header */}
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
