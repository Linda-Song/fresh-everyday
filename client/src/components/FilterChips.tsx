// A row of pill-shaped filter buttons (e.g. All, Apples, Honey).
// The parent owns the selected value; this component only shows the
// options and reports clicks through `onSelect`.
type Option = { name: string; icon: string };
type Props = {
  options: Option[];
  selected: string;
  onSelect: (value: string) => void;
};

export default function FilterChips({ options, selected, onSelect }: Props) {
  return (
    <div className="flex flex-wrap gap-2.5">
      {options.map((o) => (
        <button
          key={o.name}
          onClick={() => onSelect(o.name)}
          // The selected chip is highlighted in mustard; the others are white.
          className={
            "h-10 cursor-pointer rounded-full border border-line px-5 text-sm font-bold " +
            (o.name === selected ? "bg-mustard text-ink" : "bg-white text-ink")
          }
        >
          {/* The icon is decoration only, so screen readers skip it */}
          <span aria-hidden="true">{o.icon}</span>
          {o.name}
        </button>
      ))}
    </div>
  );
}
