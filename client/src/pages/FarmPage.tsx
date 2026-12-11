import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { fetchFarm, type FarmDetail } from "../api";
import { categories } from "../data/farms";
import { useCart } from "../context/CartContext";
import { formatPrice } from "../format";
import Header from "../components/Header";
import Footer from "../components/Footer";
import MiniMap from "../components/MiniMap";
import ProductImage from "../components/ProductImage";

// "Llandilo Farm Fresh Eggs" → "LF"
// Makes the two-letter badge shown in the farm header (wide screens only).
function initials(name: string) {
  return name
    .split(" ")
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
}

// Emoji for a product category, used when a product has no photo.
function iconFor(category: string) {
  return categories.find((c) => c.name === category)?.icon ?? "🍄";
}

// Farm detail page: farm info at the top, then a grid of its products
// with "Add to cart" buttons. The farm id comes from the URL (/farms/:id).
export default function FarmPage() {
  const { id } = useParams();
  const [farm, setFarm] = useState<FarmDetail | null>(null);
  const [error, setError] = useState("");
  const { farmId, items, addItem } = useCart();

  // Load the farm from the API whenever the id in the URL changes.
  // `cancelled` stops an old request from updating the page after
  // the user has already moved on.
  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    setError("");
    fetchFarm(id)
      .then((data) => {
        if (!cancelled) setFarm(data);
      })
      .catch((e) => {
        if (!cancelled) setError(e.message);
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

  // Unique product categories of this farm, shown as tags.
  const tags = farm ? [...new Set(farm.products.map((p) => p.category))] : [];

  return (
    <div className="min-h-screen bg-cream text-ink">
      <Header />

      <main className="mx-auto max-w-[1100px] px-4 pb-4 pt-6 sm:px-10">
        <Link to="/" className="text-sm font-semibold text-main-dark">
          ← Back to the map
        </Link>

        {/* Show an error or a loading message until the farm arrives */}
        {error && <p className="mt-4 text-main-dark">{error}</p>}
        {!error && !farm && <p className="mt-4 text-muted">Loading…</p>}

        {farm && (
          <>
            {/* Farm header: badge, name and details, and a small map.
                Phone: no badge, everything stacked and centred.
                Wide screens (md+): badge, text and map side by side. */}
            <section className="mb-8 mt-4 flex flex-col items-stretch gap-6 md:flex-row md:flex-wrap">
              <div className="hidden min-h-40 w-[220px] flex-none items-center justify-center rounded-2xl bg-[#fdf3d3] text-5xl font-bold text-[#7a5f0a] md:flex">
                {initials(farm.name)}
              </div>

              <div className="min-w-0 text-center md:flex-[1_1_360px] md:text-left">
                {tags[0] && (
                  <div className="text-xs font-semibold uppercase tracking-wide text-main-dark">
                    {tags[0]}
                  </div>
                )}
                <h1 className="mb-1.5 mt-1 font-heading text-[30px] tracking-tight">
                  {farm.name}
                </h1>
                <div className="mb-3.5 text-sm text-muted">
                  {farm.town}, {farm.state} {farm.postcode}
                </div>
                {farm.description && (
                  <p className="mx-auto mb-3.5 max-w-[560px] text-[15px] leading-normal md:mx-0">
                    {farm.description}
                  </p>
                )}
                <div className="flex flex-wrap items-center justify-center gap-2 md:justify-start">
                  {tags.map((t) => (
                    <span
                      key={t}
                      className="rounded-full bg-[#fde6dc] px-2.5 py-1 text-xs font-semibold text-[#8a2e16]"
                    >
                      {t}
                    </span>
                  ))}
                  <Link
                    to="/"
                    className="text-sm font-semibold text-main-dark md:ml-2"
                  >
                    See on the map
                  </Link>
                </div>
              </div>

              <div className="mx-auto h-[220px] w-full max-w-[420px] md:mx-0 md:w-auto md:min-w-[220px] md:max-w-none md:flex-[0_1_260px]">
                <MiniMap lat={farm.lat} lng={farm.lng} />
              </div>
            </section>

            {/* Product grid: one card per product */}
            <h2 className="mb-4 font-heading text-[22px]">
              Products from this farm
            </h2>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {farm.products.map((p) => {
                // How many of this product are already in the cart.
                // The cart only counts if it belongs to this farm.
                const inCart =
                  farmId === farm.id
                    ? (items.find((i) => i.productId === p.id)?.quantity ?? 0)
                    : 0;
                // Block adding more than the farm has in stock.
                const atMax = inCart >= p.quantity;
                // Show a "low stock" warning at 5 or fewer.
                const low = p.quantity <= 5;

                return (
                  <article
                    key={p.id}
                    className="flex flex-col gap-2 rounded-2xl bg-white p-3.5 shadow-sm"
                  >
                    {/* Photo (an emoji is the fallback if there is no photo) */}
                    <ProductImage
                      name={p.name}
                      fallback={iconFor(p.category)}
                    />
                    <h3 className="text-base font-bold">{p.name}</h3>
                    <div className="text-[13px] text-muted">
                      {p.description}
                    </div>

                    {/* Price and stock level */}
                    <div className="mt-auto flex items-baseline justify-between">
                      <span className="text-[22px] font-bold">
                        {formatPrice(p.priceCents)}
                      </span>
                      <span
                        className={
                          "text-[13px] font-semibold " +
                          (low ? "text-[#9a5b00]" : "text-[#0f6130]")
                        }
                      >
                        {low
                          ? `Only ${p.quantity} left`
                          : `In stock: ${p.quantity}`}
                      </span>
                    </div>

                    {/* Add to cart. The cart is told which farm this is,
                        so it can keep one farm per order. */}
                    <button
                      onClick={() =>
                        addItem(
                          { id: farm.id, name: farm.name },
                          {
                            productId: p.id,
                            name: p.name,
                            priceCents: p.priceCents,
                            stock: p.quantity,
                          },
                        )
                      }
                      disabled={atMax}
                      className="h-11 cursor-pointer rounded-full bg-main-dark text-[15px] font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {atMax ? "Max in cart" : "Add to cart"}
                    </button>
                    {inCart > 0 && (
                      <div className="text-center text-xs text-muted">
                        In cart: {inCart}
                      </div>
                    )}
                  </article>
                );
              })}
            </div>

            <p className="mt-4 text-[13px] text-muted">
              One order contains products from one farm. To buy from another
              farm, place a separate order.
            </p>
          </>
        )}
      </main>

      <Footer />
    </div>
  );
}
