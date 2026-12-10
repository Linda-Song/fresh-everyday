import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { categories, type Farm } from "../data/farms";
import { fetchFarms } from "../api";
import Header from "../components/Header";
import FilterChips from "../components/FilterChips";
import FarmCard from "../components/FarmCard";
import FarmMap from "../components/FarmMap";
import Footer from "../components/Footer";

// Home page: a filter bar, a list of farms on the left, and a map on the right.
// The list and the map show the same farms and stay in sync when the user
// hovers a card or clicks a pin.
export default function HomePage() {
  // `selected` is the category chip (e.g. "All", "Apples").
  // `activeId` is the farm that is highlighted in the list and on the map.
  const [selected, setSelected] = useState("All");
  const [activeId, setActiveId] = useState<number | null>(null);

  const [shown, setShown] = useState<Farm[]>([]);
  const [error, setError] = useState("");

  // The search text comes from the URL (?q=...), which the header updates.
  const [params] = useSearchParams();
  const q = (params.get("q") ?? "").trim().toLowerCase();

  // Load the farms from the API whenever the selected category changes.
  // `cancelled` stops an old request from updating the page after
  // the user has already picked another category.
  useEffect(() => {
    let cancelled = false;
    setError("");
    fetchFarms(selected)
      .then((data) => {
        if (!cancelled) setShown(data);
      })
      .catch((e) => {
        if (!cancelled) setError(e.message);
      });
    return () => {
      cancelled = true;
    };
  }, [selected]);

  // When a map pin is clicked, highlight that farm and scroll
  // its card into view in the list.
  function handleMapSelect(id: number) {
    setActiveId(id);
    document
      .getElementById(`farm-${id}`)
      ?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  // Apply the search text on top of the category filter.
  // It matches the farm name, the town, or any product tag.
  const visible = shown.filter(
    (f) =>
      !q ||
      f.name.toLowerCase().includes(q) ||
      f.town.toLowerCase().includes(q) ||
      f.tags.some((t) => t.toLowerCase().includes(q)),
  );

  return (
    // `relative` and `overflow-hidden` let the fruit pictures be placed
    // freely without causing a horizontal scrollbar.
    <div className="relative min-h-screen overflow-hidden bg-cream text-ink">
      <Header />

      {/* Decoration: grapes and cherries swing gently under the header wave.
          They are hidden below 1500px so they never cover the content. */}
      <img
        src="/images/fruits/grapes.png"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute left-[2vw] top-[98px] z-10 hidden w-[5vw] origin-top motion-safe:animate-swing min-[1500px]:block"
      />
      <img
        src="/images/fruits/cherries.png"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute left-[8vw] top-[90px] z-10 hidden w-[4vw] origin-top motion-safe:animate-swing-slow min-[1500px]:block"
      />

      {/* Top section: category chips, result count, and any error message */}
      <div className="mx-auto max-w-[1200px] px-10 pt-3">
        <FilterChips
          options={categories}
          selected={selected}
          onSelect={setSelected}
        />
        <h2 className="mb-1 mt-5 font-heading text-[22px]">
          {visible.length} farms with{" "}
          {selected === "All" ? "products" : selected.toLowerCase()}
        </h2>
        <p className="text-sm text-muted">Pick a farm to see what it sells.</p>
        {error && <p className="mt-2 text-sm text-main-dark">{error}</p>}
      </div>

      <main className="mx-auto flex max-w-[1200px] flex-wrap items-start gap-6 px-10 pt-4">
        {/* Left: scrollable list of farm cards */}
        <section className="flex h-[600px] min-w-0 flex-[1_1_340px] flex-col gap-3 overflow-y-auto pr-2 md:max-w-[420px]">
          {visible.length === 0 && !error && (
            <p className="text-muted">No farms match your search.</p>
          )}
          {visible.map((f) => (
            <FarmCard
              key={f.id}
              farm={f}
              active={f.id === activeId}
              onHover={setActiveId}
            />
          ))}
        </section>

        {/* Right: the map */}
        <section className="min-w-0 flex-[999_1_520px]">
          <FarmMap
            farms={visible}
            activeId={activeId}
            onSelect={handleMapSelect}
          />
        </section>
      </main>

      <Footer />

      {/* Decoration: a still apple in the bottom-right corner (also hidden below 1500px) */}
      <img
        src="/images/fruits/apple.png"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute bottom-12 right-8 z-10 hidden w-[16vw] max-w-[280px] motion-safe:animate-float min-[1500px]:block"
      />
    </div>
  );
}
