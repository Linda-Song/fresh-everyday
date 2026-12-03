import { useState } from "react";
import Header from "./components/Header";
import FilterChips from "./components/FilterChips";
import FarmCard from "./components/FarmCard";
import FarmMap from "./components/FarmMap";
import { categories, farms } from "./data/farms";

export default function App() {
  const [selected, setSelected] = useState("Eggs");
  const [activeId, setActiveId] = useState<number | null>(null);

  const shown =
    selected === "All" ? farms : farms.filter((f) => f.tags.includes(selected));

  return (
    <div className="min-h-screen bg-cream text-ink">
      <Header />

      <div className="mx-auto max-w-[1200px] px-10 pt-3">
        <FilterChips
          options={categories}
          selected={selected}
          onSelect={setSelected}
        />
        <h2 className="mb-1 mt-5 font-heading text-[22px]">
          {shown.length} farms with{" "}
          {selected === "All" ? "products" : selected.toLowerCase()}
        </h2>
        <p className="text-sm text-muted">Pick a farm to see what it sells.</p>
      </div>

      <main className="mx-auto flex max-w-[1200px] flex-wrap items-start gap-6 px-10 pt-4">
        <section className="flex min-w-0 flex-[1_1_340px] flex-col gap-3 md:max-w-[420px]">
          {shown.map((f) => (
            <FarmCard key={f.id} farm={f} />
          ))}
        </section>

        <section className="min-w-0 flex-[999_1_520px]">
          <FarmMap farms={shown} activeId={activeId} onSelect={setActiveId} />
        </section>
      </main>
    </div>
  );
}
