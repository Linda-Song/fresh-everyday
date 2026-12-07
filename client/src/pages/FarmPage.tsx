import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { fetchFarm, type FarmDetail } from "../api";
import { categories } from "../data/farms";
import { useCart } from "../context/CartContext";
import { formatPrice } from "../format";
import Header from "../components/Header";
import Footer from "../components/Footer";
import MiniMap from "../components/MiniMap";

// "Llandilo Farm Fresh Eggs" → "LF"
function initials(name: string) {
  return name
    .split(" ")
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
}

function iconFor(category: string) {
  return categories.find((c) => c.name === category)?.icon ?? "🍄";
}

export default function FarmPage() {
  const { id } = useParams();
  const [farm, setFarm] = useState<FarmDetail | null>(null);
  const [error, setError] = useState("");
  const { farmId, items, addItem } = useCart();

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

  const tags = farm ? [...new Set(farm.products.map((p) => p.category))] : [];

  return (
    <div className="min-h-screen bg-cream text-ink">
      <Header />

      <main className="mx-auto max-w-[1100px] px-10 pb-4 pt-6">
        <Link to="/" className="text-sm font-semibold text-main-dark">
          ← Back to the map
        </Link>

        {error && <p className="mt-4 text-main-dark">{error}</p>}
        {!error && !farm && <p className="mt-4 text-muted">Loading…</p>}

        {farm && (
          <>
            <section className="mb-8 mt-2 flex flex-wrap items-stretch gap-6">
              <div className="flex min-h-40 w-[220px] flex-none items-center justify-center rounded-2xl bg-[#fdf3d3] text-5xl font-bold text-[#7a5f0a]">
                {initials(farm.name)}
              </div>

              <div className="min-w-0 flex-[1_1_360px]">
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
                  <p className="mb-3.5 max-w-[560px] text-[15px] leading-normal">
                    {farm.description}
                  </p>
                )}
                <div className="flex flex-wrap items-center gap-2">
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
                    className="ml-2 text-sm font-semibold text-main-dark"
                  >
                    See on the map
                  </Link>
                </div>
              </div>

              <div className="h-[220px] min-w-[220px] flex-[0_1_260px]">
                <MiniMap lat={farm.lat} lng={farm.lng} />
              </div>
            </section>

            <h2 className="mb-4 font-heading text-[22px]">
              Products from this farm
            </h2>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {farm.products.map((p) => {
                const inCart =
                  farmId === farm.id
                    ? (items.find((i) => i.productId === p.id)?.quantity ?? 0)
                    : 0;
                const atMax = inCart >= p.quantity;
                const low = p.quantity <= 5;

                return (
                  <article
                    key={p.id}
                    className="flex flex-col gap-2 rounded-2xl bg-white p-3.5 shadow-sm"
                  >
                    <div className="flex h-[110px] items-center justify-center rounded-lg bg-[#fdf3d3] text-5xl">
                      {iconFor(p.category)}
                    </div>
                    <h3 className="text-base font-bold">{p.name}</h3>
                    <div className="text-[13px] text-muted">
                      {p.description}
                    </div>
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

      <p className="mx-auto max-w-[1100px] px-10 pb-8 pt-4 text-xs text-muted">
        Sample project. Farm names and towns come from public information.
        Prices and stock are fictional. Not affiliated with any farm.
      </p>

      <Footer />
    </div>
  );
}
