import { useEffect, useState } from "react";
import { categories, type Farm } from "../data/farms";
import { fetchFarms } from "../api";
import Header from "../components/Header";
import FilterChips from "../components/FilterChips";
import FarmCard from "../components/FarmCard";
import FarmMap from "../components/FarmMap";
import Footer from "../components/Footer";

export default function Homepage() {
  const [selected, setSelected] = useState("Eggs");
  const [activeId, setActiveId] = useState<number | null>(null);

  const [shown, setShown] = useState<Farm[]>([]);
  const [error, setError] = useState("");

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

  // 지도 핀을 눌렀을 때: 선택하고, 그 카드가 보이도록 목록을 스크롤한다
  function handleMapSelect(id: number) {
    setActiveId(id);
    document
      .getElementById(`farm-${id}`)
      ?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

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
        {error && <p className="mt-2 text-sm text-main-dark">{error}</p>}
      </div>

      <main className="mx-auto flex max-w-[1200px] flex-wrap items-start gap-6 px-10 pt-4">
        <section className="flex h-[600px] min-w-0 flex-[1_1_340px] flex-col gap-3 overflow-y-auto pr-2 md:max-w-[420px]">
          {shown.map((f) => (
            <FarmCard
              key={f.id}
              farm={f}
              active={f.id === activeId}
              onHover={setActiveId}
            />
          ))}
        </section>

        <section className="min-w-0 flex-[999_1_520px]">
          <FarmMap
            farms={shown}
            activeId={activeId}
            onSelect={handleMapSelect}
          />
        </section>
      </main>

      <Footer />
    </div>
  );
}
