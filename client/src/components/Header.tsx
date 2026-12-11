import {
  Link,
  useLocation,
  useNavigate,
  useSearchParams,
} from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { useState, type SyntheticEvent } from "react";
import {
  AdminIcon,
  CartIcon,
  CloseIcon,
  LogoutIcon,
  OrdersIcon,
  SearchIcon,
  UserIcon,
} from "./Icons";

// Shared look for the round icon buttons. On wider screens (sm and up)
// a text label appears next to the icon.
const iconBtn =
  "flex h-10 min-w-10 flex-none cursor-pointer items-center justify-center gap-2 rounded-full px-0 text-[15px] font-semibold text-white sm:px-3";

// Site header shown on every page: logo, search, account icons, and cart.
// Phone: small logo, a magnifier that opens the search box, icons only.
// Wider screens: full search box and icons with text labels.
export default function Header() {
  const { count } = useCart();
  const { user, logout } = useAuth();
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  // The search text is kept in the URL (?q=...) so the home page can read it.
  const [text, setText] = useState(params.get("q") ?? "");
  // Phone only: is the search box open?
  const [searchOpen, setSearchOpen] = useState(Boolean(params.get("q")));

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
      <header className="flex flex-wrap items-center gap-x-2 gap-y-2.5 bg-main px-4 py-2.5 text-white sm:gap-x-5 sm:px-10 sm:py-3.5">
        {/* Logo: links back to the home page (smaller on phones) */}
        <Link to="/" className="flex-none">
          <img
            src="/images/fresh-everyday-logo2.png"
            alt="Fresh Everyday"
            className="h-9 w-auto sm:h-14"
          />
        </Link>

        {/* Search box. On a phone it is hidden until the magnifier is
            tapped, then it takes a full row under the icons. */}
        <form
          onSubmit={handleSubmit}
          className={
            (searchOpen ? "order-last basis-full " : "hidden ") +
            "sm:order-none sm:block sm:flex-1 sm:basis-72"
          }
        >
          <input
            type="search"
            value={text}
            onChange={(e) => handleChange(e.target.value)}
            placeholder="Search farms or products…"
            aria-label="Search farms or products"
            className="h-10 w-full rounded-full bg-white px-5 text-[15px] text-ink outline-none sm:h-11"
          />
        </form>

        {/* Magnifier button (phone only). ml-auto pushes all icons right. */}
        <button
          onClick={() => setSearchOpen((o) => !o)}
          aria-label={searchOpen ? "Close search" : "Open search"}
          className={iconBtn + " ml-auto sm:hidden"}
        >
          {searchOpen ? <CloseIcon /> : <SearchIcon />}
        </button>

        {/* Account icons depend on who is logged in:
            admin -> Admin page, customer -> My orders, guest -> Log in */}
        {user ? (
          <>
            {user.role === "admin" ? (
              <Link to="/admin" aria-label="Admin" className={iconBtn}>
                <AdminIcon />
                <span className="hidden sm:inline">Admin</span>
              </Link>
            ) : (
              <Link to="/orders" aria-label="My orders" className={iconBtn}>
                <OrdersIcon />
                <span className="hidden sm:inline">My orders</span>
              </Link>
            )}
            <button onClick={logout} aria-label="Log out" className={iconBtn}>
              <LogoutIcon />
              <span className="hidden sm:inline">Log out</span>
            </button>
          </>
        ) : (
          <Link to="/login" aria-label="Log in" className={iconBtn}>
            <UserIcon />
            <span className="hidden sm:inline">Log in</span>
          </Link>
        )}

        {/* Cart: round icon with a count badge on phones,
            "Cart (n)" pill on wider screens */}
        <Link
          to="/cart"
          aria-label={`Cart, ${count} items`}
          className="relative flex h-10 w-10 flex-none items-center justify-center gap-2 rounded-full bg-mustard text-[15px] font-bold text-ink sm:w-auto sm:px-5"
        >
          <CartIcon className="size-5" />
          <span className="hidden sm:inline">Cart ({count})</span>
          <span className="absolute -right-1 -top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-ink px-1 text-[11px] font-bold text-white sm:hidden">
            {count}
          </span>
        </Link>
      </header>

      {/* Decorative wave under the header.
          -mt-px overlaps it 1px into the header so no thin light line
          shows between them (a gap can appear on phone screens). */}
      <svg
        viewBox="0 0 1440 40"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="-mt-px block h-[31px] w-full"
      >
        <path
          d="M0,0 L1440,0 L1440,14 C1200,40 960,40 720,22 C480,4 240,4 0,24 Z"
          fill="#e0592a"
        />
      </svg>
    </>
  );
}
