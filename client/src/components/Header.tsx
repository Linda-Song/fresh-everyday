import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

export default function Header() {
  const { count } = useCart();
  const { user, logout } = useAuth();

  return (
    <>
      <header className="flex flex-wrap items-center gap-x-7 gap-y-3 bg-main px-10 py-3.5 text-white">
        <Link to="/" className="text-2xl font-bold tracking-tight text-mustard">
          Fresh Everyday
        </Link>

        <input
          type="search"
          placeholder="Search farms or products…"
          className="h-11 flex-1 basis-72 rounded-full bg-white px-5 text-[15px] text-ink outline-none"
        />

        {user ? (
          <>
            <Link
              to="/orders"
              className="px-1 py-2.5 text-[15px] font-semibold"
            >
              My orders
            </Link>
            <span className="text-[15px] font-semibold">Hi, {user.name}</span>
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
