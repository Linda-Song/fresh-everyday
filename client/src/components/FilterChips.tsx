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
          className={
            "h-10 cursor-pointer rounded-full border border-line px-5 text-sm font-bold " +
            (o.name === selected ? "bg-mustard text-ink" : "bg-white text-ink")
          }
        >
          <span aria-hidden="true">{o.icon}</span>
          {o.name}
        </button>
      ))}
    </div>
  );
}
