import { Link } from "react-router-dom";
import type { Farm } from "../data/farms";

type Props = {
  farm: Farm;
  active: boolean;
  onHover: (id: number) => void;
};

export default function FarmCard({ farm, active, onHover }: Props) {
  return (
    <Link
      id={`farm-${farm.id}`}
      to={`/farms/${farm.id}`}
      onMouseEnter={() => onHover(farm.id)}
      className={
        "flex gap-3.5 rounded-2xl border-2 bg-white p-3.5 " +
        (active ? "border-main" : "border-line")
      }
    >
      <div className="flex h-14 w-14 flex-none items-center justify-center rounded-xl bg-[#fdf3d3] text-lg font-bold text-[#7a5f0a]">
        {farm.name[0]}
      </div>
      <div className="min-w-0">
        <div className="text-[15px] font-bold">{farm.name}</div>
        <div className="mb-2 mt-0.5 text-[13px] text-muted">
          {farm.town}, NSW
        </div>
        <div className="flex flex-wrap gap-1.5">
          {farm.tags.map((t) => (
            <span
              key={t}
              className="rounded-full bg-[#fde6dc] px-2.5 py-0.5 text-xs font-semibold text-[#8a2e16]"
            >
              {t}
            </span>
          ))}
        </div>
      </div>
    </Link>
  );
}
