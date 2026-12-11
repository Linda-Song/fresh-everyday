// A row of pill-shaped filter buttons (e.g. All, Apples, Honey).
// The parent owns the selected value; this component only shows the
// options and reports clicks through `onSelect`.
// Phone: one row that scrolls sideways (swipe). With a mouse a thin
// scrollbar is shown so it can be dragged. Wider screens: chips wrap.
type Option = { name: string; icon: string };
type Props = {
  options: Option[];
  selected: string;
  onSelect: (value: string) => void;
};

export default function FilterChips({ options, selected, onSelect }: Props) {
  return (
    <div className="flex gap-2 overflow-x-auto pb-2 [@media(pointer:coarse)]:[&::-webkit-scrollbar]:hidden [@media(pointer:coarse)]:[scrollbar-width:none] [@media(pointer:fine)]:[scrollbar-color:#e3cfc0_transparent] [@media(pointer:fine)]:[scrollbar-width:thin] sm:flex-wrap sm:gap-2.5 sm:overflow-visible">
      {options.map((o) => (
        <button
          key={o.name}
          onClick={() => onSelect(o.name)}
          // The selected chip is highlighted in mustard; the others are white.
          className={
            "flex h-9 flex-none cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border border-line px-3.5 text-[13px] font-bold sm:h-10 sm:px-5 sm:text-sm " +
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
